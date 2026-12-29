import { HeartHandshake } from 'lucide-react';
import { useFunnel } from './useFunnel';

export function SamplePairButton({ onTry }: { onTry: () => void }) {
  const measure = useFunnel('page');
  return (
    <button type="button" className="ap-btn ap-btn-brass ap-sample-pair no-print"
      aria-controls="pair-preview" onClick={event => {
        if (event.isTrusted) measure('sample_demo_click');
        onTry();
        requestAnimationFrame(() => {
          const result = document.getElementById('pair-preview');
          result?.focus({ preventScroll: true });
          result?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
      }}>
      <HeartHandshake size={17} aria-hidden="true" />
      Try Sample Compatibility Demo
    </button>
  );
}
