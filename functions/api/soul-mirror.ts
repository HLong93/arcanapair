import {
  applySoulMirrorPaywall,
  buildSoulMirrorLlmMessages,
  capTeaserWords,
  composeDeterministicAnySoulMirrorDossier,
  hasBannedAiCliche,
  hasEnglishLeakage,
  isPersonalSoulMirrorInput,
  sanitizeAnySoulMirrorRequest,
  stripMiddleDots,
  stripSoulMirrorPii,
  type AnySoulMirrorInput,
  type SoulMirrorDossier,
  type SoulMirrorLocale,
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
    SOUL_MIRROR_FALLBACK_MODEL?: string;
    AI_API_KEY?: string;
    AI_API_BASE_URL?: string;
    AI_BASE_URL?: string;
    AI_MODEL?: string;
    AI_FALLBACK_MODEL?: string;
    OPENAI_API_KEY?: string;
    OPENAI_BASE_URL?: string;
    OPENAI_MODEL?: string;
    LLM_API_KEY?: string;
    LLM_BASE_URL?: string;
    LLM_MODEL?: string;
    LLM_FALLBACK_MODEL?: string;
  };
}

const MAX_BODY_BYTES = 8192;
// Cloudflare Pages Functions fetch() I/O does not count toward CPU time.
// Calibrated from live Workers AI telemetry (HLO-1241 / HLO-1386):
// Llama 3.3 70B completes structured JSON in 13-19s; single-model ceiling 22s;
// dual-model failover 21s primary + 14s backup (<= 35s total).
export const LLM_TIMEOUT_MS = 35_000;
export const SINGLE_MODEL_TIMEOUT_MS = 22_000;
export const PRIMARY_ATTEMPT_TIMEOUT_MS = 21_000;
export const FALLBACK_ATTEMPT_TIMEOUT_MS = 14_000;
export const MIN_FALLBACK_TIMEOUT_MS = 2_500;
export const WORKERS_AI_LLAMA_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const WORKERS_AI_MISTRAL_MODEL = '@cf/mistralai/mistral-small-3.1-24b-instruct';

const WORKERS_AI_SHORT_ALIASES: Record<string, string> = {
  'llama-3.3-70b-instruct-fp8-fast': WORKERS_AI_LLAMA_MODEL,
  'mistral-small-3.1-24b-instruct': WORKERS_AI_MISTRAL_MODEL,
};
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

const OUTPUT_REDLINE_PATTERNS_ES = [
  /divorcio\s+garantizado/i,
  /te\s+ser[aá]\s+infiel/i,
  /te\s+har[aá]s\s+rico/i,
  /predecir\s+tu\s+futuro/i,
  /asesor[ií]a\s+financiera/i,
  /diagn[oó]stico\s+m[eé]dico/i,
  /cura\s+definitiva/i,
];

const OUTPUT_REDLINE_PATTERNS_PT_BR = [
  /div[oó]rcio\s+garantido/i,
  /vai\s+te\s+trair/i,
  /ficar\s+rico\s+garantido/i,
  /prever\s+seu\s+futuro/i,
  /consultoria\s+financeira/i,
  /diagn[oó]stico\s+m[eé]dico/i,
  /cura\s+garantida/i,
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

/**
 * Normalizes LLM text fields that models such as Mistral Small 3.1 24B occasionally
 * emit as single- or multi-element arrays (e.g. ["..."] or ["Sentence 1.", "Sentence 2."])
 * or wrapped text objects into one clean flat string.
 */
export function coerceProseText(value: unknown, depth = 0): string | null {
  if (depth > 3 || value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const unfenced = value
      .replace(/^```(?:json|markdown|md|text)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return unfenced || null;
  }
  if (Array.isArray(value)) {
    const parts: string[] = [];
    for (const item of value) {
      const text = coerceProseText(item, depth + 1);
      if (text) parts.push(text);
    }
    return parts.length > 0 ? parts.join(' ') : null;
  }
  if (isRecord(value)) {
    for (const key of ['text', 'content', 'value', 'body'] as const) {
      if (key in value) {
        const text = coerceProseText(value[key], depth + 1);
        if (text) return text;
      }
    }
  }
  return null;
}

type ProseInspection =
  | { status: 'ok'; value: string }
  | { status: 'missing' }
  | { status: 'too_short' }
  | { status: 'rejected' };

function inspectProse(
  value: unknown,
  minLen: number,
  maxLen: number,
  locale: SoulMirrorLocale = 'en',
): ProseInspection {
  const coerced = coerceProseText(value);
  if (!coerced) return { status: 'missing' };
  const cleaned = stripMiddleDots(coerced)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return { status: 'missing' };
  if (DATE_LEAK_RE.test(cleaned)) return { status: 'rejected' };
  if (hasBannedAiCliche(cleaned, locale)) return { status: 'rejected' };
  if (hasEnglishLeakage(cleaned, locale)) return { status: 'rejected' };
  for (const re of OUTPUT_REDLINE_PATTERNS) {
    if (re.test(cleaned)) return { status: 'rejected' };
  }
  if (locale === 'es') {
    for (const re of OUTPUT_REDLINE_PATTERNS_ES) {
      if (re.test(cleaned)) return { status: 'rejected' };
    }
  } else if (locale === 'pt-BR') {
    for (const re of OUTPUT_REDLINE_PATTERNS_PT_BR) {
      if (re.test(cleaned)) return { status: 'rejected' };
    }
  }
  if (cleaned.length < minLen) return { status: 'too_short' };
  return { status: 'ok', value: cleaned.slice(0, maxLen) };
}

function isCloudflareWorkersAiUrl(url: string): boolean {
  return /api\.cloudflare\.com\/client\/v4\/accounts\/[^/]+\/ai\b/i.test(url);
}

function normalizeModelForEndpoint(rawModel: string, endpointUrl: string): string {
  const trimmed = rawModel.trim();
  if (!trimmed) return trimmed;
  if (isCloudflareWorkersAiUrl(endpointUrl)) {
    const alias = WORKERS_AI_SHORT_ALIASES[trimmed.toLowerCase()];
    if (alias) return alias;
  }
  return trimmed;
}

function inferAutoFallbackModel(primaryModel: string, endpointUrl: string): string | undefined {
  const lower = primaryModel.toLowerCase();
  const useWorkersPrefix = isCloudflareWorkersAiUrl(endpointUrl) || lower.startsWith('@cf/');
  if (lower.includes('llama-3.3-70b-instruct-fp8-fast')) {
    return useWorkersPrefix ? WORKERS_AI_MISTRAL_MODEL : 'mistral-small-3.1-24b-instruct';
  }
  if (lower.includes('mistral-small-3.1-24b-instruct')) {
    return useWorkersPrefix ? WORKERS_AI_LLAMA_MODEL : 'llama-3.3-70b-instruct-fp8-fast';
  }
  return undefined;
}

export interface ResolvedSoulMirrorLlmConfig {
  apiKey: string;
  baseUrl: string;
  endpointUrl: string;
  model: string;
  fallbackModel?: string;
}

export function resolveLlmConfig(env: SoulMirrorContext['env']): ResolvedSoulMirrorLlmConfig {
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
    env.AI_BASE_URL ||
    env.OPENAI_BASE_URL ||
    env.LLM_BASE_URL ||
    'https://api.openai.com/v1'
  ).trim();
  const safeBase = /^https:\/\/[a-z0-9.-]+(?:\/[^\s]*)?$/i.test(rawBase)
    ? rawBase.replace(/\/+$/, '')
    : 'https://api.openai.com/v1';
  const endpointUrl = safeBase.endsWith('/chat/completions')
    ? safeBase
    : `${safeBase}/chat/completions`;
  const baseUrl = safeBase.replace(/\/chat\/completions$/, '');

  const defaultModel = isCloudflareWorkersAiUrl(endpointUrl)
    ? WORKERS_AI_LLAMA_MODEL
    : baseUrl.includes('deepseek.com')
      ? 'deepseek-chat'
      : 'gpt-4.1-mini';
  const rawModel = (
    env.SOUL_MIRROR_MODEL ||
    env.AI_MODEL ||
    env.OPENAI_MODEL ||
    env.LLM_MODEL ||
    defaultModel
  ).trim();
  const model = normalizeModelForEndpoint(rawModel || defaultModel, endpointUrl);

  const explicitFallbackRaw = (
    env.SOUL_MIRROR_FALLBACK_MODEL ||
    env.AI_FALLBACK_MODEL ||
    env.LLM_FALLBACK_MODEL ||
    ''
  ).trim();
  const disableAutoFallback = /^(?:none|off|false|disabled)$/i.test(explicitFallbackRaw);
  const explicitFallback =
    explicitFallbackRaw && !disableAutoFallback
      ? normalizeModelForEndpoint(explicitFallbackRaw, endpointUrl)
      : undefined;
  const resolvedFallback = disableAutoFallback
    ? undefined
    : explicitFallback || inferAutoFallbackModel(model, endpointUrl);
  const fallbackModel = resolvedFallback && resolvedFallback !== model ? resolvedFallback : undefined;

  return {
    apiKey,
    baseUrl,
    endpointUrl,
    model,
    ...(fallbackModel ? { fallbackModel } : {}),
  };
}

function escapeUnescapedControlCharsInStrings(text: string): string {
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      out += ch;
      if (inString) escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        out += '\\r';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function tryParseJsonLenient(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const sanitized = escapeUnescapedControlCharsInStrings(text).replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(sanitized);
    } catch {
      return null;
    }
  }
}

/**
 * Strips markdown code fences (closed or unclosed), ignores surrounding preamble/postamble,
 * tolerates trailing commas, unwraps single-element root arrays, and never throws.
 */
export function extractJsonObject(rawText: string): unknown {
  if (typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch
    ? fenceMatch[1].trim()
    : trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  const direct = tryParseJsonLenient(candidate);
  if (direct !== null) {
    if (Array.isArray(direct) && direct.length === 1 && isRecord(direct[0])) {
      return direct[0];
    }
    return direct;
  }

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return tryParseJsonLenient(candidate.slice(firstBrace, lastBrace + 1));
  }

  const firstBracket = candidate.indexOf('[');
  const lastBracket = candidate.lastIndexOf(']');
  if (firstBracket >= 0 && lastBracket > firstBracket) {
    const parsedArr = tryParseJsonLenient(candidate.slice(firstBracket, lastBracket + 1));
    if (Array.isArray(parsedArr) && parsedArr.length === 1 && isRecord(parsedArr[0])) {
      return parsedArr[0];
    }
  }

  return null;
}

function extractTextFromContentParts(content: unknown): string | null {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    const parts: string[] = [];
    for (const part of content) {
      if (typeof part === 'string') {
        parts.push(part);
      } else if (isRecord(part)) {
        if (typeof part.text === 'string') parts.push(part.text);
        else if (typeof part.content === 'string') parts.push(part.content);
      }
    }
    return parts.length > 0 ? parts.join('\n') : null;
  }
  return null;
}

function extractUpstreamCandidate(payload: unknown): unknown {
  if (!isRecord(payload)) return null;
  const choices = Array.isArray(payload.choices) ? payload.choices : [];
  const firstChoice = isRecord(choices[0]) ? choices[0] : null;
  const message = firstChoice && isRecord(firstChoice.message) ? firstChoice.message : null;
  const choiceContent = message?.content;

  if (choiceContent !== undefined && choiceContent !== null) {
    if (isRecord(choiceContent)) {
      return choiceContent;
    }
    const text = extractTextFromContentParts(choiceContent);
    if (text && text.trim()) {
      return extractJsonObject(text);
    }
  }

  // Fallback for Cloudflare Workers AI native { result: { response } } envelope
  const resultObj = isRecord(payload.result) ? payload.result : null;
  const nativeResponse = resultObj?.response;
  if (nativeResponse !== undefined && nativeResponse !== null) {
    if (isRecord(nativeResponse)) return nativeResponse;
    if (typeof nativeResponse === 'string' && nativeResponse.trim()) {
      return extractJsonObject(nativeResponse);
    }
  }

  return null;
}

function findMatchingChapterRecord(
  chapters: unknown[],
  expectedOneBasedIndex: number,
  positionalIndex: number,
  expectedCount: number,
  usedIndices: Set<number>,
): Record<string, unknown> | null {
  for (let idx = 0; idx < chapters.length; idx += 1) {
    if (usedIndices.has(idx)) continue;
    const item = chapters[idx];
    if (!isRecord(item)) continue;
    const numIndex = Number(item.index);
    if (Number.isInteger(numIndex) && numIndex === expectedOneBasedIndex) {
      usedIndices.add(idx);
      return item;
    }
  }
  const positional = chapters[positionalIndex];
  if (!usedIndices.has(positionalIndex) && isRecord(positional)) {
    const explicitIndex = Number(positional.index);
    const belongsElsewhere =
      Number.isInteger(explicitIndex) &&
      explicitIndex >= 1 &&
      explicitIndex <= expectedCount &&
      explicitIndex !== expectedOneBasedIndex;
    if (!belongsElsewhere) {
      usedIndices.add(positionalIndex);
      return positional;
    }
  }
  return null;
}

function normalizeChapterList(rawChapters: unknown): unknown[] {
  if (Array.isArray(rawChapters)) {
    const flat: unknown[] = [];
    for (const item of rawChapters) {
      if (Array.isArray(item) && item.length === 1 && isRecord(item[0])) {
        flat.push(item[0]);
      } else {
        flat.push(item);
      }
    }
    return flat;
  }
  if (isRecord(rawChapters)) {
    return Object.values(rawChapters);
  }
  return [];
}

export function resolveSoulMirrorMaxTokens(mode: SoulMirrorMode, tier: SoulMirrorTier): number {
  if (tier === 'free-preview') {
    return mode === 'personal' ? 920 : 1050;
  }
  return mode === 'personal' ? 1550 : 1950;
}

export function mergeValidatedLlmDossier(
  raw: unknown,
  fallback: SoulMirrorDossier,
  model: string,
  tier: SoulMirrorTier = 'unlocked',
): SoulMirrorDossier | null {
  const root = isRecord(raw)
    ? raw
    : Array.isArray(raw) && raw.length === 1 && isRecord(raw[0])
      ? raw[0]
      : null;
  if (!root) return null;

  const isPersonal = fallback.meta.mode === 'personal';
  const locale = fallback.meta.locale;
  const expectedCount = isPersonal ? 4 : 5;
  const gatedFromIndex = isPersonal ? 2 : 3;
  const headlineCheck = inspectProse(root.headline, 8, 120, locale);
  const subheadCheck = inspectProse(root.subhead, 12, 220, locale);
  const mirrorCheck = inspectProse(root.emotionalMirror, 100, 1800, locale);
  const questionCheck = inspectProse(root.unspokenQuestion, 15, 320, locale);
  const closingCheck = inspectProse(root.closingNote, 15, 320, locale);

  if (
    headlineCheck.status === 'rejected' ||
    subheadCheck.status === 'rejected' ||
    mirrorCheck.status === 'rejected' ||
    questionCheck.status === 'rejected' ||
    closingCheck.status === 'rejected'
  ) {
    return null;
  }

  // Require substantive live emotionalMirror prose so shell/empty JSON fails over cleanly.
  if (mirrorCheck.status !== 'ok') {
    return null;
  }

  const headline = headlineCheck.status === 'ok' ? headlineCheck.value : fallback.headline;
  const subhead = subheadCheck.status === 'ok' ? subheadCheck.value : fallback.subhead;
  const emotionalMirror = mirrorCheck.value;
  const unspokenQuestion =
    questionCheck.status === 'ok' ? questionCheck.value : fallback.unspokenQuestion;
  const closingNote = closingCheck.status === 'ok' ? closingCheck.value : fallback.closingNote;

  const rawChapters = normalizeChapterList(root.chapters);
  const usedChapterIndices = new Set<number>();
  const validatedChapters: SoulMirrorDossier['chapters'] = [];
  let liveVisibleBodyCount = 0;

  for (let i = 0; i < expectedCount; i += 1) {
    const base = fallback.chapters[i];
    const isLockedChapter = tier === 'free-preview' && base.index >= gatedFromIndex;
    const rawChapter = findMatchingChapterRecord(
      rawChapters,
      base.index,
      i,
      expectedCount,
      usedChapterIndices,
    );
    if (!rawChapter) {
      validatedChapters.push(base);
      continue;
    }

    const titleCheck = inspectProse(rawChapter.title, 4, 120, locale);
    const subtitleCheck = inspectProse(rawChapter.subtitle, 6, 180, locale);
    const bodyCheck = inspectProse(rawChapter.body, 80, 2200, locale);
    const promptCheck = inspectProse(rawChapter.dinnerPrompt, 12, 340, locale);
    const teaserCheck = inspectProse(rawChapter.teaser, 35, 520, locale);

    if (
      titleCheck.status === 'rejected' ||
      subtitleCheck.status === 'rejected' ||
      bodyCheck.status === 'rejected' ||
      promptCheck.status === 'rejected' ||
      teaserCheck.status === 'rejected'
    ) {
      return null;
    }

    if (!isLockedChapter && bodyCheck.status === 'ok') {
      liveVisibleBodyCount += 1;
    }

    const title = titleCheck.status === 'ok' ? titleCheck.value : base.title;
    const subtitle = subtitleCheck.status === 'ok' ? subtitleCheck.value : base.subtitle;
    const body = !isLockedChapter && bodyCheck.status === 'ok' ? bodyCheck.value : base.body;
    const dinnerPrompt =
      !isLockedChapter && promptCheck.status === 'ok' ? promptCheck.value : base.dinnerPrompt;
    const maxTeaserWords =
      tier === 'free-preview' && isLockedChapter ? (locale === 'en' ? 30 : 42) : 45;
    const teaser =
      teaserCheck.status === 'ok' ? capTeaserWords(teaserCheck.value, maxTeaserWords) : base.teaser;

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
      const voiceACheck = inspectProse(rawChapter.partnerAVoice, 10, 360, locale);
      const voiceBCheck = inspectProse(rawChapter.partnerBVoice, 10, 360, locale);
      if (voiceACheck.status === 'rejected' || voiceBCheck.status === 'rejected') {
        return null;
      }
      validatedChapters.push({
        ...base,
        title,
        subtitle,
        body,
        teaser,
        partnerAVoice:
          !isLockedChapter && voiceACheck.status === 'ok'
            ? voiceACheck.value
            : base.partnerAVoice,
        partnerBVoice:
          !isLockedChapter && voiceBCheck.status === 'ok'
            ? voiceBCheck.value
            : base.partnerBVoice,
        dinnerPrompt,
      });
    }
  }

  // Require at least one genuine live visible chapter body so empty chapters trigger fallback cleanly.
  if (liveVisibleBodyCount === 0) {
    return null;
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

interface LlmGenerationResult {
  dossier: SoulMirrorDossier;
  fallbackModelUsed: boolean;
}

async function tryGenerateWithLlm(
  input: AnySoulMirrorInput,
  fallback: SoulMirrorDossier,
  env: SoulMirrorContext['env'],
  tier: SoulMirrorTier,
): Promise<LlmGenerationResult | null> {
  const { apiKey, endpointUrl, model, fallbackModel } = resolveLlmConfig(env);
  if (!apiKey) return null;

  const models = fallbackModel ? [model, fallbackModel] : [model];
  const messages = buildSoulMirrorLlmMessages(input, tier);
  const maxTokens = resolveSoulMirrorMaxTokens(fallback.meta.mode, tier);
  const totalBudgetMs = models.length > 1 ? LLM_TIMEOUT_MS : SINGLE_MODEL_TIMEOUT_MS;
  const deadline = Date.now() + totalBudgetMs;

  for (let idx = 0; idx < models.length; idx += 1) {
    const remainingMs = deadline - Date.now();
    if (idx > 0 && remainingMs < MIN_FALLBACK_TIMEOUT_MS) {
      break;
    }
    const attemptTimeoutMs =
      idx === 0 && models.length > 1
        ? Math.min(PRIMARY_ATTEMPT_TIMEOUT_MS, remainingMs)
        : idx > 0
          ? Math.min(SINGLE_MODEL_TIMEOUT_MS, remainingMs)
          : Math.max(1, remainingMs);
    if (attemptTimeoutMs <= 0) break;

    const currentModel = models[idx];
    try {
      const response = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: currentModel,
          temperature: 0.68,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
          messages,
        }),
        signal: AbortSignal.timeout(attemptTimeoutMs),
      });

      if (!response.ok) continue;
      const payload: unknown = await response.json();
      const parsed = extractUpstreamCandidate(payload);
      const merged = mergeValidatedLlmDossier(parsed, fallback, currentModel, tier);
      if (merged) {
        return {
          dossier: merged,
          fallbackModelUsed: idx > 0,
        };
      }
    } catch {
      // Timeout, rate-limit abort, network failure, or malformed JSON: fail over cleanly.
      continue;
    }
  }

  return null;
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
  const safeEnv = env ?? {};
  const serverTier = await resolveServerEntitlementTier(request, safeEnv, mode);

  const deterministicDossier = composeDeterministicAnySoulMirrorDossier(sanitizedInput);
  let llmResult: LlmGenerationResult | null = null;
  try {
    llmResult = await tryGenerateWithLlm(sanitizedInput, deterministicDossier, safeEnv, serverTier);
  } catch {
    llmResult = null;
  }
  const rawDossier = llmResult?.dossier ?? deterministicDossier;
  const dossier = applySoulMirrorPaywall(rawDossier, serverTier);

  return Response.json(
    {
      ok: true,
      locale: dossier.meta.locale,
      ...(llmResult ? { fallbackModelUsed: llmResult.fallbackModelUsed } : {}),
      dossier,
      privacy: {
        rawBirthDatesUsed: false,
        namesUsed: false,
        inputs: ['mode', 'locale', 'derivedArcana', 'tailKeys', 'lens', 'targetYear'],
      },
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
