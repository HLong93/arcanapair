import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
// Bundle prerendered route & header styles into one entry stylesheet so cold loads
// avoid multi-stylesheet waterfalls and never inject dynamic <link> sheets before paint.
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

initializeAnalytics();
installErrorTelemetry();

const mount = () => {
  void preloadRoute(window.location.pathname)
    .catch(() => undefined)
    .finally(() => {
      const container = document.getElementById('root')!;
      const app = (
        <StrictMode>
          <App />
        </StrictMode>
      );
      if (container.hasChildNodes()) {
        hydrateRoot(container, app);
      } else {
        createRoot(container).render(app);
      }
    });
};

// Allow the browser to commit the prerendered first paint before hydrating lazy route JS.
if (typeof window.requestAnimationFrame === 'function') {
  window.requestAnimationFrame(() => window.setTimeout(mount, 0));
} else {
  mount();
}
