// The error document itself must not be indexed as a successful page.
export async function onRequest({ request, env }) {
  // Fetch the canonical error asset, not the slash variant's redirect.
  const page = await env.ASSETS.fetch(new URL('/404', request.url));
  const headers = new Headers(page.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Cache-Control', 'no-store');
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers });
}
