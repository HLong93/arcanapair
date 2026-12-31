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
  ['/2027-forecast/', 'SoftwareApplication'], ['/compatibility', 'WebApplication'],
  ['/vs-costar/', 'Article'], ['/for-couples/', 'WebPage'], ['/help/', 'WebPage'],
  ['/destiny-matrix-love-line-calculator', 'SoftwareApplication'],
  ['/karmic-tail', 'SoftwareApplication'], ['/child-matrix', 'WebApplication'],
  ['/arcana', 'CollectionPage'], ['/sample-report', 'CreativeWork'],
  ['/methodology', 'TechArticle'], ['/legal', 'WebPage'],
  ...Array.from({ length: 22 }, (_, i) => [`/arcana/${i + 1}`, 'Article']),
]);
const routes = new Set(primaryTypes.keys());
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
  if (path === '/vs-costar/') checkComparison(doc, schemas, heading, primary[0]);
  const loveLine = '/destiny-matrix-love-line-calculator';
  if (path === '/') {
    assert.ok(doc.querySelector(`main a[href="${loveLine}"]`), 'Missing personal chart love line link');
    assert.ok(doc.querySelector(`footer a[href="${loveLine}"]`), 'Missing footer love line link');
  }
  if (path === loveLine) {
    assert.equal(doc.documentElement.lang, 'en');
    assert.match(heading, /love line/i);
    assert.match(title, /Destiny Matrix Love Line Calculator/i);
    assert.ok(doc.querySelector('main input'), 'Missing prerendered love line date input');
    assert.ok(!doc.querySelector('link[rel="alternate"][hreflang]'), 'Unexpected love line translations');
  }
  for (const link of doc.querySelectorAll('a[href]')) {
    const target = new URL(link.getAttribute('href'), canonical);
    if (target.origin === origin && target.pathname !== '/api/pay/account' && target.pathname !== '/widgets/daily-arcana') {
      assert.ok(routes.has(target.pathname), `Unknown internal link: ${target.pathname}`);
    }
  }
}

checkSitemap(await request('/sitemap.xml', 200, 'application/xml'));
const robots = robotsParser(`${origin}/robots.txt`, await request('/robots.txt', 200, 'text/plain'));
assert.ok(robots.getSitemaps().includes(`${origin}/sitemap.xml`), 'Missing sitemap in robots.txt');
const bots = ['Googlebot', 'OAI-SearchBot', 'PerplexityBot'];
for (const bot of bots) {
  for (const path of ['/llms.txt', '/sitemap.xml']) assert.equal(robots.isAllowed(origin + path, bot), true, `${bot} blocked from ${path}`);
  for (const path of ['/api/pay/account', '/vault/example', '/invite/example', '/?dob=example', '/compatibility?x=1&partner=example']) {
    assert.equal(robots.isAllowed(origin + path, bot), false, `Missing ${bot} exclusion: ${path}`);
  }
}
const llms = await request('/llms.txt', 200, 'text/plain');
assert.match(llms, /^# ArcanaPair\s/);
const links = [...llms.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]);
for (const path of ['/compatibility', '/vs-costar/', '/methodology', '/legal']) {
  assert.ok(links.includes(origin + path), `Missing llms.txt link: ${path}`);
}
for (const link of links) {
  const { pathname } = new URL(link);
  assert.ok(link === origin + pathname && routes.has(pathname), `Invalid llms.txt URL: ${link}`);
}

const redirect = await fetchLocal('/vs-costar', 308, 'text/html');
assert.equal(redirect.headers.get('location'), '/vs-costar/', 'Wrong comparison redirect');
await redirect.body?.cancel();
const loveLinePath = '/destiny-matrix-love-line-calculator';
const loveLineRedirect = await fetchLocal(`${loveLinePath}/`, 308, 'text/html');
assert.equal(loveLineRedirect.headers.get('location'), loveLinePath, 'Wrong love line redirect');
await loveLineRedirect.body?.cancel();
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
const missing = `/seo-missing-${randomUUID()}`;
const probes = [missing, `${missing}/deep/`, '/arcana/0', '/arcana/23', `/vs-costar${missing}`];
for (const path of probes) {
  const { window } = new JSDOM(await request(path, 404));
  const doc = window.document;
  assert.match(one(doc, 'meta[name="robots"]').content, /\bnoindex\b/i, path);
  assert.ok(!doc.querySelector('link[rel="canonical"], #root, script[type="module"]'), `${path}: unexpected SPA fallback`);
  window.close();
}
console.log(`SEO gate passed: ${routes.size} canonical pages, ${probes.length} real 404s, sitemap, robots and llms.txt`);
