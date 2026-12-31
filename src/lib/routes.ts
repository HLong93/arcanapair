// Only the six home pages are translations. Never infer translated deep links.
export const homePaths = {
  en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/',
} as const;
export type HomeLanguage = keyof typeof homePaths;
export type LocalLanguage = 'es' | 'de';
export type HomePath = typeof homePaths[HomeLanguage];

export const LOVE_LINE_PATH = '/destiny-matrix-love-line-calculator';

const englishPages = [
  '/', '/2027-forecast/', '/compatibility', '/vs-costar/', '/help/', '/for-couples/',
  LOVE_LINE_PATH, '/karmic-tail', '/child-matrix', '/arcana',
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
