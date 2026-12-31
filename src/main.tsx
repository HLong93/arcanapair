import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
// Bundle prerendered route styles into the entry stylesheet so cold loads avoid dynamic CSS injection.
import './components/account-nav.css';
import './styles/wax-seal.css';
import './styles/orrery.css';
import './styles/landings.css';
import './styles/localized-landing.css';
import './styles/forecast.css';
import './styles/karmic-decoder.css';
import './styles/costar-comparison.css';
import './styles/guides.css';
import './styles/octagram.css';
import './styles/dossier-preview.css';
import './styles/interactive-acts.css';
import './styles/couple-deck.css';
import App, { preloadRoute } from './App';
import { initializeAnalytics } from './lib/analytics';
import { installErrorTelemetry } from './lib/telemetry';
import { resolveRoute } from './lib/routes';
import { listSavedCharts } from './lib/vault';

initializeAnalytics();
installErrorTelemetry();

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const currentRoute = resolveRoute(window.location.pathname);
void preloadRoute(window.location.pathname)
  .catch(() => undefined)
  .finally(() => {
    if (currentRoute === '/compatibility' && container.hasChildNodes() && listSavedCharts().length === 0) {
      hydrateRoot(container, app);
    } else {
      createRoot(container).render(app);
    }
  });
