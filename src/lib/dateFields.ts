import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR, validateBirthDate } from './matrix';
import { SAMPLE_PERSONAS } from '../data/samplePersonas';

export interface DateFields {
  name: string;
  day: string;
  month: string;
  year: string;
}

export function sameDate(a: DateFields, b: DateFields): boolean {
  return Number(a.day) === Number(b.day) && Number(a.month) === Number(b.month) && Number(a.year) === Number(b.year);
}

export interface ArchivePreset {
  id: 'kahlo' | 'turing' | 'sagan' | 'pair';
  label: string;
  sublabel: string;
  kind: 'solo' | 'pair';
  dateA: DateFields;
  dateB?: DateFields;
}

function sampleFields(person: typeof SAMPLE_PERSONAS.partnerA | typeof SAMPLE_PERSONAS.partnerB): DateFields {
  return { name: person.name, day: String(person.day), month: String(person.month), year: String(person.year) };
}

export const SAMPLE_PAIR = {
  id: 'pair',
  label: 'Claire & Julian',
  sublabel: 'Pair — Shared VIII',
  kind: 'pair',
  dateA: sampleFields(SAMPLE_PERSONAS.partnerA),
  dateB: sampleFields(SAMPLE_PERSONAS.partnerB),
} satisfies ArchivePreset;

export const ARCHIVE_PRESETS: readonly ArchivePreset[] = [
  {
    id: 'kahlo',
    label: 'Frida Kahlo',
    sublabel: '1907 — Core VI',
    kind: 'solo',
    dateA: { name: 'Frida Kahlo', day: '6', month: '7', year: '1907' },
  },
  {
    id: 'turing',
    label: 'Alan Turing',
    sublabel: '1912 — Core III',
    kind: 'solo',
    dateA: { name: 'Alan Turing', day: '23', month: '6', year: '1912' },
  },
  {
    id: 'sagan',
    label: 'Carl Sagan',
    sublabel: '1934 — Core XI',
    kind: 'solo',
    dateA: { name: 'Carl Sagan', day: '9', month: '11', year: '1934' },
  },
  SAMPLE_PAIR,
];

export const MONTHS = [
  { num: 1, name: 'January', dial: 'Jan', short: 'Jan', roman: 'I' },
  { num: 2, name: 'February', dial: 'Feb', short: 'Feb', roman: 'II' },
  { num: 3, name: 'March', dial: 'March', short: 'Mar', roman: 'III' },
  { num: 4, name: 'April', dial: 'April', short: 'Apr', roman: 'IV' },
  { num: 5, name: 'May', dial: 'May', short: 'May', roman: 'V' },
  { num: 6, name: 'June', dial: 'June', short: 'Jun', roman: 'VI' },
  { num: 7, name: 'July', dial: 'July', short: 'Jul', roman: 'VII' },
  { num: 8, name: 'August', dial: 'Aug', short: 'Aug', roman: 'VIII' },
  { num: 9, name: 'September', dial: 'Sept', short: 'Sep', roman: 'IX' },
  { num: 10, name: 'October', dial: 'Oct', short: 'Oct', roman: 'X' },
  { num: 11, name: 'November', dial: 'Nov', short: 'Nov', roman: 'XI' },
  { num: 12, name: 'December', dial: 'Dec', short: 'Dec', roman: 'XII' },
] as const;

export function clampInt(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

export function daysInMonth(year: number, month: number): number {
  const safeYear =
    Number.isInteger(year) && year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR ? year : 2000;
  const safeMonth = clampInt(Number.isInteger(month) ? month : 1, 1, 12);
  return new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
}

export function matchMonthQuery(raw: string): number | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;

  if (/^\d{1,2}$/.test(cleaned)) {
    const n = Number(cleaned);
    if (n >= 1 && n <= 12) return n;
    return null;
  }

  for (const m of MONTHS) {
    if (
      m.name.toLowerCase().startsWith(cleaned) ||
      m.short.toLowerCase() === cleaned ||
      m.dial.toLowerCase() === cleaned ||
      m.roman.toLowerCase() === cleaned
    ) {
      return m.num;
    }
  }
  return null;
}

export function parsePastedBirthDate(
  raw: string
): { day: string; month: string; year: string } | null {
  const text = raw.trim();
  if (!text) return null;

  const isoMatch = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  const dmyMatch = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(text);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);

    if (first <= 12 && second > 12 && validateBirthDate(year, first, second).valid) {
      return { day: String(second), month: String(first), year: String(year) };
    }
    if (validateBirthDate(year, second, first).valid) {
      return { day: String(first), month: String(second), year: String(year) };
    }
    if (validateBirthDate(year, first, second).valid) {
      return { day: String(second), month: String(first), year: String(year) };
    }
  }

  const dayMonYear = /^(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/.exec(text);
  if (dayMonYear) {
    const day = Number(dayMonYear[1]);
    const month = matchMonthQuery(dayMonYear[2]);
    const year = Number(dayMonYear[3]);
    if (month && validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  const monDayYear = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(text);
  if (monDayYear) {
    const month = matchMonthQuery(monDayYear[1]);
    const day = Number(monDayYear[2]);
    const year = Number(monDayYear[3]);
    if (month && validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  return null;
}
