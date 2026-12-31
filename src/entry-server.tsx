import App from './App';
import { localizedLanguage } from './i18n/landings';
import { homeLanguage, resolveRoute } from './lib/routes';
import { getRouteSeo } from './lib/seo';
import { LocalizedHome } from './pages/LocalizedHome';
import { LocalizedLanding } from './pages/LocalizedLanding';

export { resolveBuildVersion } from './lib/buildVersion';

export function pageFor(path: string) {
  const route = resolveRoute(path);
  const lang = route ? homeLanguage(route) : undefined;
  const entry = route ? localizedLanguage(route) : undefined;
  const app =
    lang === 'es' || lang === 'de'
      ? <LocalizedHome lang={lang} />
      : entry
        ? <LocalizedLanding language={entry} />
        : <App initialPath={path} />;
  return { app, meta: getRouteSeo(path) };
}
