import { execSync } from 'node:child_process';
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

const VERSION_PATTERN = /^ver_[a-zA-Z0-9_.-]{1,76}$/;
function resolveSiteVersionId() {
  const explicit = process.env.SHIPSITE_VERSION_ID?.trim();
  if (explicit && VERSION_PATTERN.test(explicit)) return explicit;
  const sha = process.env.GITHUB_SHA || process.env.CF_PAGES_COMMIT_SHA;
  if (sha && /^[0-9a-f]{7,40}$/i.test(sha.trim())) {
    return `ver_ap_${sha.trim().slice(0, 12).toLowerCase()}`;
  }
  try {
    const gitSha = execSync('git rev-parse --short=12 HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (/^[0-9a-f]{7,12}$/i.test(gitSha)) return `ver_ap_${gitSha.toLowerCase()}`;
  } catch { /* Fall back cleanly outside a git worktree. */ }
  return 'ver_ap_local';
}
const siteVersionId = resolveSiteVersionId();
const template = await readFile('dist/index.html', 'utf8');
const viteManifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));

function resolveRouteEntryCss(routePath) {
  let entryKey;
  if (routePath === '/es/' || routePath === '/pt/' || routePath === '/de/') entryKey = 'src/pages/LocalizedHome.tsx';
  else if (
    routePath === '/es/compatibilidad/' ||
    routePath === '/pt/compatibilidade/' ||
    routePath === '/es/cola-karmica/' ||
    routePath === '/pt/cauda-carmica/' ||
    routePath === '/es/linea-del-dinero/' ||
    routePath === '/pt/linha-do-dinheiro/'
  ) entryKey = 'src/pages/LocalizedCommercialPage.tsx';
  else if (routePath === '/fr/' || routePath === '/ja/') entryKey = 'src/pages/LocalizedLanding.tsx';
  else if (routePath === '/2027-forecast/') entryKey = 'src/pages/ForecastPage.tsx';
  else if (routePath === '/help/') entryKey = 'src/pages/HelpPage.tsx';
  else if (routePath === '/for-couples/') entryKey = 'src/pages/ForCouplesPage.tsx';
  else if (routePath === '/compatibility') entryKey = 'src/pages/CompatibilityPage.tsx';
  else if (routePath === '/vs-costar/') entryKey = 'src/pages/CostarComparisonPage.tsx';
  else if (routePath === '/destiny-matrix-vs-four-pillars/') entryKey = 'src/pages/FourPillarsComparisonPage.tsx';
  else if (routePath === '/matrix-destiny-alternative/') entryKey = 'src/pages/MatrixDestinyAlternativePage.tsx';
  else if (routePath === '/vs-thematrixofdestiny/') entryKey = 'src/pages/VsTheMatrixOfDestinyPage.tsx';
  else if (routePath === '/karmic-tail') entryKey = 'src/pages/KarmicTailPage.tsx';
  else if (/^\/karmic-tail\/[0-9-]+\/$/.test(routePath)) entryKey = 'src/pages/KarmicTailGuidePage.tsx';
  else if (routePath === '/destiny-matrix-money-line-calculator/') entryKey = 'src/pages/MoneyLinePage.tsx';
  else if (routePath === '/destiny-matrix-love-line-calculator/') entryKey = 'src/pages/LoveLinePage.tsx';
  else if (routePath === '/child-matrix') entryKey = 'src/pages/ChildMatrixPage.tsx';
  else if (routePath === '/arcana') entryKey = 'src/pages/ArcanaLibraryPage.tsx';
  else if (/^\/arcana\/\d+$/.test(routePath)) entryKey = 'src/pages/ArcanaDetailPage.tsx';
  else if (routePath === '/sample-report') entryKey = 'src/pages/SampleReportPage.tsx';
  else if (routePath === '/methodology') entryKey = 'src/pages/MethodologyPage.tsx';
  else if (routePath === '/legal') entryKey = 'src/pages/LegalPage.tsx';
  else return [];

  const seen = new Set();
  const css = new Set();
  function walk(key) {
    if (!key || seen.has(key)) return;
    seen.add(key);
    const mod = viteManifest[key];
    if (!mod) return;
    for (const file of mod.css ?? []) css.add('/' + file);
    for (const imp of mod.imports ?? []) walk(imp);
  }
  walk(entryKey);
  return [...css].filter(href => !template.includes(`href="${href}"`));
}

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeReactText = value => escape(value).replaceAll("'", '&#x27;');

// Reject missing translations, aliases and incomplete reciprocal sets before publishing.
// Directory indexes preserve trailing slashes on language roots and directory routes;
// English tools stay flat so Pages serves their existing extensionless canonical URLs.
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => {
  const locations = [...entry.matchAll(/<loc>https:\/\/arcanapair\.com(\/[^<]*)<\/loc>/g)];
  assert.equal(locations.length, 1, 'Expected one ArcanaPair location per sitemap entry');
  return { path: locations[0][1], entry };
});
const paths = entries.map(({ path }) => path);
assert.equal(new Set(paths).size, paths.length, 'Duplicate sitemap URL');
const homeCluster = [
  ['en', '/'], ['es', '/es/'], ['de', '/de/'], ['fr', '/fr/'], ['ja', '/ja/'], ['pt-BR', '/pt/'], ['pt', '/pt/'], ['x-default', '/'],
];
const homePathSet = new Set(['/', '/es/', '/de/', '/fr/', '/ja/', '/pt/']);
const subpageClusters = [
  [
    ['en', '/compatibility'],
    ['es', '/es/compatibilidad/'],
    ['pt-BR', '/pt/compatibilidade/'],
    ['pt', '/pt/compatibilidade/'],
    ['x-default', '/compatibility'],
  ],
  [
    ['en', '/karmic-tail'],
    ['es', '/es/cola-karmica/'],
    ['pt-BR', '/pt/cauda-carmica/'],
    ['pt', '/pt/cauda-carmica/'],
    ['x-default', '/karmic-tail'],
  ],
  [
    ['en', '/destiny-matrix-money-line-calculator/'],
    ['es', '/es/linea-del-dinero/'],
    ['pt-BR', '/pt/linha-do-dinheiro/'],
    ['pt', '/pt/linha-do-dinheiro/'],
    ['x-default', '/destiny-matrix-money-line-calculator/'],
  ],
];
const localizedSubpageSet = new Set([
  '/es/compatibilidad/', '/pt/compatibilidade/',
  '/es/cola-karmica/', '/pt/cauda-carmica/',
  '/es/linea-del-dinero/', '/pt/linha-do-dinheiro/',
]);
for (const path of homePathSet) assert.ok(paths.includes(path), 'Missing home ' + path);
for (const path of localizedSubpageSet) assert.ok(paths.includes(path), 'Missing localized subpage ' + path);
const pages = {};
const interactive = new Set(['/', '/compatibility', '/karmic-tail', '/destiny-matrix-money-line-calculator/', '/destiny-matrix-love-line-calculator/', '/child-matrix', '/2027-forecast/']);
for (const path of interactive) assert.ok(paths.includes(path), 'Missing page ' + path);

function expectedAlternatesFor(path) {
  if (homePathSet.has(path)) {
    return homeCluster.map(([lang, target]) => `rel="alternate" hreflang="${lang}" href="https://arcanapair.com${target}"`);
  }
  for (const cluster of subpageClusters) {
    if (cluster.some(([, target]) => target === path)) {
      return cluster.map(([lang, target]) => `rel="alternate" hreflang="${lang}" href="https://arcanapair.com${target}"`);
    }
  }
  return [];
}
await buildDailyWidget();
const headers = await readFile('dist/_headers');
assert.ok(!paths.some(path => /^\/(embed|widgets)\//.test(path)));
const guide = await readFile('dist/widgets/daily-arcana.html', 'utf8');
assert.equal(guide.match(/<h1\b/g)?.length, 1);
assert.ok(guide.includes('name="robots" content="noindex,follow"'));
for (const { path, entry } of entries) {
  assert.match(path, /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?)?$/);
  const { app, meta } = pageFor(path);
  assert.equal(meta.path, path);
  const expected = expectedAlternatesFor(path);
  const links = meta.alternates.map(({ lang, href }) => `rel="alternate" hreflang="${lang}" href="${href}"`);
  assert.deepEqual(links, expected, 'Incomplete alternates: ' + path);
  assert.deepEqual(entry.match(/<xhtml:link\b[^>]*>/g) ?? [], expected.map(link => `<xhtml:link ${link} />`),
    'Sitemap alternates differ: ' + path);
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
    html = html.replace(pattern, typeof value === 'function' ? value : () => value);
  }
  replaceOnce(/<html\b[^>]*lang="en"/g, match =>
    match.replace(/lang="en"/, `lang="${meta.lang}"`));
  if (html.includes('data-shipsite-version-id=')) {
    replaceOnce(/data-shipsite-version-id="[^"]*"/g, `data-shipsite-version-id="${siteVersionId}"`);
  } else {
    replaceOnce(/<html\b/g, `<html data-shipsite-version-id="${siteVersionId}"`);
  }
  assert.ok(html.includes(`data-shipsite-version-id="${siteVersionId}"`), path + ' missing site version marker');
  replaceOnce(/<title>[^<]*<\/title>/g, '<title>' + escape(meta.title) + '</title>');
  replaceOnce(/<link rel="canonical"[^>]*>/g, [
    `<link rel="canonical" href="${escape(meta.canonical)}" />`, ...links.map(link => `<link ${link} />`),
  ].join('\n    '));
  for (const [name, value] of Object.entries({
    description: meta.description, 'og:type': meta.ogType ?? 'website',
    'og:locale': meta.ogLocale,
    'og:title': meta.ogTitle, 'og:description': meta.ogDescription,
    'og:url': meta.canonical, 'og:image': meta.ogImage, 'twitter:title': meta.ogTitle,
    'twitter:description': meta.ogDescription, 'twitter:image': meta.ogImage,
  })) {
    const attr = name.startsWith('og:') ? 'property' : 'name';
    const key = attr + '="' + name + '"';
    const extraAlt = name === 'og:locale' && meta.ogLocaleAlternates?.length
      ? '\n    ' + meta.ogLocaleAlternates
        .map(alt => `<meta property="og:locale:alternate" content="${escape(alt)}" />`)
        .join('\n    ')
      : '';
    replaceOnce(new RegExp('<meta\\s+' + key + '[^>]*>', 'g'),
      '<meta ' + key + ' content="' + escape(value) + '" />' + extraAlt);
  }
  if (path === '/karmic-tail') {
    assert.ok(meta.jsonLd.some(item => item['@type'] === 'SoftwareApplication'));
    const faq = meta.jsonLd.find(item => item['@type'] === 'FAQPage');
    for (const question of faq.mainEntity) {
      assert.ok(
        body.includes(escapeReactText(question.name)) &&
        body.includes(escapeReactText(question.acceptedAnswer.text)),
        path + ' FAQ text mismatch: ' + question.name
      );
    }
  }
  if (/^\/karmic-tail\/[0-9-]+\/$/.test(path) || path === '/destiny-matrix-vs-four-pillars/' || path === '/vs-thematrixofdestiny/') {
    assert.ok(meta.jsonLd.some(item => item['@type'] === 'Article'));
    const faq = meta.jsonLd.find(item => item['@type'] === 'FAQPage');
    assert.ok(faq && faq.mainEntity.length >= 3, path + ' missing FAQPage');
    for (const question of faq.mainEntity) {
      assert.ok(
        body.includes(escapeReactText(question.name)) &&
        body.includes(escapeReactText(question.acceptedAnswer.text)),
        path + ' FAQ text mismatch: ' + question.name
      );
    }
  }
  if (path === '/destiny-matrix-money-line-calculator/') {
    assert.ok(meta.jsonLd.some(item => item['@type'] === 'WebApplication'));
    const faq = meta.jsonLd.find(item => item['@type'] === 'FAQPage');
    for (const question of faq.mainEntity) {
      assert.ok(body.includes(escape(question.name)) && body.includes(escape(question.acceptedAnswer.text)));
    }
  }
  if (path === '/destiny-matrix-love-line-calculator/') {
    assert.ok(meta.jsonLd.some(item => item['@type'] === 'WebApplication'));
    const faq = meta.jsonLd.find(item => item['@type'] === 'FAQPage');
    assert.ok(faq && faq.mainEntity.length === 5, path + ' needs five FAQs');
    for (const question of faq.mainEntity) {
      assert.ok(
        body.includes(escapeReactText(question.name)) &&
        body.includes(escapeReactText(question.acceptedAnswer.text)),
        path + ' FAQ text mismatch: ' + question.name
      );
    }
  }
  const schemas = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd).replaceAll('<', '\\u003c');
  replaceOnce(/<script id="ap-base-jsonld"[\s\S]*?<\/script>/g,
    '<script id="ap-route-jsonld" type="application/ld+json">' + schemas + '</script>');
  replaceOnce(/<div id="root"><\/div>/g, '<div id="root">' + body + '</div>');
  // Inject route-scoped stylesheets for prerendered sub-routes so no-JS readers & initial paint have zero FOUC.
  const routeCssLinks = resolveRouteEntryCss(path)
    .map(href => `<link rel="stylesheet" crossorigin href="${href}">`)
    .join('\n    ');
  if (routeCssLinks) {
    replaceOnce(/<\/head>/g, `    ${routeCssLinks}\n  </head>`);
  }
  // HLO-548: German /de/ pages must never trigger external Google Fonts requests.
  if (meta.lang === 'de') {
    html = html.replace(/\s*<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/gi, '\n    ');
    html = html.replace(/\s*<noscript>\s*<\/noscript>\s*/gi, '\n    ');
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/i, path + ' must not load external Google Fonts');
  }
  assert.equal((html.match(/<link rel="alternate"/g) ?? []).length, expected.length, path);
  if (path === '/es/' || path === '/pt/' || path === '/de/') {
    assert.equal((body.match(/<details><summary>/g) ?? []).length, 8, path + ' needs eight FAQs');
    assert.equal(meta.jsonLd.find(schema => schema['@type'] === 'FAQPage')?.mainEntity.length, 8);
    assert.ok(body.includes('href="/compatibility"'), path + ' needs a couples link');
    if (path === '/es/' || path === '/pt/') {
      assert.ok(body.includes('<input'), path + ' needs an embedded local calculator input');
    }
  } else if (localizedSubpageSet.has(path)) {
    assert.equal((body.match(/<details><summary>/g) ?? []).length, 5, path + ' needs five FAQs');
    const faq = meta.jsonLd.find(schema => schema['@type'] === 'FAQPage');
    assert.equal(faq?.mainEntity.length, 5, path + ' FAQPage needs five questions');
    for (const question of faq.mainEntity) {
      assert.ok(
        body.includes(escapeReactText(question.name)) &&
        body.includes(escapeReactText(question.acceptedAnswer.text)),
        path + ' FAQ text mismatch: ' + question.name
      );
    }
    assert.ok(body.includes('<input'), path + ' needs an embedded local calculator input');
    assert.ok(body.includes('href="/compatibility"'), path + ' needs a couples link');
    assert.ok(body.includes('href="/"'), path + ' needs a root link');
  } else if (meta.lang !== 'en') {
    assert.ok(body.includes('href="/compatibility"'), path + ' needs a couples link');
  }
  // Keep English deep links flat; directory indexes preserve trailing slashes.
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
