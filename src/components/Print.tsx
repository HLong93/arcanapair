import { useEffect, useRef } from 'react';
import { Printer } from 'lucide-react';
import { finishToolJob, track } from '../lib/analytics';

export function PrintButton({ disabled = false, className = 'ap-btn ap-btn-brass' }) {
  return (
    <button type="button" className={`${className} no-print`} disabled={disabled} onClick={() => {
      finishToolJob('download');
      track('export', { format: 'print' });
      window.print();
    }}>
      <Printer size={16} aria-hidden="true" /> Print / Save as PDF
    </button>
  );
}

export function PrintFooter() {
  const date = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    // Refresh synchronously for keyboard printing and tabs left open overnight.
    function stamp() {
      if (date.current) date.current.textContent = new Date().toLocaleDateString('en-US', { dateStyle: 'long' });
    }
    stamp();
    window.addEventListener('beforeprint', stamp);
    return () => window.removeEventListener('beforeprint', stamp);
  }, []);
  return (
    <footer className="ap-print-footer">
      <strong>arcanapair.com</strong>
      <span>Generated <time ref={date} /></span>
    </footer>
  );
}
