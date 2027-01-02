import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { synthesizePairDossier } from '../lib/synthesis';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import {
  SOUL_MIRROR_LENSES,
  SOUL_MIRROR_SYSTEM_PROMPT,
  buildPersonalSoulMirrorInputFromChart,
  buildSoulMirrorInputFromCharts,
  buildSoulMirrorLlmMessages,
  composeDeterministicPersonalDossier,
  composeDeterministicSoulMirrorDossier,
  composeEmotionalMirrorPreview,
  composePersonalMirrorPreview,
  hasBannedAiCliche,
  sanitizeSoulMirrorRequest,
  stripSoulMirrorPii,
} from '../lib/soulMirrorEngine';
import {
  onRequest,
  onRequestPost,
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
  it('enforces LLM_TIMEOUT_MS <= 12_000 in the Pages Function', () => {
    const match = soulMirrorFnSource.match(/const\s+LLM_TIMEOUT_MS\s*=\s*([\d_]+)\s*;/);
    expect(match).toBeTruthy();
    const timeoutMs = Number(match![1].replaceAll('_', ''));
    expect(timeoutMs).toBeGreaterThan(0);
    expect(timeoutMs).toBeLessThanOrEqual(12_000);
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

  it('keeps the KV-Cache system prompt byte-identical across modes and lenses', () => {
    const { input, personalInput } = buildSampleCharts();
    const couplesRomantic = buildSoulMirrorLlmMessages({ ...input, lens: 'romantic' });
    const couplesCreative = buildSoulMirrorLlmMessages({ ...input, lens: 'creative' });
    const personalLongTerm = buildSoulMirrorLlmMessages({ ...personalInput, lens: 'long_term' });

    expect(couplesRomantic[0].role).toBe('system');
    expect(couplesRomantic[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT);
    expect(couplesCreative[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT);
    expect(personalLongTerm[0].content).toBe(SOUL_MIRROR_SYSTEM_PROMPT);
    expect(SOUL_MIRROR_SYSTEM_PROMPT).not.toContain('\u00B7');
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
});
