// An iframe navigation can still carry existing domain cookies in browsers
// without credentialless support. Never forward request headers or query data
// to the static card, or relay cookies in its response.
export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const url = new URL(request.url);
  const path = '/embed/daily-arcana/';
  if (url.pathname !== path) {
    return new Response(null, { status: 308, headers: { Location: path } });
  }
  const asset = await env.ASSETS.fetch(new URL(path, url));
  const headers = new Headers(asset.headers);
  headers.delete('Set-Cookie');
  // Pages can combine the production hostname's script-src 'self' with
  // the frame policy. Select the stricter, self-contained policy only here.
  const policy = headers.get('Content-Security-Policy')?.split(',').map(p => p.trim())
    .find(p => p.startsWith("default-src 'none'; frame-ancestors *; sandbox allow-scripts;") &&
      p.includes("script-src 'sha256-") && p.includes("connect-src 'none'"));
  if (asset.status !== 200 || !policy) {
    return new Response('This reflection is unavailable.', {
      status: 503, headers: { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex' },
    });
  }
  headers.set('Content-Security-Policy', policy);
  headers.delete('X-Frame-Options');
  return new Response(request.method === 'HEAD' ? null : asset.body, { headers });
}
