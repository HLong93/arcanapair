// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KarmicTailPage } from '../pages/KarmicTailPage';

function makeRect(top: number, height: number): DOMRect {
  return {
    x: 0,
    y: top,
    top,
    bottom: top + height,
    left: 0,
    right: 320,
    width: 320,
    height,
    toJSON: () => ({}),
  };
}

function setInputValue(input: HTMLInputElement, nextValue: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  setter?.call(input, nextValue);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('KarmicTailPage interactive lookup feedback & archive reset (HLO-746)', () => {
  let host: HTMLDivElement;
  let header: HTMLElement;
  let root: Root;
  let scrollToSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    document.body.innerHTML = '';
    header = document.createElement('header');
    header.className = 'ap-header';
    header.getBoundingClientRect = () => makeRect(0, 58);
    document.body.appendChild(header);

    host = document.createElement('div');
    document.body.appendChild(host);

    scrollToSpy = vi.fn();
    Object.defineProperty(window, 'scrollTo', { value: scrollToSpy, writable: true, configurable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 667, writable: true, configurable: true });

    root = createRoot(host);
    act(() => {
      root.render(
        createElement(KarmicTailPage, {
          onInspectNode: () => undefined,
          onOpenPoster: () => undefined,
        }),
      );
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  function mockStackedLayout() {
    const inputCol = host.querySelector<HTMLElement>('.tail-decoder-input')!;
    const reading = host.querySelector<HTMLElement>('#tail-reading-panel')!;
    const readingHead = host.querySelector<HTMLElement>('.tail-reading-head')!;
    inputCol.getBoundingClientRect = () => makeRect(180, 460);
    reading.getBoundingClientRect = () => makeRect(680, 520);
    readingHead.getBoundingClientRect = () => makeRect(700, 120);
  }

  function mockDesktopTwoColumnLayout() {
    Object.defineProperty(window, 'innerHeight', { value: 900, writable: true, configurable: true });
    const inputCol = host.querySelector<HTMLElement>('.tail-decoder-input')!;
    const reading = host.querySelector<HTMLElement>('#tail-reading-panel')!;
    const readingHead = host.querySelector<HTMLElement>('.tail-reading-head')!;
    inputCol.getBoundingClientRect = () => makeRect(220, 460);
    reading.getBoundingClientRect = () => makeRect(220, 460);
    readingHead.getBoundingClientRect = () => makeRect(236, 120);
  }

  it('reveals matched feedback below the fixed header on stacked screens for submit and both example chips', () => {
    mockStackedLayout();
    const input = host.querySelector<HTMLInputElement>('#tail-input')!;
    const form = input.closest('form')!;

    act(() => {
      input.focus();
      setInputValue(input, '12-16-4');
    });
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(host.querySelector('.tail-match-banner')?.textContent).toContain('Matched 12-16-4');
    expect(host.querySelector('.tail-match-banner')?.textContent).toContain('The Compassionate Rebuild');
    expect(host.querySelector('#tail-reading-panel .tail-code-eyebrow')?.textContent).toContain('Matched code: 12-16-4');
    expect(host.querySelector('#tail-reading-panel h2')?.textContent).toBe('The Compassionate Rebuild');
    expect(host.querySelector('#tail-reading-panel a[href="#tail-result-folio"]')).not.toBeNull();
    expect(document.activeElement).not.toBe(input);
    // 680 (reading.top) - 58 (header.bottom) - 16 (gap) = 606
    expect(scrollToSpy).toHaveBeenLastCalledWith({ top: 606, behavior: 'instant' });

    scrollToSpy.mockClear();
    const chips = Array.from(host.querySelectorAll<HTMLButtonElement>('.tail-sample-bar .tail-sample-chip'));
    expect(chips.map(c => c.textContent?.trim())).toEqual(['12-16-4', '12 16 4']);

    act(() => {
      chips[0].click();
    });
    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenLastCalledWith({ top: 606, behavior: 'instant' });

    act(() => {
      chips[1].click();
    });
    expect(input.value).toBe('12 16 4');
    expect(scrollToSpy).toHaveBeenCalledTimes(2);
    expect(scrollToSpy).toHaveBeenLastCalledWith({ top: 606, behavior: 'instant' });
  });

  it('keeps desktop two-column view steady without scrolling when the reading head is already visible below header', () => {
    mockDesktopTwoColumnLayout();
    const chips = Array.from(host.querySelectorAll<HTMLButtonElement>('.tail-sample-bar .tail-sample-chip'));

    act(() => {
      chips[0].click();
    });

    expect(host.querySelector('#tail-reading-panel')?.classList.contains('is-matched')).toBe(true);
    expect(host.querySelector('.tail-match-banner')?.textContent).toContain('The Compassionate Rebuild');
    expect(scrollToSpy).not.toHaveBeenCalled();
  });

  it('focuses the input without scrolling away on invalid or unmatched submissions', () => {
    mockStackedLayout();
    const input = host.querySelector<HTMLInputElement>('#tail-input')!;
    const form = input.closest('form')!;
    const submitBtn = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    act(() => {
      setInputValue(input, '4-16-12');
      submitBtn.focus();
    });
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(document.activeElement).toBe(input);
    expect(host.querySelector('#tail-error')?.textContent).toContain('4-16-12 is not one of the 26 solo patterns');
    expect(scrollToSpy).not.toHaveBeenCalled();
  });

  it('clears archive search and root filter and locates all 26 patterns when clicking Browse all 26 free patterns', () => {
    const archiveSearch = host.querySelector<HTMLInputElement>('.ap-search-input')!;
    const root3Btn = Array.from(host.querySelectorAll<HTMLButtonElement>('.ap-filter-pill')).find(
      btn => btn.textContent?.trim() === 'Inner Root 3',
    )!;
    const all26Btn = Array.from(host.querySelectorAll<HTMLButtonElement>('.ap-filter-pill')).find(
      btn => btn.textContent?.trim() === 'All 26 Triads',
    )!;
    const archiveHeading = host.querySelector<HTMLHeadingElement>('#archive-26-heading')!;
    archiveHeading.getBoundingClientRect = () => makeRect(2100, 44);

    // 1. Filter archive to zero matches with "xxxx" and Inner Root 3
    act(() => {
      setInputValue(archiveSearch, 'xxxx');
      root3Btn.click();
    });
    expect(host.querySelectorAll('.ap-tail-archive-card')).toHaveLength(0);
    expect(root3Btn.getAttribute('aria-pressed')).toBe('true');

    // 2. Look up unmatched permutation 4-16-12
    const input = host.querySelector<HTMLInputElement>('#tail-input')!;
    const form = input.closest('form')!;
    act(() => {
      setInputValue(input, '4-16-12');
    });
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    // 3. Click "Browse all 26 free patterns"
    const browseAllLink = Array.from(host.querySelectorAll<HTMLAnchorElement>('a[href="#archive-26-heading"]')).find(
      link => link.textContent?.includes('Browse all 26 free patterns'),
    )!;
    expect(browseAllLink).toBeTruthy();

    act(() => {
      browseAllLink.click();
    });

    expect(archiveSearch.value).toBe('');
    expect(all26Btn.getAttribute('aria-pressed')).toBe('true');
    expect(root3Btn.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelectorAll('.ap-tail-archive-card')).toHaveLength(26);
    expect(host.querySelector('.tail-archive-count')?.textContent).toBe('26 shown');
    // 2100 (heading.top) - 58 (header.bottom) - 16 (gap) = 2026
    expect(scrollToSpy).toHaveBeenLastCalledWith({ top: 2026, behavior: 'instant' });
    expect(document.activeElement).toBe(archiveHeading);
  });

  it('clears input and archive search on pagehide without touching storage', () => {
    const input = host.querySelector<HTMLInputElement>('#tail-input')!;
    const archiveSearch = host.querySelector<HTMLInputElement>('.ap-search-input')!;

    act(() => {
      setInputValue(input, '12-16-4');
      setInputValue(archiveSearch, 'xxxx');
    });
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);

    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(input.value).toBe('');
    expect(archiveSearch.value).toBe('');
  });
});
