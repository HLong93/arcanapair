import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { text } from 'node:stream/consumers';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { pageFor } from '../node_modules/.cache/ap-render/entry-server.js';
import { buildDailyWidget } from './build-daily-widget.mjs';

// Start writing only once lazy pages have resolved. With the shell alone React
// needs an inline script to reveal hidden chunks, which breaks no-JS readers.
function render(app) {
  const output = new PassThrough();
  const stream = renderToPipeableStream(app, {
    onAllReady() { stream.pipe(output); },
    onError(error) { output.destroy(error); },
  });
  return text(output);
}

const template = await readFile('dist/index.html', 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Pages serves flat HTML without an extension, and directory indexes with a trailing slash.
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/arcanapair\.com(\/[^<]*)<\/loc>/g)].map(match => match[1]);
const pages = {};
const interactive = new Set(['/', '/compatibility', '/karmic-tail', '/child-matrix', '/2027-forecast/']);
for (const path of interactive) assert.ok(paths.includes(path), 'Missing page ' + path);
await buildDailyWidget();
const headers = await readFile('dist/_headers');
assert.ok(!paths.some(path => /^\/(embed|widgets)\//.test(path)));
const guide = await readFile('dist/widgets/daily-arcana.html', 'utf8');
assert.equal(guide.match(/<h1\b/g)?.length, 1);
assert.ok(guide.includes('name="robots" content="noindex,follow"'));
for (const path of paths) {
  assert.match(path, /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?)?$/);
  const { app, meta } = pageFor(path);
  assert.equal(meta.path, path);
  const body = await render(app);
  assert.doesNotMatch(body, /<script\b|<template\b|<div hidden id="S:/, path + ' must render without scripts');
  assert.equal((body.match(/<h1\b/g) ?? []).length, 1, path + ' needs one heading');
  if (interactive.has(path)) {
    assert.ok(body.includes('<input'), path + ' needs the initial date controls');
    for (const href of interactive) {
      if (path !== href) assert.ok(body.includes('href="' + href + '"'), path + ' missing link to ' + href);
    }
  }
  assert.equal(meta.canonical, 'https://arcanapair.com' + path);

  let html = template;
  function replaceOnce(pattern, value) {
    assert.equal(html.match(pattern)?.length, 1, path + ': ' + pattern);
    html = html.replace(pattern, () => value);
  }
  replaceOnce(/<title>[^<]*<\/title>/g, '<title>' + escape(meta.title) + '</title>');
  replaceOnce(/<link rel="canonical"[^>]*>/g, '<link rel="canonical" href="' + escape(meta.canonical) + '" />');
  for (const [name, value] of Object.entries({
    description: meta.description, 'og:type': meta.ogType ?? 'website',
    'og:title': meta.ogTitle, 'og:description': meta.ogDescription,
    'og:url': meta.canonical, 'og:image': meta.ogImage, 'twitter:title': meta.ogTitle,
    'twitter:description': meta.ogDescription, 'twitter:image': meta.ogImage,
  })) {
    const attr = name.startsWith('og:') ? 'property' : 'name';
    const key = attr + '="' + name + '"';
    replaceOnce(new RegExp('<meta\\s+' + key + '[^>]*>', 'g'),
      '<meta ' + key + ' content="' + escape(value) + '" />');
  }
  if (path === '/karmic-tail') {
    assert.ok(meta.jsonLd.some(item => item['@type'] === 'SoftwareApplication'));
    const faq = meta.jsonLd.find(item => item['@type'] === 'FAQPage');
    for (const question of faq.mainEntity) {
      assert.ok(body.includes(question.name) && body.includes(question.acceptedAnswer.text));
    }
  }
  const schemas = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd).replaceAll('<', '\\u003c');
  replaceOnce(/<script id="ap-base-jsonld"[\s\S]*?<\/script>/g,
    '<script id="ap-route-jsonld" type="application/ld+json">' + schemas + '</script>');
  replaceOnce(/<div id="root"><\/div>/g, '<div id="root">' + body + '</div>');
  const file = `dist${path}${path.endsWith('/') ? 'index' : ''}.html`;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  // Changing either the HTML or its security policy invalidates the edge entry.
  pages[path] = createHash('sha256').update(headers).update(html).digest('hex');
  console.log('Rendered', path, Buffer.byteLength(html), 'bytes');
}

// Bundle only the exact prerendered paths and fingerprinted Vite outputs with Functions.
const assets = (await readdir('dist/assets'))
  .filter(name => /-[\w-]{8}\.(?:js|css)$/.test(name))
  .map(name => '/assets/' + name);
assert.ok(assets.length > 0, 'Missing versioned assets');
await mkdir('edge', { recursive: true });
await writeFile('edge/manifest.json', JSON.stringify({ pages, assets }));
