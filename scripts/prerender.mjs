import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { text } from 'node:stream/consumers';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { pageFor } from '../node_modules/.cache/ap-render/entry-server.js';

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

// Directory indexes preserve trailing slashes on language roots. English tools
// stay flat so Pages serves their existing extensionless canonical URLs.
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/arcanapair\.com(\/[^<]*)<\/loc>/g)].map(match => match[1]);
const interactive = new Set(['/', '/compatibility', '/karmic-tail', '/child-matrix']);
for (const path of interactive) assert.ok(paths.includes(path), 'Missing page ' + path);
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
  replaceOnce(/<html lang="en"/g, '<html lang="' + (meta.lang ?? 'en') + '"');
  const links = ['<link rel="canonical" href="' + escape(meta.canonical) + '" />'];
  for (const { hreflang, href } of meta.alternates ?? []) {
    assert.ok(paths.includes(new URL(href).pathname), 'Missing alternate ' + href);
    links.push(`<link rel="alternate" hreflang="${hreflang}" href="${escape(href)}" />`);
  }
  replaceOnce(/<link rel="canonical"[^>]*>/g, links.join('\n    '));
  for (const [name, value] of Object.entries({
    description: meta.description, 'og:title': meta.ogTitle, 'og:description': meta.ogDescription,
    'og:url': meta.canonical, 'og:image': meta.ogImage, 'twitter:title': meta.ogTitle,
    'twitter:description': meta.ogDescription, 'twitter:image': meta.ogImage,
  })) {
    const attr = name.startsWith('og:') ? 'property' : 'name';
    const key = attr + '="' + name + '"';
    replaceOnce(new RegExp('<meta\\s+' + key + '[^>]*>', 'g'),
      '<meta ' + key + ' content="' + escape(value) + '" />');
  }
  const schemas = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd).replaceAll('<', '\\u003c');
  replaceOnce(/<script id="ap-base-jsonld"[\s\S]*?<\/script>/g,
    '<script id="ap-route-jsonld" type="application/ld+json">' + schemas + '</script>');
  replaceOnce(/<div id="root"><\/div>/g, '<div id="root">' + body + '</div>');
  const file = 'dist' + path + (path.endsWith('/') ? 'index.html' : '.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log('Rendered', path, Buffer.byteLength(html), 'bytes');
}
