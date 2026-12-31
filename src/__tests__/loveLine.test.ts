import { describe, expect, it } from 'vitest';
import { calculateLoveLine, LOVE_LINE_IDS } from '../lib/loveLine';
import { computeSoloMatrix, reduceTo22WithTrace } from '../lib/matrix';
import type { NodeId } from '../types/matrix';

const today = new Date(2026, 11, 30, 0, 1);

const fixtures = [
  {
    input: '1988-07-14', date: { year: 1988, month: 7, day: 14 },
    line: [15, 6, 9],
    raw: { A: 14, B: 7, C: 1988, D: 29, E: 40, D2: 15, C2: 12, M: 27, L: 24 },
    operands: { D: [14, 7, 8], E: [14, 7, 8, 11], D2: [11, 4], C2: [8, 4], M: [15, 12], L: [15, 9] },
  },
  {
    input: '2000-02-29', date: { year: 2000, month: 2, day: 29 },
    line: [18, 5, 5],
    raw: { A: 29, B: 2, C: 2000, D: 15, E: 30, D2: 18, C2: 5, M: 23, L: 23 },
    operands: { D: [11, 2, 2], E: [11, 2, 2, 15], D2: [15, 3], C2: [2, 3], M: [18, 5], L: [18, 5] },
  },
];

describe('Personal love line', () => {
  for (const fixture of fixtures) {
    it(`matches the home solo chart and every arithmetic step for ${fixture.input}`, () => {
      const home = computeSoloMatrix(fixture.date);
      const result = calculateLoveLine(fixture.input, today);
      if (result.status !== 'ready') throw new Error(result.error);
      const { chart, positions, trace } = result.reading;
      expect(chart.kind).toBe('solo');
      expect(LOVE_LINE_IDS).toEqual(['D2', 'L', 'M']);
      expect(home.loveLine).toEqual(fixture.line);
      expect(chart.loveLine).toEqual(home.loveLine);
      expect(positions.map(row => row.id)).toEqual(LOVE_LINE_IDS);
      expect(positions.map(row => row.value)).toEqual(fixture.line);
      positions.forEach((row, index) => {
        expect(row.value).toBe(home.nodes[LOVE_LINE_IDS[index]].value);
        expect(row.value).toBe(home.loveLine[index]);
      });

      const raw: Partial<Record<NodeId, number>> = fixture.raw;
      const operands: Partial<Record<NodeId, number[]>> = fixture.operands;
      expect(trace.map(row => row.id).sort()).toEqual(Object.keys(raw).sort());
      const seen = new Set<NodeId>();
      for (const row of trace) {
        const reference = home.nodes[row.id];
        expect(row.parents).toEqual(reference.parents);
        for (const parent of row.parents) expect(seen.has(parent)).toBe(true);
        expect(row.raw).toBe(raw[row.id]);
        expect(row.operands).toEqual(operands[row.id] ?? [row.raw]);
        expect(row.operands.reduce((sum, n) => sum + n, 0)).toBe(row.raw);
        expect(row.steps).toEqual(reference.steps);
        expect({ value: row.value, steps: row.steps }).toEqual(reduceTo22WithTrace(row.raw));
        expect(row.value).toBe(reference.value);
        seen.add(row.id);
      }
    });
  }

  it('keeps both birth-year digit reductions and the original sum for the center', () => {
    const result = calculateLoveLine('1988-07-14', today);
    if (result.status !== 'ready') throw new Error(result.error);
    const { trace } = result.reading;
    expect(trace.find(row => row.id === 'C')?.steps).toEqual([
      { from: 1988, expression: '1 + 9 + 8 + 8', to: 26 },
      { from: 26, expression: '2 + 6', to: 8 },
    ]);
    expect(trace.find(row => row.id === 'E')).toMatchObject({ raw: 40, value: 4 });
    expect(trace.findIndex(row => row.id === 'M')).toBeLessThan(trace.findIndex(row => row.id === 'L'));
  });

  it('accepts the first supported date and local today but rejects empty, impossible and future dates', () => {
    for (const input of ['1900-01-01', '2026-12-30']) {
      expect(calculateLoveLine(input, today).status).toBe('ready');
    }
    expect(calculateLoveLine('', today)).toMatchObject({ status: 'invalid', error: expect.stringMatching(/complete birth date/i) });
    for (const input of ['1900-02-29', '2023-02-29', '2001-04-31', '1899-12-31', '2000-13-01', '2000-2-9']) {
      expect(calculateLoveLine(input, today)).toMatchObject({ status: 'invalid', error: expect.stringMatching(/valid calendar date/i) });
    }
    expect(calculateLoveLine('2026-12-31', today)).toMatchObject({ status: 'invalid', error: expect.stringMatching(/future/i) });
  });
});
