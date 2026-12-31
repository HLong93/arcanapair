// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App, { preloadRoute } from '../App';
import { SamplePairButton } from '../components/SamplePairButton';
import { createInvite } from '../lib/invite';
import { computeSoloMatrix } from '../lib/matrix';

const EARLY_INTENT_MODULES = import.meta.glob<string>(
  '../../public/early-intent.js',
  { query: '?raw', import: 'default', eager: true }
);

type EarlyWindow = Window & {
  __apHydrated?: boolean;
  __apEarlySampleClick?: { trusted: boolean; path?: string } | null;
};

let container: HTMLDivElement;
let root: Root | null = null;

function flushFrames() {
  return new Promise<void>((r) => setTimeout(r, 25));
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.appendChild(container);
  window.localStorage.clear();
  window.sessionStorage.clear();
  const win = window as EarlyWindow;
  delete win.__apHydrated;
  delete win.__apEarlySampleClick;

  // Stub minimal browser APIs not implemented in jsdom
  vi.stubGlobal('scrollTo', vi.fn());
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify({ account: null, products: [], grants: [], access: [], credits: 0, ready: false }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }))
  );
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  );
});

afterEach(async () => {
  if (root) {
    await act(async () => {
      root?.unmount();
    });
    root = null;
  }
  container.remove();
  document.body.innerHTML = '';
  window.history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
});

describe('HLO-812 rework regressions', () => {
  it('captures pre-hydration sample button click via early-intent.js and replays once on mount', async () => {
    window.history.replaceState({}, '', '/compatibility');

    // Prerendered DOM before React hydrates
    const preBtn = document.createElement('button');
    preBtn.className = 'ap-sample-pair';
    const labelSpan = document.createElement('span');
    labelSpan.textContent = 'Try Sample Compatibility Demo';
    preBtn.appendChild(labelSpan);
    const preview = document.createElement('section');
    preview.id = 'pair-preview';
    preview.tabIndex = -1;
    document.body.append(preBtn, preview);

    // Execute real public/early-intent.js script
    const scriptSource = EARLY_INTENT_MODULES['../../public/early-intent.js'];
    expect(scriptSource).toBeTruthy();
    new Function(scriptSource)();

    // Click prerendered span before React mounts
    labelSpan.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    const win = window as EarlyWindow;
    expect(win.__apEarlySampleClick).toEqual({ trusted: false, path: '/compatibility' });

    preBtn.remove();
    const onTry = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(createElement(SamplePairButton, { onTry }));
    });
    await act(async () => {
      await flushFrames();
    });

    expect(onTry).toHaveBeenCalledTimes(1);
    expect(win.__apHydrated).toBe(true);
    expect(win.__apEarlySampleClick).toBeNull();
    expect(document.activeElement).toBe(preview);

    // Subsequent clicks after hydration work normally and do not repopulate __apEarlySampleClick
    const mountedBtn = container.querySelector('.ap-sample-pair') as HTMLButtonElement;
    expect(mountedBtn).not.toBeNull();
    await act(async () => {
      mountedBtn.click();
    });
    expect(onTry).toHaveBeenCalledTimes(2);
    expect(win.__apEarlySampleClick).toBeNull();
  });

  it('ignores a stale pre-hydration sample click from a different pathname', async () => {
    window.history.replaceState({}, '', '/compatibility');
    const win = window as EarlyWindow;
    win.__apEarlySampleClick = { trusted: true, path: '/' };

    const onTry = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(createElement(SamplePairButton, { onTry }));
    });

    expect(onTry).not.toHaveBeenCalled();
    expect(win.__apHydrated).toBe(true);
  });

  it('prioritizes valid invite over existing tab draft on direct open and back navigation, without overwriting draft, while plain home still recovers draft', async () => {
    const OLD_A = 'OldDraftMira';
    const OLD_B = 'OldDraftOrin';
    const INVITER = 'InviteGuestAlpha';

    // Seed unexpired fictional couple draft in sessionStorage['report.return.v1']
    const draftPayload = JSON.stringify({
      value: {
        view: 'couples',
        dateA: { name: OLD_A, day: '12', month: '4', year: '1990' },
        dateB: { name: OLD_B, day: '21', month: '9', year: '1992' },
        confirmedA: true,
        confirmedB: true,
      },
      expires: Date.now() + 90 * 60 * 1000,
    });
    window.sessionStorage.setItem('report.return.v1', draftPayload);

    // Create a genuine invite fragment from the app's own invite module
    const inviterChart = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: INVITER });
    const created = createInvite(inviterChart, INVITER, 7);

    // 1. Direct open at /#invite=... (preloaded like main.tsx)
    window.history.replaceState({}, '', '/' + created.fragment);
    await preloadRoute('/');
    root = createRoot(container);
    await act(async () => {
      root!.render(createElement(App));
    });
    await act(async () => {
      await flushFrames();
    });

    const getInputs = () => Array.from(container.querySelectorAll('input')).map((i) => i.value);
    expect(container.textContent).toContain(INVITER);
    expect(container.textContent).toContain('Unseal');
    expect(container.textContent).not.toContain(OLD_A);
    expect(container.textContent).not.toContain(OLD_B);
    expect(getInputs().some((v) => v.includes(OLD_A) || v.includes(OLD_B))).toBe(false);
    expect(window.sessionStorage.getItem('report.return.v1')).toBe(draftPayload);

    // 2. Navigate away to /compatibility then simulate Back (popstate) to /#invite=...
    await act(async () => {
      window.history.pushState({}, '', '/compatibility');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await act(async () => {
      window.history.replaceState({}, '', '/' + created.fragment);
      window.dispatchEvent(new PopStateEvent('popstate'));
      await flushFrames();
    });

    expect(container.textContent).toContain(INVITER);
    expect(container.textContent).not.toContain(OLD_A);
    expect(container.textContent).not.toContain(OLD_B);
    expect(getInputs().some((v) => v.includes(OLD_A) || v.includes(OLD_B))).toBe(false);
    expect(window.sessionStorage.getItem('report.return.v1')).toBe(draftPayload);

    // 3. Plain home without invite hash MUST still recover the existing draft
    await act(async () => {
      root!.unmount();
    });
    root = createRoot(container);
    window.history.replaceState({}, '', '/');
    await act(async () => {
      root!.render(createElement(App));
      await flushFrames();
    });

    const homeText = container.textContent ?? '';
    const homeInputs = getInputs();
    expect(
      homeText.includes(OLD_A) ||
      homeText.includes(OLD_B) ||
      homeInputs.some((v) => v.includes(OLD_A) || v.includes(OLD_B))
    ).toBe(true);
    expect(window.sessionStorage.getItem('report.return.v1')).toBe(draftPayload);
  });

  it('safely loads /compatibility via Suspense when navigated from / without preload', async () => {
    window.history.replaceState({}, '', '/');
    await preloadRoute('/');
    root = createRoot(container);
    await act(async () => {
      root!.render(createElement(App));
      await flushFrames();
    });
    const compatLink = container.querySelector('a[href="/compatibility"]') as HTMLAnchorElement | null;
    expect(compatLink).not.toBeNull();
    await act(async () => {
      compatLink!.click();
    });
    expect(window.location.pathname).toBe('/compatibility');
    await vi.waitFor(
      () => {
        expect(container.querySelector('h1')?.textContent).toContain('Compatibility');
      },
      { timeout: 5000 }
    );
  });
});
