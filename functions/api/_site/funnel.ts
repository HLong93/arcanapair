import { rateLimited, readBody } from './events';

type Context = Parameters<typeof import('./events').onRequestPost>[0];

function validHit(value: unknown): value is { v: 1; event: string; surface: string; cta_kind?: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const { v, event, surface, cta_kind } = value as Record<string, unknown>;
  const click = event === 'paywall_cta_click';
  if (v !== 1 || Object.keys(value).length !== (click ? 4 : 3)) return false;
  if (event === 'sample_demo_click') return surface === 'tool';
  if (surface !== 'result' && surface !== 'page' && surface !== 'panel') return false;
  if (!click) return event === 'paywall_impression';
  return cta_kind === (surface === 'panel' ? 'buy_cta_click' : 'nav_pricing_click');
}

const reply = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequest({ request, env }: Context): Promise<Response> {
  const { headers } = request;
  if (request.method !== 'POST') return reply(405);
  const url = new URL(request.url);
  if (url.origin !== 'https://arcanapair.com' || url.search || headers.get('Origin') !== url.origin ||
      headers.get('Sec-GPC') === '1' || /^(1|yes)$/i.test(headers.get('DNT') || '') ||
      headers.has('x-shipsite-probe') || headers.has('x-shipsite-qa-visit')) return reply(403);
  if (rateLimited(headers, false)) return reply(429);
  if (headers.get('Content-Type')?.split(';')[0] !== 'text/plain') return reply(415);
  if (Number(headers.get('Content-Length')) > 256) return reply(413);
  let hit: unknown;
  try { hit = await readBody(request, 256); } catch { return reply(400); }
  if (!validHit(hit)) return reply(400);
  if (!env.DB) return reply(503);
  try {
    const result = await env.DB.prepare(`
      INSERT INTO ap_funnel_daily(day, release, event, surface, cta_kind, hits)
      VALUES(date('now', '+8 hours'), 'ap_v1', ?, ?, ?, 1)
      ON CONFLICT DO UPDATE SET hits = hits + 1
    `).bind(hit.event, hit.surface, hit.cta_kind ?? '').run();
    return reply(result.success ? 204 : 503);
  } catch { return reply(503); }
}
