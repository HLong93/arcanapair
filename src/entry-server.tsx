import App from './App';
import {
  homeLanguage,
  localizedLanguage,
  resolveLocalizedSubpage,
  resolveRoute,
} from './lib/routes';
import { getRouteSeo } from './lib/seo';
import { LocalizedCommercialPage } from './pages/LocalizedCommercialPage';
import { LocalizedHome } from './pages/LocalizedHome';
import { LocalizedLanding } from './pages/LocalizedLanding';

export function pageFor(path: string) {
  const route = resolveRoute(path);
  const meta = getRouteSeo(path);
  if (route) {
    const lang = homeLanguage(route);
    if (lang === 'es' || lang === 'pt' || lang === 'de') {
      return { app: <LocalizedHome lang={lang} />, meta };
    }
    const subpage = resolveLocalizedSubpage(route);
    if (subpage) {
      return { app: <LocalizedCommercialPage path={subpage.path} />, meta };
    }
    const entry = localizedLanguage(route);
    if (entry) {
      return { app: <LocalizedLanding language={entry} />, meta };
    }
  }
  return { app: <App initialPath={path} />, meta };
}
