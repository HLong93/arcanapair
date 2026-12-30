import type { KeyboardEvent } from 'react';

// Native modality blocks the background, but Tab can still leave for browser chrome.
export function trapCheckoutTab(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();

  // Re-read on every Tab: billing can replace or disable the payment button.
  const dialog = event.currentTarget;
  const stops = Array.from(dialog.querySelectorAll<HTMLElement>('button, a[href], [tabindex]'))
    .filter(el => el.tabIndex >= 0 && !el.closest('[inert], [hidden], :disabled') && el.getClientRects().length > 0);
  if (!stops.length) return;

  const index = stops.findIndex(el => el === dialog.ownerDocument.activeElement);
  const next = event.shiftKey ? (index <= 0 ? stops.length - 1 : index - 1) : (index + 1) % stops.length;
  stops[next].focus();
}
