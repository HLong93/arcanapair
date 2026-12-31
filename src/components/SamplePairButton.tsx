import { useEffect, useRef } from 'react';
import { HeartHandshake } from 'lucide-react';
import { useFunnel } from './useFunnel';

type EarlySampleClick = {
  trusted: boolean;
  path?: string;
};

type EarlyIntentWindow = Window & {
  __apHydrated?: boolean;
  __apEarlySampleClick?: EarlySampleClick | null;
};

export function SamplePairButton({
  onTry,
  variant = 'default',
}: {
  onTry: () => void;
  variant?: 'default' | 'placard';
}) {
  const measure = useFunnel('page');
  const onTryRef = useRef(onTry);
  const measureRef = useRef(measure);
  onTryRef.current = onTry;
  measureRef.current = measure;

  const activateSample = (trusted: boolean) => {
    if (trusted) measureRef.current('sample_demo_click');
    onTryRef.current();
    requestAnimationFrame(() => {
      const result = document.getElementById('pair-preview');
      if (!result) return;
      result.focus({ preventScroll: true });
      const rect = result.getBoundingClientRect();
      const inHeroView = rect.top >= 58 && rect.top < window.innerHeight * 0.42;
      if (!inHeroView) {
        result.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    });
  };

  useEffect(() => {
    const win = window as EarlyIntentWindow;
    win.__apHydrated = true;
    const pending = win.__apEarlySampleClick;
    if (!pending) return;
    if (pending.path && pending.path !== window.location.pathname) return;
    win.__apEarlySampleClick = null;
    activateSample(Boolean(pending.trusted));
  }, []);

  const cls =
    variant === 'placard'
      ? 'ap-hero-meta-pill is-sample-demo ap-sample-pair no-print'
      : 'ap-btn ap-btn-brass ap-sample-pair no-print';
  return (
    <button
      type="button"
      className={cls}
      aria-controls="pair-preview"
      onClick={(event) => {
        const win = window as EarlyIntentWindow;
        win.__apHydrated = true;
        win.__apEarlySampleClick = null;
        activateSample(event.isTrusted);
      }}
    >
      <HeartHandshake size={variant === 'placard' ? 14 : 17} strokeWidth={1.8} aria-hidden="true" />
      <span>Try Sample Compatibility Demo</span>
    </button>
  );
}
