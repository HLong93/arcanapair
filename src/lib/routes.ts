// Only the six home pages are translations. Never infer translated deep links.
export const FORECAST_PATH = '/2027-forecast/';

export const homePaths = {
  en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/',
} as const;
export type HomeLanguage = keyof typeof homePaths;
export type LocalLanguage = 'es' | 'de';
export type HomePath = typeof homePaths[HomeLanguage];

export const landingLanguages = [
  { code: 'en', path: '/', label: 'English', menu: 'Languages', close: 'Hide languages' },
  { code: 'es', path: '/es/', label: 'Español', menu: 'Idiomas', close: 'Ocultar idiomas' },
  { code: 'de', path: '/de/', label: 'Deutsch', menu: 'Sprachen', close: 'Sprachen ausblenden' },
  { code: 'fr', path: '/fr/', label: 'Français', menu: 'Langues', close: 'Masquer les langues' },
  { code: 'ja', path: '/ja/', label: '日本語', menu: '言語を選ぶ', close: '言語選択を閉じる' },
  { code: 'pt', path: '/pt/', label: 'Português', menu: 'Idiomas', close: 'Ocultar idiomas' },
] as const;

export type LandingLanguage = typeof landingLanguages[number];
export type LocalizedLanguage = Extract<LandingLanguage, { code: 'fr' | 'ja' | 'pt' }>;

export function localizedLanguage(path: string): LocalizedLanguage | undefined {
  return landingLanguages.find((lang): lang is LocalizedLanguage =>
    (lang.code === 'fr' || lang.code === 'ja' || lang.code === 'pt') &&
    (path === lang.path || path + '/' === lang.path)
  );
}

const englishPages = [
  '/', '/2027-forecast/', '/compatibility', '/vs-costar/', '/help/', '/for-couples/',
  '/karmic-tail', '/destiny-matrix-money-line-calculator/', '/child-matrix', '/arcana',
  '/sample-report', '/methodology', '/legal',
] as const;
export type StaticAppRoute = typeof englishPages[number];
export type AppRoute = StaticAppRoute | HomePath | `/arcana/${number}`;

export function homeLanguage(path: string): HomeLanguage | undefined {
  return (Object.keys(homePaths) as HomeLanguage[]).find(lang => homePaths[lang] === path);
}

export function resolveRoute(pathname: string): AppRoute | null {
  const path = pathname.split(/[?#]/, 1)[0];
  if ((Object.values(homePaths) as readonly string[]).includes(path)) return path as HomePath;
  if (path.includes('//')) return null;
  const clean = path.replace(/\/$/, '');
  const dir = `${clean}/`;
  const page = englishPages.find(candidate => candidate === clean || candidate === dir);
  if (page) return page;
  const number = /^\/arcana\/0*([1-9]|1\d|2[0-2])$/.exec(clean);
  return number ? `/arcana/${Number(number[1])}` : null;
}
