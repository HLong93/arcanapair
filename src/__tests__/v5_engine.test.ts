import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ALL_NODE_IDS,
  ANCESTRAL_INNER_NODE_IDS,
  V1_NODE_IDS,
  buildAgeTimeline,
  computeCompatibilityFromCharts,
  computeExactDecimalAge,
  computePersonalYear,
  computeSoloMatrix,
  findActiveAgePoint,
  reduce22,
} from '../lib/matrix';
import {
  VAULT_MAX_RECORDS,
  VAULT_STORAGE_KEY,
  clearVault,
  deleteSavedChart,
  exportVaultJson,
  listSavedCharts,
  renameSavedChart,
  saveChartRecord,
} from '../lib/vault';
import {
  detectRepeatingArcana,
  getArcanaQuadrant,
  synthesizeChildDossier,
  synthesizePairDossier,
  synthesizePersonalDossier,
} from '../lib/synthesis';
import { SITE_ORIGIN, applyRouteSeo, getRouteSeo } from '../lib/seo';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('Rule v1.1 Ancestral Inner Nodes & 39-Node Invariants', () => {
  it('exports 31 v1.0 node IDs, 8 ancestral inner node IDs, and 39 unique ALL_NODE_IDS', () => {
    expect(V1_NODE_IDS).toHaveLength(31);
    expect(ANCESTRAL_INNER_NODE_IDS).toEqual(['F1', 'F2', 'G1', 'G2', 'H1', 'H2', 'I1', 'I2']);
    expect(ALL_NODE_IDS).toHaveLength(39);
    expect(new Set(ALL_NODE_IDS).size).toBe(39);
  });

  it('verifies exact 1988-07-14 S-anchored ancestral inner vector and E-anchored note', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Reference' });

    expect(chart.nodes.E.value).toBe(4);
    expect(chart.nodes.F.value).toBe(21);
    expect(chart.nodes.G.value).toBe(15);
    expect(chart.nodes.H.value).toBe(19);
    expect(chart.nodes.I.value).toBe(7);
    expect(chart.nodes.S.value).toBe(8);

    expect(chart.ancestralTriads.paternalSpiritual).toEqual([21, 5, 11]);
    expect(chart.ancestralTriads.maternalSpiritual).toEqual([15, 20, 5]);
    expect(chart.ancestralTriads.paternalMaterial).toEqual([19, 10, 9]);
    expect(chart.ancestralTriads.maternalMaterial).toEqual([7, 22, 15]);

    const note = chart.ancestralTriads.alternateAncestralNote;
    expect(note.anchorCenterS).toBe(8);
    expect(note.coreCenterE).toBe(4);
    expect(note.differs).toBe(true);
    expect(note.eAnchoredTriads).toEqual({
      F2: reduce22(21 + 4),
      G2: reduce22(15 + 4),
      H2: reduce22(19 + 4),
      I2: reduce22(7 + 4),
    });
    expect(note.explanation).toContain('2E (mod 9)');
  });

  it('satisfies S ≡ 2E (mod 9) and keeps all 8 ancestral inner nodes valid across 100 dates', () => {
    let checked = 0;
    let sawEqualSE = false;

    for (let year = 1924; year <= 2023; year += 1) {
      const month = (year % 12) + 1;
      const day = (year % 28) + 1;
      const chart = computeSoloMatrix({ year, month, day });
      checked += 1;

      const sVal = chart.nodes.S.value;
      const eVal = chart.nodes.E.value;
      expect(sVal % 9).toBe((2 * eVal) % 9);

      if (sVal === eVal) {
        sawEqualSE = true;
        expect(chart.ancestralTriads.alternateAncestralNote.differs).toBe(false);
      } else {
        expect(chart.ancestralTriads.alternateAncestralNote.differs).toBe(true);
      }

      for (const id of ANCESTRAL_INNER_NODE_IDS) {
        const node = chart.nodes[id];
        expect(node.value).toBeGreaterThanOrEqual(1);
        expect(node.value).toBeLessThanOrEqual(22);
        expect(node.parents).toHaveLength(2);
        expect(node.formula.length).toBeGreaterThan(0);
      }
    }

    expect(checked).toBe(100);
    expect(sawEqualSE).toBe(true);
  });

  it('derives all 39 nodes, ancestralTriads, and 64-point ageTimeline on compatibility charts too', () => {
    const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'Claire' });
    const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'Julian' });
    const compat = computeCompatibilityFromCharts(chartA, chartB);

    expect(compat.version).toBe('1.1');
    expect(compat.ageTimeline).toHaveLength(64);
    expect(compat.nodes.S.value % 9).toBe((2 * compat.nodes.E.value) % 9);
    for (const id of ALL_NODE_IDS) {
      expect(compat.nodes[id].value).toBeGreaterThanOrEqual(1);
      expect(compat.nodes[id].value).toBeLessThanOrEqual(22);
    }
  });
});

describe('64-Point 1.25-Year Precision Age Timeline & Exact Decimal Age', () => {
  it('matches 1990-07-14 verified reference vector on side 30–40 (8, 7, 17, 8, 9, 19, 10, 11)', () => {
    const chart = computeSoloMatrix({ year: 1990, month: 7, day: 14 });
    expect(chart.nodes.G.value).toBe(8);
    expect(chart.nodes.C.value).toBe(19);
    expect(chart.ageTimeline).toHaveLength(64);

    const side30to40 = chart.ageTimeline.slice(24, 32);
    expect(side30to40.map((pt) => pt.arcana)).toEqual([8, 7, 17, 8, 9, 19, 10, 11]);
    expect(side30to40[5]).toMatchObject({
      index: 29,
      decadeIndex: 3,
      startAge: 36.25,
      endAge: 37.5,
      arcana: 19,
      depth: 3,
      fromNode: 'G',
      toNode: 'C',
    });
  });

  it('aligns every decade 5-year midpoint with v1.0 ageCycles and covers 0..80 contiguously', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14 });
    const timeline = buildAgeTimeline(chart.nodes);
    expect(timeline).toHaveLength(64);

    for (let i = 0; i < 64; i++) {
      expect(timeline[i].index).toBe(i);
      expect(timeline[i].startAge).toBe(i * 1.25);
      expect(timeline[i].endAge).toBe((i + 1) * 1.25);
      expect(timeline[i].arcana).toBeGreaterThanOrEqual(1);
      expect(timeline[i].arcana).toBeLessThanOrEqual(22);
    }

    for (let d = 0; d < 8; d++) {
      expect(timeline[d * 8].depth).toBe(0);
      expect(timeline[d * 8].parentAges).toBeNull();
      expect(timeline[d * 8 + 4].depth).toBe(1);
      expect(timeline[d * 8 + 4].arcana).toBe(chart.ageCycles[d].arcana);
      expect(timeline[d * 8 + 2].depth).toBe(2);
      expect(timeline[d * 8 + 6].depth).toBe(2);
    }
  });

  it('computes exact decimal age using 365.2425 days and locates active point cleanly', () => {
    const birth = { year: 1990, month: 7, day: 14 };
    const chart = computeSoloMatrix(birth);
    const ref = new Date(Date.UTC(2026, 11, 26));
    const exactAge = computeExactDecimalAge(birth, ref);

    expect(exactAge).toBeGreaterThan(36.4);
    expect(exactAge).toBeLessThan(36.5);

    const active = findActiveAgePoint(chart.ageTimeline, exactAge);
    expect(active.index).toBe(29);
    expect(active.arcana).toBe(19);
  });

  it('wraps ages >= 80 cleanly into the second octave and clamps negative ages to index 0', () => {
    const chart = computeSoloMatrix({ year: 1990, month: 7, day: 14 });
    expect(findActiveAgePoint(chart.ageTimeline, -2).index).toBe(0);
    expect(findActiveAgePoint(chart.ageTimeline, 0).index).toBe(0);
    expect(findActiveAgePoint(chart.ageTimeline, 79.99).index).toBe(63);
    expect(findActiveAgePoint(chart.ageTimeline, 80).index).toBe(0);
    expect(findActiveAgePoint(chart.ageTimeline, 81.5).index).toBe(1);
    expect(findActiveAgePoint(chart.ageTimeline, 116.45).index).toBe(29);
  });
});

describe('Personal Year Cycle (2026 / 2027 & Age Crossings)', () => {
  it('computes verified 2026 and 2027 Personal Year vectors for 1988-07-14', () => {
    const birth = { year: 1988, month: 7, day: 14 };
    const chart = computeSoloMatrix(birth);

    const py2026 = computePersonalYear(chart, 2026, birth);
    expect(py2026.targetYear).toBe(2026);
    expect(py2026.universalYearArcana).toBe(10);
    expect(py2026.personalYearArcana).toBe(4);
    expect(py2026.formula).toContain('31');
    expect(py2026.ageMilestonesInYear.length).toBeGreaterThanOrEqual(1);
    expect(py2026.ageMilestonesInYear.length).toBeLessThanOrEqual(2);

    const py2027 = computePersonalYear(chart, 2027, birth);
    expect(py2027.universalYearArcana).toBe(11);
    expect(py2027.personalYearArcana).toBe(5);
  });

  it('discloses pre-reduced A + B alternate note when a 9-shift occurs', () => {
    // 1990-09-20: A=20, B=9 -> A+B=29 -> reduce22(29)=11.
    // For 2026 (Y=10): direct 20+9+10=39 -> 12; pre-reduced 11+10=21!
    const chart = computeSoloMatrix({ year: 1990, month: 9, day: 20 });
    const py2026 = computePersonalYear(chart, 2026);
    expect(py2026.personalYearArcana).toBe(12);
    expect(py2026.alternateFormulaNote).toBeDefined();
    expect(py2026.alternateFormulaNote).toContain('21');
    expect(py2026.alternateFormulaNote).toContain('mod-9');
  });

  it('identifies transitionMonth when a 1.25-yr boundary crosses inside targetYear', () => {
    const birth = { year: 1990, month: 7, day: 14 };
    const chart = computeSoloMatrix(birth);
    const py2026 = computePersonalYear(chart, 2026, birth);
    // Age crosses 36.25 in mid-October 2026 (July 14 + ~91 days = Oct 13)
    expect(py2026.ageMilestonesInYear).toHaveLength(2);
    expect(py2026.ageMilestonesInYear[0].arcana).toBe(9);
    expect(py2026.ageMilestonesInYear[1].arcana).toBe(19);
    expect(py2026.transitionMonth).toBe(10);
  });

  it('rejects invalid target years', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14 });
    expect(() => computePersonalYear(chart, 0)).toThrow(RangeError);
    expect(() => computePersonalYear(chart, 2026.5)).toThrow(RangeError);
  });

  it('infers birthDate from chart.birthDateSummary when omitted and handles pre-birth targetYear gracefully', () => {
    const chart = computeSoloMatrix({ year: 1990, month: 7, day: 14 });
    const inferred = computePersonalYear(chart, 2026);
    expect(inferred.ageMilestonesInYear).toHaveLength(2);
    expect(inferred.transitionMonth).toBe(10);

    const preBirth = computePersonalYear(chart, 1985);
    expect(preBirth.ageAtYearStart).toBe(0);
    expect(preBirth.ageAtYearEnd).toBe(0);
    expect(preBirth.ageMilestonesInYear).toEqual([]);
  });
});

describe('Local Saved Charts Vault (src/lib/vault.ts)', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    clearVault();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('supports full CRUD lifecycle, deduplicating same name+date, JSON export, and clear', () => {
    expect(listSavedCharts()).toEqual([]);

    const recA = saveChartRecord({
      name: 'Claire Bennett',
      tag: 'Self',
      birthDate: { year: 1993, month: 5, day: 14 },
      coreArcana: 10,
      karmicTailKey: '15-20-5',
    });
    const recB = saveChartRecord({
      name: 'Julian Hayes',
      tag: 'Partner',
      birthDate: { year: 1991, month: 11, day: 22 },
      coreArcana: 7,
      karmicTailKey: '15-5-8',
    });

    expect(listSavedCharts()).toHaveLength(2);

    // Updating duplicate name+date updates in place without creating a 3rd entry
    const updatedA = saveChartRecord({
      name: 'claire bennett',
      tag: 'Family',
      birthDate: { year: 1993, month: 5, day: 14 },
      coreArcana: 10,
      karmicTailKey: '15-20-5',
    });
    expect(updatedA.id).toBe(recA.id);
    expect(updatedA.tag).toBe('Family');
    expect(listSavedCharts()).toHaveLength(2);

    const renamed = renameSavedChart(recB.id, 'Julian H.', 'Partner');
    expect(renamed?.name).toBe('Julian H.');
    expect(renameSavedChart('missing_id', 'Nobody')).toBeNull();

    const exported = JSON.parse(exportVaultJson()) as { count: number; charts: unknown[] };
    expect(exported.count).toBe(2);
    expect(exported.charts).toHaveLength(2);

    expect(deleteSavedChart(recA.id)).toBe(true);
    expect(deleteSavedChart(recA.id)).toBe(false);
    expect(listSavedCharts()).toHaveLength(1);

    clearVault();
    expect(listSavedCharts()).toEqual([]);
  });

  it('caps stored records at VAULT_MAX_RECORDS (50) and ignores corrupted storage entries', () => {
    for (let i = 0; i < VAULT_MAX_RECORDS + 5; i++) {
      saveChartRecord({
        name: `Profile ${i + 1}`,
        tag: 'Friend',
        birthDate: { year: 1950 + i, month: (i % 12) + 1, day: (i % 28) + 1 },
        coreArcana: ((i % 22) + 1),
        karmicTailKey: '15-8-11',
      });
    }
    expect(listSavedCharts()).toHaveLength(VAULT_MAX_RECORDS);

    // Corrupted JSON recovers cleanly
    localStorage.setItem(VAULT_STORAGE_KEY, '{not-valid-json');
    expect(listSavedCharts()).toEqual([]);

    // Mixed valid + invalid records filter strictly
    localStorage.setItem(
      VAULT_STORAGE_KEY,
      JSON.stringify([
        { id: 'bad', name: '', tag: 'Bogus', birthDate: { year: 1990, month: 2, day: 30 } },
        {
          id: 'good_1',
          name: 'Valid Person',
          tag: 'Self',
          birthDate: { year: 1990, month: 7, day: 14 },
          createdAt: 1000,
          updatedAt: 2000,
          coreArcana: 13,
          karmicTailKey: '9-15-6',
        },
      ])
    );
    const filtered = listSavedCharts();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('good_1');
  });

  it('operates safely when localStorage is unavailable (SSR / private mode)', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(listSavedCharts()).toEqual([]);
    const rec = saveChartRecord({
      name: 'Offline Test',
      birthDate: { year: 1988, month: 7, day: 14 },
      coreArcana: 4,
      karmicTailKey: '15-8-11',
    });
    expect(rec.name).toBe('Offline Test');
    expect(() => clearVault()).not.toThrow();
  });

  it('rejects invalid birthDate, coreArcana, or malformed karmicTailKey on save', () => {
    expect(() =>
      saveChartRecord({
        name: 'Bad Date',
        birthDate: { year: 2023, month: 2, day: 29 },
        coreArcana: 4,
        karmicTailKey: '15-8-11',
      })
    ).toThrow();
    expect(() =>
      saveChartRecord({
        name: 'Bad Core',
        birthDate: { year: 1988, month: 7, day: 14 },
        coreArcana: 23,
        karmicTailKey: '15-8-11',
      })
    ).toThrow(RangeError);
    expect(() =>
      saveChartRecord({
        name: 'Bad Tail',
        birthDate: { year: 1988, month: 7, day: 14 },
        coreArcana: 4,
        karmicTailKey: 'not-a-tail',
      })
    ).toThrow();
  });
});

describe('4-Layer Deterministic Cross-Synthesis Engine (src/lib/synthesis.ts)', () => {
  it('partitions all 22 Major Arcana across the 4 behavioral quadrants cleanly', () => {
    const counts: Record<string, number> = { architect: 0, catalyst: 0, luminance: 0, depth: 0 };
    for (let n = 1; n <= 22; n++) {
      counts[getArcanaQuadrant(n)] += 1;
    }
    expect(counts).toEqual({ architect: 6, catalyst: 5, luminance: 5, depth: 6 });
  });

  it('detects exact repeating Arcana dominant signatures on 1988-07-14 (15 x4, 11 x3)', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14 });
    const findings = detectRepeatingArcana(chart);

    const fifteen = findings.find((f) => f.arcana === 15);
    const eleven = findings.find((f) => f.arcana === 11);

    expect(fifteen).toBeDefined();
    expect(fifteen?.count).toBe(4);
    expect(fifteen?.tier).toBe('dominant-signature');

    expect(eleven).toBeDefined();
    expect(eleven?.count).toBe(3);
    expect(eleven?.tier).toBe('dominant-signature');

    expect(findings.some((f) => f.tier === 'harmonic-echo')).toBe(true);
  });

  it('synthesizes a complete deterministic 12-chapter PersonalDossier with Chapter 1 unlocked', () => {
    const birth = { year: 1988, month: 7, day: 14, label: 'Elena' };
    const chart = computeSoloMatrix(birth);
    const refDate = new Date(Date.UTC(2026, 6, 20));

    const dossier1 = synthesizePersonalDossier(chart, { birthDate: birth, targetYear: 2026, refDate });
    const dossier2 = synthesizePersonalDossier(chart, { birthDate: birth, targetYear: 2026, refDate });

    expect(dossier1).toEqual(dossier2);
    expect(dossier1.chapters).toHaveLength(12);
    expect(dossier1.chapters[0].previewLocked).toBe(false);
    for (let i = 1; i < 12; i++) {
      expect(dossier1.chapters[i].previewLocked).toBe(true);
      expect(dossier1.chapters[i].sections.length).toBeGreaterThanOrEqual(2);
    }

    expect(dossier1.checklist21Day).toHaveLength(21);
    expect(dossier1.checklist21Day[0].phase).toBe('Observation');
    expect(dossier1.checklist21Day[7].phase).toBe('Boundaries & Voice');
    expect(dossier1.checklist21Day[14].phase).toBe('Integration & Ritual');

    expect(dossier1.exactAge).toBeGreaterThan(38);
    expect(dossier1.activeAgePoint).toBeDefined();
    expect(dossier1.personalYear.personalYearArcana).toBe(4);
    expect(dossier1.weeklyMicroPractice.length).toBeGreaterThan(20);
    expect(JSON.stringify(dossier1)).not.toContain('\u00B7');
  });

  it('synthesizes a 5-chapter PairDossier with shared Arcana and verbatim conflict repair script', () => {
    const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'Claire' });
    const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'Julian' });
    const compat = computeCompatibilityFromCharts(chartA, chartB);

    const pair = synthesizePairDossier(chartA, chartB, compat, 2026);
    expect(pair.chapters).toHaveLength(5);
    expect(pair.sharedArcana.length).toBeGreaterThan(0);
    expect(pair.chapters[3].scriptOrPrompt).toBeTruthy();
    expect(pair.tenMinuteRitual.length).toBeGreaterThan(15);
    expect(pair.sharedPaceNote).toContain('2026');
    expect(JSON.stringify(pair)).not.toContain('\u00B7');
  });

  it('synthesizes a nurturing non-clinical ChildDossier with 16 early seasons and optional Parent Bridge', () => {
    const childChart = computeSoloMatrix({ year: 2019, month: 4, day: 12, label: 'Maya' });
    const parentChart = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Elena' });

    const soloChild = synthesizeChildDossier(childChart);
    expect(soloChild.disclaimer.toLowerCase()).toContain('not');
    expect(soloChild.naturalTalents).toHaveLength(3);
    expect(soloChild.earlySeasons).toHaveLength(16);
    expect(soloChild.earlySeasons[0].startAge).toBe(0);
    expect(soloChild.earlySeasons[15].endAge).toBe(20);
    expect(soloChild.parentBridge).toBeUndefined();

    const withParent = synthesizeChildDossier(childChart, { parentChart });
    expect(withParent.parentBridge).toBeDefined();
    expect(withParent.parentBridge?.headline.length).toBeGreaterThan(5);
    expect(JSON.stringify(withParent)).not.toContain('\u00B7');
  });

  it('detects Identity Reset Resonance when personalYear matches Core E and handles charts without birthDate', () => {
    // 1988-07-14 has Core E = 4 and 2026 Personal Year = 4!
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14 });
    const dossier = synthesizePersonalDossier(chart, { targetYear: 2026 });
    const ch9Body = dossier.chapters[8].sections.map((s) => s.body).join(' ');
    expect(ch9Body).toContain('Identity Reset Resonance');

    // Compatibility chart has no birthDateSummary: exactAge stays undefined cleanly
    const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22 });
    const compat = computeCompatibilityFromCharts(chart, chartB);
    const compatDossier = synthesizePersonalDossier(compat, { targetYear: 2026 });
    expect(compatDossier.exactAge).toBeUndefined();
    expect(compatDossier.activeAgePoint).toBeUndefined();
    expect(compatDossier.chapters).toHaveLength(12);
  });
});

describe('Dynamic SEO & JSON-LD Route Manager (src/lib/seo.ts)', () => {
  const staticRoutes = [
    '/',
    '/es/',
    '/de/',
    '/compatibility',
    '/karmic-tail',
    '/child-matrix',
    '/arcana',
    '/sample-report',
    '/methodology',
    '/legal',
  ];

  it('produces unique titles, descriptions, canonical URLs, and valid JSON-LD across all static routes', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const route of staticRoutes) {
      const meta = getRouteSeo(route);
      titles.add(meta.title);
      descriptions.add(meta.description);

      const expectedCanonical = route === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
      expect(meta.canonical).toBe(expectedCanonical);
      expect(meta.jsonLd.length).toBeGreaterThanOrEqual(2);
      expect(meta.title).not.toContain('\u00B7');
      expect(meta.description).not.toContain('\u00B7');
      expect(JSON.stringify(meta.jsonLd)).not.toContain('\u00B7');
    }

    expect(titles.size).toBe(staticRoutes.length);
    expect(descriptions.size).toBe(staticRoutes.length);
  });

  it('strips query parameters, trailing slashes, and invite fragments from canonical URLs', () => {
    expect(getRouteSeo('/compatibility/?utm_source=test#invite=ap1.secret').canonical).toBe(
      `${SITE_ORIGIN}/compatibility`
    );
    expect(getRouteSeo('/karmic-tail/').canonical).toBe(`${SITE_ORIGIN}/karmic-tail`);
    expect(getRouteSeo('/?ref=hero#invite=ap1.xyz').canonical).toBe(`${SITE_ORIGIN}/`);
  });

  it('generates unique Article + BreadcrumbList SEO metadata for all 22 /arcana/1..22 routes', () => {
    const titles = new Set<string>();
    for (let num = 1; num <= 22; num++) {
      const meta = getRouteSeo(`/arcana/${num}`);
      titles.add(meta.title);
      expect(meta.canonical).toBe(`${SITE_ORIGIN}/arcana/${num}`);
      const types = meta.jsonLd.map((schema) => schema['@type']);
      expect(types).toContain('Article');
      expect(types).toContain('BreadcrumbList');
      expect(meta.title).not.toContain('\u00B7');
    }
    expect(titles.size).toBe(22);
    expect(getRouteSeo('/arcana/8').title).toContain('Justice');
    expect(getRouteSeo('/arcana/11').title).toContain('Strength');
  });

  it('returns SEO metadata safely in non-DOM environments via applyRouteSeo', () => {
    const meta = applyRouteSeo('/methodology');
    expect(meta.canonical).toBe(`${SITE_ORIGIN}/methodology`);
    expect(meta.jsonLd.map((s) => s['@type'])).toContain('TechArticle');
  });

  it('upserts DOM head meta, canonical link, and JSON-LD without duplicating nodes across route changes', () => {
    type FakeEl = {
      tagName: string;
      id: string;
      type: string;
      textContent: string;
      attrs: Record<string, string>;
      remove: () => void;
      setAttribute: (k: string, v: string) => void;
    };
    const elements: FakeEl[] = [];
    const makeEl = (tag: string): FakeEl => {
      const el: FakeEl = {
        tagName: tag.toUpperCase(),
        id: '',
        type: '',
        textContent: '',
        attrs: {},
        remove() { elements.splice(elements.indexOf(this), 1); },
        setAttribute(k: string, v: string) {
          this.attrs[k] = v;
        },
      };
      return el;
    };
    const fakeDocument = {
      title: '',
      documentElement: { lang: 'en' },
      getElementById: (id: string) => elements.find(el => el.id === id),
      head: {
        querySelectorAll(selector = 'link[rel="alternate"][hreflang]') {
          expect(selector).toBe('link[rel="alternate"][hreflang]');
          return elements.filter(el => el.attrs.rel === 'alternate' && el.attrs.hreflang);
        },
        appendChild(el: FakeEl) {
          elements.push(el);
          return el;
        },
        querySelector(selector: string) {
          if (selector === 'link[rel="canonical"]') {
            return elements.find((e) => e.tagName === 'LINK' && e.attrs.rel === 'canonical') ?? null;
          }
          if (selector === 'script#ap-route-jsonld') {
            return elements.find((e) => e.tagName === 'SCRIPT' && e.id === 'ap-route-jsonld') ?? null;
          }
          const metaMatch = /^meta\[(name|property)="(.+)"\]$/.exec(selector);
          if (metaMatch) {
            const [, attr, key] = metaMatch;
            return elements.find((e) => e.tagName === 'META' && e.attrs[attr] === key) ?? null;
          }
          return null;
        },
      },
      createElement: makeEl,
    };

    vi.stubGlobal('document', fakeDocument);
    try {
      applyRouteSeo('/karmic-tail');
      const baseMetaCount = elements.filter((el) => !el.attrs.hreflang).length;
      expect(fakeDocument.title).toContain('Karmic Tail');
      expect(elements.filter((el) => el.attrs.hreflang).map((el) => el.attrs.hreflang)).toEqual([
        'en', 'es', 'pt-BR', 'pt', 'x-default',
      ]);
      const script1 = elements.find((e) => e.id === 'ap-route-jsonld');
      expect(script1).toBeDefined();
      const parsed1 = JSON.parse(script1!.textContent) as Record<string, unknown>[];
      expect(parsed1.map((s) => s['@type'])).toContain('FAQPage');

      for (const lang of ['es', 'de', 'fr', 'ja', 'pt', 'en']) {
        applyRouteSeo(lang === 'en' ? '/' : `/${lang}/`);
        expect(fakeDocument.documentElement.lang).toBe(lang === 'pt' ? 'pt-BR' : lang);
        expect(fakeDocument.head.querySelectorAll().map(el => el.attrs.hreflang)).toEqual([
          'en', 'es', 'de', 'fr', 'ja', 'pt-BR', 'pt', 'x-default',
        ]);
      }
      applyRouteSeo('/arcana/8');
      expect(fakeDocument.documentElement.lang).toBe('en');
      expect(fakeDocument.head.querySelectorAll()).toHaveLength(0);
      expect(elements.filter((el) => !el.attrs.hreflang).length).toBe(baseMetaCount);
      expect(fakeDocument.title).toContain('Justice');
      const canonical = elements.find((e) => e.tagName === 'LINK');
      expect(canonical?.attrs.href).toBe(`${SITE_ORIGIN}/arcana/8`);

      applyRouteSeo('/ja/');
      expect(fakeDocument.documentElement.lang).toBe('ja');
      applyRouteSeo('/');
      expect(fakeDocument.documentElement.lang).toBe('en');
      expect(elements.filter(el => el.attrs.hreflang)).toHaveLength(8);
      applyRouteSeo('/compatibility');
      expect(elements.filter((el) => !el.attrs.hreflang)).toHaveLength(baseMetaCount);
      expect(elements.filter(el => el.attrs.hreflang).map(el => el.attrs.hreflang)).toEqual([
        'en', 'es', 'pt-BR', 'pt', 'x-default',
      ]);
      applyRouteSeo('/legal');
      expect(elements.filter(el => el.attrs.hreflang)).toHaveLength(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
