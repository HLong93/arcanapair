// Home pages cover 6 languages; Wave 1 commercial subpages cover en, es, and pt-BR (/pt/.../).
// Never infer translated deep links outside these explicitly registered static routes.
export const FORECAST_PATH = '/2027-forecast/';
export const FOUR_PILLARS_PATH = '/destiny-matrix-vs-four-pillars/' as const;
export const LOVE_LINE_PATH = '/destiny-matrix-love-line-calculator/' as const;
export const VS_THEMATRIXOFDESTINY_PATH = '/vs-thematrixofdestiny/' as const;

export const KARMIC_TAIL_GUIDE_CODES = [
  '9-9-18',
  '18-9-9',
  '18-6-6',
  '9-21-12',
  '15-20-5',
  '6-17-11',
] as const;
export type KarmicTailGuideCode = (typeof KARMIC_TAIL_GUIDE_CODES)[number];
export type KarmicTailGuidePath = `/karmic-tail/${KarmicTailGuideCode}/`;

export const KARMIC_TAIL_GUIDE_PATHS: readonly KarmicTailGuidePath[] = KARMIC_TAIL_GUIDE_CODES.map(
  (code) => `/karmic-tail/${code}/` as KarmicTailGuidePath
);

export const homePaths = {
  en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/',
} as const;
export type HomeLanguage = keyof typeof homePaths;
export type LocalLanguage = 'es' | 'pt' | 'de';
export type Wave1RouteLang = 'es' | 'pt';
export type HomePath = typeof homePaths[HomeLanguage];

export type LocalizedSubpageKind = 'compatibility' | 'karmic-tail' | 'money-line';

export const localizedSubpageClusters = {
  compatibility: {
    en: '/compatibility',
    es: '/es/compatibilidad/',
    pt: '/pt/compatibilidade/',
  },
  'karmic-tail': {
    en: '/karmic-tail',
    es: '/es/cola-karmica/',
    pt: '/pt/cauda-carmica/',
  },
  'money-line': {
    en: '/destiny-matrix-money-line-calculator/',
    es: '/es/linea-del-dinero/',
    pt: '/pt/linha-do-dinheiro/',
  },
} as const;

export type LocalizedSubpagePath =
  | '/es/compatibilidad/'
  | '/pt/compatibilidade/'
  | '/es/cola-karmica/'
  | '/pt/cauda-carmica/'
  | '/es/linea-del-dinero/'
  | '/pt/linha-do-dinheiro/';

export const LOCALIZED_SUBPAGE_PATHS: readonly LocalizedSubpagePath[] = [
  '/es/compatibilidad/',
  '/pt/compatibilidade/',
  '/es/cola-karmica/',
  '/pt/cauda-carmica/',
  '/es/linea-del-dinero/',
  '/pt/linha-do-dinheiro/',
] as const;

export interface ResolvedLocalizedSubpage {
  kind: LocalizedSubpageKind;
  lang: Wave1RouteLang;
  locale: 'es' | 'pt-BR';
  path: LocalizedSubpagePath;
  enPath: '/compatibility' | '/karmic-tail' | '/destiny-matrix-money-line-calculator/';
}

export function resolveLocalizedSubpage(pathname: string): ResolvedLocalizedSubpage | null {
  const path = pathname.split(/[?#]/, 1)[0];
  if (path.includes('//')) return null;
  const clean = path.replace(/\/$/, '');
  const dir = `${clean}/`;
  for (const kind of Object.keys(localizedSubpageClusters) as LocalizedSubpageKind[]) {
    const cluster = localizedSubpageClusters[kind];
    if (dir === cluster.es) {
      return { kind, lang: 'es', locale: 'es', path: cluster.es, enPath: cluster.en };
    }
    if (dir === cluster.pt) {
      return { kind, lang: 'pt', locale: 'pt-BR', path: cluster.pt, enPath: cluster.en };
    }
  }
  return null;
}

export const landingLanguages = [
  { code: 'en', path: '/', label: 'English', menu: 'Languages', close: 'Hide languages' },
  { code: 'es', path: '/es/', label: 'Español', menu: 'Idiomas', close: 'Ocultar idiomas' },
  { code: 'de', path: '/de/', label: 'Deutsch', menu: 'Sprachen', close: 'Sprachen ausblenden' },
  { code: 'fr', path: '/fr/', label: 'Français', menu: 'Langues', close: 'Masquer les langues' },
  { code: 'ja', path: '/ja/', label: '日本語', menu: '言語を選ぶ', close: '言語選択を閉じる' },
  { code: 'pt', path: '/pt/', label: 'Português (BR)', menu: 'Idiomas', close: 'Ocultar idiomas' },
] as const;

export type LandingLanguage = typeof landingLanguages[number];
export type LocalizedLanguage = Extract<LandingLanguage, { code: 'fr' | 'ja' }>;

export function localizedLanguage(path: string): LocalizedLanguage | undefined {
  return landingLanguages.find((lang): lang is LocalizedLanguage =>
    (lang.code === 'fr' || lang.code === 'ja') &&
    (path === lang.path || path + '/' === lang.path)
  );
}

const englishPages = [
  '/', '/2027-forecast/', '/compatibility', '/vs-costar/', FOUR_PILLARS_PATH, '/matrix-destiny-alternative/', VS_THEMATRIXOFDESTINY_PATH, '/help/', '/for-couples/',
  '/karmic-tail',
  '/karmic-tail/9-9-18/',
  '/karmic-tail/18-9-9/',
  '/karmic-tail/18-6-6/',
  '/karmic-tail/9-21-12/',
  '/karmic-tail/15-20-5/',
  '/karmic-tail/6-17-11/',
  '/destiny-matrix-money-line-calculator/', LOVE_LINE_PATH, '/child-matrix', '/arcana',
  '/sample-report', '/methodology', '/legal',
] as const;
export type StaticAppRoute = typeof englishPages[number];
export type AppRoute = StaticAppRoute | HomePath | LocalizedSubpagePath | `/arcana/${number}`;

export function homeLanguage(path: string): HomeLanguage | undefined {
  return (Object.keys(homePaths) as HomeLanguage[]).find(lang => homePaths[lang] === path);
}

export function parseKarmicTailGuideCode(route: string): KarmicTailGuideCode | null {
  const match = /^\/karmic-tail\/([0-9-]+)\/?$/.exec(route);
  if (!match) return null;
  const code = match[1] as KarmicTailGuideCode;
  return (KARMIC_TAIL_GUIDE_CODES as readonly string[]).includes(code) ? code : null;
}

export function resolveRoute(pathname: string): AppRoute | null {
  const path = pathname.split(/[?#]/, 1)[0];
  if ((Object.values(homePaths) as readonly string[]).includes(path)) return path as HomePath;
  if (path.includes('//')) return null;
  const subpage = resolveLocalizedSubpage(path);
  if (subpage) return subpage.path;
  const clean = path.replace(/\/$/, '');
  const dir = `${clean}/`;
  const page = englishPages.find(candidate => candidate === clean || candidate === dir);
  if (page) return page;
  const number = /^\/arcana\/0*([1-9]|1\d|2[0-2])$/.exec(clean);
  return number ? `/arcana/${Number(number[1])}` : null;
}
