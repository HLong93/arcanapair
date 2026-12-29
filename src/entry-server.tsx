import App from './App';
import { getRouteSeo } from './lib/seo';

export function pageFor(path: string) {
  return { app: <App initialPath={path} />, meta: getRouteSeo(path) };
}
