import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const hash = value => `'sha256-${createHash('sha256').update(value).digest('base64')}'`;

// Ship one self-contained frame. No app shell, analytics, font, dynamic import
// or relative script request from the opaque sandbox origin.
export async function buildDailyWidget() {
  const [{ output }] = await build({
    configFile: false, publicDir: false, logLevel: 'warn',
    build: { write: false, lib: { entry: 'src/widget/main.ts', name: 'DailyArcana', formats: ['iife'] } },
  });
  assert.equal(output.length, 1);
  const js = output[0].code.trim();
  assert.doesNotMatch(js, /<\/script/i);
  const file = 'dist/embed/daily-arcana/index.html';
  const html = (await readFile(file, 'utf8')).replaceAll('\r\n', '\n')
    .replace('<script type="module" src="/src/widget/main.ts"></script>', () => `<script>${js}</script>`);
  assert.ok(html.includes(`<script>${js}</script>`));
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.doesNotMatch(html, /\b(?:src|href)=|<form\b|document\.cookie|localStorage|sessionStorage|indexedDB|postMessage|sendBeacon|fetch\(|XMLHttpRequest|WebSocket/i);
  assert.ok(gzipSync(html).length <= 40960 && gzipSync(js).length <= 12288);
  const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const jsHash = hash(js);
  const headers = await readFile('dist/_headers', 'utf8');
  const guide = await readFile('dist/widgets/daily-arcana.html', 'utf8');
  const guideStyle = guide.replaceAll('\r\n', '\n').match(/<style>([\s\S]*?)<\/style>/)[1];
  // Only the frame gets a script hash. The Pages Function isolates its CSP
  // from the additional hostname-specific policy on the production domain.
  const rules = headers + `
/embed/daily-arcana/
  ! X-Frame-Options
  Content-Security-Policy: default-src 'none'; frame-ancestors *; sandbox allow-scripts; script-src ${jsHash}; style-src ${hash(style)}; connect-src 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; form-action 'none'
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), clipboard-read=(), clipboard-write=()
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex, nofollow
  Cache-Control: public, max-age=300
/widgets/daily-arcana
  X-Robots-Tag: noindex, follow
  Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; frame-src 'self'; script-src 'self'; style-src ${hash(guideStyle)}; base-uri 'none'; form-action 'none'
  Referrer-Policy: no-referrer
`;
  await writeFile('dist/_headers', rules);
  await writeFile(file, html);
  console.log(`Daily Arcana: ${gzipSync(html).length} bytes gzip, including ${gzipSync(js).length} bytes JS`);
}
