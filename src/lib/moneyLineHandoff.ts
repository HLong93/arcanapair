import { validateBirthDate } from './matrix';
import type { BirthDateInput } from '../types/matrix';

// A short-lived, same-document transfer. Never use the checkout draft,
// browser storage, history state or the URL to carry a date.
let pending: Readonly<BirthDateInput> | null = null;
let expiry: ReturnType<typeof setTimeout> | undefined;

export function clearMoneyLineHandoff() {
  if (expiry !== undefined) clearTimeout(expiry);
  expiry = undefined;
  pending = null;
  if (typeof window !== 'undefined') window.removeEventListener('pagehide', clearMoneyLineHandoff);
}

export function prepareMoneyLineHandoff({ year, month, day }: BirthDateInput): boolean {
  clearMoneyLineHandoff();
  if (typeof window === 'undefined' || !validateBirthDate(year, month, day).valid) return false;
  pending = Object.freeze({ year, month, day });
  expiry = setTimeout(clearMoneyLineHandoff, 30_000);
  window.addEventListener('pagehide', clearMoneyLineHandoff, { once: true });
  return true;
}

// Reading is intentionally non-destructive: React StrictMode can initialize
// the receiving page twice. HomePage acknowledges the transfer after commit.
export function peekMoneyLineHandoff() {
  return pending;
}
