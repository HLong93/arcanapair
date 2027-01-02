// Run after npm run build, against local `wrangler pages dev dist --port 8788` only.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const base = 'http://127.0.0.1:8788';
const { pages, assets } = JSON.parse(await readFile('edge/manifest.json', 'utf8'));
const paths = [...(await readFile('dist/sitemap.xml', 'utf8')).matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(m => new URL(m[1]).pathname);
assert.equal(paths.length, 31);
assert.deepEqual(Object.keys(pages), paths);

async function check(path, status, init = {}) {
  const res = await fetch(base + path, { ...init, redirect: 'manual', signal: AbortSignal.timeout(5000) });
  assert.equal(res.status, status, `${init.method ?? 'GET'} ${path}: ${res.status} instead of ${status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (init.method === 'HEAD') assert.equal(bytes.length, 0, path);
  return { headers: res.headers, bytes };
}
function privateResponse({ headers }) {
  assert.equal(headers.get('Cache-Control'), 'private, no-store');
  assert.equal(headers.get('X-ArcanaPair-Cache'), null);
}

for (const path of paths) {
  const file = `dist${path}${path.endsWith('/') ? 'index' : ''}.html`;
  const { bytes, headers } = await check(path, 200);
  assert.ok(bytes.equals(await readFile(file)), path + ' body differs from the prerender');
  assert.ok(bytes.includes(`rel="canonical" href="https://arcanapair.com${path}"`), path);
  assert.match(headers.get('Cache-Control'), /must-revalidate/);
  await check(path, 200, { method: 'HEAD' });
  if (path !== '/') {
    const alt = path.endsWith('/') ? path.slice(0, -1) : path + '/';
    const slash = await check(alt, 308);
    assert.equal(slash.headers.get('Location'), path);
    privateResponse(slash);
  }
}
console.log(`${paths.length} canonical GET + HEAD, byte equality, canonical links and ${paths.length - 1} slash redirects passed`);
for (let i = 1; i <= 22; i++) {
  const target = `/arcana/${i}?source=fixture`;
  const alias = await check(`/arcana/000${i}/?source=fixture`, 308);
  assert.equal(alias.headers.get('Location'), target);
  privateResponse(alias);
  const page = await check(target, 200);
  privateResponse(page);
  assert.ok(page.bytes.includes(`rel="canonical" href="https://arcanapair.com/arcana/${i}"`));
}
console.log('22 numeric aliases passed (308 with query, then 200)');

const misses = ['/seo-check-f75f3b887f00', '/does-not-exist', '/arcana/0', '/arcana/023', '/arcana/23',
  '/arcana/invalid', '/arcana/1/missing', '/legal/missing', '/assets/missing.js', '/missing.css', '/404'];
for (const path of misses) {
  for (const method of ['GET', 'HEAD']) {
    const result = await check(path, 404, { method });
    privateResponse(result);
    assert.match(result.headers.get('X-Robots-Tag'), /noindex/);
    if (method === 'GET') assert.ok(result.bytes.equals(await readFile('dist/404.html')), path);
  }
}
console.log(`${misses.length} misses / error page GET + HEAD: 404, noindex, no-store`);
for (const path of assets) {
  const res = await check(path, 200);
  assert.match(res.headers.get('Cache-Control'), /31536000, immutable/);
  assert.ok(res.bytes.equals(await readFile('dist' + path)), path);
}
const files = ['6d1b9e3a7c5f0824e1a9d3b7c2f5806c.txt', 'indexnow-key.txt', 'BingSiteAuth.xml', 'robots.txt', 'sitemap.xml', 'favicon.svg', 'og-cover.svg',
  'count-visit.js', 'clarity-consent.js'];
for (const file of files) {
  const result = await check('/' + file, 200);
  assert.ok(result.bytes.equals(await readFile('public/' + file)), file);
  if (file === '6d1b9e3a7c5f0824e1a9d3b7c2f5806c.txt' || file === 'indexnow-key.txt') {
    assert.match(result.headers.get('Content-Type'), /^text\/plain/);
    assert.equal(result.bytes.toString().trim(), '6d1b9e3a7c5f0824e1a9d3b7c2f5806c', 'Invalid IndexNow key');
    privateResponse(result);
  }
}
console.log(`${assets.length} immutable assets + ${files.length} public files passed`);

for (const path of ['/', '/compatibility', '/arcana/1']) {
  let hit;
  for (let i = 0; i < 5; i++) {
    hit = await check(path, 200);
    if (hit.headers.get('X-ArcanaPair-Cache') === 'HIT') break;
    await sleep(100);
  }
  assert.equal(hit.headers.get('X-ArcanaPair-Cache'), 'HIT', path);
  for (const headers of [{ Cookie: 'fixture=1' }, { Authorization: 'Bearer fixture' }, { 'X-Checkout-Ref': 'fixture' }]) {
    privateResponse(await check(path, 200, { headers }));
    privateResponse(await check(assets[0], 200, { headers }));
  }
}
privateResponse(await check('/?waffo=return', 200));
console.log('Local Cache API HIT on 3 pages; cookie, auth, receipt and payment return bypass passed');

// No live credentials, analytics delivery, D1 writes, or provider calls.
for (const [path, status] of [['/api/pay/plan', 200], ['/api/pay/status', 200], ['/api/pay/checkout', 405],
  ['/api/pay/webhook', 405], ['/api/pay/use', 405], ['/api/pay/account', 503], ['/api/pay/privacy', 503],
  ['/api/pay/missing', 404], ['/api/pay/nested/plan', 404], ['/api/_site/events', 405], ['/metrics/healthy', 404]]) {
  const result = await check(path, status);
  privateResponse(result);
  if (path.startsWith('/api/pay/')) assert.match(result.headers.get('Content-Type'), /^application\/json/);
}
for (const [route, status] of [['checkout', 401], ['login', 503], ['logout', 503], ['webhook', 503], ['use', 503]]) {
  privateResponse(await check('/api/pay/' + route, status, {
    method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}',
  }));
}
privateResponse(await check('/api/_site/events', 403, { method: 'POST', headers: { DNT: '1' } }));
privateResponse(await check('/api/_site/events', 400, { method: 'POST', body: '{}' }));
console.log('Payment, account, events and metrics: local setup, method and privacy guards passed; all private, no-store');
