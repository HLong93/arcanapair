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
    SHIPSITE_ENVIRONMENT?: string;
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

// HLO-1439: Strict 6-event pricing micro-funnel + 1-tap exit hesitation survey whitelist.
export const PRICING_MICROSCOPE_EVENTS = new Set([
  'pricing_view',
  'sample_open',
  'checkout_click',
  'auth_wall_hit',
  'waffo_redirect',
  'pricing_exit_survey',
]);

export const EXIT_SURVEY_REASONS = new Set([
  'too_expensive',
  'want_sample',
  'no_google_login',
  'one_time_only',
  'just_browsing',
]);

export const AUTH_WALL_REASONS = new Set([
  'google_sign_in_redirect',
  'sign_in_required',
  'sign_in_prompt',
  'sign_in_cancelled',
  'sign_in_failed',
  'session_expired',
  'google_script_error',
]);

export const MICROSCOPE_SKUS = new Set(['personal', 'couples', 'family']);

export const MICROSCOPE_SURFACES = new Set([
  'pricing_page',
  'editions_vitrine',
  'dossier_preview',
  'checkout_modal',
  'karmic_bridge',
  'money_line_bridge',
  'child_pass',
  'soul_mirror',
  'footer_pricing',
  'sample_report',
  'account_checkout',
]);

export const MICROSCOPE_SOURCES = new Set([
  'pricing_page',
  'home_editions',
  'compatibility_preview',
  'forecast_preview',
  'karmic_tail',
  'money_line',
  'child_matrix',
  'soul_mirror_couples',
  'soul_mirror_personal',
  'checkout_modal',
  'footer_pricing',
  'exit_bubble',
  'sample_cta',
  'account_checkout',
]);

export const MICROSCOPE_PROVIDERS = new Set(['waffo', 'paypal', 'creem', 'demo']);

export const HEADLESS_UA_RE =
  /(headlesschrome|playwright|puppeteer|selenium|webdriver|phantomjs|lighthouse|\bbot\b|crawler|spider|curl\/|wget\/)/i;

const MICROSCOPE_PATH = /^\/[a-z0-9/-]*$/;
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

export function isProbeRequest(
  headers: Headers,
  input: Record<string, unknown>,
  env?: EventContext['env'],
  requestUrl?: string,
): boolean {
  if (headers.has('x-shipsite-qa-visit')) return true;
  if (headers.get('x-shipsite-probe') === '1') return true;
  if (HEADLESS_UA_RE.test(headers.get('user-agent') || '')) return true;
  const p = input.probe;
  if (p === 1 || p === true || String(p ?? '').trim() === '1') return true;
  if (env?.SHIPSITE_ENVIRONMENT === 'preview') return true;
  if (requestUrl) {
    try {
      const host = new URL(requestUrl).hostname.toLowerCase();
      if (host !== 'arcanapair.com' && host !== 'www.arcanapair.com') return true;
    } catch {
      return true;
    }
  }
  return false;
}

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

type MicroscopeSanitizeResult =
  | { ok: true; props: Record<string, Scalar> }
  | { ok: false; error: string };

export function sanitizeMicroscopeEvent(
  name: string,
  path: string,
  input: Record<string, unknown>,
  headers: Headers,
  env: EventContext['env'],
  requestUrl?: string,
): MicroscopeSanitizeResult {
  if (!PRICING_MICROSCOPE_EVENTS.has(name)) {
    return { ok: false, error: 'invalid_name' };
  }
  if (!MICROSCOPE_PATH.test(path) || path.length > 120) {
    return { ok: false, error: 'invalid_path' };
  }
  if (name === 'pricing_exit_survey') {
    if (typeof input.reason !== 'string' || !EXIT_SURVEY_REASONS.has(input.reason)) {
      return { ok: false, error: 'invalid_reason' };
    }
  } else if (name === 'auth_wall_hit' && input.reason !== undefined) {
    if (typeof input.reason !== 'string' || !AUTH_WALL_REASONS.has(input.reason)) {
      return { ok: false, error: 'invalid_reason' };
    }
  }

  const props: Record<string, Scalar> = {};

  if (input.sku !== undefined) {
    if (typeof input.sku !== 'string' || !MICROSCOPE_SKUS.has(input.sku)) {
      return { ok: false, error: 'invalid_sku' };
    }
    props.sku = input.sku;
  }
  if (typeof input.surface === 'string' && MICROSCOPE_SURFACES.has(input.surface)) {
    props.surface = input.surface;
  }
  if (typeof input.source === 'string' && MICROSCOPE_SOURCES.has(input.source)) {
    props.source = input.source;
  }
  if (typeof input.provider === 'string' && MICROSCOPE_PROVIDERS.has(input.provider)) {
    props.provider = input.provider;
  }
  if (name === 'pricing_exit_survey' || (name === 'auth_wall_hit' && typeof input.reason === 'string')) {
    props.reason = input.reason as string;
  }
  if (typeof input.site_version_id === 'string' && VERSION_MARKER.test(input.site_version_id)) {
    props.site_version_id = input.site_version_id;
  } else {
    const fallbackVersion = envVersionId(env);
    if (fallbackVersion) props.site_version_id = fallbackVersion;
  }
  if (isProbeRequest(headers, input, env, requestUrl)) {
    props.probe = 1;
  }
  return { ok: true, props };
}

function cleanProps(
  name: string,
  input: Record<string, unknown>,
  headers: Headers,
  env: EventContext['env'],
  requestUrl: string,
): Record<string, Scalar> {
  // This site has no session measurement configuration. Aggregate events never
  // retain sid, attempt_id, checkout references, identities or arbitrary text.
  const props: Record<string, Scalar> = {};
  const entrance = name === 'page_view' && input.entrance === true;
  if (entrance) props.entrance = true;
  if (isProbeRequest(headers, input, env, requestUrl)) {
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

  let safeProps: Record<string, Scalar>;
  if (PRICING_MICROSCOPE_EVENTS.has(name)) {
    const checked = sanitizeMicroscopeEvent(name, path, props, request.headers, env, request.url);
    if (!checked.ok) return error(400, checked.error);
    safeProps = checked.props;
  } else {
    safeProps = cleanProps(name, props, request.headers, env, request.url);
    if (!safeProps.site_version_id) {
      const fallbackVersion = envVersionId(env);
      if (fallbackVersion) safeProps.site_version_id = fallbackVersion;
    }
  }

  if (!env.DB) return error(503, 'storage_unavailable');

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
