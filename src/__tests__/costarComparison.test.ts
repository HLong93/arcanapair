import { describe, expect, it } from 'vitest';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import {
  computeCompatibilityFromCharts,
  computePersonalYear,
  computeSoloMatrix,
  reduce22,
} from '../lib/matrix';
import { getRouteSeo } from '../lib/seo';

describe('ArcanaPair vs Co-Star', () => {
  it('keeps a single directory canonical across navigation variants', () => {
    for (const input of ['/vs-costar', '/vs-costar/', '/vs-costar/?utm_source=test#justice']) {
      const meta = getRouteSeo(input);
      expect(meta.path).toBe('/vs-costar/');
      expect(meta.canonical).toBe('https://arcanapair.com/vs-costar/');
      expect(meta.ogType).toBe('article');
      expect(meta.jsonLd).toContainEqual(expect.objectContaining({ '@type': 'Article', mainEntityOfPage: meta.canonical }));
      expect(meta.jsonLd.find(schema => schema['@type'] === 'FAQPage')?.mainEntity).toHaveLength(6);
    }
  });

  it('uses the calculator’s real sample centers for the Justice example', () => {
    const a = computeSoloMatrix(SAMPLE_PERSONAS.partnerA);
    const b = computeSoloMatrix(SAMPLE_PERSONAS.partnerB);
    const pair = computeCompatibilityFromCharts(a, b);
    expect([a.nodes.E.value, b.nodes.E.value, pair.nodes.E.value]).toEqual([10, 7, 8]);
  });
});

describe('Matrix-Destiny Alternative', () => {
  it('keeps a single directory canonical and 5-item FAQPage schema across navigation variants', () => {
    for (const input of ['/matrix-destiny-alternative', '/matrix-destiny-alternative/', '/matrix-destiny-alternative/?utm_source=test#merge-math']) {
      const meta = getRouteSeo(input);
      expect(meta.path).toBe('/matrix-destiny-alternative/');
      expect(meta.canonical).toBe('https://arcanapair.com/matrix-destiny-alternative/');
      expect(meta.ogType).toBe('article');
      expect(meta.description).toMatch(/for reflection only/i);
      expect(meta.jsonLd).toContainEqual(expect.objectContaining({ '@type': 'Article', mainEntityOfPage: meta.canonical }));
      expect(meta.jsonLd.find(schema => schema['@type'] === 'FAQPage')?.mainEntity).toHaveLength(5);
    }
  });
});

describe('ArcanaPair vs TheMatrixOfDestiny Math Audit', () => {
  it('keeps a single directory canonical and 8-item FAQPage schema across navigation variants', () => {
    for (const input of [
      '/vs-thematrixofdestiny',
      '/vs-thematrixofdestiny/',
      '/vs-thematrixofdestiny/?utm_source=reddit#why-different-numbers',
    ]) {
      const meta = getRouteSeo(input);
      expect(meta.path).toBe('/vs-thematrixofdestiny/');
      expect(meta.canonical).toBe('https://arcanapair.com/vs-thematrixofdestiny/');
      expect(meta.ogType).toBe('article');
      expect(meta.description).toMatch(/reflection only/i);
      expect(meta.jsonLd).toContainEqual(
        expect.objectContaining({ '@type': 'Article', mainEntityOfPage: meta.canonical })
      );
      expect(meta.jsonLd.find(schema => schema['@type'] === 'FAQPage')?.mainEntity).toHaveLength(8);
    }
  });

  it('matches all worked Rule v1.1 arithmetic proofs on the page', () => {
    // Check 1: digit sum reduction
    expect(reduce22(1988)).toBe(8);
    expect(reduce22(29)).toBe(11);
    expect(reduce22(2000)).toBe(2);

    // Check 2: silent Day/Month swap (1995-03-11 vs 1995-11-03)
    const mar11 = computeSoloMatrix({ year: 1995, month: 3, day: 11 });
    const nov03 = computeSoloMatrix({ year: 1995, month: 11, day: 3 });
    expect([mar11.nodes.A.value, mar11.nodes.B.value, mar11.nodes.C.value, mar11.nodes.D.value, mar11.nodes.E.value]).toEqual([11, 3, 6, 20, 4]);
    expect([nov03.nodes.A.value, nov03.nodes.B.value, nov03.nodes.C.value, nov03.nodes.D.value, nov03.nodes.E.value]).toEqual([3, 11, 6, 20, 4]);
    expect(mar11.karmicTail.key).toBe('6-8-20');
    expect(nov03.karmicTail.key).toBe('6-8-20');
    expect([mar11.nodes.D2.value, mar11.nodes.L.value, mar11.nodes.M.value]).toEqual([6, 22, 16]);
    expect([mar11.nodes.M.value, mar11.nodes.K.value, mar11.nodes.C2.value]).toEqual([16, 8, 10]);
    expect([mar11.nodes.G.value, mar11.nodes.G1.value, mar11.nodes.G2.value]).toEqual([9, 8, 17]);
    expect([nov03.nodes.G.value, nov03.nodes.G1.value, nov03.nodes.G2.value]).toEqual([17, 6, 7]);
    expect([mar11.nodes.I.value, mar11.nodes.I1.value, mar11.nodes.I2.value]).toEqual([4, 16, 12]);
    expect([nov03.nodes.I.value, nov03.nodes.I1.value, nov03.nodes.I2.value]).toEqual([5, 18, 13]);

    // Check 3: Parents' Line S-anchored vs E-anchored on 1988-07-14
    const ref1988 = computeSoloMatrix({ year: 1988, month: 7, day: 14 });
    expect([ref1988.nodes.A.value, ref1988.nodes.B.value, ref1988.nodes.C.value, ref1988.nodes.D.value, ref1988.nodes.E.value]).toEqual([14, 7, 8, 11, 4]);
    expect([ref1988.nodes.F.value, ref1988.nodes.G.value, ref1988.nodes.H.value, ref1988.nodes.I.value, ref1988.nodes.S.value]).toEqual([21, 15, 19, 7, 8]);
    expect([ref1988.nodes.F2.value, ref1988.nodes.G2.value, ref1988.nodes.H2.value, ref1988.nodes.I2.value]).toEqual([11, 5, 9, 15]);
    expect([ref1988.nodes.F1.value, ref1988.nodes.G1.value, ref1988.nodes.H1.value, ref1988.nodes.I1.value]).toEqual([5, 20, 10, 22]);
    expect([
      reduce22(ref1988.nodes.F.value + ref1988.nodes.E.value),
      reduce22(ref1988.nodes.G.value + ref1988.nodes.E.value),
      reduce22(ref1988.nodes.H.value + ref1988.nodes.E.value),
      reduce22(ref1988.nodes.I.value + ref1988.nodes.E.value),
    ]).toEqual([7, 19, 5, 11]);

    // Check 5: 2027 Personal Year single-pass vs pre-reduced
    const jul19 = computeSoloMatrix({ year: 2000, month: 7, day: 19 });
    const nov22 = computeSoloMatrix({ year: 1991, month: 11, day: 22 });
    expect(computePersonalYear(jul19, 2027).personalYearArcana).toBe(10);
    expect(reduce22(reduce22(jul19.nodes.A.value + jul19.nodes.B.value) + 11)).toBe(19);
    expect(computePersonalYear(nov22, 2027).personalYearArcana).toBe(8);
    expect(reduce22(reduce22(nov22.nodes.A.value + nov22.nodes.B.value) + 11)).toBe(17);
  });
});
