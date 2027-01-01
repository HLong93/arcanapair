import { StrictMode, startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initializeAnalytics } from './lib/analytics';
import { installErrorTelemetry } from './lib/telemetry';

// Upgrade non-blocking Google Fonts stylesheet after first paint (strict CSP safe, zero inline handlers).
const upgradeFonts = () => {
  const fontsLink = document.getElementById('ap-fonts-css');
  if (fontsLink instanceof HTMLLinkElement && fontsLink.media !== 'all') {
    fontsLink.media = 'all';
  }
};
const win = window as Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};
if (typeof win.requestIdleCallback === 'function') {
  win.requestIdleCallback(upgradeFonts, { timeout: 600 });
} else if (typeof window.requestAnimationFrame === 'function') {
  window.requestAnimationFrame(() => window.setTimeout(upgradeFonts, 0));
} else {
  upgradeFonts();
}

initializeAnalytics();
installErrorTelemetry();

const rootEl = document.getElementById('root')!;
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
);

const syncPrerenderedPaths = new Set(['/', '/es/', '/de/', '/fr/', '/ja/', '/pt/']);
if (rootEl.hasChildNodes() && syncPrerenderedPaths.has(window.location.pathname)) {
  startTransition(() => {
    hydrateRoot(rootEl, tree);
  });
} else {
  createRoot(rootEl).render(tree);
}
