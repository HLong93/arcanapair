import {
  buildSoulMirrorLlmMessages,
  composeDeterministicSoulMirrorDossier,
  sanitizeSoulMirrorRequest,
  stripSoulMirrorPii,
  type SoulMirrorDossier,
  type SoulMirrorInput,
} from '../../edge/lib/soulMirrorEngine';

export interface SoulMirrorContext {
  request: Request;
  env: {
    SOUL_MIRROR_API_KEY?: string;
    SOUL_MIRROR_API_BASE?: string;
    SOUL_MIRROR_MODEL?: string;
    OPENAI_API_KEY?: string;
    OPENAI_BASE_URL?: string;
    OPENAI_MODEL?: string;
    LLM_API_KEY?: string;
    LLM_BASE_URL?: string;
    LLM_MODEL?: string;
  };
}

const MAX_BODY_BYTES = 8192;
const LLM_TIMEOUT_MS = 18_000;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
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
  const cleaned = value
    .replace(/\u00B7/g, ' / ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (cleaned.length < minLen) return null;
  if (DATE_LEAK_RE.test(cleaned)) return null;
  for (const re of OUTPUT_REDLINE_PATTERNS) {
    if (re.test(cleaned)) return null;
  }
  return cleaned.slice(0, maxLen);
}

function resolveLlmConfig(env: SoulMirrorContext['env']) {
  const apiKey = (
    env.SOUL_MIRROR_API_KEY ||
    env.OPENAI_API_KEY ||
    env.LLM_API_KEY ||
    ''
  ).trim();
  const rawBase = (
    env.SOUL_MIRROR_API_BASE ||
    env.OPENAI_BASE_URL ||
    env.LLM_BASE_URL ||
    'https://api.openai.com/v1'
  ).trim();
  const model = (
    env.SOUL_MIRROR_MODEL ||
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
  if (!isRecord(raw) || !Array.isArray(raw.chapters) || raw.chapters.length !== 5) {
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

  const validatedChapters: SoulMirrorDossier['chapters'] = [...fallback.chapters];

  for (let i = 0; i < 5; i += 1) {
    const rawChapter = raw.chapters[i];
    if (!isRecord(rawChapter)) return null;
    const base = fallback.chapters[i];
    const title = cleanProse(rawChapter.title, 4, 120);
    const subtitle = cleanProse(rawChapter.subtitle, 6, 180);
    const body = cleanProse(rawChapter.body, 100, 2200);
    const dinnerPrompt = cleanProse(rawChapter.dinnerPrompt, 12, 340);
    if (!title || !subtitle || !body || !dinnerPrompt) return null;

    const partnerAVoice = cleanProse(rawChapter.partnerAVoice, 10, 360) ?? base.partnerAVoice;
    const partnerBVoice = cleanProse(rawChapter.partnerBVoice, 10, 360) ?? base.partnerBVoice;

    validatedChapters[i] = {
      ...base,
      title,
      subtitle,
      body,
      partnerAVoice,
      partnerBVoice,
      dinnerPrompt,
    };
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
  input: SoulMirrorInput,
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
        temperature: 0.72,
        max_tokens: 2400,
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
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json(
      { ok: false, error: 'invalid_origin' },
      { status: 403, headers: NO_STORE_HEADERS },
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
  const sanitizedInput = sanitizeSoulMirrorRequest(stripSoulMirrorPii(rawBody));
  if (!sanitizedInput) {
    return Response.json(
      { ok: false, error: 'invalid_arcana_vector' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const deterministicDossier = composeDeterministicSoulMirrorDossier(sanitizedInput);
  const llmDossier = await tryGenerateWithLlm(sanitizedInput, deterministicDossier, env);
  const dossier = llmDossier ?? deterministicDossier;

  return Response.json(
    {
      ok: true,
      dossier,
      privacy: {
        rawBirthDatesUsed: false,
        namesUsed: false,
        inputs: ['derivedArcana', 'tailKeys', 'lens', 'targetYear'],
      },
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
