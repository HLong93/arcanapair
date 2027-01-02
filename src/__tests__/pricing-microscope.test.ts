// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import redirects from '../../public/_redirects?raw';
import { PricingExitSurvey } from '../components/PricingExitSurvey';
import { MonographVitrine } from '../components/MonographVitrine';
import { computeSoloMatrix } from '../lib/matrix';
import {
  EXIT_SURVEY_MIN_DWELL_MS,
  EXIT_SURVEY_OPTIONS,
  PRICING_EVENTS_ENDPOINT,
  PRICING_EXIT_SURVEY_STORAGE_KEY,
  buildMicroscopePayload,
  canEmitMicroscope,
  createExitSurveyController,
  emitCheckoutClick,
  emitPricingMicroscope,
  emitPricingViewOnce,
  emitSampleOpenOnce,
  resetMicroscopeSessionState,
  shouldTriggerMobileUpwardExit,
  type MicroscopeProps,
  type StorageLike,
} from '../lib/pricingMicroscope';

vi.mock('../billing', () => ({
  useBilling: () => ({
    account: null,
    products: ['personal', 'couples', 'family'],
    grants: [],
    access: [],
    credits: 0,
    ready: true,
    mode: 'prod',
    phase: 'loaded',
    opening: false,
    returning: false,
  }),
  checkout: vi.fn(),
  refreshBilling: vi.fn(),
}));

function memoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  resetMicroscopeSessionState();
  window.sessionStorage.clear();
  document.body.classList.remove('ap-modal-open');
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('pricingMicroscope payload & privacy contract', () => {
  it('strips PII, query strings and free text while preserving strict whitelisted enums', () => {
    const payload = buildMicroscopePayload(
      'pricing_exit_survey',
      '/?dob=1988-07-14#invite=secret',
      {
        sku: 'couples',
        surface: 'editions_vitrine',
        source: 'exit_bubble',
        reason: 'too_expensive',
        site_version_id: 'ver_ap_abc12345',
        email: 'reader@example.com',
        free_text: 'private note',
      } as unknown as MicroscopeProps,
      { probe: false },
    );

    expect(payload).toEqual({
      name: 'pricing_exit_survey',
      path: '/',
      props: {
        sku: 'couples',
        surface: 'editions_vitrine',
        source: 'exit_bubble',
        reason: 'too_expensive',
        site_version_id: 'ver_ap_abc12345',
      },
      sid: '',
    });
  });

  it('honors DNT, Sec-GPC, private invite hash and explicit opt-out without requiring cookie banner consent', () => {
    const okWin = {
      location: { pathname: '/', hash: '', hostname: 'arcanapair.com' } as Location,
      navigator: { userAgent: 'Mozilla/5.0 Chrome/131.0' } as Navigator,
    };
    expect(canEmitMicroscope(okWin)).toBe(true);
    expect(canEmitMicroscope({ ...okWin, navigator: { doNotTrack: '1' } as Navigator })).toBe(false);
    expect(
      canEmitMicroscope({
        ...okWin,
        navigator: { globalPrivacyControl: true } as unknown as Navigator,
      }),
    ).toBe(false);
    expect(
      canEmitMicroscope({
        ...okWin,
        location: { pathname: '/', hash: '#invite=ap1.secret', hostname: 'arcanapair.com' } as Location,
      }),
    ).toBe(false);
    expect(canEmitMicroscope({ ...okWin, __SHIPSITE_ANALYTICS_CONSENT__: false })).toBe(false);
  });

  it('rejects invalid exit survey reasons client-side and deduplicates pricing_view and sample_open', () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    expect(
      emitPricingMicroscope(
        'pricing_exit_survey',
        { reason: 'not_allowed', surface: 'editions_vitrine' } as unknown as MicroscopeProps,
        { fetchImpl: fetchMock, allowed: () => true, path: '/', probe: false },
      ),
    ).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    expect(
      emitPricingViewOnce(
        { surface: 'editions_vitrine', source: 'home_editions' },
        { fetchImpl: fetchMock, allowed: () => true, path: '/', probe: false },
      ),
    ).toBe(true);
    expect(
      emitPricingViewOnce(
        { surface: 'editions_vitrine', source: 'home_editions' },
        { fetchImpl: fetchMock, allowed: () => true, path: '/', probe: false },
      ),
    ).toBe(false);

    expect(
      emitSampleOpenOnce(
        { surface: 'editions_vitrine', source: 'home_editions' },
        { fetchImpl: fetchMock, allowed: () => true, path: '/', probe: false, nowMs: 1000 },
      ),
    ).toBe(true);
    expect(
      emitSampleOpenOnce(
        { surface: 'sample_report', source: 'sample_cta' },
        { fetchImpl: fetchMock, allowed: () => true, path: '/sample-report', probe: false, nowMs: 2500 },
      ),
    ).toBe(false);
    expect(
      emitSampleOpenOnce(
        { surface: 'sample_report', source: 'sample_cta' },
        { fetchImpl: fetchMock, allowed: () => true, path: '/sample-report', probe: false, nowMs: 5000 },
      ),
    ).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('enforces 15s dwell, once-per-session storage cap, buyer suppression, and upward scroll threshold', () => {
    const storage = memoryStorage();
    const emitted: Array<{ name: string; props: unknown; options: unknown }> = [];
    const emit = vi.fn((name, props, options) => {
      emitted.push({ name, props, options });
      return true;
    });

    const c1 = createExitSurveyController({
      path: '/',
      surface: 'editions_vitrine',
      sku: 'couples',
      storage,
      emit,
    });
    expect(c1.tryTrigger(EXIT_SURVEY_MIN_DWELL_MS - 1)).toBe(false);
    expect(c1.tryTrigger(EXIT_SURVEY_MIN_DWELL_MS)).toBe(true);
    expect(storage.store.get(PRICING_EXIT_SURVEY_STORAGE_KEY)).toBe('shown');
    expect(c1.tryTrigger(EXIT_SURVEY_MIN_DWELL_MS + 5000)).toBe(false);

    // Invalid reason is rejected without emitting
    expect(c1.submit('arbitrary_free_text')).toBe(false);
    expect(emit).not.toHaveBeenCalled();

    // Valid reason emits once and marks submitted
    expect(c1.submit('want_sample')).toBe(true);
    expect(c1.submit('too_expensive')).toBe(false);
    expect(storage.store.get(PRICING_EXIT_SURVEY_STORAGE_KEY)).toBe('submitted');
    expect(emitted).toEqual([
      {
        name: 'pricing_exit_survey',
        props: {
          sku: 'couples',
          surface: 'editions_vitrine',
          source: 'exit_bubble',
          reason: 'want_sample',
        },
        options: { path: '/' },
      },
    ]);

    // A second controller in the same browser session stays permanently suppressed
    const c2 = createExitSurveyController({
      path: '/compatibility',
      surface: 'dossier_preview',
      storage,
      emit,
    });
    expect(c2.tryTrigger(60_000)).toBe(false);

    // Active checkout click immediately suppresses before triggering
    const freshStorage = memoryStorage();
    const c3 = createExitSurveyController({
      path: '/',
      surface: 'editions_vitrine',
      storage: freshStorage,
      emit,
    });
    c3.markCheckoutClicked();
    expect(c3.tryTrigger(60_000)).toBe(false);

    // Mobile upward scroll return intent threshold
    expect(shouldTriggerMobileUpwardExit({ maxScrollY: 120, currentScrollY: 20, upwardBurstPx: 100 })).toBe(false);
    expect(shouldTriggerMobileUpwardExit({ maxScrollY: 320, currentScrollY: 250, upwardBurstPx: 70 })).toBe(false);
    expect(shouldTriggerMobileUpwardExit({ maxScrollY: 320, currentScrollY: 180, upwardBurstPx: 140 })).toBe(true);
    expect(shouldTriggerMobileUpwardExit({ maxScrollY: 260, currentScrollY: 60, upwardBurstPx: 40 })).toBe(true);
  });
});

describe('PricingExitSurvey UI behavior', () => {
  it('stays hidden before 15s, opens once on exit intent, sends exact payload, shows Thanks, and never re-opens', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await act(async () => {
      root.render(
        createElement(PricingExitSurvey, {
          surface: 'editions_vitrine',
          path: '/',
          sku: 'personal',
          armed: true,
        }),
      );
    });

    // Exit intent before 15s must NOT trigger
    await act(async () => {
      vi.advanceTimersByTime(14_000);
      document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null }));
    });
    expect(container.querySelector('[data-exit-survey]')).toBeNull();

    // After >= 15s + desktop exit intent, bubble slides in with exact heading and 4 pills
    await act(async () => {
      vi.advanceTimersByTime(1_500);
      document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null }));
    });

    const bubble = container.querySelector('[data-exit-survey]') as HTMLElement;
    expect(bubble).not.toBeNull();
    expect(bubble.textContent).toContain('Quick 1-tap question: What held you back?');

    const pills = [...bubble.querySelectorAll<HTMLButtonElement>('.ap-exit-survey-pill')];
    expect(pills.map((p) => p.textContent?.trim())).toEqual(EXIT_SURVEY_OPTIONS.map((o) => o.label));
    expect(pills.map((p) => p.dataset.exitReason)).toEqual([
      'too_expensive',
      'want_sample',
      'no_google_login',
      'just_browsing',
    ]);

    // Click "Price feels high" -> posts pricing_exit_survey with exact payload and shows confirmation
    await act(async () => {
      pills[0].click();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(PRICING_EVENTS_ENDPOINT);
    expect(init).toMatchObject({
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    });
    const sent = JSON.parse(String(init?.body));
    expect(sent).toMatchObject({
      name: 'pricing_exit_survey',
      path: '/',
      sid: '',
      props: {
        sku: 'personal',
        surface: 'editions_vitrine',
        source: 'exit_bubble',
        reason: 'too_expensive',
      },
    });
    expect(bubble.textContent).toContain('Thanks — noted!');
    expect(window.sessionStorage.getItem(PRICING_EXIT_SURVEY_STORAGE_KEY)).toBe('submitted');

    // Auto-collapses after 1.6s
    await act(async () => {
      vi.advanceTimersByTime(1_700);
    });
    expect(container.querySelector('[data-exit-survey]')).toBeNull();

    // Remounting in the same session never opens again
    await act(async () => {
      root.unmount();
    });
    root = createRoot(container);
    await act(async () => {
      root.render(
        createElement(PricingExitSurvey, {
          surface: 'editions_vitrine',
          path: '/',
          armed: true,
        }),
      );
      vi.advanceTimersByTime(20_000);
      document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null }));
    });
    expect(container.querySelector('[data-exit-survey]')).toBeNull();
  });

  it('never blocks primary CTA clicks and closes immediately when checkout_click fires', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const onPrimaryBuy = vi.fn();

    await act(async () => {
      root.render(
        createElement(
          'div',
          null,
          createElement(
            'button',
            {
              type: 'button',
              id: 'primary-buy-cta',
              onClick: () => {
                emitCheckoutClick(
                  { sku: 'couples', surface: 'editions_vitrine', source: 'home_editions' },
                  { path: '/' },
                );
                onPrimaryBuy();
              },
            },
            'Unlock Couples — $19.99',
          ),
          createElement(PricingExitSurvey, {
            surface: 'editions_vitrine',
            path: '/',
            armed: true,
          }),
        ),
      );
    });

    await act(async () => {
      vi.advanceTimersByTime(16_000);
      document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null }));
    });
    expect(container.querySelector('[data-exit-survey]')).not.toBeNull();

    // Primary CTA stays clickable and immediately dismisses the non-blocking bubble
    await act(async () => {
      (container.querySelector('#primary-buy-cta') as HTMLButtonElement).click();
    });
    expect(onPrimaryBuy).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-exit-survey]')).toBeNull();

    const checkoutCall = fetchMock.mock.calls.find(
      ([u, opts]) => u === PRICING_EVENTS_ENDPOINT && JSON.parse(String(opts?.body)).name === 'checkout_click',
    );
    expect(checkoutCall).toBeDefined();
  });

  it('supports one-click dismiss and stays suppressed while a modal is open', async () => {
    vi.useFakeTimers();
    document.body.classList.add('ap-modal-open');

    await act(async () => {
      root.render(
        createElement(PricingExitSurvey, {
          surface: 'dossier_preview',
          path: '/compatibility',
          armed: true,
        }),
      );
    });

    await act(async () => {
      vi.advanceTimersByTime(16_000);
      document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null }));
    });
    expect(container.querySelector('[data-exit-survey]')).toBeNull();

    document.body.classList.remove('ap-modal-open');
    await act(async () => {
      document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null }));
    });
    expect(container.querySelector('[data-exit-survey]')).not.toBeNull();

    await act(async () => {
      (container.querySelector('.ap-exit-survey-close') as HTMLButtonElement).click();
    });
    expect(container.querySelector('[data-exit-survey]')).toBeNull();
    expect(window.sessionStorage.getItem(PRICING_EXIT_SURVEY_STORAGE_KEY)).toBe('dismissed');
  });

  it('triggers on mobile upward scroll return intent after 15s dwell', async () => {
    vi.useFakeTimers();
    let scrollY = 0;
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      get: () => scrollY,
    });

    await act(async () => {
      root.render(
        createElement(PricingExitSurvey, {
          surface: 'editions_vitrine',
          path: '/',
          armed: true,
        }),
      );
    });

    await act(async () => {
      vi.advanceTimersByTime(16_000);
      scrollY = 360;
      window.dispatchEvent(new Event('scroll'));
      scrollY = 180;
      window.dispatchEvent(new Event('scroll'));
    });

    const bubble = container.querySelector('[data-exit-survey]');
    expect(bubble).not.toBeNull();
    expect(bubble?.textContent).toContain('Quick 1-tap question: What held you back?');
  });
});

describe('MonographVitrine micro-funnel integration & /pricing redirect', () => {
  it('emits pricing_view, sample_open, and checkout_click with real $9.99/$19.99/$29.99 prices', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    let triggerIntersect: ((isIntersecting: boolean) => void) | undefined;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
          triggerIntersect = (isIntersecting) => cb([{ isIntersecting }]);
        }
        observe() {}
        disconnect() {}
      },
    );

    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Sample' });
    const onOpenSample = vi.fn();
    const onOpenCheckout = vi.fn();

    await act(async () => {
      root.render(
        createElement(MonographVitrine, {
          displayedChart: chart,
          soloChartA: chart,
          compatLabel: 'Sample Pair',
          pairResult: null,
          isPersonalUnlocked: false,
          isCouplesUnlocked: false,
          isFamilyUnlocked: false,
          onOpenSample,
          onOpenCheckout,
        }),
      );
    });

    // Verify P02 pricing truth ($9.99 / $19.99 / $29.99, never $14.99)
    expect(container.textContent).toContain('$9.99');
    expect(container.textContent).toContain('$19.99');
    expect(container.textContent).toContain('$29.99');
    expect(container.textContent).not.toContain('$14.99');

    await act(async () => {
      triggerIntersect?.(true);
    });

    const sampleBtn = [...container.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Inspect complete unedited A4 sample'),
    )!;
    await act(async () => {
      sampleBtn.click();
    });
    expect(onOpenSample).toHaveBeenCalledTimes(1);

    const couplesBtn = [...container.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Unlock Couples Monograph — $19.99'),
    )!;
    await act(async () => {
      couplesBtn.click();
    });
    expect(onOpenCheckout).toHaveBeenCalledWith('couples', 'Sample Pair');

    const sentEvents = fetchMock.mock.calls
      .filter(([url]) => url === PRICING_EVENTS_ENDPOINT)
      .map(([, init]) => JSON.parse(String(init?.body)));

    expect(sentEvents.map((e) => e.name)).toEqual([
      'pricing_view',
      'sample_open',
      'checkout_click',
    ]);
    expect(sentEvents[2].props).toMatchObject({
      sku: 'couples',
      surface: 'editions_vitrine',
      source: 'home_editions',
    });
  });

  it('redirects /pricing and /pricing/ to /#act-editions with HTTP 308', () => {
    const rules = redirects.split(/\r?\n/).map((line) => line.trim().split(/\s+/));
    expect(rules.filter(([source]) => source === '/pricing')).toEqual([['/pricing', '/#act-editions', '308']]);
    expect(rules.filter(([source]) => source === '/pricing/')).toEqual([['/pricing/', '/#act-editions', '308']]);
  });
});
