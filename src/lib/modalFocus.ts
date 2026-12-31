import type { KeyboardEvent as ReactKeyboardEvent } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function isDisabledControl(el: HTMLElement): boolean {
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return true;
  if (el.getAttribute('aria-disabled') === 'true' && el.hasAttribute('disabled')) return true;
  return Boolean(el.closest('fieldset[disabled]'));
}

function isElementVisible(el: HTMLElement): boolean {
  if (el.hidden || el.closest('[hidden], [inert]')) return false;
  const win = el.ownerDocument?.defaultView;
  if (win && typeof win.getComputedStyle === 'function') {
    let cur: HTMLElement | null = el;
    while (cur) {
      const style = win.getComputedStyle(cur);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      cur = cur.parentElement;
    }
  }
  const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
  if (!isJsdom && typeof el.getClientRects === 'function' && el.getClientRects().length === 0) {
    return false;
  }
  return true;
}

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.tabIndex >= 0 && !isDisabledControl(el) && isElementVisible(el)
  );
}

type TabKeyEvent =
  | Pick<
      KeyboardEvent,
      'key' | 'shiftKey' | 'defaultPrevented' | 'altKey' | 'ctrlKey' | 'metaKey' | 'preventDefault'
    >
  | ReactKeyboardEvent<HTMLElement>;

/**
 * Traps Tab and Shift+Tab focus bidirectionally inside a modal dialog container.
 * Returns true if the event was handled and prevented.
 */
export function trapModalTab(event: TabKeyEvent, container: HTMLElement | null): boolean {
  if (
    !container ||
    event.key !== 'Tab' ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  ) {
    return false;
  }

  event.preventDefault();

  const stops = getFocusableElements(container);
  if (stops.length === 0) {
    if (container.tabIndex >= -1) {
      container.focus({ preventScroll: true });
    }
    return true;
  }

  const active = container.ownerDocument?.activeElement as HTMLElement | null;
  const index = active ? stops.indexOf(active) : -1;

  const nextIndex = event.shiftKey
    ? index <= 0
      ? stops.length - 1
      : index - 1
    : index === -1 || index >= stops.length - 1
      ? 0
      : index + 1;

  stops[nextIndex].focus({ preventScroll: true });
  return true;
}
