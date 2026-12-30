interface EventDatabase {
  prepare(sql: string): {
    bind(...values: string[]): {
      run(): Promise<{ success: boolean }>;
    };
  };
}

interface EventContext {
  request: Request;
  env: {
    DB?: EventDatabase;
    SHIPSITE_VERSION_ID?: string;
    CF_PAGES_COMMIT_SHA?: string;
  };
}

const VERSION_MARKER = /^ver_[a-zA-Z0-9_.-]{1,76}$/;

function envVersionId(env: EventContext['env']): string | undefined {
  const explicit = env.SHIPSITE_VERSION_ID?.trim();
  if (explicit && VERSION_MARKER.test(explicit)) return explicit;
  const sha = env.CF_PAGES_COMMIT_SHA?.trim();
  if (sha && /^[0-9a-f]{7,40}$/i.test(sha)) {
    return `ver_ap_${sha.slice(0, 12).toLowerCase()}`;
  }
  return undefined;
}

type Scalar = string | number | boolean;

// Funnel measurements use a separate strict aggregate endpoint, never this legacy bridge.
const RESERVED = new Set([
  'sample_demo_click', 'paywall_impression', 'paywall_cta_click', 'nav_pricing_click',
  'buy_cta_click', 'checkout_redirect', 'purchase_confirmed',
  'purchase', 'refund', 'paid_task', 'checkout_started', 'checkout_completed',
  'checkout_expired', 'payment_failed', 'checkout_error',
]);
const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;
const SHORT_CODE = /^[a-zA-Z0-9][a-zA-Z0-9_.:+,-]{0,79}$/;
const MOMENTS = new Set(['wait', 'limit', 'result', 'export', 'return', 'page']);
const CODE_PROPS = new Set([
  'site_version_id', 'reason', 'where', 'offer_id', 'offer', 'variant',
  'plan_id', 'plan', 'product', 'capability', 'operation', 'format', 'fmt',
  'lane', 'outcome', 'next', 'use', 'placement', 'source', 'type', 'mode',
]);
const ENTRANCE_PROPS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']);
const NUMBER_PROPS = new Set(['ms', 'dur_s', 'kbps', 'duration', 'count', 'size', 'width', 'height']);
const MAX_BODY_BYTES = 8192;
const WINDOW_MS = 60_000;
const MAX_VISITORS = 4096;
const visitors = new Map<string, { expires: number; count: number }>();

// A bounded, isolate-local burst limit. Visitor keys are never written to D1.
export function rateLimited(headers: Headers, allowQA = true): boolean {
  const qa = allowQA && headers.get('x-shipsite-qa-visit');
  const key = qa ? `qa:${qa.slice(0, 128)}` : `ip:${headers.get('cf-connecting-ip') ?? 'unknown'}`;
  const now = Date.now();
  const current = visitors.get(key);
  if (current && current.expires > now) {
    current.count += 1;
    return current.count > 120;
  }

  visitors.delete(key);
  if (visitors.size >= MAX_VISITORS) {
    const oldest = visitors.keys().next().value;
    if (oldest !== undefined) visitors.delete(oldest);
  }
  visitors.set(key, { expires: now + WINDOW_MS, count: 1 });
  return false;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanProps(name: string, input: Record<string, unknown>, headers: Headers): Record<string, Scalar> {
  // This site has no session measurement configuration. Aggregate events never
  // retain sid, attempt_id, checkout references, identities or arbitrary text.
  const props: Record<string, Scalar> = {};
  const entrance = name === 'page_view' && input.entrance === true;
  if (entrance) props.entrance = true;
  if (input.probe === 1 || input.probe === true || headers.get('x-shipsite-probe') === '1' || headers.has('x-shipsite-qa-visit')) {
    props.probe = 1;
  }
  if (typeof input.retry === 'boolean') props.retry = input.retry;

  for (const [key, value] of Object.entries(input)) {
    if (typeof value === 'number' && Number.isFinite(value) && NUMBER_PROPS.has(key)) {
      props[key] = value;
      continue;
    }
    if (typeof value !== 'string') continue;
    if (entrance && key === 'referrer' && value.length <= 253 && /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(value)) {
      props.referrer = value;
      continue;
    }
    if (!SHORT_CODE.test(value)) continue;
    if (key === 'moment' && MOMENTS.has(value)) props.moment = value;
    if (CODE_PROPS.has(key) || (entrance && ENTRANCE_PROPS.has(key))) props[key] = value;
  }
  return props;
}

function eventId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'evt_' + Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function error(status: number, code: string): Response {
  return Response.json({ error: code }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function readBody(request: Request, limit = MAX_BODY_BYTES): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    reader.releaseLock();
  }
}

// Never fall through to static HTML for unsupported event methods.
export function onRequest(): Response {
  return new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
}

export async function onRequestPost({ request, env }: EventContext): Promise<Response> {
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1' ||
      (request.headers.has('Origin') && request.headers.get('Origin') !== new URL(request.url).origin)) {
    return new Response(null, {status: 403, headers: {'Cache-Control':'no-store'}});
  }
  if (rateLimited(request.headers)) return error(429, 'rate_limited');
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return error(413, 'body_too_large');

  let body: unknown;
  try {
    body = await readBody(request);
  } catch {
    return error(400, 'invalid_json');
  }
  if (!isObject(body)) return error(400, 'invalid_event');
  const { name, path, props = {}, sid = '' } = body;
  if (typeof name !== 'string' || !EVENT_NAME.test(name) || RESERVED.has(name)) {
    return error(400, 'invalid_name');
  }
  if (typeof path !== 'string' || path.length > 512 || !path.startsWith('/') || path.startsWith('//') || /[?#\\\s\u0000-\u001f\u007f@]/.test(path)) {
    return error(400, 'invalid_path');
  }
  if (!isObject(props) || Object.keys(props).length > 32 || typeof sid !== 'string' || (sid !== '' && !/^[0-9a-f]{16}$/.test(sid))) {
    return error(400, 'invalid_event');
  }
  if (!env.DB) return error(503, 'storage_unavailable');

  const safeProps = cleanProps(name, props, request.headers);
  if (!safeProps.site_version_id) {
    const fallbackVersion = envVersionId(env);
    if (fallbackVersion) safeProps.site_version_id = fallbackVersion;
  }
  try {
    const result = await env.DB.prepare(
      'INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(eventId(), name, path, JSON.stringify(safeProps), new Date().toISOString(), '').run();
    if (!result.success) return error(503, 'storage_unavailable');
  } catch {
    return error(503, 'storage_unavailable');
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
