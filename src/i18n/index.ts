import { en, type Dictionary } from './en';

export type Locale = 'en';

export const DEFAULT_LOCALE: Locale = 'en';

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: Locale; label: string }> = [
  { code: 'en', label: 'English' },
] as const;

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? en;
}

export const t: Dictionary = en;
export type { Dictionary };
