import { StrictMode, startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initializeAnalytics, reportPageView } from './lib/analytics';
import {
  homeLanguage,
  homePaths,
  localizedLanguage,
  resolveLocalizedSubpage,
} from './lib/routes';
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
const scheduleFonts = () => {
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(upgradeFonts, { timeout: 900 });
  } else if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => window.setTimeout(upgradeFonts, 0));
  } else {
    upgradeFonts();
  }
};
if (document.readyState === 'complete') {
  scheduleFonts();
} else {
  window.addEventListener('load', scheduleFonts, { once: true });
}

initializeAnalytics();
installErrorTelemetry();

const rootEl = document.getElementById('root')!;
const pathname = window.location.pathname;
const lang = homeLanguage(pathname);
const subpage = resolveLocalizedSubpage(pathname);
const entry = localizedLanguage(pathname);

if (rootEl.hasChildNodes() && pathname === '/') {
  startTransition(() => {
    hydrateRoot(
      rootEl,
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
} else if (rootEl.hasChildNodes() && (lang === 'es' || lang === 'pt' || lang === 'de')) {
  reportPageView(homePaths[lang]);
  void import('./pages/LocalizedHome').then(({ LocalizedHome }) => {
    startTransition(() => {
      hydrateRoot(
        rootEl,
        <StrictMode>
          <LocalizedHome lang={lang} />
        </StrictMode>
      );
    });
  });
} else if (rootEl.hasChildNodes() && subpage) {
  reportPageView(subpage.path);
  void import('./pages/LocalizedCommercialPage').then(({ LocalizedCommercialPage }) => {
    startTransition(() => {
      hydrateRoot(
        rootEl,
        <StrictMode>
          <LocalizedCommercialPage path={subpage.path} />
        </StrictMode>
      );
    });
  });
} else if (rootEl.hasChildNodes() && entry) {
  void import('./pages/LocalizedLanding').then(({ LocalizedLanding }) => {
    startTransition(() => {
      hydrateRoot(
        rootEl,
        <StrictMode>
          <LocalizedLanding language={entry} />
        </StrictMode>
      );
    });
  });
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
