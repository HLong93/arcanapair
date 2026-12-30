import { getArcana } from '../data/arcana';
import type { ArcanaEntry, ArcanaNumber } from '../types/matrix';

export const ARCANA_LOOKUP_ERROR = 'Enter a whole number from 1 to 22.';
export const ARCANA_LABEL_SEPARATOR = ' · ';
export const ARCANA_POSITIONS_NOTE =
  'Center, Talent, or Karmic Tail — every chart holds multiple Arcana across positions, never just one number.';

export interface ArcanaLookupMatch {
  status: 'valid';
  number: ArcanaNumber;
  entry: ArcanaEntry;
  label: string;
  href: `/arcana/${ArcanaNumber}`;
}

export type ArcanaLookupResult =
  | { status: 'empty' }
  | ArcanaLookupMatch
  | { status: 'invalid'; message: string };

export function formatArcanaLabel(entry: Pick<ArcanaEntry, 'roman' | 'title'>): string {
  return `${entry.roman}${ARCANA_LABEL_SEPARATOR}${entry.title}`;
}

export function lookupArcanaNumber(raw: string | number): ArcanaLookupResult {
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw) || raw < 1 || raw > 22) {
      return { status: 'invalid', message: ARCANA_LOOKUP_ERROR };
    }
    const entry = getArcana(raw);
    return {
      status: 'valid',
      number: entry.number,
      entry,
      label: formatArcanaLabel(entry),
      href: `/arcana/${entry.number}`,
    };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { status: 'empty' };
  }

  if (!/^\d+$/.test(trimmed)) {
    return { status: 'invalid', message: ARCANA_LOOKUP_ERROR };
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 22) {
    return { status: 'invalid', message: ARCANA_LOOKUP_ERROR };
  }

  const entry = getArcana(parsed);
  return {
    status: 'valid',
    number: entry.number,
    entry,
    label: formatArcanaLabel(entry),
    href: `/arcana/${entry.number}`,
  };
}
