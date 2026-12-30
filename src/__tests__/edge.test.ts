import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHandler } from '../../edge/routes';

const origin = 'https://arcanapair.com';
const asset = '/assets/index-ABCDEFGH.js';
const handler = createHandler({ pages: { '/': 'v1', '/arcana/1': 'v2', '/arcana/22': 'v3' }, assets: [asset] });
function documentResponse(headers: Record<string, string> = {}, status = 200) {
  return new Response('guest', { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...headers } });
}

function setup() {
  const entries = new Map<string, Response>();
  const cache = {
    match: vi.fn(async (key: string) => entries.get(key)?.clone()),
    put: vi.fn(async (key: string, response: Response) => { entries.set(key, response); }),
  };
  const open = vi.fn(async () => cache);
  vi.stubGlobal('caches', { open });
  const next = vi.fn(async () => documentResponse());
  const fetch = (path: string, init: RequestInit = {}, serve = handler) => serve({
    request: new Request(new URL(path, origin), init), next, waitUntil: vi.fn(),
  });
  return { cache, open, next, fetch };
}

afterEach(() => vi.unstubAllGlobals());

describe('Pages route and cache boundaries', () => {
  it('isolates cached pages by path and revision and revalidates in browsers', async () => {
    const { fetch, next, cache } = setup();
    const miss = await fetch('/');
    expect(miss.headers.get('X-ArcanaPair-Cache')).toBe('MISS');
    expect(miss.headers.get('Cache-Control')).toContain('must-revalidate');
    expect(miss.headers.get('Vary')).toContain('Cookie, Authorization');
    expect(cache.put.mock.calls[0][1].headers.get('Cache-Control')).toBe('public, max-age=300');
    const hit = await fetch('/');
    expect(hit.headers.get('X-ArcanaPair-Cache')).toBe('HIT');
    expect(await hit.text()).toBe('guest');
    expect(next).toHaveBeenCalledTimes(1);
    await fetch('/arcana/1');
    await fetch('/', {}, createHandler({ pages: { '/': 'new' }, assets: [] }));
    expect(next).toHaveBeenCalledTimes(3);
  });

  it('bypasses warm entries for state, checkout returns, queries, ranges, other hosts and writes', async () => {
    const { fetch, next, open } = setup();
    await fetch('/');
    open.mockClear();
    const cases: [string, RequestInit][] = [
      ['/?waffo=return', {}], ['/?utm_source=example', {}], ['https://preview.example/', {}],
      ['/', { method: 'POST' }], ['/', { method: 'OPTIONS' }],
    ];
    for (const name of ['Cookie', 'Authorization', 'Range', 'X-Checkout-Ref', 'CF-Access-Jwt-Assertion', 'Upgrade']) {
      cases.push(['/', { headers: { [name]: 'fixture' } }]);
    }
    for (const [path, init] of cases) {
      next.mockResolvedValueOnce(new Response('uncached'));
      const response = await fetch(path, init);
      expect(response.headers.get('Cache-Control')).toBe('private, no-store');
      expect(await response.text()).toBe('uncached');
    }
    expect(open).not.toHaveBeenCalled();
  });

  it('never shares account, event, order, checkout or metrics responses even with a bad manifest', async () => {
    const { fetch, open } = setup();
    for (const path of ['/api/pay/plan', '/api/pay/webhook', '/api/_site/events', '/api/_site/funnel', '/metrics/healthy',
      '/orders/1', '/account', '/auth/callback', '/checkout', '/pay', '/billing', '/login']) {
      const serve = createHandler({ pages: { [path]: 'bad' }, assets: [] });
      const r = await fetch(path, {}, serve);
      expect(r.headers.get('Cache-Control')).toBe('private, no-store');
    }
    expect(open).not.toHaveBeenCalled();
  });

  it('preserves Set-Cookie and rejects unsafe upstream responses, redirects and errors', async () => {
    const { fetch, next, cache } = setup();
    for (const upstream of [documentResponse({ 'Set-Cookie': 'fixture=1; Secure' }),
      documentResponse({ Vary: 'Cookie' }), documentResponse({ Vary: '*' }), documentResponse({ Vary: 'Authorization' }),
      documentResponse({ 'Cache-Control': 'private' }), documentResponse({ 'CDN-Cache-Control': 'no-store' }),
      documentResponse({ 'Content-Type': 'application/json' }), documentResponse({}, 302), documentResponse({}, 500)]) {
      next.mockResolvedValueOnce(upstream);
      const r = await fetch('/');
      expect(r.status).toBe(upstream.status);
      expect(r.headers.get('Set-Cookie')).toBe(upstream.headers.get('Set-Cookie'));
      expect(r.headers.get('Cache-Control')).toBe('private, no-store');
    }
    expect(cache.put).not.toHaveBeenCalled();
  });

  it('only marks known fingerprinted assets immutable for anonymous 200s of the right type', async () => {
    const { fetch, next, open } = setup();
    const js = () => new Response('script', { headers: { 'Content-Type': 'application/javascript' } });
    next.mockResolvedValueOnce(js());
    expect((await fetch(asset)).headers.get('Cache-Control')).toContain('immutable');
    for (const path of [asset + '?v=1', '/assets/other-ABCDEFGH.js', '/indexnow-key.txt']) {
      next.mockResolvedValueOnce(js());
      expect((await fetch(path)).headers.get('Cache-Control')).toContain('no-store');
    }
    next.mockResolvedValueOnce(js());
    expect((await fetch(asset, { headers: { Cookie: 'fixture' } })).headers.get('Cache-Control')).toContain('no-store');
    expect((await fetch(asset)).headers.get('Cache-Control')).toContain('no-store');
    expect(open).not.toHaveBeenCalled();
  });

  it('normalizes only real aliases, fails closed on missing documents and survives a cache outage', async () => {
    const { fetch, next, open } = setup();
    const alias = await fetch('/arcana/00022///?from=link');
    expect(alias.status).toBe(308);
    expect(alias.headers.get('Location')).toBe('/arcana/22?from=link');
    expect(alias.headers.get('Cache-Control')).toContain('no-store');
    expect(next).not.toHaveBeenCalled();
    const dirServe = createHandler({ pages: { '/': 'v1', '/2027-forecast/': 'v4' }, assets: [] });
    const dirAlias = await fetch('/2027-forecast?ref=nav', {}, dirServe);
    expect(dirAlias.status).toBe(308);
    expect(dirAlias.headers.get('Location')).toBe('/2027-forecast/?ref=nav');
    expect(dirAlias.headers.get('Cache-Control')).toContain('no-store');
    const dirHit = await fetch('/2027-forecast/', {}, dirServe);
    expect(dirHit.status).toBe(200);
    for (const path of ['/arcana/00', '/arcana/023', '/arcana/1/missing', '/missing']) {
      next.mockResolvedValueOnce(documentResponse({}, 404));
      const r = await fetch(path);
      expect(r.status).toBe(404);
      expect(r.headers.get('X-Robots-Tag')).toContain('noindex');
    }
    next.mockResolvedValueOnce(documentResponse({}, 404));
    expect((await fetch('/arcana/1')).status).toBe(503);
    open.mockRejectedValueOnce(new Error('offline'));
    expect((await fetch('/')).status).toBe(200);
  });

  it('passes static brand SVG and press PNG assets through with HTTP 200 and intact MIME types', async () => {
    const { fetch, next, open } = setup();
    next.mockResolvedValueOnce(
      new Response('<svg></svg>', { status: 200, headers: { 'Content-Type': 'image/svg+xml' } }),
    );
    const logo = await fetch('/brand/logo.svg');
    expect(logo.status).toBe(200);
    expect(logo.headers.get('Content-Type')).toBe('image/svg+xml');

    next.mockResolvedValueOnce(
      new Response(new Uint8Array([137, 80, 78, 71]), { status: 200, headers: { 'Content-Type': 'image/png' } }),
    );
    const shot = await fetch('/press/arcanapair-home.png');
    expect(shot.status).toBe(200);
    expect(shot.headers.get('Content-Type')).toBe('image/png');
    expect(open).not.toHaveBeenCalled();
  });
});
