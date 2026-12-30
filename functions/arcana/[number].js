// Pages' static 404 disables SPA fallback. Keep the legacy zero-padded
// aliases without treating arbitrary /arcana/* paths as a chart.
export function onRequest({ request, next }) {
  const { pathname, search } = new URL(request.url);
  const alias = /^\/arcana\/0+([1-9]|1\d|2[0-2])\/?$/.exec(pathname);
  if (!alias || !['GET', 'HEAD'].includes(request.method)) return next();
  return new Response(null, { status: 308, headers: {
    Location: `/arcana/${alias[1]}${search}`,
    'Cache-Control': 'private, no-store',
  } });
}
