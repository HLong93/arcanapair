import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeSoloMatrix } from '../lib/matrix';
import { calculateMoneyLine, MONEY_LINE_IDS } from '../lib/moneyLine';
import { clearMoneyLineHandoff, peekMoneyLineHandoff, prepareMoneyLineHandoff } from '../lib/moneyLineHandoff';
import type { NodeId } from '../types/matrix';

describe('money line as a projection of the solo chart', () => {
  it.each([
    { year: 1988, month: 7, day: 14 },
    { year: 1995, month: 9, day: 23 },
    { year: 1900, month: 1, day: 1 },
    { year: 2000, month: 2, day: 29 },
    { year: 2024, month: 2, day: 29 },
    { year: 2100, month: 12, day: 31 },
  ])('preserves each node, source and reduction for $year-$month-$day', date => {
    const full = computeSoloMatrix(date);
    const result = calculateMoneyLine(date);
    expect(result.valid).toBe(true);
    if (!result.valid) throw new Error(result.error);
    expect(result.nodes.map(node => node.id)).toEqual(['M', 'K', 'C2']);
    expect(result.nodes.map(node => node.value)).toEqual(full.moneyLine);
    expect(result.chart.moneyLine).toEqual(full.moneyLine);
    MONEY_LINE_IDS.forEach((id, index) => {
      expect(result.nodes[index]).toBe(result.chart.nodes[id]);
      expect(result.nodes[index]).toEqual(full.nodes[id]);
    });
    const seen = new Set<NodeId>();
    for (const node of result.proof) {
      expect(seen.has(node.id)).toBe(false);
      expect(node).toEqual(full.nodes[node.id]);
      for (const source of node.parents) expect(seen.has(source)).toBe(true);
      seen.add(node.id);
    }
    for (const id of MONEY_LINE_IDS) expect(seen.has(id)).toBe(true);
    expect(seen.has('L')).toBe(false);
  });

  it('distinguishes the money line from the three middle bridge circles', () => {
    const result = calculateMoneyLine({ year: 1988, month: 7, day: 14 });
    if (!result.valid) throw new Error(result.error);
    expect(result.nodes.map(node => node.value)).toEqual([9, 21, 12]);
    expect(result.chart.nodes.L.value).toBe(6);
    expect(result.chart.nodes.M.steps).toEqual([{ from: 27, expression: '2 + 7', to: 9 }]);
  });

  it.each([
    [1900, 2, 29], [2023, 2, 29], [2100, 2, 29], [1995, 4, 31],
    [2000, 0, 10], [2000, 13, 1], [2000, 1, 0], [1899, 12, 31], [2101, 1, 1],
  ])('rejects invalid input %i-%i-%i without a preview chart', (year, month, day) => {
    const result = calculateMoneyLine({ year, month, day });
    expect(result.valid).toBe(false);
    expect(result).not.toHaveProperty('chart');
    if (!result.valid) expect(result.error.length).toBeGreaterThan(0);
  });
});

describe('private chart comparison handoff', () => {
  afterEach(() => {
    clearMoneyLineHandoff();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('holds only the date across repeated initializers and clears after commit', () => {
    vi.stubGlobal('window', new EventTarget());
    const date = { year: 2000, month: 2, day: 29 };
    expect(prepareMoneyLineHandoff({ ...date, label: 'not transferred' })).toBe(true);
    expect(peekMoneyLineHandoff()).toEqual(date);
    expect(peekMoneyLineHandoff()).toEqual(date);
    clearMoneyLineHandoff();
    expect(peekMoneyLineHandoff()).toBeNull();
  });

  it('expires abandoned transfers and rejects impossible dates', () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', new EventTarget());
    const date = { year: 2024, month: 2, day: 29 };
    prepareMoneyLineHandoff(date);
    vi.advanceTimersByTime(30_000);
    expect(peekMoneyLineHandoff()).toBeNull();
    prepareMoneyLineHandoff(date);
    window.dispatchEvent(new Event('pagehide'));
    expect(peekMoneyLineHandoff()).toBeNull();
    expect(prepareMoneyLineHandoff({ ...date, year: 2023 })).toBe(false);
    expect(peekMoneyLineHandoff()).toBeNull();
  });
});
