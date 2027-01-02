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
  { num: 1, code: '01', name: 'January', dial: 'Jan', short: 'Jan', roman: 'I' },
  { num: 2, code: '02', name: 'February', dial: 'Feb', short: 'Feb', roman: 'II' },
  { num: 3, code: '03', name: 'March', dial: 'March', short: 'Mar', roman: 'III' },
  { num: 4, code: '04', name: 'April', dial: 'April', short: 'Apr', roman: 'IV' },
  { num: 5, code: '05', name: 'May', dial: 'May', short: 'May', roman: 'V' },
  { num: 6, code: '06', name: 'June', dial: 'June', short: 'Jun', roman: 'VI' },
  { num: 7, code: '07', name: 'July', dial: 'July', short: 'Jul', roman: 'VII' },
  { num: 8, code: '08', name: 'August', dial: 'Aug', short: 'Aug', roman: 'VIII' },
  { num: 9, code: '09', name: 'September', dial: 'Sept', short: 'Sep', roman: 'IX' },
  { num: 10, code: '10', name: 'October', dial: 'Oct', short: 'Oct', roman: 'X' },
  { num: 11, code: '11', name: 'November', dial: 'Nov', short: 'Nov', roman: 'XI' },
  { num: 12, code: '12', name: 'December', dial: 'Dec', short: 'Dec', roman: 'XII' },
] as const;

export type DateFieldName = 'day' | 'month' | 'year';

export type DateFieldsValidation =
  | { valid: true; day: number; month: number; year: number }
  | { valid: false; field: DateFieldName; error: string; isIncomplete: boolean };

export type ForecastMonthDayValidation =
  | { valid: true; month: number; day: number }
  | { valid: false; field: 'month' | 'day'; error: string; isIncomplete: boolean };

export function formatMonthOption(month: (typeof MONTHS)[number]): string {
  return `${month.code} - ${month.name}`;
}

export function formatMonthCompact(month: (typeof MONTHS)[number]): string {
  return `${month.code} - ${month.short}`;
}

export function isMonthInputPrefix(raw: string): boolean {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return true;
  if (cleaned === '0') return true;
  if (/^[a-z]{1,2}$/.test(cleaned)) {
    return MONTHS.some((m) => m.name.toLowerCase().startsWith(cleaned));
  }
  return false;
}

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
  const cleaned = raw.trim().toLowerCase().replace(/\.$/, '');
  if (!cleaned) return null;

  if (/^\d{1,2}$/.test(cleaned)) {
    const n = Number(cleaned);
    if (n >= 1 && n <= 12) return n;
    return null;
  }

  // Numbered label such as "07 - July", "07 — July", "7 Jul", "07/July"
  const numbered = /^(\d{1,2})\s*[-–—/\s]+\s*([a-z]+)$/.exec(cleaned);
  if (numbered) {
    const num = Number(numbered[1]);
    const labelMatch = matchMonthQuery(numbered[2]);
    if (num >= 1 && num <= 12 && (labelMatch === null || labelMatch === num)) {
      return labelMatch === num ? num : null;
    }
    return null;
  }

  for (const m of MONTHS) {
    const lowerName = m.name.toLowerCase();
    if (
      lowerName === cleaned ||
      m.short.toLowerCase() === cleaned ||
      m.dial.toLowerCase() === cleaned ||
      m.roman.toLowerCase() === cleaned ||
      (cleaned.length >= 3 && lowerName.startsWith(cleaned))
    ) {
      return m.num;
    }
  }
  return null;
}

export function validateDateFields(fields: DateFields): DateFieldsValidation {
  const dayStr = fields.day.trim();
  const monthStr = fields.month.trim();
  const yearStr = fields.year.trim();

  if (!dayStr) {
    return {
      valid: false,
      field: 'day',
      error: 'Enter a day between 1 and 31.',
      isIncomplete: true,
    };
  }
  if (!/^\d{1,2}$/.test(dayStr)) {
    return {
      valid: false,
      field: 'day',
      error: 'Enter a day between 1 and 31.',
      isIncomplete: false,
    };
  }
  const day = Number(dayStr);
  if (day < 1 || day > 31) {
    return {
      valid: false,
      field: 'day',
      error: 'Enter a day between 1 and 31.',
      isIncomplete: dayStr === '0',
    };
  }

  if (!monthStr) {
    return {
      valid: false,
      field: 'month',
      error: 'Select a month from 01 (January) to 12 (December).',
      isIncomplete: true,
    };
  }
  const month = matchMonthQuery(monthStr);
  if (month === null) {
    return {
      valid: false,
      field: 'month',
      error: 'Select a month from 01 (January) to 12 (December).',
      isIncomplete: isMonthInputPrefix(monthStr),
    };
  }

  if (!yearStr || yearStr.length < 4) {
    return {
      valid: false,
      field: 'year',
      error: `Enter a 4-digit birth year (${MIN_BIRTH_YEAR}–${MAX_BIRTH_YEAR}).`,
      isIncomplete: true,
    };
  }
  if (!/^\d{4}$/.test(yearStr)) {
    return {
      valid: false,
      field: 'year',
      error: `Enter a 4-digit birth year (${MIN_BIRTH_YEAR}–${MAX_BIRTH_YEAR}).`,
      isIncomplete: false,
    };
  }
  const year = Number(yearStr);
  if (year < MIN_BIRTH_YEAR || year > MAX_BIRTH_YEAR) {
    return {
      valid: false,
      field: 'year',
      error: `Year must be between ${MIN_BIRTH_YEAR} and ${MAX_BIRTH_YEAR}.`,
      isIncomplete: false,
    };
  }

  const check = validateBirthDate(year, month, day);
  if (!check.valid) {
    return {
      valid: false,
      field: 'day',
      error: check.error ?? 'Enter a valid calendar date.',
      isIncomplete: false,
    };
  }

  return { valid: true, day, month, year };
}

export function normalizeSwappedMonthDay(fields: DateFields): {
  fields: DateFields;
  swapped: boolean;
  notice?: string;
} {
  const dayStr = fields.day.trim();
  const monthStr = fields.month.trim();
  if (!/^\d{1,2}$/.test(dayStr) || !/^\d{1,2}$/.test(monthStr)) {
    return { fields, swapped: false };
  }
  const dayNum = Number(dayStr);
  const monthNum = Number(monthStr);
  if (dayNum < 1 || dayNum > 12 || monthNum < 13 || monthNum > 31) {
    return { fields, swapped: false };
  }
  const yearNum = /^\d{4}$/.test(fields.year.trim()) ? Number(fields.year.trim()) : 2000;
  if (!validateBirthDate(yearNum, dayNum, monthNum).valid) {
    return { fields, swapped: false };
  }
  const monthEntry = MONTHS[dayNum - 1];
  const nextFields: DateFields = {
    ...fields,
    day: String(monthNum),
    month: String(dayNum),
  };
  return {
    fields: nextFields,
    swapped: true,
    notice: `Adjusted to ${monthEntry.code} - ${monthEntry.name}, Day ${monthNum}`,
  };
}

export function parseForecastMonthDay(
  monthRaw: string,
  dayRaw: string
): ForecastMonthDayValidation {
  const monthStr = monthRaw.trim();
  const dayStr = dayRaw.trim();
  const month = matchMonthQuery(monthStr);
  if (month === null) {
    return {
      valid: false,
      field: 'month',
      error: 'Select a birth month from 01 (January) to 12 (December).',
      isIncomplete: !monthStr || isMonthInputPrefix(monthStr),
    };
  }

  if (!dayStr) {
    return {
      valid: false,
      field: 'day',
      error: 'Enter a birth day between 1 and 31.',
      isIncomplete: true,
    };
  }
  if (!/^\d{1,2}$/.test(dayStr)) {
    return {
      valid: false,
      field: 'day',
      error: 'Enter a birth day between 1 and 31.',
      isIncomplete: false,
    };
  }

  const day = Number(dayStr);
  if (day < 1 || day > 31) {
    return {
      valid: false,
      field: 'day',
      error: 'Enter a birth day between 1 and 31.',
      isIncomplete: dayStr === '0',
    };
  }

  // Forecast uses a leap-year calendar (2000) so February 29 is valid.
  const check = validateBirthDate(2000, month, day);
  if (!check.valid) {
    const monthEntry = MONTHS[month - 1];
    if (month === 2) {
      return {
        valid: false,
        field: 'day',
        error: 'February only has 29 days (leap day welcome).',
        isIncomplete: false,
      };
    }
    return {
      valid: false,
      field: 'day',
      error: `${monthEntry?.name ?? 'That month'} only has ${daysInMonth(2000, month)} days.`,
      isIncomplete: false,
    };
  }

  return { valid: true, month, day };
}

export function parseTypedForecastInput(
  monthRaw: string,
  dayRaw: string
): { month: number; day: number; swapped: boolean; notice?: string } | null {
  const mStr = monthRaw.trim();
  const dStr = dayRaw.trim();

  // Check if either input contains a full typed date (e.g. 07/14/1988, 1988-07-14, July 14, 1988).
  for (const candidate of [mStr, dStr]) {
    if (!candidate) continue;
    const full = parsePastedBirthDate(candidate);
    if (full) {
      const m = Number(full.month);
      const d = Number(full.day);
      if (validateBirthDate(2000, m, d).valid) {
        return { month: m, day: d, swapped: false };
      }
    }
    const shortMd = /^(\d{1,2})[-/.](\d{1,2})$/.exec(candidate);
    if (shortMd) {
      const first = Number(shortMd[1]);
      const second = Number(shortMd[2]);
      if (first >= 1 && first <= 12 && second >= 1 && second <= 31 && validateBirthDate(2000, first, second).valid) {
        return { month: first, day: second, swapped: false };
      }
      if (first >= 13 && first <= 31 && second >= 1 && second <= 12 && validateBirthDate(2000, second, first).valid) {
        const monthEntry = MONTHS[second - 1];
        return {
          month: second,
          day: first,
          swapped: true,
          notice: `Adjusted to ${monthEntry.code} - ${monthEntry.name}, Day ${first}`,
        };
      }
    }
    const monDay = /^([A-Za-z]+\.?)\s+(\d{1,2})$/.exec(candidate);
    if (monDay) {
      const m = matchMonthQuery(monDay[1]);
      const d = Number(monDay[2]);
      if (m && validateBirthDate(2000, m, d).valid) {
        return { month: m, day: d, swapped: false };
      }
    }
    const dayMon = /^(\d{1,2})\s+([A-Za-z]+\.?)$/.exec(candidate);
    if (dayMon) {
      const d = Number(dayMon[1]);
      const m = matchMonthQuery(dayMon[2]);
      if (m && validateBirthDate(2000, m, d).valid) {
        return { month: m, day: d, swapped: false };
      }
    }
  }

  // Unambiguous US swap when numeric month is 13..31 and day is 1..12.
  if (/^\d{1,2}$/.test(mStr) && /^\d{1,2}$/.test(dStr)) {
    const mNum = Number(mStr);
    const dNum = Number(dStr);
    if (mNum >= 13 && mNum <= 31 && dNum >= 1 && dNum <= 12 && validateBirthDate(2000, dNum, mNum).valid) {
      const monthEntry = MONTHS[dNum - 1];
      return {
        month: dNum,
        day: mNum,
        swapped: true,
        notice: `Adjusted to ${monthEntry.code} - ${monthEntry.name}, Day ${mNum}`,
      };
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

  const dayMonYear = /^(\d{1,2})[\s\-/]+([A-Za-z]+\.?),?[\s\-/]+(\d{4})$/.exec(text);
  if (dayMonYear) {
    const day = Number(dayMonYear[1]);
    const month = matchMonthQuery(dayMonYear[2]);
    const year = Number(dayMonYear[3]);
    if (month && validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  const monDayYear = /^([A-Za-z]+\.?)[\s\-/]+(\d{1,2}),?[\s\-/]+(\d{4})$/.exec(text);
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
