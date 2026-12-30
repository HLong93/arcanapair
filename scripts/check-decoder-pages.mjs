// After npm run build, run wrangler pages dev dist --local --port 8788 in a
// separate terminal. This check is deliberately restricted to the local emulator.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { onRequest as serveFrame } from '../functions/embed/daily-arcana/index.js';

const base = new URL('http://127.0.0.1:8788');
if (process.argv[2]) base.port = process.argv[2];
const frame = '/embed/daily-arcana/';
const guide = '/widgets/daily-arcana';
async function check(path, status, method = 'GET') {
  const res = await fetch(base.origin + path, { method, redirect: 'manual', signal: AbortSignal.timeout(8000) });
  const body = await res.text();
  assert.equal(res.status, status, `${method} ${path}: expected ${status}, got ${res.status}`);
  if (method === 'HEAD') assert.equal(body, '');
  if (path !== frame) assert.doesNotMatch(res.headers.get('content-security-policy') ?? '', /frame-ancestors \*/);
  return { body, headers: res.headers };
}

const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
assert.equal(new Set(paths).size, 30);
for (const path of paths) {
  const { body, headers } = await check(path, 200);
  assert.equal(headers.get('x-frame-options'), 'DENY', path);
  assert.ok(body.includes(`rel="canonical" href="https://arcanapair.com${path}"`), path);
  assert.equal(body.match(/<h1\b/g)?.length, 1, path);
  await check(path, 200, 'HEAD');
  if (path !== '/') assert.equal((await check(path + '/', path === '/karmic-tail' ? 301 : 308)).headers.get('location'), path);
}
for (let n = 1; n <= 22; n++) {
  const alias = await check(`/arcana/000${n}/?source=fixture`, 308);
  assert.equal(alias.headers.get('location'), `/arcana/${n}?source=fixture`);
  await check(`/arcana/0${n}`, 308, 'HEAD');
}
console.log(`${paths.length} canonical GET/HEAD, 29 trailing slashes, 22 padded aliases with and without slash passed`);

const misses = ['/unknown', '/arcana/0', '/arcana/023', '/arcana/23', '/arcana/x', '/arcana/1/missing',
  '/assets/missing.js', '/legal/missing', '/404', '/404/', '/embed/missing', frame + 'missing', guide + '/missing'];
for (const path of misses) {
  const { body } = await check(path, 404);
  assert.match(body, /noindex/);
  await check(path, 404, 'HEAD');
}
// Method/route checks only: no credentials, payment attempts or event delivery.
const apis = [['/api/pay/plan', 200], ['/api/pay/status', 200], ['/api/pay/checkout', 405],
  ['/api/pay/webhook', 405], ['/api/pay/use', 405], ['/api/pay/account', 503], ['/api/pay/privacy', 503],
  ['/api/pay/missing', 404], ['/api/pay/nested/plan', 404], ['/api/_site/events', 405], ['/metrics/healthy', 404]];
for (const [path, status] of apis) {
  const { headers } = await check(path, status);
  if (path.startsWith('/api/pay/')) assert.match(headers.get('content-type'), /^application\/json/);
}
for (const [headers, status] of [[{ DNT: '1' }, 403], [{}, 400]]) {
  const res = await fetch(base.origin + '/api/_site/events', { method: 'POST', headers, body: '{}' });
  assert.equal(res.status, status);
}
console.log(`${misses.length} true 404s (GET/HEAD), ${apis.length} API/metrics routes and two event POST guards passed`);

const install = await check(guide, 200);
assert.match(install.headers.get('x-robots-tag'), /noindex/);
assert.match(install.headers.get('content-security-policy'), /frame-ancestors 'none'/);
assert.doesNotMatch(install.headers.get('content-security-policy'), /unsafe-inline|unsafe-eval/);
assert.equal((await check(guide + '/', 308)).headers.get('location'), guide);
assert.equal((await check(frame.slice(0, -1), 308)).headers.get('location'), frame);
const { headers, body } = await check(frame, 200);
assert.equal(headers.get('x-frame-options'), null);
assert.equal(headers.get('set-cookie'), null);
assert.equal(headers.get('referrer-policy'), 'no-referrer');
assert.match(headers.get('x-robots-tag'), /noindex, nofollow/);
const csp = headers.get('content-security-policy');
for (const policy of ["default-src 'none'", 'frame-ancestors *', 'sandbox allow-scripts', "connect-src 'none'", "form-action 'none'"]) {
  assert.ok(csp.includes(policy), policy);
}
assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|allow-same-origin/);
assert.match(body, /<h1>Daily Arcana<\/h1>/);
await check(frame, 200, 'HEAD');
assert.equal((await check(frame, 405, 'POST')).headers.get('allow'), 'GET, HEAD');
// Localhost doesn't match the production hostname rule. Simulate Pages
// appending it and a cookie, and inspect the asset subrequest itself.
const request = new Request(base.origin + frame + '?discard=1', {
  headers: { Cookie: 'qa=synthetic', Authorization: 'fixture', Referer: base.origin + guide },
});
const isolated = await serveFrame({ request, env: { ASSETS: { fetch(input, init) {
  const subrequest = new Request(input, init);
  assert.equal(subrequest.url, base.origin + frame);
  for (const name of ['cookie', 'authorization', 'referer']) assert.ok(!subrequest.headers.has(name));
  return new Response(body, { headers: {
    'Content-Security-Policy': `script-src 'self', ${csp}`, 'Set-Cookie': 'qa=synthetic', 'X-Frame-Options': 'DENY',
  } });
} } } });
assert.equal(isolated.status, 200);
assert.equal(isolated.headers.get('content-security-policy'), csp);
assert.equal(isolated.headers.get('set-cookie'), null);
assert.equal(isolated.headers.get('x-frame-options'), null);
const unsafe = await serveFrame({ request, env: { ASSETS: { fetch: () => new Response('missing CSP') } } });
assert.equal(unsafe.status, 503);
assert.equal(unsafe.headers.get('x-frame-options'), 'DENY');
console.log('Generator isolation, exact-path widget headers and credential stripping passed');
