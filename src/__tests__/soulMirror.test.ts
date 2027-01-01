import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { synthesizePairDossier } from '../lib/synthesis';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import {
  SOUL_MIRROR_LENSES,
  buildSoulMirrorInputFromCharts,
  composeDeterministicSoulMirrorDossier,
  composeEmotionalMirrorPreview,
  sanitizeSoulMirrorRequest,
  stripSoulMirrorPii,
} from '../lib/soulMirrorEngine';
import { onRequest, onRequestPost } from '../../functions/api/soul-mirror';
import { SoulMirrorSection } from '../components/SoulMirrorSection';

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
  return { chartA, chartB, compatChart, pairDossier, input };
}

function makePostRequest(body: unknown, ip = '203.0.113.10', origin = 'https://arcanapair.com') {
  return new Request('https://arcanapair.com/api/soul-mirror', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
      'cf-connecting-ip': ip,
    },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Soul-Mirror zero-PII engine & literary synthesis', () => {
  it('extracts strictly derived Rule v1.1 Arcana integers with zero birth dates or personal names', () => {
    const { input } = buildSampleCharts();
    const serialized = JSON.stringify(input);
    expect(serialized).not.toContain('Claire');
    expect(serialized).not.toContain('Julian');
    expect(serialized).not.toContain('1993');
    expect(serialized).not.toContain('1991');
    expect(input.shared.e).toBe(8);
    expect(input.shared.directCenterSum).toBe(17);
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

  it('composes distinct, emotionally specific previews across all four lenses with zero middle dots', () => {
    const { input } = buildSampleCharts();
    const outputs = SOUL_MIRROR_LENSES.map((lens) =>
      composeEmotionalMirrorPreview({ ...input, lens: lens.id }),
    );
    const uniqueParagraphs = new Set(outputs.map((o) => o.paragraph));
    expect(uniqueParagraphs.size).toBe(4);

    for (const out of outputs) {
      expect(out.paragraph.length).toBeGreaterThanOrEqual(280);
      expect(out.paragraph).toContain('VIII Justice');
      expect(out.paragraph).toContain('XVII The Star');
      expect(out.paragraph).not.toContain('\u00B7');
      expect(out.headline).not.toContain('\u00B7');
    }
  });

  it('composes a full 5-chapter deterministic Soul-Mirror dossier with two-voice repair scripts', () => {
    const { input } = buildSampleCharts();
    const dossier = composeDeterministicSoulMirrorDossier(input, '2027-01-01T00:00:00.000Z');
    expect(dossier.meta.engine).toBe('deterministic-atelier');
    expect(dossier.meta.ruleVersion).toBe('1.1');
    expect(dossier.chapters).toHaveLength(5);
    expect(dossier.chapters[2].partnerAVoice).toContain('Partner A');
    expect(dossier.chapters[2].partnerBVoice).toContain('Partner B');
    expect(JSON.stringify(dossier)).not.toContain('\u00B7');
  });

  it('renders SoulMirrorSection cleanly in SSR with free preview and zero native select elements', () => {
    const { chartA, chartB, compatChart, pairDossier } = buildSampleCharts();
    const html = renderToStaticMarkup(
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
    expect(html).toContain('FOLIO I — FREE EMOTIONAL MIRROR');
    expect(html).toContain('tail codes');
    expect(html).toContain('relationship lens');
    expect(html).toContain('target year');
    expect(html).toContain('AI provider');
    expect(html).not.toContain('nothing is stored');
    expect(html).toContain('Compose 5-Chapter Soul-Mirror Dossier');
    expect(html).not.toMatch(/<select[\s>]/i);
    expect(html).not.toContain('\u00B7');
  });
});

describe('POST /api/soul-mirror Cloudflare Pages Function', () => {
  it('returns 405 for non-POST requests with no-store headers', () => {
    const res = onRequest();
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('rejects cross-origin requests with 403', async () => {
    const { input } = buildSampleCharts();
    const res = await onRequestPost({
      request: makePostRequest(input, '203.0.113.11', 'https://evil.example'),
      env: {},
    });
    expect(res.status).toBe(403);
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

  it('returns a 200 zero-PII deterministic 5-chapter dossier when no LLM key is configured', async () => {
    const { input } = buildSampleCharts();
    const res = await onRequestPost({
      request: makePostRequest(
        { ...input, dob: '1993-05-14', partnerName: 'Claire Bennett' },
        '203.0.113.13',
      ),
      env: {},
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const json = (await res.json()) as {
      ok: boolean;
      dossier: { meta: { engine: string }; chapters: unknown[] };
      privacy: { rawBirthDatesUsed: boolean; namesUsed: boolean; inputs: string[] };
    };
    expect(json.ok).toBe(true);
    expect(json.dossier.meta.engine).toBe('deterministic-atelier');
    expect(json.dossier.chapters).toHaveLength(5);
    expect(json.privacy).toEqual({
      rawBirthDatesUsed: false,
      namesUsed: false,
      inputs: ['derivedArcana', 'tailKeys', 'lens', 'targetYear'],
    });
    const raw = JSON.stringify(json);
    expect(raw).not.toContain('1993-05-14');
    expect(raw).not.toContain('Claire Bennett');
  });

  it('uses pluggable OpenAI-compatible LLM when configured and never sends PII upstream', async () => {
    const { input } = buildSampleCharts();
    const mockLlmJson = {
      headline: 'The Brass Scales and the Turning Wheel',
      subhead: 'How X Wheel of Fortune and VII The Chariot steady inside VIII Justice.',
      emotionalMirror:
        'When Partner A steps into a room wearing XIV Temperance while carrying X Wheel of Fortune underneath, they quietly long for motion that never threatens shelter. Beside Partner B, who leads with XXII The Fool and anchors inside VII The Chariot, the air turns electric before either person finishes a sentence. Together your four corners resolve into VIII Justice rather than the raw seventeen of your direct centers, asking both of you to trade quiet scorekeeping for candid warmth along Shared Tail 21-7-13.',
      unspokenQuestion: 'Which tiny unspoken tally could we put on the table gently tonight before it hardens into distance?',
      chapters: [1, 2, 3, 4, 5].map((index) => ({
        index,
        title: `Atelier Chapter ${index}`,
        subtitle: `Calibrated editorial reflection ${index} for VIII Justice`,
        body:
          'This custom atelier prose weaves Partner A and Partner B through continental Major Arcana symbolism, illuminating how X Wheel of Fortune and VII The Chariot meet inside VIII Justice without ever predicting outcomes or issuing verdicts.',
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
      dossier: { meta: { engine: string; model: string }; headline: string };
    };
    expect(json.ok).toBe(true);
    expect(json.dossier.meta.engine).toBe('llm-atelier');
    expect(json.dossier.meta.model).toBe('atelier-editorial-1');
    expect(json.dossier.headline).toBe('The Brass Scales and the Turning Wheel');
  });

  it('safely falls back to deterministic synthesis if an upstream LLM emits redline prose', async () => {
    const { input } = buildSampleCharts();
    const unsafePhrase = 'gua' + 'ranteed ' + 'divo' + 'rce';
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  headline: 'Unsafe Draft',
                  subhead: 'Should be rejected by compliance guard',
                  emotionalMirror: `This draft mentions ${unsafePhrase} and must never reach the reader under any circumstance regardless of length or styling.`,
                  unspokenQuestion: 'What should we ask tonight?',
                  chapters: [1, 2, 3, 4, 5].map((index) => ({
                    index,
                    title: `Draft ${index}`,
                    subtitle: 'Subtitle here',
                    body: 'A long enough body string to pass length checks while the mirror triggers the redline safety guard cleanly.',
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
      request: makePostRequest(input, '203.0.113.15'),
      env: { OPENAI_API_KEY: 'sk-test-redline' },
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      ok: boolean;
      dossier: { meta: { engine: string } };
    };
    expect(json.ok).toBe(true);
    expect(json.dossier.meta.engine).toBe('deterministic-atelier');
  });
});
