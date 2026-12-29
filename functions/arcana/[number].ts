// Pages' release artifact contains functions/ but not src/. Keep this narrow
// alias handler standalone; all canonical Arcana pages stay on the static path.
export function onRequest({ request, next }: { request: Request; next: () => Promise<Response> }) {
  const { pathname, search } = new URL(request.url);
  const alias = /^\/arcana\/0+(\d{1,2})\/?$/.exec(pathname);
  const number = Number(alias?.[1]);
  if (!['GET', 'HEAD'].includes(request.method) || !(number >= 1 && number <= 22)) return next();
  return new Response(null, {
    status: 308,
    headers: { Location: `/arcana/${number}${search}`, 'Cache-Control': 'private, no-store' },
  });
}
