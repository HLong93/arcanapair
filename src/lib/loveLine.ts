import { computeSoloMatrix, formatBirthDateIso, parseBirthDateIso } from './matrix';
import type { BirthDateInput, MatrixChart, NodeId, ReductionStep } from '../types/matrix';

// Reading order differs from calculation order: L depends on the bridge M.
export const LOVE_LINE_IDS = ['D2', 'L', 'M'] as const;
export type LoveLineId = typeof LOVE_LINE_IDS[number];

export interface LoveLineStep {
  id: NodeId;
  label: string;
  parents: NodeId[];
  operands: number[];
  raw: number;
  steps: ReductionStep[];
  value: number;
}

export interface LoveLineReading {
  chart: MatrixChart;
  positions: LoveLineStep[];
  trace: LoveLineStep[];
}

export type LoveLineResult =
  | { status: 'invalid'; error: string }
  | { status: 'ready'; reading: LoveLineReading };

function explain(chart: MatrixChart, date: BirthDateInput): LoveLineReading {
  const inputs: Partial<Record<NodeId, number>> = { A: date.day, B: date.month, C: date.year };
  const trace: LoveLineStep[] = [];
  const visited = new Map<NodeId, LoveLineStep>();

  // Follow the solo chart's own dependency graph and reduction records. Do not
  // recompute the center from a reduced subtotal or merge a second chart.
  function visit(id: NodeId): LoveLineStep {
    const previous = visited.get(id);
    if (previous) return previous;
    const node = chart.nodes[id];
    const parents = node.parents;
    const input = inputs[id];
    const operands = input === undefined ? parents.map(parent => visit(parent).value) : [input];
    const row: LoveLineStep = {
      id,
      label: node.label,
      parents,
      operands,
      raw: node.steps[0]?.from ?? node.value,
      steps: node.steps,
      value: node.value,
    };
    visited.set(id, row);
    trace.push(row);
    return row;
  }

  // Keep the three birth components in calendar-source order in the ledger.
  visit('A');
  visit('B');
  visit('C');
  const positions = LOVE_LINE_IDS.map(visit);
  return { chart, positions, trace };
}

export function calculateLoveLine(input: string, today = new Date()): LoveLineResult {
  if (!input.trim()) return { status: 'invalid', error: 'Enter your complete birth date.' };
  const date = parseBirthDateIso(input);
  if (!date) {
    return { status: 'invalid', error: 'Enter a valid calendar date on or after January 1, 1900. Check the day, month and year.' };
  }
  const localToday = formatBirthDateIso({ year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() });
  if (formatBirthDateIso(date) > localToday) {
    return { status: 'invalid', error: 'Your birth date cannot be in the future. Enter today or an earlier date.' };
  }
  const chart = computeSoloMatrix({ ...date, label: 'Personal love line' });
  return { status: 'ready', reading: explain(chart, date) };
}
