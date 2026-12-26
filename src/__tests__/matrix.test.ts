import { describe, expect, it } from 'vitest';
import {
  ALL_NODE_IDS,
  computeCompatibilityFromCharts,
  computeCompatibilityFromInvite,
  computeCompatibilityMatrix,
  computeSoloMatrix,
  getVertices,
  reduce22,
  reduceTo22WithTrace,
  toRoman,
  validateBirthDate,
} from '../lib/matrix';

describe('toRoman', () => {
  it('converts all integers 1..22 to classic Roman numerals', () => {
    expect(toRoman(1)).toBe('I');
    expect(toRoman(8)).toBe('VIII');
    expect(toRoman(11)).toBe('XI');
    expect(toRoman(14)).toBe('XIV');
    expect(toRoman(19)).toBe('XIX');
    expect(toRoman(22)).toBe('XXII');
  });

  it('rejects out-of-range values', () => {
    expect(() => toRoman(0)).toThrow(RangeError);
    expect(() => toRoman(23)).toThrow(RangeError);
    expect(() => toRoman(4.5)).toThrow(RangeError);
  });
});

describe('validateBirthDate', () => {
  it('accepts valid Gregorian dates including leap years', () => {
    expect(validateBirthDate(1988, 7, 14).valid).toBe(true);
    expect(validateBirthDate(2000, 2, 29).valid).toBe(true);
    expect(validateBirthDate(2024, 2, 29).valid).toBe(true);
    expect(validateBirthDate(1900, 1, 1).valid).toBe(true);
    expect(validateBirthDate(2100, 12, 31).valid).toBe(true);
  });

  it('rejects invalid calendar dates and out-of-range years', () => {
    expect(validateBirthDate(1900, 2, 29).valid).toBe(false);
    expect(validateBirthDate(2023, 2, 29).valid).toBe(false);
    expect(validateBirthDate(1995, 4, 31).valid).toBe(false);
    expect(validateBirthDate(1899, 12, 31).valid).toBe(false);
    expect(validateBirthDate(2101, 1, 1).valid).toBe(false);
    expect(validateBirthDate(1995, 13, 1).valid).toBe(false);
    expect(validateBirthDate(1995, 1, 0).valid).toBe(false);
  });
});

describe('reduceTo22WithTrace', () => {
  it('leaves numbers 1..22 unchanged with no reduction steps', () => {
    expect(reduceTo22WithTrace(1)).toEqual({ value: 1, steps: [] });
    expect(reduceTo22WithTrace(22)).toEqual({ value: 22, steps: [] });
  });

  it('records every decimal digit reduction step above 22', () => {
    expect(reduceTo22WithTrace(1995)).toEqual({
      value: 6,
      steps: [
        { from: 1995, expression: '1 + 9 + 9 + 5', to: 24 },
        { from: 24, expression: '2 + 4', to: 6 },
      ],
    });
    expect(reduceTo22WithTrace(1988)).toEqual({
      value: 8,
      steps: [
        { from: 1988, expression: '1 + 9 + 8 + 8', to: 26 },
        { from: 26, expression: '2 + 6', to: 8 },
      ],
    });
    expect(reduceTo22WithTrace(29)).toEqual({
      value: 11,
      steps: [{ from: 29, expression: '2 + 9', to: 11 }],
    });
    expect(reduceTo22WithTrace(40)).toEqual({
      value: 4,
      steps: [{ from: 40, expression: '4 + 0', to: 4 }],
    });
  });

  it('throws for non-positive or non-integer inputs', () => {
    expect(() => reduceTo22WithTrace(0)).toThrow(RangeError);
    expect(() => reduceTo22WithTrace(-5)).toThrow(RangeError);
    expect(() => reduceTo22WithTrace(12.3)).toThrow(RangeError);
  });
});

describe('computeSoloMatrix (Rule v1.0)', () => {
  it('matches hand-verified reference vector 1988-07-14', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Sample' });

    expect(chart.version).toBe('1.0');
    expect(chart.kind).toBe('solo');
    expect(chart.birthDateSummary).toBe('1988-07-14');

    // Outer diamond
    expect(chart.nodes.A.value).toBe(14);
    expect(chart.nodes.B.value).toBe(7);
    expect(chart.nodes.C.value).toBe(8);
    expect(chart.nodes.D.value).toBe(11);
    expect(chart.nodes.E.value).toBe(4);

    // Ancestral square
    expect(chart.nodes.F.value).toBe(21);
    expect(chart.nodes.G.value).toBe(15);
    expect(chart.nodes.H.value).toBe(19);
    expect(chart.nodes.I.value).toBe(7); // 11+14=25 -> 7
    expect(chart.nodes.S.value).toBe(8); // 21+15+19+7=62 -> 8

    // Inner axis & karmic tail
    expect(chart.nodes.A2.value).toBe(18);
    expect(chart.nodes.A1.value).toBe(5); // 14+18=32 -> 5
    expect(chart.nodes.B2.value).toBe(11);
    expect(chart.nodes.B1.value).toBe(18);
    expect(chart.nodes.C2.value).toBe(12);
    expect(chart.nodes.C1.value).toBe(20);
    expect(chart.nodes.D2.value).toBe(15);
    expect(chart.nodes.D1.value).toBe(8); // 11+15=26 -> 8
    expect(chart.karmicTail).toEqual({ key: '15-8-11', inner: 15, middle: 8, outer: 11 });

    // Heart nodes & Love/Money diagonal
    expect(chart.nodes.leftHeart.value).toBe(22); // 18+4=22
    expect(chart.nodes.topHeart.value).toBe(15); // 11+4=15
    expect(chart.nodes.M.value).toBe(9); // 15+12=27 -> 9
    expect(chart.nodes.L.value).toBe(6); // 15+9=24 -> 6
    expect(chart.nodes.K.value).toBe(21); // 9+12=21
    expect(chart.talents).toEqual([7, 18, 11]);
    expect(chart.loveLine).toEqual([15, 6, 9]);
    expect(chart.moneyLine).toEqual([9, 21, 12]);

    // Purposes
    expect(chart.nodes.sky.value).toBe(18);
    expect(chart.nodes.earth.value).toBe(22);
    expect(chart.nodes.personalPurpose.value).toBe(4); // 18+22=40 -> 4
    expect(chart.nodes.maleLine.value).toBe(4); // 21+19=40 -> 4
    expect(chart.nodes.femaleLine.value).toBe(22); // 15+7=22
    expect(chart.nodes.socialPurpose.value).toBe(8); // 4+22=26 -> 8
    expect(chart.nodes.spiritualPurpose.value).toBe(12);
    expect(chart.nodes.planetaryPurpose.value).toBe(20);

    // Cycles & Chakras
    expect(chart.ageCycles).toHaveLength(8);
    expect(chart.ageCycles[0]).toMatchObject({ startAge: 0, endAge: 10, fromNode: 'A', toNode: 'F', arcana: 8 });
    expect(chart.ageCycles[7]).toMatchObject({ startAge: 70, endAge: 80, fromNode: 'I', toNode: 'A', arcana: 21 });
    expect(chart.chakras).toHaveLength(7);
    for (const row of chart.chakras) {
      expect(row.synthesisArcana).toBe(reduce22(row.physicalArcana + row.emotionalArcana));
    }
  });

  it('keeps all 31 nodes in 1..22 and satisfies the mod-9 karmic tail invariant across many dates', () => {
    for (let year = 1920; year <= 2030; year += 11) {
      for (let month = 1; month <= 12; month += 2) {
        for (const day of [1, 9, 14, 22, 28]) {
          const chart = computeSoloMatrix({ year, month, day });
          expect(ALL_NODE_IDS).toHaveLength(31);
          for (const id of ALL_NODE_IDS) {
            const val = chart.nodes[id].value;
            expect(Number.isInteger(val)).toBe(true);
            expect(val).toBeGreaterThanOrEqual(1);
            expect(val).toBeLessThanOrEqual(22);
          }

          const { inner, middle, outer } = chart.karmicTail;
          expect(middle).toBe(reduce22(inner + outer));
          expect(inner % 9).toBe((3 * outer) % 9);
          expect(inner % 3).toBe(0);
        }
      }
    }
  });
});

describe('computeCompatibilityMatrix (Rule v1.0)', () => {
  it('merges outer vertices first and exposes alternateCenterNote comparison', () => {
    const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'Claire' });
    const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'Julian' });

    const compat = computeCompatibilityFromCharts(chartA, chartB);
    expect(compat.kind).toBe('compatibility');
    expect(compat.partnerALabel).toBe('Claire');
    expect(compat.partnerBLabel).toBe('Julian');

    expect(compat.nodes.A.value).toBe(reduce22(chartA.nodes.A.value + chartB.nodes.A.value));
    expect(compat.nodes.B.value).toBe(reduce22(chartA.nodes.B.value + chartB.nodes.B.value));
    expect(compat.nodes.C.value).toBe(reduce22(chartA.nodes.C.value + chartB.nodes.C.value));
    expect(compat.nodes.D.value).toBe(reduce22(chartA.nodes.D.value + chartB.nodes.D.value));
    expect(compat.nodes.E.value).toBe(
      reduce22(compat.nodes.A.value + compat.nodes.B.value + compat.nodes.C.value + compat.nodes.D.value)
    );

    expect(compat.alternateCenterNote).toBeDefined();
    const alt = compat.alternateCenterNote!;
    expect(alt.value).toBe(reduce22(chartA.nodes.E.value + chartB.nodes.E.value));
    expect(alt.value % 9).toBe(compat.nodes.E.value % 9);
  });

  it('finds pairs where merged-vertices center differs from direct center sum while sharing mod-9 root', () => {
    // Vertices chosen so merged E and direct E differ by 9.
    const vA = { A: 14, B: 7, C: 8, D: 11 }; // E_A = 4
    const vB = { A: 10, B: 10, C: 10, D: 10 }; // E_B = reduce22(40) = 4
    // Direct sum: reduce22(4 + 4) = 8.
    // Merged vertices: A=6(24), B=17, C=18, D=21 -> sum=62 -> 8. Wait test another:
    const vC = { A: 20, B: 1, C: 1, D: 1 }; // sum=23 -> 5
    const vD = { A: 20, B: 1, C: 1, D: 1 }; // sum=23 -> 5
    // Direct sum: 5+5 = 10.
    // Merged vertices: A=4(40), B=2, C=2, D=2 -> sum=10.
    const vE = { A: 2, B: 2, C: 2, D: 2 }; // E = 8
    const vF = { A: 3, B: 3, C: 3, D: 2 }; // E = 11
    // Direct sum: 8 + 11 = 19.
    // Merged vertices: A=5, B=5, C=5, D=4 -> sum=19.
    const vG = { A: 12, B: 12, C: 12, D: 1 }; // sum=37 -> 10
    const vH = { A: 12, B: 12, C: 12, D: 1 }; // sum=37 -> 10
    // Direct sum: 10 + 10 = 20.
    // Merged vertices: A=6, B=6, C=6, D=2 -> sum=20.
    // Diverging case: when direct sum <= 22 and merged sum > 22!
    const v1 = { A: 5, B: 5, C: 5, D: 6 }; // sum=21 -> 21
    const v2 = { A: 6, B: 6, C: 6, D: 1 }; // sum=19 -> 19
    // Direct sum: 21 + 19 = 40 -> 4.
    // Merged vertices: A=11, B=11, C=11, D=7 -> sum=40 -> 4.
    // Actually divergence happens when digit reduction produces a 9-shift before summing!
    // e.g. A1+A2 = 23 -> 5 (drops 18), while E1+E2 <= 22 (keeps 18)!
    const divA = { A: 12, B: 1, C: 1, D: 1 }; // E = 15
    const divB = { A: 12, B: 1, C: 1, D: 1 }; // E = 15
    // Merged: A=6(24), B=2, C=2, D=2 -> sum=12. Direct: 15+15=30 -> 3!
    const diverging = computeCompatibilityMatrix(divA, divB, 'A', 'B');
    expect(diverging.nodes.E.value).toBe(12);
    expect(diverging.alternateCenterNote?.value).toBe(3);
    expect(diverging.alternateCenterNote?.explanation).toContain('differ');

    // Sanity check earlier helper pair stays valid.
    expect(computeCompatibilityMatrix(vA, vB, 'A', 'B').nodes.E.value).toBe(8);
    expect(computeCompatibilityMatrix(vC, vD, 'C', 'D').nodes.E.value).toBe(10);
    expect(computeCompatibilityMatrix(vE, vF, 'E', 'F').nodes.E.value).toBe(19);
    expect(computeCompatibilityMatrix(vG, vH, 'G', 'H').nodes.E.value).toBe(20);
    expect(computeCompatibilityMatrix(v1, v2, '1', '2').nodes.E.value).toBe(4);
  });

  it('produces identical results when computed from a partner invite payload', () => {
    const chartA = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Elena' });
    const chartB = computeSoloMatrix({ year: 1990, month: 3, day: 28, label: 'Marcus' });

    const fromCharts = computeCompatibilityFromCharts(chartA, chartB);
    const fromInvite = computeCompatibilityFromInvite(
      {
        v: 1,
        token: 'abc123XYZ789',
        name: 'Elena',
        createdAt: 1000,
        expiresAt: 9999999999999,
        vertices: getVertices(chartA),
      },
      chartB
    );

    expect(fromInvite.nodes.E.value).toBe(fromCharts.nodes.E.value);
    expect(fromInvite.karmicTail).toEqual(fromCharts.karmicTail);
    expect(fromInvite.loveLine).toEqual(fromCharts.loveLine);
    expect(fromInvite.moneyLine).toEqual(fromCharts.moneyLine);
  });
});
