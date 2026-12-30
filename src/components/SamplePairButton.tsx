import { HeartHandshake } from 'lucide-react';
import { useFunnel } from './useFunnel';

export function SamplePairButton({
  onTry,
  variant = 'default',
}: {
  onTry: () => void;
  variant?: 'default' | 'placard';
}) {
  const measure = useFunnel('page');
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
        if (event.isTrusted) measure('sample_demo_click');
        onTry();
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
      }}
    >
      <HeartHandshake size={variant === 'placard' ? 14 : 17} strokeWidth={1.8} aria-hidden="true" />
      <span>Try Sample Compatibility Demo</span>
    </button>
  );
}
