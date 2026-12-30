import { canReport } from './analytics';

export type Surface = 'page' | 'result' | 'panel';
type Action = 'sample_demo_click' | 'paywall_impression' | 'nav_pricing_click' | 'buy_cta_click';

export function hasFunnelConsent(): boolean {
  try {
    const browser = window as Window & { __SHIPSITE_ANALYTICS_CONSENT__?: boolean; __shipsiteAnalyticsConsent?: boolean };
    return canReport() && window.location.origin === 'https://arcanapair.com' &&
      browser.__SHIPSITE_ANALYTICS_CONSENT__ !== false && browser.__shipsiteAnalyticsConsent !== false &&
      !window.location.hash.includes('invite=') && localStorage.getItem('analytics-choice-v3') === 'yes';
  } catch { return false; }
}

// One instance per tool/offer. No general props, chart values, route or device ID.
export function makeFunnel(surface: Surface) {
  const seen = new Set<Action>();
  return (action: Action) => {
    try {
      if (!hasFunnelConsent() || seen.has(action) || !['page', 'result', 'panel'].includes(surface)) return;
      const click = action === 'nav_pricing_click' || action === 'buy_cta_click';
      if (!click && action !== 'paywall_impression' && action !== 'sample_demo_click') return;
      if (action === 'sample_demo_click' && surface !== 'page') return;
      // A fast click can open an overlay while the button remains intersecting behind it.
      if (action === 'paywall_impression' && (seen.has('nav_pricing_click') || seen.has('buy_cta_click'))) return;
      if (click && (action === 'buy_cta_click') !== (surface === 'panel')) return;
      const hit = action === 'sample_demo_click' ? { v: 1, event: action, surface: 'tool' }
        : click ? { v: 1, event: 'paywall_cta_click', surface, cta_kind: action }
        : { v: 1, event: action, surface };
      seen.add(action);
      void fetch('/api/_site/funnel', {
        method: 'POST', body: JSON.stringify(hit), credentials: 'omit',
        referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true,
      }).catch(() => undefined);
    } catch { /* Never delay an interaction or retry a failed measurement. */ }
  };
}

// Observe the compact, priced entitlement button, not a tall card or a static price list.
export function observeOffer(button: HTMLButtonElement, record: () => void) {
  if (typeof IntersectionObserver === 'undefined' || !hasFunnelConsent()) return;
  let timer: number | undefined;
  let stopped = false;
  const backdrop = button.closest('.ap-backdrop');
  const activeModal = () => document.querySelector('dialog[open], [aria-modal="true"]');
  let modal = activeModal();
  // An overlay can open and close without changing the button's intersection ratio.
  const overlays = typeof MutationObserver === 'undefined' ? null : new MutationObserver(() => {
    const next = activeModal();
    if (next === modal) return;
    modal = next;
    restart();
  });
  function cancel() {
    window.clearTimeout(timer);
    timer = undefined;
  }
  function eligible() {
    return !stopped && (!modal || modal.contains(button)) && document.visibilityState === 'visible' && button.isConnected && !button.disabled &&
      !button.closest('[hidden],[inert],[aria-hidden="true"]') &&
      (!button.checkVisibility || button.checkVisibility({ opacityProperty: true, visibilityProperty: true })) &&
      hasFunnelConsent();
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || !eligible()) cancel();
      else if (timer === undefined) {
        timer = window.setTimeout(() => {
          if (observer.takeRecords().some(e => !e.isIntersecting || e.intersectionRatio < 0.5) || !eligible()) return restart();
          record();
          stop();
        }, 1000);
      }
    }
  }, { threshold: 0.5 });
  function restart() {
    cancel();
    observer.disconnect();
    if (eligible()) observer.observe(button);
  }
  function stop() {
    stopped = true;
    cancel();
    observer.disconnect();
    overlays?.disconnect();
    document.removeEventListener('visibilitychange', restart);
    backdrop?.removeEventListener('animationend', restart);
  }
  overlays?.observe(document.body, { subtree: true, childList: true, attributeFilter: ['open', 'aria-modal'] });
  document.addEventListener('visibilitychange', restart);
  // At mount the checkout backdrop can still be at opacity zero. Opacity alone
  // does not cross an IntersectionObserver threshold when the fade finishes.
  backdrop?.addEventListener('animationend', restart, { once: true });
  restart();
  return stop;
}
