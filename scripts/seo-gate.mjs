// After npm run build, start the local Pages emulator in another terminal:
// npx wrangler@4.177.0 pages dev dist --ip 127.0.0.1 --port 8788
// Then run npm run seo:gate (set SEO_PORT if using a different local port).
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { JSDOM } from 'jsdom';
import robotsParser from 'robots-parser';

const origin = 'https://arcanapair.com';
const port = Number(process.env.SEO_PORT ?? 8788);
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535, 'Invalid SEO_PORT');
const local = `http://127.0.0.1:${port}`;
// Deliberately independent of sitemap-driven prerendering: deleting a loc must fail CI.
const primaryTypes = new Map([
  ['/', 'WebApplication'], ['/es/', 'WebPage'], ['/de/', 'WebPage'],
  ['/fr/', 'WebPage'], ['/ja/', 'WebPage'], ['/pt/', 'WebPage'],
  ['/es/compatibilidad/', 'WebApplication'], ['/pt/compatibilidade/', 'WebApplication'],
  ['/es/cola-karmica/', 'SoftwareApplication'], ['/pt/cauda-carmica/', 'SoftwareApplication'],
  ['/es/linea-del-dinero/', 'WebApplication'], ['/pt/linha-do-dinheiro/', 'WebApplication'],
  ['/2027-forecast/', 'SoftwareApplication'], ['/compatibility', 'WebApplication'],
  ['/vs-costar/', 'Article'], ['/destiny-matrix-vs-four-pillars/', 'Article'],
  ['/matrix-destiny-alternative/', 'Article'],
  ['/vs-thematrixofdestiny/', 'Article'],
  ['/for-couples/', 'WebPage'], ['/help/', 'WebPage'],
  ['/karmic-tail', 'SoftwareApplication'],
  ['/karmic-tail/9-9-18/', 'Article'],
  ['/karmic-tail/18-9-9/', 'Article'],
  ['/karmic-tail/18-6-6/', 'Article'],
  ['/karmic-tail/9-21-12/', 'Article'],
  ['/karmic-tail/15-20-5/', 'Article'],
  ['/karmic-tail/6-17-11/', 'Article'],
  ['/destiny-matrix-money-line-calculator/', 'WebApplication'],
  ['/destiny-matrix-love-line-calculator/', 'WebApplication'],
  ['/child-matrix', 'WebApplication'],
  ['/arcana', 'CollectionPage'], ['/sample-report', 'CreativeWork'],
  ['/methodology', 'TechArticle'], ['/legal', 'WebPage'],
  ...Array.from({ length: 22 }, (_, i) => [`/arcana/${i + 1}`, 'Article']),
]);
const routes = new Set(primaryTypes.keys());
const navigation = new Map();
const headings = new Set();
const titles = new Set();
const descriptions = new Set();

async function fetchLocal(path, status, mime) {
  const response = await fetch(local + path, {
    redirect: 'manual', headers: { Accept: mime }, signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, status, `${path}: expected ${status}, received ${response.status}`);
  return response;
}

async function request(path, status = 200, mime = 'text/html') {
  const response = await fetchLocal(path, status, mime);
  assert.ok(response.headers.get('content-type')?.startsWith(mime), `${path}: expected ${mime}`);
  if (status === 200) assert.doesNotMatch(response.headers.get('x-robots-tag') ?? '', /\b(noindex|none)\b/i, path);
  return response.text();
}

function one(root, selector) {
  const nodes = root.querySelectorAll(selector);
  assert.equal(nodes.length, 1, `Expected exactly one ${selector}, found ${nodes.length}`);
  return nodes[0];
}

function checkSitemap(source) {
  const { window } = new JSDOM(source, { contentType: 'application/xml' });
  const root = window.document.documentElement;
  assert.equal(root.localName, 'urlset');
  assert.equal(root.namespaceURI, 'http://www.sitemaps.org/schemas/sitemap/0.9');
  const urls = [...root.children].map(url => {
    assert.equal(url.localName, 'url');
    const lastmod = one(url, 'lastmod').textContent.trim();
    assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/, `Invalid or missing lastmod: ${lastmod}`);
    return one(url, 'loc').textContent.trim();
  });
  assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap location');
  assert.deepEqual(new Set(urls), new Set([...routes].map(path => origin + path)), 'Sitemap does not match the public route contract');
  window.close();
}

function checkComparison(doc, schemas, h1, article) {
  const faqs = schemas.filter(item => item['@type'] === 'FAQPage');
  assert.equal(article.headline, h1);
  assert.equal(h1, 'ArcanaPair vs Co-Star');
  assert.equal(faqs.length, 1, 'Missing or duplicate FAQPage');
  const questions = [...doc.querySelectorAll('main article details')].map(row => ({
    '@type': 'Question', name: one(row, 'summary').textContent.trim(),
    acceptedAnswer: { '@type': 'Answer', text: one(row, 'p').textContent.trim() },
  }));
  assert.equal(questions.length, 6, 'Expected six visible FAQs');
  assert.ok(questions.every(q => q.name && q.acceptedAnswer.text), 'Empty FAQ');
  assert.equal(new Set(questions.map(q => q.name)).size, 6, 'Duplicate FAQ');
  assert.deepEqual(faqs[0].mainEntity, questions, 'FAQ schema differs from visible answers');
  assert.ok(doc.querySelector('main article a[href="/compatibility"]'), 'Missing calculator CTA');
}

function parseSchema(tag) {
  return JSON.parse(tag.textContent, (key, value) => {
    assert.ok(value != null && (typeof value !== 'string' || value.trim()), `Blank JSON-LD value at ${key}`);
    if (typeof value === 'object') assert.ok(Object.keys(value).length, `Empty JSON-LD container at ${key}`);
    assert.ok(!/aggregateRating$/i.test(key) && !(key === '@type' && /AggregateRating$/i.test(value)), 'Unverified rating');
    return value;
  });
}

function checkPage(path, doc) {
  const canonical = origin + path;
  const h1 = one(doc, 'h1');
  const heading = h1.textContent.trim().replace(/\s+/g, ' ');
  assert.ok(h1.closest('main') && heading && !h1.closest('[hidden], [aria-hidden="true"]'), 'Empty or hidden h1');
  assert.doesNotMatch(heading, /^(?:game name|placeholder|untitled|todo|tbd|coming soon|lorem ipsum|page title|not found|404)\b|\{.*\}/i);
  assert.ok(!headings.has(heading), 'Duplicate H1 across routes');
  headings.add(heading);
  assert.ok(one(doc, 'main').textContent.replace(/\s/g, '').length >= 180, 'Thin main content');
  assert.equal(one(doc, 'head link[rel~="canonical"]').getAttribute('href'), canonical);
  for (const tag of doc.querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]')) {
    assert.doesNotMatch(tag.content, /\b(noindex|none)\b/i, 'Non-indexable sitemap entry');
  }
  const title = one(doc, 'head title').textContent.trim();
  const description = one(doc, 'head meta[name="description"]').content.trim();
  // Existing English pages span 24–76 and 144–195 characters respectively.
  assert.ok(title.length >= 15 && title.length <= 80 && !titles.has(title), 'Invalid length or duplicate title');
  assert.ok(description.length >= 50 && description.length <= 200 && !descriptions.has(description), 'Invalid length or duplicate description');
  titles.add(title);
  descriptions.add(description);
  assert.equal(one(doc, 'head meta[property="og:url"]').content, canonical);
  assert.equal(one(doc, 'head meta[property="og:type"]').content, primaryTypes.get(path) === 'Article' ? 'article' : 'website');
  const expectedLang = path.startsWith('/es/') ? 'es'
    : path.startsWith('/pt/') ? 'pt-BR'
    : path === '/de/' ? 'de'
    : path === '/fr/' ? 'fr'
    : path === '/ja/' ? 'ja'
    : 'en';
  const expectedOgLocale = path.startsWith('/es/') ? 'es_419'
    : path.startsWith('/pt/') ? 'pt_BR'
    : path === '/de/' ? 'de_DE'
    : path === '/fr/' ? 'fr_FR'
    : path === '/ja/' ? 'ja_JP'
    : 'en_US';
  assert.equal(doc.documentElement.getAttribute('lang'), expectedLang, `${path}: wrong html[lang]`);
  assert.equal(one(doc, 'head meta[property="og:locale"]').content, expectedOgLocale, `${path}: wrong og:locale`);
  for (const field of ['title', 'description', 'image']) {
    assert.ok(one(doc, `head meta[property="og:${field}"]`).content.trim(), `Missing og:${field}`);
    assert.ok(one(doc, `head meta[name="twitter:${field}"]`).content.trim(), `Missing twitter:${field}`);
  }
  const schemas = [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(parseSchema);
  for (const item of schemas) {
    assert.equal(item['@context'], 'https://schema.org');
    assert.ok(typeof item['@type'] === 'string' && item['@type'].trim(), 'Missing schema type');
  }
  const primary = schemas.filter(s => s['@type'] === primaryTypes.get(path));
  assert.equal(primary.length, 1, `Expected one ${primaryTypes.get(path)}`);
  assert.equal(primary[0].mainEntityOfPage ?? primary[0].url, canonical, 'Missing self-referencing JSON-LD');
  if (path === '/') {
    const orgs = schemas.filter(s => s['@type'] === 'Organization');
    assert.equal(orgs.length, 1, 'Expected one Organization schema on /');
    const org = orgs[0];
    assert.equal(org['@id'], `${origin}/#organization`);
    assert.equal(org.url, `${origin}/`);
    assert.equal(org.logo, `${origin}/favicon.svg`);
    assert.match(String(org.description ?? ''), /for reflection only/i, 'Missing reflection-only disclaimer on Organization');
    const expectedFounderSameAs = [
      'https://www.youtube.com/@jamiehubuilds',
      'https://bsky.app/profile/jamiehubuilds.bsky.social',
      'https://x.com/jamiehubuilds',
      'https://dev.to/jamiehubuilds',
      'https://www.pinterest.com/jamiehubuilds/',
      'https://github.com/HLong93',
    ];
    const expectedOrgSameAs = [...expectedFounderSameAs, 'https://hlongstudio.hashnode.dev/'];
    assert.deepEqual(org.sameAs, expectedOrgSameAs, 'Homepage Organization sameAs mismatch');
    assert.equal(org.founder?.['@type'], 'Person');
    assert.equal(org.founder?.['@id'], `${origin}/#founder`);
    assert.equal(org.founder?.name, 'Jamie Hu');
    assert.equal(org.founder?.alternateName, '@jamiehubuilds');
    assert.deepEqual(org.founder?.sameAs, expectedFounderSameAs, 'Homepage founder sameAs mismatch');
    assert.equal(org.parentOrganization?.['@type'], 'Organization');
    assert.equal(org.parentOrganization?.name, 'HLong Studio');
    assert.deepEqual(org.parentOrganization?.sameAs, expectedOrgSameAs, 'Homepage parentOrganization sameAs mismatch');
    assert.ok(!JSON.stringify(org).toLowerCase().includes('hlongwebstudio'), 'Legacy Pinterest handle found in Organization JSON-LD');
  }
  if (path === '/vs-costar/') checkComparison(doc, schemas, heading, primary[0]);
  if (path === '/destiny-matrix-vs-four-pillars/') {
    const faqs = schemas.filter(item => item['@type'] === 'FAQPage');
    assert.equal(primary[0].headline, heading);
    assert.equal(faqs.length, 1, 'Missing or duplicate FAQPage on Four Pillars comparison');
    const questions = [...doc.querySelectorAll('main article details')].map(row => ({
      '@type': 'Question', name: one(row, 'summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: one(row, 'p').textContent.trim() },
    }));
    assert.equal(questions.length, 6, 'Expected six visible FAQs on Four Pillars comparison');
    assert.deepEqual(faqs[0].mainEntity, questions, 'Four Pillars FAQ schema differs from visible answers');
    assert.ok(doc.querySelector('main article a[href="/"]'), 'Missing homepage calculator link');
    assert.ok(doc.querySelector('main article a[href="/arcana/15"]'), 'Missing /arcana/15 link');
    assert.ok(doc.querySelector('main article a[href="/arcana/9"]'), 'Missing /arcana/9 link');
  }
  if (path === '/matrix-destiny-alternative/') {
    const faqs = schemas.filter(item => item['@type'] === 'FAQPage');
    assert.equal(primary[0].headline, heading);
    assert.equal(faqs.length, 1, 'Missing or duplicate FAQPage on /matrix-destiny-alternative/');
    const questions = [...doc.querySelectorAll('main article details')].map(row => ({
      '@type': 'Question', name: one(row, 'summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: one(row, 'p').textContent.trim() },
    }));
    assert.equal(questions.length, 5, 'Expected five visible FAQs on /matrix-destiny-alternative/');
    assert.deepEqual(faqs[0].mainEntity, questions, 'FAQ schema differs from visible answers on /matrix-destiny-alternative/');
    assert.ok(doc.querySelector('main article a[href="/compatibility"]'), 'Missing compatibility CTA');
    assert.ok(doc.querySelector('main article a[href="/karmic-tail"]'), 'Missing karmic-tail CTA');
  }
  if (path === '/vs-thematrixofdestiny/') {
    const faqs = schemas.filter(item => item['@type'] === 'FAQPage');
    assert.equal(primary[0].headline, heading);
    assert.equal(faqs.length, 1, 'Missing or duplicate FAQPage on /vs-thematrixofdestiny/');
    const questions = [...doc.querySelectorAll('main article details')].map(row => ({
      '@type': 'Question', name: one(row, 'summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: one(row, 'p').textContent.trim() },
    }));
    assert.equal(questions.length, 8, 'Expected eight visible FAQs on /vs-thematrixofdestiny/');
    assert.deepEqual(faqs[0].mainEntity, questions, 'FAQ schema differs from visible answers on /vs-thematrixofdestiny/');
    assert.ok(doc.querySelector('#why-different-numbers'), 'Missing #why-different-numbers anchor on /vs-thematrixofdestiny/');
    assert.ok(doc.querySelector('main article a[href="/"]'), 'Missing calculator CTA on /vs-thematrixofdestiny/');
    assert.ok(doc.querySelector('main article a[href="/2027-forecast/"]'), 'Missing 2027 forecast link on /vs-thematrixofdestiny/');
  }
  if (path === '/destiny-matrix-love-line-calculator/') {
    const faqs = schemas.filter(item => item['@type'] === 'FAQPage');
    assert.equal(faqs.length, 1, 'Missing or duplicate FAQPage on /destiny-matrix-love-line-calculator/');
    const questions = [...doc.querySelectorAll('main details')].map(row => ({
      '@type': 'Question', name: one(row, 'summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: one(row, 'p').textContent.trim() },
    }));
    assert.equal(questions.length, 5, 'Expected five visible FAQs on /destiny-matrix-love-line-calculator/');
    assert.deepEqual(faqs[0].mainEntity, questions, 'FAQ schema differs from visible answers on /destiny-matrix-love-line-calculator/');
    assert.ok(doc.querySelector('main a[href="/compatibility"]'), 'Missing compatibility disambiguation CTA');
    assert.ok(doc.querySelector('main a[href="/sample-report"]'), 'Missing sample report link');
  }
  if (/^\/karmic-tail\/[0-9-]+\/$/.test(path)) {
    const faqs = schemas.filter(item => item['@type'] === 'FAQPage');
    assert.equal(primary[0].headline, heading);
    assert.equal(faqs.length, 1, `Missing or duplicate FAQPage on ${path}`);
    const questions = [...doc.querySelectorAll('main article details')].map(row => ({
      '@type': 'Question', name: one(row, 'summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: one(row, 'p').textContent.trim() },
    }));
    assert.ok(questions.length >= 3, `Expected at least three visible FAQs on ${path}`);
    assert.deepEqual(faqs[0].mainEntity, questions, `${path} FAQ schema differs from visible answers`);
  }
  if (/^\/arcana\/(?:[1-9]|1\d|2[0-2])$/.test(path)) {
    assert.ok(doc.querySelector('main a[href="/karmic-tail"]'), `${path}: missing /karmic-tail contextual link`);
    assert.ok(doc.querySelector('main a[href="/"]'), `${path}: missing / contextual link`);
  }
  const destinations = new Set();
  navigation.set(path, destinations);
  for (const link of doc.querySelectorAll('a[href]')) {
    const target = new URL(link.getAttribute('href'), canonical);
    if (target.origin === origin && target.pathname !== '/api/pay/account' && target.pathname !== '/widgets/daily-arcana') {
      assert.ok(routes.has(target.pathname), `Unknown internal link: ${target.pathname}`);
      if (!target.search && !link.closest('[hidden], [aria-hidden="true"]')) destinations.add(target.pathname);
    }
  }
}

checkSitemap(await request('/sitemap.xml', 200, 'application/xml'));
const robots = robotsParser(`${origin}/robots.txt`, await request('/robots.txt', 200, 'text/plain'));
assert.ok(robots.getSitemaps().includes(`${origin}/sitemap.xml`), 'Missing sitemap in robots.txt');
const bots = ['Googlebot', 'OAI-SearchBot', 'PerplexityBot'];
for (const bot of bots) {
  for (const path of ['/llms.txt', '/llms-full.txt', '/pricing.md', '/sitemap.xml']) {
    assert.equal(robots.isAllowed(origin + path, bot), true, `${bot} blocked from ${path}`);
  }
  for (const path of ['/api/pay/account', '/vault/example', '/invite/example', '/?dob=example', '/compatibility?x=1&partner=example']) {
    assert.equal(robots.isAllowed(origin + path, bot), false, `Missing ${bot} exclusion: ${path}`);
  }
}
const llmsResponse = await fetchLocal('/llms.txt', 200, 'text/plain');
assert.match(llmsResponse.headers.get('content-type') ?? '', /^text\/plain;\s*charset=utf-8$/i);
assert.doesNotMatch(llmsResponse.headers.get('x-robots-tag') ?? '', /\b(noindex|none)\b/i);
const llms = new TextDecoder('utf-8', { fatal: true }).decode(await llmsResponse.arrayBuffer());
assert.match(llms, /^# ArcanaPair\s/);
const links = [...llms.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]);
for (const path of routes) {
  assert.ok(links.includes(origin + path), `Missing llms.txt link: ${path}`);
}
for (const link of links) {
  const { pathname } = new URL(link);
  assert.ok(link === origin + pathname && routes.has(pathname), `Invalid llms.txt URL: ${link}`);
}

const llmsFullResponse = await fetchLocal('/llms-full.txt', 200, 'text/plain');
assert.match(llmsFullResponse.headers.get('content-type') ?? '', /^text\/plain;\s*charset=utf-8$/i);
assert.doesNotMatch(llmsFullResponse.headers.get('x-robots-tag') ?? '', /\b(noindex|none)\b/i);
const llmsFull = new TextDecoder('utf-8', { fatal: true }).decode(await llmsFullResponse.arrayBuffer());
assert.ok(Buffer.byteLength(llmsFull, 'utf8') >= 400, 'llms-full.txt is unexpectedly thin');
assert.match(llmsFull, /^# ArcanaPair\b/);
for (const requiredToken of [
  '@jamiehubuilds',
  'https://www.pinterest.com/jamiehubuilds/',
  'https://hlongstudio.hashnode.dev/',
  'https://arcanapair.com/matrix-destiny-alternative/',
  'https://arcanapair.com/destiny-matrix-money-line-calculator/',
  'https://arcanapair.com/destiny-matrix-vs-four-pillars/',
  'https://arcanapair.com/karmic-tail/9-9-18/',
  'https://arcanapair.com/karmic-tail/18-9-9/',
  'https://arcanapair.com/karmic-tail/18-6-6/',
  'https://arcanapair.com/karmic-tail/9-21-12/',
  'https://arcanapair.com/karmic-tail/15-20-5/',
  'https://arcanapair.com/karmic-tail/6-17-11/',
  '$9.99',
  '$19.99',
  '$29.99',
  'reflection only',
]) {
  assert.ok(llmsFull.includes(requiredToken), `llms-full.txt missing required token: ${requiredToken}`);
}
assert.ok(!llmsFull.toLowerCase().includes('hlongwebstudio'), 'llms-full.txt must not use legacy /hlongwebstudio/ handle');

const pricingMdResponse = await fetchLocal('/pricing.md', 200, 'text/markdown');
assert.match(pricingMdResponse.headers.get('content-type') ?? '', /^text\/markdown;\s*charset=utf-8$/i);
assert.doesNotMatch(pricingMdResponse.headers.get('x-robots-tag') ?? '', /\b(noindex|none)\b/i);
const pricingMd = new TextDecoder('utf-8', { fatal: true }).decode(await pricingMdResponse.arrayBuffer());
assert.match(pricingMd, /^# Pricing\b/);
for (const requiredToken of [
  '$9.99',
  '$19.99',
  '$29.99',
  'reflection only',
  '@jamiehubuilds',
  'https://www.pinterest.com/jamiehubuilds/',
]) {
  assert.ok(pricingMd.includes(requiredToken), `pricing.md missing required token: ${requiredToken}`);
}
assert.ok(!pricingMd.includes('$4.99'), 'pricing.md must not include red-line $4.99');
assert.ok(!pricingMd.toLowerCase().includes('hlongwebstudio'), 'pricing.md must not use legacy /hlongwebstudio/ handle');

const redirect = await fetchLocal('/vs-costar', 308, 'text/html');
assert.equal(redirect.headers.get('location'), '/vs-costar/', 'Wrong comparison redirect');
await redirect.body?.cancel();
for (const [fromPath, toPath] of [
  ['/destiny-matrix-vs-four-pillars', '/destiny-matrix-vs-four-pillars/'],
  ['/matrix-destiny-alternative', '/matrix-destiny-alternative/'],
  ['/vs-thematrixofdestiny', '/vs-thematrixofdestiny/'],
  ['/destiny-matrix-love-line-calculator', '/destiny-matrix-love-line-calculator/'],
  ['/karmic-tail/9-9-18', '/karmic-tail/9-9-18/'],
  ['/es/compatibilidad', '/es/compatibilidad/'],
  ['/pt/compatibilidade', '/pt/compatibilidade/'],
  ['/es/cola-karmica', '/es/cola-karmica/'],
  ['/pt/cauda-carmica', '/pt/cauda-carmica/'],
  ['/es/linea-del-dinero', '/es/linea-del-dinero/'],
  ['/pt/linha-do-dinheiro', '/pt/linha-do-dinheiro/'],
]) {
  const dirRedirect = await fetchLocal(fromPath, 308, 'text/html');
  assert.equal(dirRedirect.headers.get('location'), toPath, `Wrong redirect for ${fromPath}`);
  await dirRedirect.body?.cancel();
}
const activeIndexNow = await request('/6d1b9e3a7c5f0824e1a9d3b7c2f5806c.txt', 200, 'text/plain');
assert.equal(activeIndexNow.trim(), '6d1b9e3a7c5f0824e1a9d3b7c2f5806c', 'Active IndexNow key mismatch');
const compatIndexNow = await request('/indexnow-key.txt', 200, 'text/plain');
assert.equal(compatIndexNow.trim(), '6d1b9e3a7c5f0824e1a9d3b7c2f5806c', 'IndexNow key compatibility file mismatch');
// Keep the real Pages Functions router in the test, not a static preview with a mock 404.
const plan = await fetchLocal('/api/pay/plan', 200, 'application/json');
assert.match(plan.headers.get('content-type') ?? '', /^application\/json\b/);
assert.match(plan.headers.get('cache-control') ?? '', /\bno-store\b/i);
await plan.body?.cancel();

// Script execution and subresource loading are off: check what a no-JS reader receives.
for (const path of routes) {
  for (const bot of bots) {
    assert.equal(robots.isAllowed(origin + path, bot), true, `${bot} blocked from ${path}`);
  }
  const { window } = new JSDOM(await request(path));
  try {
    checkPage(path, window.document);
  } catch (error) {
    console.error(`SEO regression on ${path}`);
    throw error;
  } finally {
    window.close();
  }
}
for (const hub of ['/', '/compatibility']) {
  const reachable = new Set([hub, ...navigation.get(hub)]);
  for (const next of navigation.get(hub)) {
    for (const target of navigation.get(next)) reachable.add(target);
  }
  for (const path of routes) {
    assert.ok(path === hub || navigation.get(path).has(hub), `${path}: missing link to ${hub}`);
    assert.ok(reachable.has(path), `${path}: more than two clicks from ${hub}`);
  }
}
const missing = `/seo-missing-${randomUUID()}`;
const probes = [missing, `${missing}/deep/`, '/arcana/0', '/arcana/23', `/vs-costar${missing}`];
for (const path of probes) {
  const { window } = new JSDOM(await request(path, 404));
  const doc = window.document;
  assert.match(one(doc, 'meta[name="robots"]').content, /\bnoindex\b/i, path);
  assert.ok(!doc.querySelector('link[rel="canonical"], #root, script[type="module"]'), `${path}: unexpected SPA fallback`);
  window.close();
}
console.log(`SEO gate passed: ${routes.size} canonical pages, ${probes.length} real 404s, sitemap, robots, llms.txt, llms-full.txt and pricing.md`);
