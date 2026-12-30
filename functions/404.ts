// Pages uses 404.html for misses but would serve the file itself at /404 with 200.
export async function onRequest({ next }: { next: () => Promise<Response> }) {
  const response = await next();
  if (response.status !== 200) return response;
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex');
  return new Response(response.body, { status: 404, headers });
}
