import {
  applySoulMirrorPaywall,
  buildSoulMirrorLlmMessages,
  capTeaserWords,
  composeDeterministicAnySoulMirrorDossier,
  hasBannedAiCliche,
  isPersonalSoulMirrorInput,
  sanitizeAnySoulMirrorRequest,
  stripMiddleDots,
  stripSoulMirrorPii,
  type AnySoulMirrorInput,
  type SoulMirrorDossier,
  type SoulMirrorMode,
  type SoulMirrorTier,
} from '../../edge/lib/soulMirrorEngine';

export interface SoulMirrorD1Statement {
  bind(...args: unknown[]): {
    all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
    first<T = Record<string, unknown>>(): Promise<T | null>;
  };
}

export interface SoulMirrorD1Database {
  prepare(sql: string): SoulMirrorD1Statement;
}

export interface SoulMirrorContext {
  request: Request;
  env: {
    DB?: SoulMirrorD1Database;
    WAFFO_CHECKOUT?: string;
    SOUL_MIRROR_API_KEY?: string;
    SOUL_MIRROR_API_BASE?: string;
    SOUL_MIRROR_MODEL?: string;
    AI_API_KEY?: string;
    AI_API_BASE_URL?: string;
    AI_MODEL?: string;
    OPENAI_API_KEY?: string;
    OPENAI_BASE_URL?: string;
    OPENAI_MODEL?: string;
    LLM_API_KEY?: string;
    LLM_BASE_URL?: string;
    LLM_MODEL?: string;
  };
}

const MAX_BODY_BYTES = 8192;
const LLM_TIMEOUT_MS = 11_500;
const SITE_HOST = 'arcanapair.com';
const PURCHASE_COOKIE = '__Host-purchase';
const WAFFO_COOKIE = '__Host-waffo';
const TIER_ORDER = ['personal', 'couples', 'family'] as const;
const ACTIVE_ORDERS_SQL =
  "SELECT i.sku FROM waffo_intents i JOIN waffo_entries e ON i.ref=e.ref AND i.scope=e.scope WHERE i.scope=? AND i.owner=? AND e.kind='order.completed' AND e.expires>? AND NOT EXISTS(SELECT 1 FROM waffo_entries r WHERE r.ref=i.ref AND r.kind='refund.succeeded') GROUP BY i.ref";

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  Vary: 'Origin, Cookie',
};

const DATE_LEAK_RE =
  /\b(?:19|20)\d{2}[-/.](?:0?[1-9]|1[0-2])[-/.](?:0?[1-9]|[12]\d|3[01])\b|\b(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])[-/.](?:19|20)\d{2}\b/;

// Reject predictive, clinical, financial, or doom output if an upstream LLM drifts off brief.
const OUTPUT_REDLINE_PATTERNS = [
  /guaranteed\s+divorce/i,
  /will\s+cheat/i,
  /will\s+become\s+rich/i,
  /predict\s+your\s+future/i,
  /will\s+happen/i,
  /investment\s+advice/i,
  /\bcures\s/i,
  /prescription/i,
  /\bdiagnose\b/i,
  /trauma\s+therapy/i,
  /body\s+karma/i,
];

// Bounded isolate-local rate limiter; visitor IPs are never stored persistently.
const rateMap = new Map<string, { until: number; count: number }>();

function isRateLimited(request: Request): boolean {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  const now = Date.now();
  const current = rateMap.get(ip);
  if (current && current.until > now) {
    current.count += 1;
    return current.count > 24;
  }
  if (rateMap.size >= 2048) {
    for (const [k, v] of rateMap) {
      if (v.until <= now) rateMap.delete(k);
    }
    if (rateMap.size >= 2048) return true;
  }
  rateMap.set(ip, { until: now + 60_000, count: 1 });
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isSameOriginAllowed(request: Request): boolean {
  let expectedOrigin: string;
  try {
    expectedOrigin = new URL(request.url).origin;
  } catch {
    return false;
  }

  const origin = request.headers.get('origin');
  if (origin !== null) {
    return origin.trim() === expectedOrigin;
  }

  const referer = request.headers.get('referer');
  if (referer !== null) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  return false;
}

function hasJsonContentType(request: Request): boolean {
  const raw = request.headers.get('content-type') ?? '';
  const mime = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  return mime === 'application/json';
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie') ?? '';
  if (!header) return null;
  for (const part of header.split(/;\s*/)) {
    if (part.startsWith(`${name}=`)) {
      return part.slice(name.length + 1);
    }
  }
  return null;
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Read-only server-side entitlement verification matching billing/account.mjs & billing/payment.mjs.
 * Fails closed to 'free-preview' on any missing DB/config/cookie/mismatch.
 * Never trusts client-supplied tier claims.
 */
async function resolveServerEntitlementTier(
  request: Request,
  env: SoulMirrorContext['env'],
  mode: SoulMirrorMode,
): Promise<SoulMirrorTier> {
  const db = env.DB;
  if (!db || !env.WAFFO_CHECKOUT) return 'free-preview';

  const purchaseToken = readCookie(request, PURCHASE_COOKIE);
  const waffoToken = readCookie(request, WAFFO_COOKIE);
  const validPurchaseToken = purchaseToken && /^[a-f0-9]{64}$/.test(purchaseToken) ? purchaseToken : null;
  const validWaffoToken = waffoToken && /^[a-f0-9]{64}$/.test(waffoToken) ? waffoToken : null;
  if (!validPurchaseToken && !validWaffoToken) return 'free-preview';

  let config: Record<string, unknown>;
  try {
    const parsed = JSON.parse(env.WAFFO_CHECKOUT);
    if (!isRecord(parsed)) return 'free-preview';
    config = parsed;
  } catch {
    return 'free-preview';
  }

  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return 'free-preview';
  }

  const production = url.hostname === SITE_HOST;
  const expectedMode = production ? 'prod' : 'test';
  if (
    url.protocol !== 'https:' ||
    url.origin !== config.origin ||
    config.mode !== expectedMode ||
    !config.store ||
    !config.merchant
  ) {
    return 'free-preview';
  }

  const scope = [SITE_HOST, String(config.mode), String(config.store)].join('|');
  try {
    let owner: string | null = null;
    if (validPurchaseToken) {
      const sessionHash = await sha256Hex(validPurchaseToken);
      const sessionRow = await db
        .prepare('SELECT owner FROM purchase_sessions WHERE id=? AND expires>?')
        .bind(sessionHash, Date.now())
        .first<{ owner?: unknown }>();
      if (sessionRow && typeof sessionRow.owner === 'string' && sessionRow.owner) {
        owner = sessionRow.owner;
      }
    }
    if (!owner && validWaffoToken) {
      owner = await sha256Hex(validWaffoToken);
    }
    if (!owner) return 'free-preview';

    const result = await db
      .prepare(ACTIVE_ORDERS_SQL)
      .bind(scope, owner, Date.now())
      .all<{ sku?: unknown }>();
    const rows = Array.isArray(result?.results) ? result.results : [];
    const highest = rows.reduce((max, row) => {
      if (typeof row?.sku !== 'string') return max;
      const baseSku = row.sku.split('_')[0];
      const idx = TIER_ORDER.indexOf(baseSku as (typeof TIER_ORDER)[number]);
      return Math.max(max, idx);
    }, -1);

    const requiredTier = mode === 'personal' ? 0 : 1;
    return highest >= requiredTier ? 'unlocked' : 'free-preview';
  } catch {
    return 'free-preview';
  }
}

async function readJsonBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    throw new RangeError('payload_too_large');
  }
  const reader = request.body?.getReader();
  if (!reader) return null;
  const buffer = new Uint8Array(MAX_BODY_BYTES);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError('payload_too_large');
      }
      buffer.set(value, length);
      length += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)));
}

function cleanProse(value: unknown, minLen: number, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = stripMiddleDots(value)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (cleaned.length < minLen) return null;
  if (DATE_LEAK_RE.test(cleaned)) return null;
  if (hasBannedAiCliche(cleaned)) return null;
  for (const re of OUTPUT_REDLINE_PATTERNS) {
    if (re.test(cleaned)) return null;
  }
  return cleaned.slice(0, maxLen);
}

function resolveLlmConfig(env: SoulMirrorContext['env']) {
  const apiKey = (
    env.SOUL_MIRROR_API_KEY ||
    env.AI_API_KEY ||
    env.OPENAI_API_KEY ||
    env.LLM_API_KEY ||
    ''
  ).trim();
  const rawBase = (
    env.SOUL_MIRROR_API_BASE ||
    env.AI_API_BASE_URL ||
    env.OPENAI_BASE_URL ||
    env.LLM_BASE_URL ||
    'https://api.openai.com/v1'
  ).trim();
  const model = (
    env.SOUL_MIRROR_MODEL ||
    env.AI_MODEL ||
    env.OPENAI_MODEL ||
    env.LLM_MODEL ||
    'gpt-4.1-mini'
  ).trim();
  const baseUrl = /^https:\/\/[a-z0-9.-]+(?:\/[^\s]*)?$/i.test(rawBase)
    ? rawBase.replace(/\/+$/, '')
    : 'https://api.openai.com/v1';
  return { apiKey, baseUrl, model };
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}

function mergeValidatedLlmDossier(
  raw: unknown,
  fallback: SoulMirrorDossier,
  model: string,
): SoulMirrorDossier | null {
  const expectedCount = fallback.meta.mode === 'personal' ? 4 : 5;
  if (!isRecord(raw) || !Array.isArray(raw.chapters) || raw.chapters.length !== expectedCount) {
    return null;
  }

  const headline = cleanProse(raw.headline, 8, 120);
  const subhead = cleanProse(raw.subhead, 12, 220);
  const emotionalMirror = cleanProse(raw.emotionalMirror, 120, 1800);
  const unspokenQuestion = cleanProse(raw.unspokenQuestion, 15, 320);
  const closingNote = cleanProse(raw.closingNote, 15, 320) ?? fallback.closingNote;

  if (!headline || !subhead || !emotionalMirror || !unspokenQuestion) {
    return null;
  }

  const validatedChapters: SoulMirrorDossier['chapters'] = [];
  const isPersonal = fallback.meta.mode === 'personal';

  for (let i = 0; i < expectedCount; i += 1) {
    const rawChapter = raw.chapters[i];
    if (!isRecord(rawChapter)) return null;
    const base = fallback.chapters[i];
    const title = cleanProse(rawChapter.title, 4, 120);
    const subtitle = cleanProse(rawChapter.subtitle, 6, 180);
    const body = cleanProse(rawChapter.body, 100, 2200);
    const dinnerPrompt = cleanProse(rawChapter.dinnerPrompt, 12, 340);
    if (!title || !subtitle || !body || !dinnerPrompt) return null;

    const cleanedTeaser = cleanProse(rawChapter.teaser, 40, 360);
    const teaser = cleanedTeaser ? capTeaserWords(cleanedTeaser, 45) : base.teaser;

    if (isPersonal) {
      validatedChapters.push({
        ...base,
        title,
        subtitle,
        body,
        teaser,
        dinnerPrompt,
        partnerAVoice: undefined,
        partnerBVoice: undefined,
      });
    } else {
      const partnerAVoice = cleanProse(rawChapter.partnerAVoice, 10, 360) ?? base.partnerAVoice;
      const partnerBVoice = cleanProse(rawChapter.partnerBVoice, 10, 360) ?? base.partnerBVoice;
      validatedChapters.push({
        ...base,
        title,
        subtitle,
        body,
        teaser,
        partnerAVoice,
        partnerBVoice,
        dinnerPrompt,
      });
    }
  }

  return {
    ...fallback,
    meta: {
      ...fallback.meta,
      engine: 'llm-atelier',
      model,
    },
    headline,
    subhead,
    emotionalMirror,
    unspokenQuestion,
    chapters: validatedChapters,
    closingNote,
  };
}

async function tryGenerateWithLlm(
  input: AnySoulMirrorInput,
  fallback: SoulMirrorDossier,
  env: SoulMirrorContext['env'],
): Promise<SoulMirrorDossier | null> {
  const { apiKey, baseUrl, model } = resolveLlmConfig(env);
  if (!apiKey) return null;

  const messages = buildSoulMirrorLlmMessages(input);
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.68,
        max_tokens: 1850,
        response_format: { type: 'json_object' },
        messages,
      }),
      signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    });

    if (!response.ok) return null;
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = extractJsonObject(content);
    return mergeValidatedLlmDossier(parsed, fallback, model);
  } catch {
    return null;
  }
}

export function onRequest(): Response {
  return new Response(null, {
    status: 405,
    headers: { Allow: 'POST', ...NO_STORE_HEADERS },
  });
}

export async function onRequestPost({ request, env }: SoulMirrorContext): Promise<Response> {
  if (!isSameOriginAllowed(request)) {
    return Response.json(
      { ok: false, error: 'invalid_origin' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (!hasJsonContentType(request)) {
    return Response.json(
      { ok: false, error: 'unsupported_media_type' },
      { status: 415, headers: NO_STORE_HEADERS },
    );
  }

  if (isRateLimited(request)) {
    return Response.json(
      { ok: false, error: 'rate_limited' },
      { status: 429, headers: { ...NO_STORE_HEADERS, 'Retry-After': '60' } },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await readJsonBody(request);
  } catch (cause) {
    const status = cause instanceof RangeError ? 413 : 400;
    const code = cause instanceof RangeError ? 'payload_too_large' : 'invalid_json';
    return Response.json({ ok: false, error: code }, { status, headers: NO_STORE_HEADERS });
  }

  if (!isRecord(rawBody)) {
    return Response.json(
      { ok: false, error: 'invalid_payload' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  // Strictly strip any raw birth dates or personal names before validating derived integers.
  const sanitizedInput = sanitizeAnySoulMirrorRequest(stripSoulMirrorPii(rawBody));
  if (!sanitizedInput) {
    return Response.json(
      { ok: false, error: 'invalid_arcana_vector' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const mode: SoulMirrorMode = isPersonalSoulMirrorInput(sanitizedInput) ? 'personal' : 'couples';
  const serverTier = await resolveServerEntitlementTier(request, env, mode);

  const deterministicDossier = composeDeterministicAnySoulMirrorDossier(sanitizedInput);
  const llmDossier = await tryGenerateWithLlm(sanitizedInput, deterministicDossier, env);
  const rawDossier = llmDossier ?? deterministicDossier;
  const dossier = applySoulMirrorPaywall(rawDossier, serverTier);

  return Response.json(
    {
      ok: true,
      dossier,
      privacy: {
        rawBirthDatesUsed: false,
        namesUsed: false,
        inputs: ['mode', 'derivedArcana', 'tailKeys', 'lens', 'targetYear'],
      },
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
