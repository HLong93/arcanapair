import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { synthesizePairDossier } from '../lib/synthesis';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import {
  SOUL_MIRROR_LENSES,
  SOUL_MIRROR_SYSTEM_PROMPT,
  SOUL_MIRROR_SYSTEM_PROMPT_ES,
  SOUL_MIRROR_SYSTEM_PROMPT_PT_BR,
  buildPersonalSoulMirrorInputFromChart,
  buildSoulMirrorInputFromCharts,
  buildSoulMirrorLlmMessages,
  composeDeterministicPersonalDossier,
  composeDeterministicSoulMirrorDossier,
  composeEmotionalMirrorPreview,
  composePersonalMirrorPreview,
  hasBannedAiCliche,
  hasEnglishLeakage,
  normalizeSoulMirrorLocale,
  sanitizeAnySoulMirrorRequest,
  sanitizeSoulMirrorRequest,
  stripSoulMirrorPii,
} from '../lib/soulMirrorEngine';
import {
  FALLBACK_ATTEMPT_TIMEOUT_MS,
  LLM_TIMEOUT_MS,
  MIN_FALLBACK_TIMEOUT_MS,
  PRIMARY_ATTEMPT_TIMEOUT_MS,
  SINGLE_MODEL_TIMEOUT_MS,
  WORKERS_AI_LLAMA_MODEL,
  WORKERS_AI_MISTRAL_MODEL,
  coerceProseText,
  extractJsonObject,
  mergeValidatedLlmDossier,
  onRequest,
  onRequestPost,
  resolveLlmConfig,
  resolveSoulMirrorMaxTokens,
  type SoulMirrorD1Database,
} from '../../functions/api/soul-mirror';
import { SoulMirrorSection } from '../components/SoulMirrorSection';
import { PersonalSoulMirrorCard } from '../components/PersonalSoulMirrorCard';
import soulMirrorFnSource from '../../functions/api/soul-mirror.ts?raw';

function buildSampleCharts() {
  const chartA = computeSoloMatrix({
    year: SAMPLE_PERSONAS.partnerA.year,
    month: SAMPLE_PERSONAS.partnerA.month,
    day: SAMPLE_PERSONAS.partnerA.day,
    label: SAMPLE_PERSONAS.partnerA.name,
  });
  const chartB = computeSoloMatrix({
    year: SAMPLE_PERSONAS.partnerB.year,
    month: SAMPLE_PERSONAS.partnerB.month,
    day: SAMPLE_PERSONAS.partnerB.day,
    label: SAMPLE_PERSONAS.partnerB.name,
  });
  const compatChart = computeCompatibilityFromCharts(chartA, chartB);
  const pairDossier = synthesizePairDossier(chartA, chartB, compatChart, 2026);
  const input = buildSoulMirrorInputFromCharts(
    chartA,
    chartB,
    compatChart,
    pairDossier.sharedArcana.map((item) => item.arcana),
    'romantic',
    2026,
  );
  const personalInput = buildPersonalSoulMirrorInputFromChart(chartA, 'romantic', 2026);
  return { chartA, chartB, compatChart, pairDossier, input, personalInput };
}

function makePostRequest(
  body: unknown,
  ip = '203.0.113.10',
  options?: {
    origin?: string | null;
    referer?: string | null;
    contentType?: string;
    cookie?: string;
    rawBody?: string;
  },
) {
  const headers: Record<string, string> = {
    'Content-Type': options?.contentType ?? 'application/json',
    'cf-connecting-ip': ip,
  };
  if (options?.origin === undefined) {
    headers.Origin = 'https://arcanapair.com';
  } else if (options.origin !== null) {
    headers.Origin = options.origin;
  }
  if (options?.referer) {
    headers.Referer = options.referer;
  }
  if (options?.cookie) {
    headers.Cookie = options.cookie;
  }
  return new Request('https://arcanapair.com/api/soul-mirror', {
    method: 'POST',
    headers,
    body: options?.rawBody ?? JSON.stringify(body),
  });
}

function makeMockDb(grantedSkus: string[], owner = 'owner-verified-hash'): SoulMirrorD1Database {
  return {
    prepare(sql: string) {
      return {
        bind() {
          return {
            async first<T>() {
              if (sql.includes('purchase_sessions')) {
                return { owner } as T;
              }
              return null;
            },
            async all<T>() {
              if (sql.includes('waffo_intents')) {
                return { results: grantedSkus.map((sku) => ({ sku })) as T[] };
              }
              return { results: [] as T[] };
            },
          };
        },
      };
    },
  };
}

const VALID_TEST_CONFIG = JSON.stringify({
  origin: 'https://arcanapair.com',
  mode: 'prod',
  store: 'store_test',
  merchant: 'merchant_test',
});

const TEST_SESSION_COOKIE = `__Host-purchase=${'a'.repeat(64)}`;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentenceStats(text: string): { avg: number; max: number } {
  const sentences = text
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const lengths = sentences.map(wordCount);
  const total = lengths.reduce((sum, n) => sum + n, 0);
  return {
    avg: lengths.length ? total / lengths.length : 0,
    max: lengths.length ? Math.max(...lengths) : 0,
  };
}

function eightGramOverlap(a: string, b: string): number {
  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  const grams = (tokens: string[]) => {
    const set = new Set<string>();
    for (let i = 0; i <= tokens.length - 8; i += 1) {
      set.add(tokens.slice(i, i + 8).join(' '));
    }
    return set;
  };
  const ga = grams(tokenize(a));
  const gb = grams(tokenize(b));
  if (ga.size === 0 || gb.size === 0) return 0;
  let shared = 0;
  for (const gram of ga) {
    if (gb.has(gram)) shared += 1;
  }
  return shared / Math.min(ga.size, gb.size);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Soul-Mirror zero-PII engine & literary synthesis', () => {
  it('calibrates Pages Function timeout budget for Workers AI dual-model failover (22s single, 21s+14s <= 35s total)', () => {
    expect(SINGLE_MODEL_TIMEOUT_MS).toBe(22_000);
    expect(PRIMARY_ATTEMPT_TIMEOUT_MS).toBe(21_000);
    expect(FALLBACK_ATTEMPT_TIMEOUT_MS).toBe(14_000);
    expect(LLM_TIMEOUT_MS).toBe(35_000);
    expect(PRIMARY_ATTEMPT_TIMEOUT_MS + FALLBACK_ATTEMPT_TIMEOUT_MS).toBeLessThanOrEqual(LLM_TIMEOUT_MS);
    expect(PRIMARY_ATTEMPT_TIMEOUT_MS + MIN_FALLBACK_TIMEOUT_MS).toBeLessThanOrEqual(LLM_TIMEOUT_MS);
    expect(soulMirrorFnSource).toContain('export const LLM_TIMEOUT_MS = 35_000;');
  });

  it('extracts strictly derived Rule v1.1 Arcana integers with zero birth dates or personal names', () => {
    const { input, personalInput } = buildSampleCharts();
    for (const payload of [input, personalInput]) {
      const serialized = JSON.stringify(payload);
      expect(serialized).not.toContain('Claire');
      expect(serialized).not.toContain('Julian');
      expect(serialized).not.toContain('1993');
      expect(serialized).not.toContain('1991');
    }
    expect(input.shared.e).toBe(8);
    expect(input.shared.directCenterSum).toBe(17);
    expect(personalInput.mode).toBe('personal');
  });

  it('recursively strips raw birthDate, dob, and personal name fields before sanitization', () => {
    const { input } = buildSampleCharts();
    const dirty = {
      ...input,
      birthDate: '1993-05-14',
      partnerName: 'Claire Bennett',
      email: 'claire@example.com',
      partnerA: { ...input.partnerA, dob: '1993-05-14', name: 'Claire', year: 1993 },
      partnerB: { ...input.partnerB, birthday: '1991-11-22', full_name: 'Julian Hayes' },
    };
    const stripped = stripSoulMirrorPii(dirty);
    const serialized = JSON.stringify(stripped);
    expect(serialized).not.toContain('1993');
    expect(serialized).not.toContain('1991');
    expect(serialized).not.toContain('Claire');
    expect(serialized).not.toContain('Julian');
    expect(serialized).not.toContain('claire@example.com');

    const sanitized = sanitizeSoulMirrorRequest(dirty);
    expect(sanitized).toEqual(input);
  });

  it('composes distinct, rhythmic previews across all four lenses with zero middle dots or AI clichés', () => {
    const { input, personalInput } = buildSampleCharts();
    const couplesOutputs = SOUL_MIRROR_LENSES.map((lens) =>
      composeEmotionalMirrorPreview({ ...input, lens: lens.id }),
    );
    expect(new Set(couplesOutputs.map((o) => o.paragraph)).size).toBe(4);

    for (const out of couplesOutputs) {
      expect(out.paragraph.length).toBeGreaterThanOrEqual(280);
      expect(out.paragraph).toContain('VIII Justice');
      expect(out.paragraph).toContain('XVII The Star');
      expect(out.paragraph).not.toContain('\u00B7');
      expect(out.headline).not.toContain('\u00B7');
      expect(hasBannedAiCliche(out.paragraph)).toBe(false);
      const stats = sentenceStats(out.paragraph);
      expect(stats.avg).toBeLessThanOrEqual(22);
      expect(stats.max).toBeLessThanOrEqual(32);
    }

    const soloOutputs = SOUL_MIRROR_LENSES.map((lens) =>
      composePersonalMirrorPreview({ ...personalInput, lens: lens.id }),
    );
    expect(new Set(soloOutputs.map((o) => o.paragraph)).size).toBe(4);
    for (const out of soloOutputs) {
      expect(out.paragraph).not.toContain('\u00B7');
      expect(hasBannedAiCliche(out.paragraph)).toBe(false);
      const stats = sentenceStats(out.paragraph);
      expect(stats.avg).toBeLessThanOrEqual(22);
      expect(stats.max).toBeLessThanOrEqual(32);
    }
  });

  it('eliminates Folio I duplication (<3% 8-gram overlap) and differentiates chapters across all 4 lenses', () => {
    const { input, personalInput } = buildSampleCharts();
    const couplesDossiers = SOUL_MIRROR_LENSES.map((lens) =>
      composeDeterministicSoulMirrorDossier({ ...input, lens: lens.id }, '2027-01-01T00:00:00.000Z'),
    );

    for (const dossier of couplesDossiers) {
      expect(dossier.meta.engine).toBe('deterministic-atelier');
      expect(dossier.meta.mode).toBe('couples');
      expect(dossier.meta.ruleVersion).toBe('1.1');
      expect(dossier.chapters).toHaveLength(5);
      expect(dossier.chapters[2].partnerAVoice).toContain('Partner A');
      expect(dossier.chapters[2].partnerBVoice).toContain('Partner B');
      expect(JSON.stringify(dossier)).not.toContain('\u00B7');
      expect(hasBannedAiCliche(JSON.stringify(dossier))).toBe(false);
      expect(eightGramOverlap(dossier.emotionalMirror, dossier.chapters[0].body)).toBeLessThan(0.03);
      for (const ch of dossier.chapters.slice(2)) {
        expect(wordCount(ch.teaser ?? '')).toBeLessThanOrEqual(45);
      }
    }

    // Chapters 1-5 all vary by lens
    for (let idx = 0; idx < 5; idx += 1) {
      expect(new Set(couplesDossiers.map((d) => d.chapters[idx].body)).size).toBe(4);
    }

    const soloDossier = composeDeterministicPersonalDossier(personalInput, '2027-01-01T00:00:00.000Z');
    expect(soloDossier.meta.mode).toBe('personal');
    expect(soloDossier.chapters).toHaveLength(4);
    expect(eightGramOverlap(soloDossier.emotionalMirror, soloDossier.chapters[0].body)).toBeLessThan(0.03);
    expect(JSON.stringify(soloDossier)).not.toContain('\u00B7');
    expect(hasBannedAiCliche(JSON.stringify(soloDossier))).toBe(false);
    for (const ch of soloDossier.chapters.slice(1)) {
      expect(wordCount(ch.teaser ?? '')).toBeLessThanOrEqual(45);
    }
  });

  it('keeps the KV-Cache system prompt byte-identical across modes, lenses, and tiers while cutting free-preview token budget', () => {
    const { input, personalInput } = buildSampleCharts();
    const couplesRomanticFree = buildSoulMirrorLlmMessages({ ...input, lens: 'romantic' }, 'free-preview');
    const couplesCreativeUnlocked = buildSoulMirrorLlmMessages({ ...input, lens: 'creative' }, 'unlocked');
    const personalLongTermFree = buildSoulMirrorLlmMessages({ ...personalInput, lens: 'long_term' }, 'free-preview');

    expect(couplesRomanticFree[0].role).toBe('system');
    expect(couplesRomanticFree[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT);
    expect(couplesCreativeUnlocked[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT);
    expect(personalLongTermFree[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT);
    expect(couplesRomanticFree[1].content).toContain('"tier":"free-preview"');
    expect(couplesCreativeUnlocked[1].content).toContain('"tier":"unlocked"');
    expect(personalLongTermFree[1].content).toContain('"tier":"free-preview"');
    expect(SOUL_MIRROR_SYSTEM_PROMPT).not.toContain('\u00B7');
    expect(SOUL_MIRROR_SYSTEM_PROMPT).toContain('<=30 words');

    // Free-preview trims locked-chapter generation overhead so Llama 3.3 70B finishes in 13-18s
    expect(resolveSoulMirrorMaxTokens('couples', 'free-preview')).toBe(1050);
    expect(resolveSoulMirrorMaxTokens('personal', 'free-preview')).toBe(920);
    expect(resolveSoulMirrorMaxTokens('couples', 'unlocked')).toBe(1950);
    expect(resolveSoulMirrorMaxTokens('personal', 'unlocked')).toBe(1550);
  });

  it('renders SoulMirrorSection and PersonalSoulMirrorCard cleanly in SSR with zero native select elements', () => {
    const { chartA, chartB, compatChart, pairDossier } = buildSampleCharts();
    const couplesHtml = renderToStaticMarkup(
      createElement(SoulMirrorSection, {
        chartA,
        chartB,
        compatChart,
        sharedArcanaNumbers: pairDossier.sharedArcana.map((i) => i.arcana),
        targetYear: 2026,
        readingReady: true,
        unlockedCouples: false,
        onUnlockCouples: () => {},
        onOpenSample: () => {},
      }),
    );
    expect(couplesHtml).toContain('FOLIO I — FREE EMOTIONAL MIRROR');
    expect(couplesHtml).toContain('tail codes');
    expect(couplesHtml).toContain('relationship lens');
    expect(couplesHtml).toContain('target year');
    expect(couplesHtml).toContain('AI provider');
    expect(couplesHtml).not.toContain('nothing is stored');
    expect(couplesHtml).toContain('Compose 5-Chapter Soul-Mirror Dossier');
    expect(couplesHtml).not.toMatch(/<select[\s>]/i);
    expect(couplesHtml).not.toContain('\u00B7');

    const soloHtml = renderToStaticMarkup(
      createElement(PersonalSoulMirrorCard, {
        chart: chartA,
        targetYear: 2026,
        readingReady: true,
        unlockedPersonal: false,
        onUnlockPersonal: () => {},
        onOpenSample: () => {},
      }),
    );
    expect(soloHtml).toContain('SOLO FOLIO I — FREE EMOTIONAL MIRROR');
    expect(soloHtml).toContain('Compose 4-Folio Personal Soul-Mirror');
    expect(soloHtml).not.toMatch(/<select[\s>]/i);
    expect(soloHtml).not.toContain('\u00B7');
  });
});

describe('POST /api/soul-mirror Cloudflare Pages Function', () => {
  it('returns 405 for non-POST requests with private no-store headers', () => {
    const res = onRequest();
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
    expect(res.headers.get('Cache-Control')).toBe('private, no-store');
  });

  it('rejects missing Origin+Referer and cross-origin requests with 403', async () => {
    const { input } = buildSampleCharts();
    const missingBoth = await onRequestPost({
      request: makePostRequest(input, '203.0.113.11', { origin: null, referer: null }),
      env: {},
    });
    expect(missingBoth.status).toBe(403);
    expect(await missingBoth.json()).toEqual({ ok: false, error: 'invalid_origin' });

    const crossOrigin = await onRequestPost({
      request: makePostRequest(input, '203.0.113.11', { origin: 'https://evil.example' }),
      env: {},
    });
    expect(crossOrigin.status).toBe(403);

    const badReferer = await onRequestPost({
      request: makePostRequest(input, '203.0.113.11', {
        origin: null,
        referer: 'https://evil.example/page',
      }),
      env: {},
    });
    expect(badReferer.status).toBe(403);
  });

  it('allows missing Origin when Referer is strictly same-origin', async () => {
    const { input } = buildSampleCharts();
    const res = await onRequestPost({
      request: makePostRequest(input, '203.0.113.21', {
        origin: null,
        referer: 'https://arcanapair.com/compatibility',
      }),
      env: {},
    });
    expect(res.status).toBe(200);
  });

  it('rejects non-JSON Content-Type with 415 unsupported_media_type', async () => {
    const { input } = buildSampleCharts();
    const res = await onRequestPost({
      request: makePostRequest(input, '203.0.113.22', {
        contentType: 'text/plain; charset=utf-8',
      }),
      env: {},
    });
    expect(res.status).toBe(415);
    expect(await res.json()).toEqual({ ok: false, error: 'unsupported_media_type' });
  });

  it('rejects out-of-range Arcana numbers with 400', async () => {
    const { input } = buildSampleCharts();
    const bad = { ...input, shared: { ...input.shared, e: 23 } };
    const res = await onRequestPost({
      request: makePostRequest(bad, '203.0.113.12'),
      env: {},
    });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid_arcana_vector' });
  });

  it('gates unauthenticated Couples Folios III-V server-side and ignores spoofed tier="unlocked"', async () => {
    const { input } = buildSampleCharts();
    const fullBaseline = composeDeterministicSoulMirrorDossier(input);
    const res = await onRequestPost({
      request: makePostRequest(
        { ...input, tier: 'unlocked', dob: '1993-05-14', partnerName: 'Claire Bennett' },
        '203.0.113.13',
      ),
      env: {},
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('private, no-store');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const raw = await res.text();
    const json = JSON.parse(raw) as {
      ok: boolean;
      dossier: {
        meta: { engine: string; mode: string; tier: string };
        chapters: Array<{
          index: number;
          body: string;
          teaser?: string;
          locked?: boolean;
          partnerAVoice?: string;
          partnerBVoice?: string;
          dinnerPrompt?: string;
        }>;
      };
      privacy: { rawBirthDatesUsed: boolean; namesUsed: boolean; inputs: string[] };
    };
    expect(json.ok).toBe(true);
    expect(json.dossier.meta.engine).toBe('deterministic-atelier');
    expect(json.dossier.meta.mode).toBe('couples');
    expect(json.dossier.meta.tier).toBe('free-preview');
    expect(json.dossier.chapters).toHaveLength(5);

    // Folios I-II are full
    expect(json.dossier.chapters[0].locked).toBe(false);
    expect(json.dossier.chapters[0].body.length).toBeGreaterThan(100);
    expect(json.dossier.chapters[1].locked).toBe(false);
    expect(json.dossier.chapters[1].body.length).toBeGreaterThan(100);

    // Folios III-V are strictly locked server-side
    for (const ch of json.dossier.chapters.slice(2)) {
      expect(ch.locked).toBe(true);
      expect(ch.body).toBe('');
      expect(ch.partnerAVoice).toBeUndefined();
      expect(ch.partnerBVoice).toBeUndefined();
      expect(ch.dinnerPrompt).toBeUndefined();
      expect(wordCount(ch.teaser ?? '')).toBeGreaterThan(10);
      expect(wordCount(ch.teaser ?? '')).toBeLessThanOrEqual(45);
    }

    // Paid verbatim repair scripts MUST NOT appear anywhere in raw response
    expect(raw).not.toContain(fullBaseline.chapters[2].partnerAVoice!);
    expect(raw).not.toContain(fullBaseline.chapters[2].partnerBVoice!);
    expect(raw).not.toContain('1993-05-14');
    expect(raw).not.toContain('Claire Bennett');
  });

  it('unlocks Couples Folios III-V when D1 verifies an active couples or family grant', async () => {
    const { input } = buildSampleCharts();
    const res = await onRequestPost({
      request: makePostRequest(input, '203.0.113.23', { cookie: TEST_SESSION_COOKIE }),
      env: {
        DB: makeMockDb(['couples']),
        WAFFO_CHECKOUT: VALID_TEST_CONFIG,
      },
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      ok: boolean;
      dossier: {
        meta: { tier: string };
        chapters: Array<{ locked?: boolean; body: string; partnerBVoice?: string }>;
      };
    };
    expect(json.dossier.meta.tier).toBe('unlocked');
    expect(json.dossier.chapters[2].locked).toBe(false);
    expect(json.dossier.chapters[2].body.length).toBeGreaterThan(100);
    expect(json.dossier.chapters[2].partnerBVoice).toContain('Partner B');
  });

  it('keeps Couples Folios III-V locked if user only owns personal tier', async () => {
    const { input } = buildSampleCharts();
    const res = await onRequestPost({
      request: makePostRequest(input, '203.0.113.24', { cookie: TEST_SESSION_COOKIE }),
      env: {
        DB: makeMockDb(['personal']),
        WAFFO_CHECKOUT: VALID_TEST_CONFIG,
      },
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      dossier: { meta: { tier: string }; chapters: Array<{ locked?: boolean; body: string }> };
    };
    expect(json.dossier.meta.tier).toBe('free-preview');
    expect(json.dossier.chapters[2].locked).toBe(true);
    expect(json.dossier.chapters[2].body).toBe('');
  });

  it('supports Personal mode: gates Folios II-IV unauthenticated and unlocks with personal grant', async () => {
    const { personalInput } = buildSampleCharts();
    const freeRes = await onRequestPost({
      request: makePostRequest({ ...personalInput, tier: 'unlocked' }, '203.0.113.25'),
      env: {},
    });
    expect(freeRes.status).toBe(200);
    const freeJson = (await freeRes.json()) as {
      dossier: {
        meta: { mode: string; tier: string };
        chapters: Array<{ locked?: boolean; body: string; teaser?: string }>;
      };
    };
    expect(freeJson.dossier.meta.mode).toBe('personal');
    expect(freeJson.dossier.meta.tier).toBe('free-preview');
    expect(freeJson.dossier.chapters).toHaveLength(4);
    expect(freeJson.dossier.chapters[0].locked).toBe(false);
    expect(freeJson.dossier.chapters[0].body.length).toBeGreaterThan(80);
    for (const ch of freeJson.dossier.chapters.slice(1)) {
      expect(ch.locked).toBe(true);
      expect(ch.body).toBe('');
      expect(wordCount(ch.teaser ?? '')).toBeLessThanOrEqual(45);
    }

    const paidRes = await onRequestPost({
      request: makePostRequest(personalInput, '203.0.113.26', { cookie: TEST_SESSION_COOKIE }),
      env: {
        DB: makeMockDb(['personal']),
        WAFFO_CHECKOUT: VALID_TEST_CONFIG,
      },
    });
    expect(paidRes.status).toBe(200);
    const paidJson = (await paidRes.json()) as {
      dossier: {
        meta: { mode: string; tier: string };
        chapters: Array<{ locked?: boolean; body: string }>;
      };
    };
    expect(paidJson.dossier.meta.tier).toBe('unlocked');
    for (const ch of paidJson.dossier.chapters) {
      expect(ch.locked).toBe(false);
      expect(ch.body.length).toBeGreaterThan(80);
    }
  });

  it('uses pluggable OpenAI-compatible LLM when configured, strips middle dots, and never sends PII upstream', async () => {
    const { input } = buildSampleCharts();
    const mockLlmJson = {
      headline: 'The Brass Scales and the Turning Wheel',
      subhead: 'How X Wheel of Fortune \u00B7 VII The Chariot steady inside VIII Justice.',
      emotionalMirror:
        'Partner A wears XIV Temperance outward while X Wheel of Fortune waits underneath. Partner B leads with XXII The Fool and anchors inside VII The Chariot. Your four corners resolve into VIII Justice rather than seventeen. On Shared Tail 21-7-13, naming the reflex early keeps the table warm.',
      unspokenQuestion: 'Which tiny unspoken tally could we put on the table gently tonight?',
      chapters: [1, 2, 3, 4, 5].map((index) => ({
        index,
        title: `Atelier Chapter ${index}`,
        subtitle: `Calibrated editorial reflection ${index} for VIII Justice`,
        teaser:
          'When quiet habits lock gears along Shared Tail 21-7-13, both partners wait for the other to blink first before the repair line arrives.',
        body:
          'This custom atelier prose weaves Partner A and Partner B through continental Major Arcana symbolism, illuminating how X Wheel of Fortune and VII The Chariot meet inside VIII Justice without predicting outcomes.',
        partnerAVoice: 'Partner A can pause and name their pace before over-correcting.',
        partnerBVoice: 'Partner B can slow the wheels and ask how the room actually feels.',
        dinnerPrompt: 'Share one small relief you appreciated from your partner this week.',
      })),
      closingNote: 'Offered strictly for warm self-reflection and adult conversation.',
    };

    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const sentBody = String(init?.body ?? '');
      expect(sentBody).not.toContain('1993-05-14');
      expect(sentBody).not.toContain('Claire');
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(mockLlmJson) } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await onRequestPost({
      request: makePostRequest({ ...input, birthDate: '1993-05-14', name: 'Claire' }, '203.0.113.14'),
      env: {
        SOUL_MIRROR_API_KEY: 'sk-test-pluggable',
        SOUL_MIRROR_API_BASE: 'https://api.example-llm.test/v1',
        SOUL_MIRROR_MODEL: 'atelier-editorial-1',
      },
    });
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const json = (await res.json()) as {
      ok: boolean;
      dossier: { meta: { engine: string; model: string; tier: string }; headline: string; subhead: string; chapters: Array<{ locked?: boolean; body: string }> };
    };
    expect(json.ok).toBe(true);
    expect(json.dossier.meta.engine).toBe('llm-atelier');
    expect(json.dossier.meta.model).toBe('atelier-editorial-1');
    expect(json.dossier.meta.tier).toBe('free-preview');
    expect(json.dossier.headline).toBe('The Brass Scales and the Turning Wheel');
    expect(json.dossier.subhead).not.toContain('\u00B7');
    expect(json.dossier.chapters[2].locked).toBe(true);
    expect(json.dossier.chapters[2].body).toBe('');
  });

  it('rejects LLM output containing banned AI clichés or redline prose and falls back deterministically', async () => {
    const { input } = buildSampleCharts();
    const badSamples = [
      'This draft seamlessly blends Partner A and Partner B into an effortless conversation without naming concrete steps at the kitchen table.',
      'This draft invites you to delve into Shared Tail 21-7-13 and discover a vibrant tapestry of hidden relationship patterns.',
      `This draft mentions ${'gua' + 'ranteed ' + 'divo' + 'rce'} and must never reach the reader under any circumstance regardless of length.`,
    ];

    for (const [idx, mirror] of badSamples.entries()) {
      const fetchMock = vi.fn(async () =>
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    headline: 'Rejected Draft',
                    subhead: 'Should fall back cleanly to local atelier',
                    emotionalMirror: mirror,
                    unspokenQuestion: 'What should we ask tonight?',
                    chapters: [1, 2, 3, 4, 5].map((index) => ({
                      index,
                      title: `Draft ${index}`,
                      subtitle: 'Subtitle here',
                      body: 'A long enough body string to pass length checks while the mirror triggers the editorial safety guard cleanly.',
                      dinnerPrompt: 'A question for tonight.',
                    })),
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
      vi.stubGlobal('fetch', fetchMock);

      const res = await onRequestPost({
        request: makePostRequest(input, `203.0.113.${30 + idx}`),
        env: { OPENAI_API_KEY: 'sk-test-guard' },
      });
      expect(res.status).toBe(200);
      const json = (await res.json()) as {
        ok: boolean;
        dossier: { meta: { engine: string } };
      };
      expect(json.ok).toBe(true);
      expect(json.dossier.meta.engine).toBe('deterministic-atelier');
    }
  });

  it('normalizes Mistral 3.1 24B array-wrapped fields, markdown fences, preamble, and missing fields while keeping redlines strict', () => {
    const { input } = buildSampleCharts();
    const baseline = composeDeterministicSoulMirrorDossier(input, '2027-01-02T00:00:00.000Z');

    expect(coerceProseText(['The Scales and the Wheel'])).toBe('The Scales and the Wheel');
    expect(coerceProseText(['First sentence at the kitchen table.', 'Second calm observation.'])).toBe(
      'First sentence at the kitchen table. Second calm observation.',
    );

    const mistralWrappedResponse = [
      'Certainly, here is the Soul-Mirror dossier JSON:',
      '```json',
      JSON.stringify(
        [
          {
            headline: ['The Scales and the Turning Wheel'],
            // subhead and closingNote omitted -> safely backfilled from deterministic baseline
            emotionalMirror: [
              'Partner A shows XIV Temperance calmly in public while X Wheel of Fortune waits underneath for honest momentum.',
              'Partner B enters through XXII The Fool yet relies on VII The Chariot to steady shared plans.',
              'Your four corners resolve into VIII Justice instead of seventeen, asking for plain speech along Shared Tail 21-7-13.',
            ],
            unspokenQuestion: ['Which quiet household tally could we set down gently before dinner tonight?'],
            chapters: [
              {
                index: 1,
                title: ['Why These Two Charts Recognize Each Other'],
                subtitle: ['Measured warmth meeting brisk movement inside VIII Justice'],
                body: [
                  'Picture a late kitchen-table conversation after a crowded week where neither person has to perform.',
                  'Partner A brings XIV Temperance calm while Partner B brings VII The Chariot focus, turning contrast into practical curiosity.',
                ],
                // dinnerPrompt intentionally omitted -> safely backfilled
              },
              {
                index: 3,
                title: ['Inside Shared Tail 21-7-13'],
                teaser: [
                  'Inside a late-night silence along Tail 21-7-13, both partners wait for the other to soften first before speaking the repair line.',
                ],
                body: [
                  'When tension rises on a tired Tuesday, Partner A smooths words too early while Partner B pushes past the pause.',
                  'Naming that loop aloud before midnight changes the whole room without turning dinner into a courtroom.',
                ],
                partnerAVoice: ['"I stayed overly mild to keep peace — can I say plainly what feels heavy tonight?"'],
                partnerBVoice: ['"I sped past your pause because I wanted a fix — let me sit beside you first."'],
              },
              // Chapters 2, 4, 5 intentionally omitted -> safely backfilled from deterministic baseline
            ],
          },
        ],
        null,
        2,
      ).replace(/}\s*\]$/, '},\n]'),
      '```',
    ].join('\n');

    const extracted = extractJsonObject(mistralWrappedResponse);
    expect(extracted).not.toBeNull();

    const merged = mergeValidatedLlmDossier(extracted, baseline, WORKERS_AI_MISTRAL_MODEL);
    expect(merged).not.toBeNull();
    expect(merged?.meta.engine).toBe('llm-atelier');
    expect(merged?.meta.model).toBe(WORKERS_AI_MISTRAL_MODEL);
    expect(merged?.headline).toBe('The Scales and the Turning Wheel');
    expect(merged?.emotionalMirror).toContain('VIII Justice');
    expect(merged?.subhead).toBe(baseline.subhead);
    expect(merged?.closingNote).toBe(baseline.closingNote);
    expect(merged?.chapters).toHaveLength(5);
    expect(merged?.chapters[0].body).toContain('late kitchen-table conversation');
    expect(merged?.chapters[1].body).toBe(baseline.chapters[1].body);
    expect(merged?.chapters[2].body).toContain('tired Tuesday');
    expect(merged?.chapters[2].teaser).toContain('Tail 21-7-13');
    expect(merged?.chapters[4].body).toBe(baseline.chapters[4].body);

    // Empty object must still be rejected
    expect(mergeValidatedLlmDossier({}, baseline, WORKERS_AI_MISTRAL_MODEL)).toBeNull();

    // Banned AI clichés, birth-date leaks, or redline phrasing inside arrays MUST still reject
    const arrayCliche = {
      headline: ['A Seamless Soul Contract'],
      emotionalMirror: [merged!.emotionalMirror],
      chapters: [{ index: 1, body: [merged!.chapters[0].body] }],
    };
    expect(mergeValidatedLlmDossier(arrayCliche, baseline, WORKERS_AI_MISTRAL_MODEL)).toBeNull();

    const arrayDateLeak = {
      headline: ['The Scales and the Wheel'],
      emotionalMirror: [`Born 1993-05-14 ${merged!.emotionalMirror}`],
      chapters: [{ index: 1, body: [merged!.chapters[0].body] }],
    };
    expect(mergeValidatedLlmDossier(arrayDateLeak, baseline, WORKERS_AI_MISTRAL_MODEL)).toBeNull();
  });

  it('resolves Workers AI dual-model failover (AI_FALLBACK_MODEL + AI_BASE_URL) and enforces paywall on fallback responses', async () => {
    const { input } = buildSampleCharts();
    const cfBase = 'https://api.cloudflare.com/client/v4/accounts/acct-test/ai/v1';

    const autoPair = resolveLlmConfig({
      AI_API_KEY: 'cf-test-token',
      AI_BASE_URL: cfBase,
    });
    expect(autoPair.endpointUrl).toBe(`${cfBase}/chat/completions`);
    expect(autoPair.model).toBe(WORKERS_AI_LLAMA_MODEL);
    expect(autoPair.fallbackModel).toBe(WORKERS_AI_MISTRAL_MODEL);

    const mistralPrimary = resolveLlmConfig({
      AI_API_KEY: 'cf-test-token',
      AI_API_BASE_URL: cfBase,
      AI_MODEL: 'mistral-small-3.1-24b-instruct',
    });
    expect(mistralPrimary.model).toBe(WORKERS_AI_MISTRAL_MODEL);
    expect(mistralPrimary.fallbackModel).toBe(WORKERS_AI_LLAMA_MODEL);

    const optOutFallback = resolveLlmConfig({
      AI_API_KEY: 'cf-test-token',
      AI_API_BASE_URL: cfBase,
      AI_MODEL: WORKERS_AI_LLAMA_MODEL,
      AI_FALLBACK_MODEL: 'none',
    });
    expect(optOutFallback.fallbackModel).toBeUndefined();
    expect(PRIMARY_ATTEMPT_TIMEOUT_MS).toBeLessThan(LLM_TIMEOUT_MS);

    const mistralPayload = {
      headline: ['Quiet Scales at the Kitchen Table'],
      emotionalMirror: [
        'Partner A leads with XIV Temperance steadiness while X Wheel of Fortune quietly hungers for honest momentum at home.',
        'Partner B arrives with XXII The Fool lightness and anchors inside VII The Chariot when shared decisions matter.',
        'Together your corners meet at VIII Justice along Tail 21-7-13, rewarding candor before silence hardens.',
      ],
      unspokenQuestion: ['Which small worry did we carry silently this week instead of naming aloud?'],
      chapters: [1, 2, 3, 4, 5].map((index) => ({
        index,
        title: [`Atelier Folio ${index}`],
        subtitle: [`Grounded VIII Justice reflection ${index}`],
        teaser: [
          'Along Shared Tail 21-7-13, a quiet Tuesday pause locks both reflexes in place right before the verbatim two-voice repair line.',
        ],
        body: [
          'At a quiet kitchen table after an ordinary workday, Partner A and Partner B recognize how X Wheel of Fortune and VII The Chariot balance inside VIII Justice without predicting the future.',
        ],
        partnerAVoice: ['"I held back to keep things smooth — let me tell you plainly what I need."'],
        partnerBVoice: ['"I moved too quickly past your pause — let me listen before we decide."'],
        dinnerPrompt: ['Name one small act of steadiness you noticed from the other this week.'],
      })),
    };

    const calledModels: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as { model?: string };
        calledModels.push(String(body.model ?? ''));
        if (calledModels.length === 1) {
          return new Response('rate limited', { status: 429 });
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: `\`\`\`json\n${JSON.stringify(mistralPayload)}\n\`\`\``,
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }),
    );

    const res = await onRequestPost({
      request: makePostRequest(input, '203.0.113.41'),
      env: {
        AI_API_KEY: 'cf-test-token',
        AI_API_BASE_URL: cfBase,
        AI_MODEL: WORKERS_AI_LLAMA_MODEL,
        AI_FALLBACK_MODEL: WORKERS_AI_MISTRAL_MODEL,
      },
    });
    expect(res.status).toBe(200);
    expect(calledModels).toEqual([WORKERS_AI_LLAMA_MODEL, WORKERS_AI_MISTRAL_MODEL]);

    const json = (await res.json()) as {
      ok: boolean;
      fallbackModelUsed?: boolean;
      dossier: {
        meta: { engine: string; model: string; tier: string };
        headline: string;
        chapters: Array<{ locked?: boolean; body: string; teaser?: string; partnerBVoice?: string }>;
      };
    };
    expect(json.ok).toBe(true);
    expect(json.fallbackModelUsed).toBe(true);
    expect(json.dossier.meta.engine).toBe('llm-atelier');
    expect(json.dossier.meta.model).toBe(WORKERS_AI_MISTRAL_MODEL);
    expect(json.dossier.meta.tier).toBe('free-preview');
    expect(json.dossier.headline).toBe('Quiet Scales at the Kitchen Table');
    // Server-side paywall MUST remain locked on Folios III-V even after fallback switch
    expect(json.dossier.chapters[0].locked).toBe(false);
    expect(json.dossier.chapters[0].body).toContain('quiet kitchen table');
    expect(json.dossier.chapters[2].locked).toBe(true);
    expect(json.dossier.chapters[2].body).toBe('');
    expect(json.dossier.chapters[2].partnerBVoice).toBeUndefined();
    expect(json.dossier.chapters[2].teaser).toContain('Tail 21-7-13');

    // When BOTH primary (timeout) and fallback (503) fail, return HTTP 200 deterministic dossier (never 500/empty)
    const failModels: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as { model?: string };
        failModels.push(String(body.model ?? ''));
        if (failModels.length === 1) {
          throw new DOMException('Request timed out', 'TimeoutError');
        }
        return new Response('upstream unavailable', { status: 503 });
      }),
    );

    const resDoubleFail = await onRequestPost({
      request: makePostRequest(input, '203.0.113.42'),
      env: {
        AI_API_KEY: 'cf-test-token',
        AI_API_BASE_URL: cfBase,
        AI_MODEL: WORKERS_AI_MISTRAL_MODEL,
        AI_FALLBACK_MODEL: WORKERS_AI_LLAMA_MODEL,
      },
    });
    expect(resDoubleFail.status).toBe(200);
    expect(failModels).toEqual([WORKERS_AI_MISTRAL_MODEL, WORKERS_AI_LLAMA_MODEL]);
    const fallbackJson = (await resDoubleFail.json()) as {
      ok: boolean;
      dossier: { meta: { engine: string; tier: string }; chapters: Array<{ locked?: boolean }> };
    };
    expect(fallbackJson.ok).toBe(true);
    expect(fallbackJson.dossier.meta.engine).toBe('deterministic-atelier');
    expect(fallbackJson.dossier.meta.tier).toBe('free-preview');
    expect(fallbackJson.dossier.chapters).toHaveLength(5);
  });

  it('trims free-preview LLM requests to teaser-only locked chapters and accepts raw-newline Mistral JSON', async () => {
    const { input, personalInput } = buildSampleCharts();
    const cfBase = 'https://api.cloudflare.com/client/v4/accounts/acct-test/ai/v1';

    // Couples free-preview: LLM only returns full Folios I-II + teaser-only Folios III-V (no wasted locked bodies)
    const slimCouplesJson = `{"headline":["The Kitchen Table Scales"],"subhead":["Partner A and Partner B meeting inside VIII Justice"],"emotionalMirror":["Partner A wears XIV Temperance calmly while X Wheel of Fortune waits underneath.\nPartner B leads with XXII The Fool and anchors inside VII The Chariot along Shared Tail 21-7-13."],"unspokenQuestion":["Which quiet worry could we put on the table before dinner tonight?"],"chapters":[{"index":1,"title":["Why Two Charts Pause Together"],"subtitle":["Craft meeting pace inside VIII Justice"],"body":["At a quiet table after a long shift, Partner A brings XIV Temperance balance while Partner B brings VII The Chariot focus, turning contrast into steady companionship."],"dinnerPrompt":["What small moment made this week feel steadier together?"]},{"index":2,"title":["The Attachment Pause"],"subtitle":["Love Nodes under pressure"],"body":["When an evening text lands blunt, Partner A steps back while Partner B accelerates, until one plain reassurance resets the room cleanly."],"partnerAVoice":["Partner A softens once a calm pause feels welcomed rather than rushed."],"partnerBVoice":["Partner B relaxes when expectations are spoken plainly without hints."],"dinnerPrompt":["How can we signal a twenty-minute breather warmly?"]},{"index":3,"title":["Inside Shared Tail 21-7-13"],"subtitle":["The midnight loop"],"teaser":["Along Shared Tail 21-7-13, a late-night silence locks both protective habits in place right before Folio III reveals the exact two-voice repair openers."]},{"index":4,"title":["Home, Bills & Effort"],"subtitle":["Money bridge"],"teaser":["Splitting recurring bills and invisible errands tests both charts across Hinge M right before Folio IV names the clean household rule."]},{"index":5,"title":["The 2026 Shared Season"],"subtitle":["Annual pacing"],"teaser":["In 2026, two distinct Personal Years pull on different weeks before Folio V anchors your ten-minute Sunday table reset."]}],"closingNote":["Offered strictly for candid adult conversation, never as prediction."]}`;

    let capturedMaxTokens = 0;
    let capturedUserPrompt = '';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        const parsed = JSON.parse(String(init?.body ?? '{}')) as {
          max_tokens?: number;
          messages?: Array<{ role: string; content: string }>;
        };
        capturedMaxTokens = parsed.max_tokens ?? 0;
        capturedUserPrompt = parsed.messages?.[1]?.content ?? '';
        return new Response(
          JSON.stringify({ choices: [{ message: { content: slimCouplesJson } }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }),
    );

    const couplesRes = await onRequestPost({
      request: makePostRequest(input, '203.0.113.45'),
      env: {
        AI_API_KEY: 'cf-test-token',
        AI_API_BASE_URL: cfBase,
        AI_MODEL: WORKERS_AI_LLAMA_MODEL,
      },
    });
    expect(couplesRes.status).toBe(200);
    expect(capturedMaxTokens).toBe(1050);
    expect(capturedUserPrompt).toContain('"tier":"free-preview"');
    expect(capturedUserPrompt).toContain('<=30 words');
    const couplesJson = (await couplesRes.json()) as {
      ok: boolean;
      dossier: {
        meta: { engine: string; tier: string };
        chapters: Array<{ locked?: boolean; body: string; teaser?: string }>;
      };
    };
    expect(couplesJson.dossier.meta.engine).toBe('llm-atelier');
    expect(couplesJson.dossier.meta.tier).toBe('free-preview');
    expect(couplesJson.dossier.chapters[0].locked).toBe(false);
    expect(couplesJson.dossier.chapters[0].body).toContain('quiet table after a long shift');
    expect(couplesJson.dossier.chapters[1].locked).toBe(false);
    expect(couplesJson.dossier.chapters[2].locked).toBe(true);
    expect(couplesJson.dossier.chapters[2].body).toBe('');
    expect(couplesJson.dossier.chapters[2].teaser).toContain('two-voice repair openers');
    for (const lockedCh of couplesJson.dossier.chapters.slice(2)) {
      expect(wordCount(lockedCh.teaser ?? '')).toBeLessThanOrEqual(30);
    }

    // Over-long LLM teaser on a locked free-preview folio is capped strictly to <= 30 words
    const baselineCouples = composeDeterministicSoulMirrorDossier(input, '2027-01-02T00:00:00.000Z');
    const verboseTeaserMerged = mergeValidatedLlmDossier(
      {
        headline: 'Quiet Scales at the Kitchen Table',
        emotionalMirror:
          'Partner A wears XIV Temperance calmly while X Wheel of Fortune waits underneath. Partner B leads with XXII The Fool and anchors inside VII The Chariot along Shared Tail 21-7-13.',
        chapters: [
          {
            index: 1,
            body: 'At a quiet table after a long shift, Partner A brings XIV Temperance balance while Partner B brings VII The Chariot focus inside VIII Justice.',
          },
          {
            index: 3,
            teaser:
              'Along Shared Tail 21-7-13 on a tired Tuesday evening at home, both partners pause in heavy silence waiting for the other person to soften first before Folio III reveals both verbatim two-voice repair openers and the full de-escalation sequence.',
          },
        ],
      },
      baselineCouples,
      WORKERS_AI_LLAMA_MODEL,
      'free-preview',
    );
    expect(verboseTeaserMerged).not.toBeNull();
    expect(wordCount(verboseTeaserMerged!.chapters[2].teaser ?? '')).toBeLessThanOrEqual(30);

    // Personal free-preview: uses 920 max_tokens and accepts Folio I full + Folios II-IV teasers only
    const slimPersonalJson = {
      headline: ['Quiet Temperance Over a Turning Wheel'],
      emotionalMirror: [
        'People read your XIV Temperance calm first, yet privately X Wheel of Fortune asks for honest forward motion rather than polite waiting.',
      ],
      unspokenQuestion: ['Where did I keep smiling this week when I wanted a plainer boundary?'],
      chapters: [
        {
          index: 1,
          title: ['Outer Mask vs. Private Core'],
          subtitle: ['Temperance doorway over Wheel center'],
          body: [
            'At work and around friends, XIV Temperance makes you look unflappable, while X Wheel of Fortune privately hungers for real momentum and candid conversations.',
          ],
          dinnerPrompt: ['What one small preference can I voice plainly tomorrow?'],
        },
        {
          index: 2,
          title: ['Love Node Reflex'],
          subtitle: ['Attachment cues'],
          teaser: [
            'When a reply arrives late, your guarded habit takes over before Folio II names the calm reassurance cue that lowers your armor.',
          ],
        },
        {
          index: 3,
          title: ['Karmic Tail & Money Channel'],
          subtitle: ['Self-worth and cash flow'],
          teaser: [
            'When household budgets tighten, your Karmic Tail pulls on Money Node K right before Folio III maps your clean spending boundary.',
          ],
        },
        {
          index: 4,
          title: ['2026 Season Reset'],
          subtitle: ['Weekly stamina'],
          teaser: [
            'In 2026, your Personal Year shifts weekly energy before Folio IV gives you a concrete ten-minute Sunday table reset.',
          ],
        },
      ],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        const parsed = JSON.parse(String(init?.body ?? '{}')) as { max_tokens?: number };
        capturedMaxTokens = parsed.max_tokens ?? 0;
        return new Response(
          JSON.stringify({ choices: [{ message: { content: JSON.stringify(slimPersonalJson) } }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }),
    );

    const personalRes = await onRequestPost({
      request: makePostRequest(personalInput, '203.0.113.46'),
      env: {
        AI_API_KEY: 'cf-test-token',
        AI_API_BASE_URL: cfBase,
        AI_MODEL: WORKERS_AI_MISTRAL_MODEL,
      },
    });
    expect(personalRes.status).toBe(200);
    expect(capturedMaxTokens).toBe(920);
    const personalJson = (await personalRes.json()) as {
      ok: boolean;
      dossier: {
        meta: { engine: string; mode: string; tier: string };
        chapters: Array<{ locked?: boolean; body: string; teaser?: string }>;
      };
    };
    expect(personalJson.dossier.meta.engine).toBe('llm-atelier');
    expect(personalJson.dossier.meta.mode).toBe('personal');
    expect(personalJson.dossier.meta.tier).toBe('free-preview');
    expect(personalJson.dossier.chapters[0].locked).toBe(false);
    expect(personalJson.dossier.chapters[0].body).toContain('unflappable');
    for (const lockedCh of personalJson.dossier.chapters.slice(1)) {
      expect(lockedCh.locked).toBe(true);
      expect(lockedCh.body).toBe('');
      expect(wordCount(lockedCh.teaser ?? '')).toBeGreaterThan(10);
      expect(wordCount(lockedCh.teaser ?? '')).toBeLessThanOrEqual(45);
    }
  });

  it('supports multilingual locale="es" and locale="pt-BR" (with pt -> pt-BR) across Couples & Personal modes with zero English leakage, zero vosotros, KV-cache prompts, and serverTier hard paywall', async () => {
    const { chartA, chartB, compatChart, pairDossier, input, personalInput } = buildSampleCharts();
    expect(normalizeSoulMirrorLocale('pt')).toBe('pt-BR');
    expect(normalizeSoulMirrorLocale('pt-BR')).toBe('pt-BR');
    expect(normalizeSoulMirrorLocale('es-MX')).toBe('es');
    expect(normalizeSoulMirrorLocale(undefined)).toBe('en');

    // Sanitizer normalizes locale and preserves Zero-PII
    const sanitizedPt = sanitizeAnySoulMirrorRequest({
      ...input,
      locale: 'pt',
      birthDate: '1993-05-14',
      name: 'Claire',
    });
    expect(sanitizedPt).toMatchObject({ locale: 'pt-BR' });
    expect(JSON.stringify(sanitizedPt)).not.toContain('1993');
    expect(JSON.stringify(sanitizedPt)).not.toContain('Claire');

    // KV-Cache static system prompts stay byte-identical per locale and user scopeHint stays native (zero English hint leakage)
    const esMessagesA = buildSoulMirrorLlmMessages({ ...input, locale: 'es', lens: 'romantic' }, 'free-preview');
    const esMessagesB = buildSoulMirrorLlmMessages({ ...personalInput, locale: 'es', lens: 'creative' }, 'unlocked');
    expect(esMessagesA[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT_ES);
    expect(esMessagesB[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT_ES);
    expect(esMessagesA[1].content).not.toContain('For tier=');
    expect(esMessagesB[1].content).not.toContain('For tier=');

    const ptMessagesA = buildSoulMirrorLlmMessages({ ...input, locale: 'pt-BR', lens: 'long_term' }, 'free-preview');
    const ptMessagesB = buildSoulMirrorLlmMessages({ ...personalInput, locale: 'pt-BR', lens: 'new_spark' }, 'unlocked');
    expect(ptMessagesA[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT_PT_BR);
    expect(ptMessagesB[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT_PT_BR);
    expect(ptMessagesA[1].content).not.toContain('For tier=');
    expect(ptMessagesB[1].content).not.toContain('For tier=');

    // Deterministic fallbacks in es & pt-BR have zero English leakage, zero middle dots, zero clichés, <3% Folio I overlap
    for (const loc of ['es', 'pt-BR'] as const) {
      const couplesDossiers = SOUL_MIRROR_LENSES.map((lens) =>
        composeDeterministicSoulMirrorDossier(
          { ...input, locale: loc, lens: lens.id },
          '2027-01-02T00:00:00.000Z',
        ),
      );
      expect(new Set(couplesDossiers.map((d) => d.emotionalMirror)).size).toBe(4);
      for (const dossier of couplesDossiers) {
        expect(dossier.meta.locale).toBe(loc);
        expect(dossier.chapters).toHaveLength(5);
        expect(hasEnglishLeakage(dossier.emotionalMirror, loc)).toBe(false);
        expect(hasEnglishLeakage(dossier.headline, loc)).toBe(false);
        expect(hasEnglishLeakage(dossier.chapters[0].body, loc)).toBe(false);
        expect(hasBannedAiCliche(JSON.stringify(dossier), loc)).toBe(false);
        expect(JSON.stringify(dossier)).not.toContain('\u00B7');
        expect(eightGramOverlap(dossier.emotionalMirror, dossier.chapters[0].body)).toBeLessThan(0.03);
        for (const ch of dossier.chapters.slice(2)) {
          expect(hasEnglishLeakage(ch.teaser ?? '', loc)).toBe(false);
          expect(wordCount(ch.teaser ?? '')).toBeLessThanOrEqual(45);
        }
      }

      const personalDossier = composeDeterministicPersonalDossier(
        { ...personalInput, locale: loc },
        '2027-01-02T00:00:00.000Z',
      );
      expect(personalDossier.meta.locale).toBe(loc);
      expect(personalDossier.chapters).toHaveLength(4);
      expect(hasEnglishLeakage(personalDossier.emotionalMirror, loc)).toBe(false);
      expect(hasEnglishLeakage(personalDossier.chapters[0].body, loc)).toBe(false);
      expect(hasBannedAiCliche(JSON.stringify(personalDossier), loc)).toBe(false);
      expect(eightGramOverlap(personalDossier.emotionalMirror, personalDossier.chapters[0].body)).toBeLessThan(0.03);
    }

    // POST /api/soul-mirror enforces serverTier hard lock & returns normalized locale (pt -> pt-BR)
    const ptRes = await onRequestPost({
      request: makePostRequest(
        { ...input, locale: 'pt', tier: 'unlocked', dob: '1993-05-14', name: 'Claire' },
        '203.0.113.51',
      ),
      env: {},
    });
    expect(ptRes.status).toBe(200);
    const ptRaw = await ptRes.text();
    const ptJson = JSON.parse(ptRaw) as {
      ok: boolean;
      locale: string;
      dossier: {
        meta: { locale: string; tier: string; engine: string };
        emotionalMirror: string;
        chapters: Array<{ locked?: boolean; body: string; teaser?: string; partnerAVoice?: string }>;
      };
    };
    expect(ptJson.ok).toBe(true);
    expect(ptJson.locale).toBe('pt-BR');
    expect(ptJson.dossier.meta.locale).toBe('pt-BR');
    expect(ptJson.dossier.meta.tier).toBe('free-preview');
    expect(hasEnglishLeakage(ptJson.dossier.emotionalMirror, 'pt-BR')).toBe(false);
    expect(ptJson.dossier.chapters[2].locked).toBe(true);
    expect(ptJson.dossier.chapters[2].body).toBe('');
    expect(ptJson.dossier.chapters[2].partnerAVoice).toBeUndefined();
    expect(ptRaw).not.toContain('1993-05-14');
    expect(ptRaw).not.toContain('Claire');

    // English leakage or Spanish redline/vosotros from upstream LLM MUST reject and fall back to native es (never English)
    const badEsPayloads = [
      // English leakage
      {
        headline: 'The Scales and the Wheel',
        emotionalMirror:
          'Partner A wears XIV Temperance calmly while X Wheel of Fortune waits underneath for honest momentum between both partners.',
        chapters: [
          {
            index: 1,
            title: 'Why These Charts Meet',
            body: 'At a quiet kitchen table after an ordinary evening shift, Partner A and Partner B recognize their shared rhythm cleanly.',
          },
        ],
      },
      // Spanish doom redline
      {
        headline: 'La Balanza y la Rueda',
        emotionalMirror:
          'Esta lectura predice un divorcio garantizado para Persona A y Persona B porque la Cola Kármica marca un conflicto inevitable en casa.',
        chapters: [
          {
            index: 1,
            title: 'Encuentro de cartas',
            body: 'Persona A y Persona B comparten una conversación honesta en la mesa de la cocina mientras organizan sus acuerdos cotidianos.',
          },
        ],
      },
      // Spain-only vosotros slip
      {
        headline: 'La Balanza y la Rueda',
        emotionalMirror:
          'Comparad vuestras fechas y hablad de la Cola Kármica porque recorred el mismo camino en silencio cada noche sin decíroslo.',
        chapters: [
          {
            index: 1,
            title: 'Encuentro de cartas',
            body: 'Persona A y Persona B comparten una conversación honesta en la mesa de la cocina mientras organizan sus acuerdos cotidianos.',
          },
        ],
      },
    ];

    for (const [idx, badDraft] of badEsPayloads.entries()) {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () =>
          new Response(
            JSON.stringify({ choices: [{ message: { content: JSON.stringify(badDraft) } }] }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
        ),
      );
      const esGuardRes = await onRequestPost({
        request: makePostRequest({ ...input, locale: 'es' }, `203.0.113.${60 + idx}`),
        env: { OPENAI_API_KEY: 'sk-test-es-guard' },
      });
      expect(esGuardRes.status).toBe(200);
      const esGuardJson = (await esGuardRes.json()) as {
        ok: boolean;
        locale: string;
        dossier: { meta: { engine: string; locale: string }; emotionalMirror: string };
      };
      expect(esGuardJson.ok).toBe(true);
      expect(esGuardJson.locale).toBe('es');
      expect(esGuardJson.dossier.meta.engine).toBe('deterministic-atelier');
      expect(esGuardJson.dossier.meta.locale).toBe('es');
      expect(hasEnglishLeakage(esGuardJson.dossier.emotionalMirror, 'es')).toBe(false);
    }

    // Valid Mistral 3.1 array-wrapped pt-BR response passes validation and preserves English keys + paywall
    const validPtMistral = {
      headline: ['A Balança e a Roda na Mesa'],
      subhead: ['Pessoa A e Pessoa B em VIII A Justiça'],
      emotionalMirror: [
        'Pessoa A mostra XIV A Temperança por fora enquanto X A Roda da Fortuna pede movimento franco em casa.',
        'Pessoa B chega com XXII O Louco e encontra firmeza em VII O Carro na Cauda Cármica 21-7-13.',
      ],
      unspokenQuestion: ['Qual pequena tarefa silenciosa podemos dividir melhor nesta semana?'],
      chapters: [
        {
          index: 1,
          title: ['Por que esses mapas se reconhecem'],
          subtitle: ['Ritmo e medida em VIII A Justiça'],
          body: [
            'Em uma mesa calma depois de um dia comprido, Pessoa A traz a serenidade de XIV A Temperança enquanto Pessoa B oferece a direção de VII O Carro, transformando contraste em parceria real.',
          ],
          dinnerPrompt: ['Conte um gesto simples que trouxe alívio nesta semana.'],
        },
        {
          index: 2,
          title: ['A dança silenciosa do apego'],
          subtitle: ['Afeto e clareza sob pressão'],
          body: [
            'Quando uma mensagem chega curta demais, Pessoa A recua para pensar enquanto Pessoa B acelera para resolver, até que uma frase simples devolve calma à conversa.',
          ],
          partnerAVoice: ['Pessoa A relaxa quando uma pausa breve é acolhida com respeito.'],
          partnerBVoice: ['Pessoa B descansa quando expectativas são ditas sem rodeios.'],
          dinnerPrompt: ['Como combinar uma pausa de vinte minutos sem gerar distância?'],
        },
        {
          index: 3,
          title: ['Cauda Cármica 21-7-13'],
          subtitle: ['Ciclo de madrugada'],
          teaser: [
            'No silêncio de madrugada da Cauda Cármica 21-7-13, os dois reflexos travam ao mesmo tempo logo antes de o Fólio III mostrar as falas prontas de reparo.',
          ],
        },
      ],
      closingNote: ['Apenas para reflexão simbólica e diálogo sincero entre adultos.'],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({ choices: [{ message: { content: JSON.stringify(validPtMistral) } }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );
    const livePtRes = await onRequestPost({
      request: makePostRequest({ ...input, locale: 'pt-BR' }, '203.0.113.70'),
      env: {
        AI_API_KEY: 'cf-test-token',
        AI_API_BASE_URL: 'https://api.cloudflare.com/client/v4/accounts/acct-test/ai/v1',
        AI_MODEL: WORKERS_AI_MISTRAL_MODEL,
      },
    });
    expect(livePtRes.status).toBe(200);
    const livePtJson = (await livePtRes.json()) as {
      ok: boolean;
      locale: string;
      dossier: {
        meta: { engine: string; locale: string; tier: string };
        headline: string;
        chapters: Array<{ locked?: boolean; body: string; teaser?: string }>;
      };
    };
    expect(livePtJson.locale).toBe('pt-BR');
    expect(livePtJson.dossier.meta.engine).toBe('llm-atelier');
    expect(livePtJson.dossier.meta.tier).toBe('free-preview');
    expect(livePtJson.dossier.headline).toBe('A Balança e a Roda na Mesa');
    expect(livePtJson.dossier.chapters[2].locked).toBe(true);
    expect(livePtJson.dossier.chapters[2].body).toBe('');
    expect(livePtJson.dossier.chapters[2].teaser).toContain('Cauda Cármica 21-7-13');

    // Multilingual 30-42 word cliffhanger teaser stays intact without 30-word mid-sentence chop
    const ptTeaser34Words =
      'No silêncio de madrugada da Cauda Cármica 21-7-13, os dois reflexos de proteção travam ao mesmo tempo na cozinha enquanto cada pessoa espera um sinal calmo antes das falas prontas de reparo do Fólio III.';
    expect(wordCount(ptTeaser34Words)).toBeGreaterThan(30);
    expect(wordCount(ptTeaser34Words)).toBeLessThanOrEqual(42);
    const baselinePt = composeDeterministicSoulMirrorDossier(
      { ...input, locale: 'pt-BR' },
      '2027-01-02T00:00:00.000Z',
    );
    const mergedPt34 = mergeValidatedLlmDossier(
      {
        ...validPtMistral,
        chapters: [
          validPtMistral.chapters[0],
          validPtMistral.chapters[1],
          { index: 3, title: ['Cauda Cármica 21-7-13'], teaser: [ptTeaser34Words] },
        ],
      },
      baselinePt,
      WORKERS_AI_MISTRAL_MODEL,
      'free-preview',
    );
    expect(mergedPt34?.chapters[2].teaser).toBe(ptTeaser34Words);

    // Personal mode POST /api/soul-mirror enforces serverTier lock for es & pt -> pt-BR
    for (const [reqLoc, expLoc] of [
      ['es', 'es'],
      ['pt', 'pt-BR'],
    ] as const) {
      const pRes = await onRequestPost({
        request: makePostRequest(
          { ...personalInput, locale: reqLoc, tier: 'unlocked', dob: '1993-05-14', name: 'Claire' },
          reqLoc === 'es' ? '203.0.113.71' : '203.0.113.72',
        ),
        env: {},
      });
      expect(pRes.status).toBe(200);
      const pRaw = await pRes.text();
      const pJson = JSON.parse(pRaw) as {
        ok: boolean;
        locale: string;
        dossier: {
          meta: { mode: string; locale: string; tier: string };
          emotionalMirror: string;
          chapters: Array<{ locked?: boolean; body: string; teaser?: string }>;
        };
      };
      expect(pJson.ok).toBe(true);
      expect(pJson.locale).toBe(expLoc);
      expect(pJson.dossier.meta.mode).toBe('personal');
      expect(pJson.dossier.meta.locale).toBe(expLoc);
      expect(pJson.dossier.meta.tier).toBe('free-preview');
      expect(hasEnglishLeakage(pJson.dossier.emotionalMirror, expLoc)).toBe(false);
      expect(pJson.dossier.chapters[0].locked).toBe(false);
      for (const ch of pJson.dossier.chapters.slice(1)) {
        expect(ch.locked).toBe(true);
        expect(ch.body).toBe('');
        expect(hasEnglishLeakage(ch.teaser ?? '', expLoc)).toBe(false);
      }
      expect(pRaw).not.toContain('1993-05-14');
      expect(pRaw).not.toContain('Claire');
    }

    // Frontend SoulMirrorSection & PersonalSoulMirrorCard render localized es & pt-BR UI cleanly
    const esCouplesHtml = renderToStaticMarkup(
      createElement(SoulMirrorSection, {
        chartA,
        chartB,
        compatChart,
        sharedArcanaNumbers: pairDossier.sharedArcana.map((i) => i.arcana),
        targetYear: 2027,
        readingReady: true,
        unlockedCouples: false,
        locale: 'es',
        onUnlockCouples: () => {},
        onOpenSample: () => {},
      }),
    );
    expect(esCouplesHtml).toContain('FOLIO I — ESPEJO EMOCIONAL GRATIS');
    expect(esCouplesHtml).toContain('Generar dossier Soul-Mirror (5 capítulos)');
    expect(esCouplesHtml).not.toContain('\u00B7');

    const ptPersonalHtml = renderToStaticMarkup(
      createElement(PersonalSoulMirrorCard, {
        chart: chartA,
        targetYear: 2027,
        readingReady: true,
        unlockedPersonal: false,
        locale: 'pt-BR',
        onUnlockPersonal: () => {},
        onOpenSample: () => {},
      }),
    );
    expect(ptPersonalHtml).toContain('FÓLIO INDIVIDUAL I — ESPELHO EMOCIONAL GRÁTIS');
    expect(ptPersonalHtml).toContain('Gerar espelho pessoal (4 fólios)');
    expect(ptPersonalHtml).not.toContain('\u00B7');
  });
});
