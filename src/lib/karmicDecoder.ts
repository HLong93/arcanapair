import { findCanonicalKarmicTail } from '../data/karmicTails';
import { computeSoloMatrix, formatBirthDateIso, parseBirthDateIso, reduce22 } from './matrix';
import type { KarmicTailEntry, MatrixChart } from '../types/matrix';

export type DecoderMode = 'date' | 'numbers';
export type Decoding =
  | { status: 'invalid'; error: string }
  | { status: 'unmatched'; code: string; error: string }
  | { status: 'catalog-miss'; chart: MatrixChart }
  | { status: 'matched'; entry: KarmicTailEntry; chart?: MatrixChart };

export function localDay(today: Date) {
  return formatBirthDateIso({ year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() });
}

// Keep the order and repeated values. A doubled dash is not a separator.
const triple = /^(\d{1,2})(?:\s*[-–—]\s*|\s+)(\d{1,2})(?:\s*[-–—]\s*|\s+)(\d{1,2})$/;

export function decodeTail(mode: DecoderMode, input: string, today = new Date()): Decoding {
  if (mode === 'date') {
    const date = parseBirthDateIso(input);
    if (!date || formatBirthDateIso(date) > localDay(today)) {
      return { status: 'invalid', error: 'Enter a real birth date from January 1, 1900 through today.' };
    }
    const chart = computeSoloMatrix({ ...date, label: 'Karmic Tail' });
    // The shared drawer/export UI must never offer to print a birthday or
    // reconstruct the original year from the calculation trace.
    delete chart.birthDateSummary;
    chart.nodes.C.formula = `Reduced year = ${chart.nodes.C.value}`;
    chart.nodes.C.steps = [];
    const entry = findCanonicalKarmicTail(chart.karmicTail.key);
    return entry ? { status: 'matched', entry, chart } : { status: 'catalog-miss', chart };
  }

  const numbers = triple.exec(input.trim())?.slice(1).map(Number);
  if (!numbers || numbers.some(n => n < 1 || n > 22)) {
    return {
      status: 'invalid',
      error: 'Enter three numbers from 1 to 22 in order, separated by spaces or dashes (e.g. 12-16-4 or 12 16 4).',
    };
  }
  const [inner, middle, outer] = numbers;
  const code = numbers.join('-');
  const entry = middle === reduce22(inner + outer) && inner % 9 === (3 * outer) % 9
    ? findCanonicalKarmicTail(code) : undefined;
  return entry ? { status: 'matched', entry } : {
    status: 'unmatched',
    code,
    error: `${code} is not one of the 26 solo patterns. Order is kept as entered — use your birth date or browse all 26 free patterns below.`,
  };
}
