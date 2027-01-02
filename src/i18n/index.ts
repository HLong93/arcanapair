import { en, type Dictionary } from './en';
import { es } from './es';
import { ptBR } from './ptBR';

export type Locale = 'en' | 'es' | 'pt-BR';

export const DEFAULT_LOCALE: Locale = 'en';

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: Locale; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
] as const;

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  es,
  'pt-BR': ptBR,
};

export function normalizeLocale(raw?: string | null): Locale {
  if (!raw) return DEFAULT_LOCALE;
  const normalized = raw.trim().toLowerCase().replace(/_/g, '-');
  if (/^es(?:-[a-z0-9]+)*$/.test(normalized)) return 'es';
  if (/^pt(?:-[a-z0-9]+)*$/.test(normalized)) return 'pt-BR';
  return 'en';
}

export function getDictionary(locale: Locale | string = DEFAULT_LOCALE): Dictionary {
  const normalized = normalizeLocale(locale);
  return DICTIONARIES[normalized] ?? en;
}

export const t: Dictionary = en;
export { en, es, ptBR };
export type { Dictionary };
