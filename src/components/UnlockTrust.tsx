import { ShieldCheck } from 'lucide-react';
import '../styles/unlock-trust.css';

export function UnlockTrust() {
  return (
    <p className="ap-unlock-trust">
      <ShieldCheck size={14} strokeWidth={1.8} aria-hidden="true" />
      <span>One-Time Unlock · No Subscription · 100% Local Calculation</span>
    </p>
  );
}
