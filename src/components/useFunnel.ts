import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useBilling } from '../billing';
import { hasFunnelConsent, makeFunnel, observeOffer, type Surface } from '../lib/funnel';
import type { CheckoutSku } from '../types/matrix';

function subscribe(notify: () => void) {
  const events = ['storage', 'shipsite:analytics-consent', 'arcanapair:analytics-choice', 'hashchange'];
  events.forEach(name => window.addEventListener(name, notify));
  return () => events.forEach(name => window.removeEventListener(name, notify));
}

export function useFunnel(surface: Surface, instance?: unknown) {
  const allowed = useSyncExternalStore(subscribe, hasFunnelConsent, () => false);
  return useMemo(() => allowed ? makeFunnel(surface) : () => {}, [surface, instance, allowed]);
}

export function useOffer(sku: CheckoutSku | null, surface: Surface, instance: unknown, valid = true) {
  const button = useRef<HTMLButtonElement>(null);
  const billing = useBilling();
  const measure = useFunnel(surface, instance);
  // HLO-379 v1 permits a single primary offer per surface, without transmitting SKU.
  const sellable = valid && sku === 'couples' && billing.phase === 'loaded' && billing.ready && billing.mode === 'prod' &&
    !billing.returning && !billing.opening && billing.products.includes(sku) && !billing.access.includes(sku);
  useEffect(() => {
    if (sellable && button.current) return observeOffer(button.current, () => measure('paywall_impression'));
  }, [measure, sellable, sku]);
  return {
    ref: button,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (sellable && event.isTrusted && !event.currentTarget.disabled) {
        measure(surface === 'panel' ? 'buy_cta_click' : 'nav_pricing_click');
      }
    },
  };
}
