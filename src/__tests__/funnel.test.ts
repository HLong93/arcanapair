import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequest } from '../../functions/api/_site/funnel';
import { onRequestPost } from '../../functions/api/_site/events';
import { SAMPLE_PAIR, sameDate } from '../components/DateInstrument';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { COMPATIBILITY_DATA, SAMPLE_PERSONAS } from '../data/compatibility';
import { makeFunnel, observeOffer } from '../lib/funnel';

const origin = 'https://arcanapair.com';
const demo = { v: 1, event: 'sample_demo_click', surface: 'tool' };
const wall = { v: 1, event: 'paywall_impression', surface: 'result' };
const nav = { v: 1, event: 'paywall_cta_click', surface: 'result', cta_kind: 'nav_pricing_click' };
const buy = { ...nav, surface: 'panel', cta_kind: 'buy_cta_click' };

function browser() {
  const fetch = vi.fn().mockRejectedValue(Error('offline'));
  const getItem = vi.fn().mockReturnValue('yes');
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('window', { location: new URL(origin + '/compatibility'), setTimeout, clearTimeout });
  vi.stubGlobal('localStorage', { getItem });
  vi.stubGlobal('navigator', {});
  vi.stubEnv('PROD', true);
  return { fetch, getItem };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('uses the fictional pair and the live compatibility engine, not a canned result', () => {
  const charts = [SAMPLE_PAIR.dateA, SAMPLE_PAIR.dateB].map(({ year, month, day, name }) =>
    computeSoloMatrix({ year: +year, month: +month, day: +day, label: name }));
  const chart = computeCompatibilityFromCharts(charts[0], charts[1]);
  expect(Object.keys(chart.nodes)).toHaveLength(39);
  expect(chart.nodes.E.value).toBe(8);
  expect(COMPATIBILITY_DATA[chart.nodes.E.value].unionTitle).toBe('The Clear Accord');
  expect(SAMPLE_PAIR.dateA.name).toBe(SAMPLE_PERSONAS.partnerA.name);
  expect(SAMPLE_PAIR.dateB.name).toBe(SAMPLE_PERSONAS.partnerB.name);
  const date = SAMPLE_PAIR.dateA;
  expect(sameDate(date, { ...date, month: '0' + date.month, name: 'Renamed' })).toBe(true);
  expect(sameDate(date, { ...date, day: '1' })).toBe(false);
});

describe('first-party funnel', () => {
  it('deduplicates attempts with fixed payloads, mutually exclusive click types and no fast-click backfill', () => {
    const { fetch } = browser();
    const tool = makeFunnel('page'), result = makeFunnel('result'), panel = makeFunnel('panel');
    for (let i = 0; i < 2; i++) {
      tool('sample_demo_click');
      result('paywall_impression');
      result('nav_pricing_click');
      result('buy_cta_click');
      panel('buy_cta_click');
      panel('nav_pricing_click');
      panel('paywall_impression');
      Reflect.apply(panel, null, ['checkout_redirect', { birth_date: 'private' }]);
    }
    expect(fetch.mock.calls.map(([url, options]) => {
      expect(url).toBe('/api/_site/funnel');
      expect(options).toMatchObject({ method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true });
      return JSON.parse(options.body);
    })).toEqual([demo, wall, nav, buy]);
    fetch.mockImplementation(() => { throw Error('blocked'); });
    expect(() => makeFunnel('page')('sample_demo_click')).not.toThrow();
  });

  it('checks fresh consent, opt-outs, invitation context and production host on each attempt', () => {
    const { fetch, getItem } = browser();
    const track = makeFunnel('page');
    getItem.mockImplementationOnce(key => key === 'analytics-choice-v2' ? 'yes' : null);
    track('sample_demo_click'); // Earlier consent did not cover the new funnel.
    expect(getItem).toHaveBeenCalledWith('analytics-choice-v3');
    for (const signal of [{ globalPrivacyControl: true }, { doNotTrack: 1 }, { msDoNotTrack: 'yes' }]) {
      vi.stubGlobal('navigator', signal);
      track('sample_demo_click');
    }
    vi.stubGlobal('navigator', {});
    Object.assign(window, { doNotTrack: '1' });
    track('sample_demo_click');
    Object.assign(window, { doNotTrack: '0' });
    window.location.hash = '#invite=private';
    track('sample_demo_click');
    window.location.hash = '';
    getItem.mockReturnValueOnce(null).mockReturnValueOnce('no').mockImplementationOnce(() => { throw Error('storage'); });
    for (let i = 0; i < 3; i++) track('sample_demo_click');
    expect(fetch).not.toHaveBeenCalled();
    track('sample_demo_click');
    getItem.mockReturnValueOnce('no');
    track('nav_pricing_click');
    Object.assign(window, { location: new URL('https://arcanapair.pages.dev/') });
    track('nav_pricing_click');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('requires a continuous foreground second at 50%, resets on hiding, withdrawal and unmount', () => {
    vi.useFakeTimers();
    const { getItem } = browser();
    let covered = false;
    let overlayChanged!: () => void;
    const modal = { contains: () => false };
    const doc = Object.assign(new EventTarget(), { visibilityState: 'visible', querySelector: () => covered ? modal : null });
    vi.stubGlobal('document', doc);
    vi.stubGlobal('MutationObserver', class {
      constructor(callback: () => void) { overlayChanged = callback; }
      observe() {}
      disconnect() {}
    });
    let show!: (ratio: number) => void;
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void) {
        show = ratio => callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]);
      }
      observe() {}
      disconnect() {}
      takeRecords() { return []; }
    });
    const button = { isConnected: true, disabled: false, closest: () => null } as unknown as HTMLButtonElement;
    const record = vi.fn();
    const stop = observeOffer(button, record);
    show(.5); vi.advanceTimersByTime(999); show(.49); vi.advanceTimersByTime(1100);
    show(.8); vi.advanceTimersByTime(600);
    doc.visibilityState = 'hidden'; doc.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(1100);
    doc.visibilityState = 'visible'; doc.dispatchEvent(new Event('visibilitychange'));
    show(1); getItem.mockReturnValue('no'); vi.advanceTimersByTime(1100);
    expect(record).not.toHaveBeenCalled();
    stop?.();
    getItem.mockReturnValue('yes');
    const cleanup = observeOffer(button, record);
    show(.5); vi.advanceTimersByTime(650);
    covered = true; overlayChanged(); vi.advanceTimersByTime(100);
    covered = false; overlayChanged();
    show(.5); vi.advanceTimersByTime(999); expect(record).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(record).toHaveBeenCalledTimes(1);
    cleanup?.();
    const early = observeOffer(button, record);
    show(1); early?.(); vi.advanceTimersByTime(1200);
    expect(record).toHaveBeenCalledTimes(1);
    const backdrop = new EventTarget();
    let visible = false;
    const panel = { ...button, closest: (selector: string) => selector === '.ap-backdrop' ? backdrop : null,
      checkVisibility: () => visible } as unknown as HTMLButtonElement;
    const stopPanel = observeOffer(panel, record);
    show(1); vi.advanceTimersByTime(1200);
    expect(record).toHaveBeenCalledTimes(1);
    visible = true;
    backdrop.dispatchEvent(new Event('animationend'));
    show(1); vi.advanceTimersByTime(1000);
    expect(record).toHaveBeenCalledTimes(2);
    stopPanel?.();
  });
});

describe('aggregate ingestion', () => {
  const bind = vi.fn((..._values: string[]) => ({ run: async () => ({ success: true }) }));
  const env = { DB: { prepare: () => ({ bind }) } };
  const post = (hit: unknown, headers: Record<string, string> = {}, url = origin + '/api/_site/funnel') =>
    onRequest({ request: new Request(url, { method: 'POST', headers: { Origin: origin, ...headers }, body: JSON.stringify(hit) }), env });

  it('only binds the enumerated aggregate columns, never a URL, identifier or raw JSON', async () => {
    bind.mockClear();
    for (const hit of [demo, wall, nav, buy]) expect((await post(hit)).status).toBe(204);
    expect(bind.mock.calls).toEqual([[demo.event, 'tool', ''], [wall.event, 'result', ''],
      [nav.event, 'result', nav.cta_kind], [buy.event, 'panel', buy.cta_kind]]);
  });

  it('keeps failures explicit without echoing the payload or redirecting', async () => {
    for (const db of [undefined, { prepare: () => { throw Error('offline'); } }]) {
      const request = new Request(origin + '/api/_site/funnel', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify(demo) });
      const response = await onRequest({ request, env: { DB: db } });
      expect(response.status).toBe(503);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
      expect(await response.text()).toBe('');
    }
    expect((await onRequest({ request: new Request(origin + '/api/_site/funnel'), env })).status).toBe(405);
    expect((await post(demo, {}, 'https://arcanapair.pages.dev/api/_site/funnel')).status).toBe(403);
  });

  it('rejects extras, forged milestones, duplicates through the legacy bridge, bad origins and privacy signals', async () => {
    bind.mockClear();
    for (const hit of [null, [], { ...demo, name: 'private' }, { ...demo, surface: 'page' },
      { ...wall, birth_date: 'private' }, { ...nav, cta_kind: buy.cta_kind }, { ...buy, cta_kind: undefined },
      { ...wall, event: 'checkout_redirect' }, { ...wall, event: 'purchase_confirmed' }, 'x'.repeat(257)]) {
      expect((await post(hit)).status).toBe(400);
    }
    const blocked: Record<string, string>[] = [{ DNT: 'yes' }, { 'Sec-GPC': '1' }, { Origin: 'https://other.example' }, { 'x-shipsite-probe': '1' }];
    for (const header of blocked) {
      expect((await post(demo, header)).status).toBe(403);
    }
    expect((await post(demo, {}, origin + '/api/_site/funnel?private')).status).toBe(403);
    expect((await post(demo, { 'Content-Type': 'application/json' })).status).toBe(415);
    expect((await post(demo, { 'Content-Length': '257' })).status).toBe(413);
    for (const name of [demo.event, wall.event, nav.event, nav.cta_kind, buy.cta_kind, 'checkout_redirect', 'purchase_confirmed']) {
      const request = new Request(origin + '/api/_site/events', { method: 'POST', body: JSON.stringify({ name, path: '/' }) });
      expect((await onRequestPost({ request, env })).status).toBe(400);
    }
    expect(bind).not.toHaveBeenCalled();
  });
});
