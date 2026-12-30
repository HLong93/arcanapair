interface Manifest {
  pages: Record<string, string>;
  assets: string[];
}

interface Context {
  request: Request;
  next(): Promise<Response>;
  waitUntil(task: Promise<unknown>): void;
}

const noStore = 'private, no-store';
const reserved = /^\/(?:api|metrics|auth|login|account|orders?|checkout|pay|billing|webhooks?)(?:\/|$)/i;
const html = /^text\/html\b/i;
const bypassHeaders = [
  'Cookie', 'Authorization', 'Proxy-Authorization', 'CF-Access-Jwt-Assertion', 'X-Checkout-Ref',
  'Range', 'Upgrade', 'If-Match', 'If-None-Match', 'If-Modified-Since', 'If-Unmodified-Since',
];

function anonymousRead(request: Request, url: URL) {
  return (url.origin === 'https://arcanapair.com' || ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))
    && (request.method === 'GET' || request.method === 'HEAD') && !url.search
    && !bypassHeaders.some(name => request.headers.has(name))
    && !/no-cache|no-store|max-age\s*=\s*0/i.test(request.headers.get('Cache-Control') ?? '')
    && !request.headers.has('Pragma');
}

function shareable(response: Response, type: RegExp) {
  const h = response.headers;
  return response.status === 200 && type.test(h.get('Content-Type') ?? '')
    && !h.has('Set-Cookie') && !h.has('Content-Range')
    && !['Cache-Control', 'CDN-Cache-Control', 'Cloudflare-CDN-Cache-Control'].some(name =>
      /private|no-store|no-cache/i.test(h.get(name) ?? ''))
    && (h.get('Vary') ?? '').split(',').every(v => /^(?:accept-encoding)?$/i.test(v.trim()));
}

function preventStorage(response: Response) {
  response.headers.set('Cache-Control', noStore);
  response.headers.delete('Cloudflare-CDN-Cache-Control');
  response.headers.delete('CDN-Cache-Control');
  if (response.status === 404 && !response.headers.has('X-Robots-Tag')) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }
  return response;
}

export function createHandler({ pages, assets }: Manifest) {
  const versioned = new Set(assets);
  return async function onRequest({ request, next, waitUntil }: Context) {
    const url = new URL(request.url);
    const path = url.pathname;
    // Never consult the cache for these namespaces, even if the manifest regresses.
    if (reserved.test(path)) {
      const upstream = await next();
      return preventStorage(new Response(upstream.body, upstream));
    }
    const read = request.method === 'GET' || request.method === 'HEAD';
    const clean = path.replace(/\/+$/, '');
    const match = /^\/arcana\/0+([1-9]|1\d|2[0-2])$/.exec(clean);
    const dir = clean ? clean + '/' : '/';
    const target = match ? '/arcana/' + match[1] : Object.hasOwn(pages, dir) ? dir : clean;
    if (read && path !== target && Object.hasOwn(pages, target)) {
      return new Response(null, { status: 308, headers: { Location: target + url.search, 'Cache-Control': noStore } });
    }

    // The manifest is a cache allowlist, not a router. API, payment, metrics,
    // verification files and future routes always keep their own Pages handlers.
    const revision = pages[path];
    const eligible = anonymousRead(request, url);
    const key = eligible && revision && request.method === 'GET' ? `${url.origin}${path}?html=${revision}` : null;
    let cache: Cache | undefined;
    if (key) {
      try {
        cache = await caches.open('arcanapair-html-v1');
        const hit = await cache.match(key);
        if (hit && shareable(hit, html)) return browserResponse(new Response(hit.body, hit), 'HIT');
      } catch { /* A cache outage must not take down Pages. */ }
    }

    const upstream = await next();
    const response = new Response(upstream.body, upstream);
    if (read && path === '/404' && response.status === 200) {
      return preventStorage(new Response(response.body, { status: 404, headers: response.headers }));
    }
    if (read && revision && response.status === 404) {
      return new Response(request.method === 'HEAD' ? null : 'Page temporarily unavailable', {
        status: 503, headers: { 'Cache-Control': noStore, 'Retry-After': '60' },
      });
    }
    if (!eligible) return preventStorage(response);
    if (revision && shareable(response, html)) {
      if (key && cache) {
        const entry = response.clone();
        entry.headers.set('Cache-Control', 'public, max-age=300');
        waitUntil(cache.put(key, entry).catch(() => undefined));
      }
      return browserResponse(response, key ? 'MISS' : 'BYPASS');
    }
    if (versioned.has(path) && shareable(response, path.endsWith('.css')
      ? /^text\/css\b/i : /^(?:text|application)\/javascript\b/i)) {
      response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      response.headers.append('Vary', 'Cookie, Authorization');
      return response;
    }
    return preventStorage(response);
  };
}

// Only the isolated Cache API copy has a positive HTML TTL. Other caches must
// revalidate, and a browser that acquires a session must not reuse the guest entry.
function browserResponse(response: Response, state: string) {
  response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  response.headers.append('Vary', 'Cookie, Authorization');
  response.headers.set('X-ArcanaPair-Cache', state);
  return response;
}
