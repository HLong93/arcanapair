import { afterEach, describe, expect, it, vi } from 'vitest';

function browser(hostname = 'arcanapair.com') {
  const scripts: Array<{ src: string; dataset: Record<string, string> }> = [];
  const listeners = new Map<string, (event: Event) => void>();
  const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
  const gtag = vi.fn();
  const clarity = vi.fn();
  const location = {
    hostname,
    pathname: '/',
    search: '?utm_source=chatgpt.com&email=private@example.com',
    hash: '',
    origin: `https://${hostname}`,
  };
  const windowMock = {
    location,
    gtag,
    clarity,
    addEventListener: (key: string, listener: (event: Event) => void) => listeners.set(key, listener),
  };
  vi.stubGlobal('window', windowMock);
  vi.stubGlobal('document', {
    referrer: 'https://example.org/private?secret=hidden',
    createElement: () => {
      const dataset: Record<string, string> = {};
      return { dataset, setAttribute(name: string, value: string) {
        if (name === 'data-domain') dataset.domain = value;
      }};
    },
    querySelector: () => scripts[0] ?? null,
    head: { appendChild: (script: (typeof scripts)[number]) => scripts.push(script) },
  });
  vi.stubGlobal('navigator', { doNotTrack: '0', globalPrivacyControl: false });
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('PROD', true);
  return { scripts, listeners, fetchMock, gtag, clarity, location };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('anonymous site measurement', () => {
  it('loads the supplied script once without a settings request or GA configuration', async () => {
    const { scripts, fetchMock, gtag } = browser();
    const { initializeAnalytics, reportPageView } = await import('../lib/analytics');
    initializeAnalytics();
    initializeAnalytics();
    reportPageView('/');
    reportPageView('/');
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe('https://plausible.shipsolo.io/js/script.js');
    expect(scripts[0].dataset.domain).toBe('arcanapair.com');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/_site/events');
    expect(gtag.mock.calls.some(([command]) => command === 'config')).toBe(false);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({ name: 'page_view', path: '/', sid: '', props: {
      entrance: true, referrer: 'example.org', utm_source: 'chatgpt.com',
    } });
    expect(JSON.stringify(body)).not.toContain('private');
    expect(JSON.stringify(body)).not.toContain('hidden');
  });

  it('counts committed route changes, not repeated renders, and excludes private inputs', async () => {
    const { fetchMock, location } = browser();
    const { initializeAnalytics, reportPageView, track } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/');
    location.pathname = '/arcana';
    reportPageView('/arcana');
    reportPageView('/arcana');
    location.pathname = '/';
    reportPageView('/');
    track('task_start');
    track('task_complete');
    track('export', { format: 'vector-svg' });
    const events = fetchMock.mock.calls.map(([, options]) => JSON.parse(options.body));
    expect(events.map((event) => event.name)).toEqual([
      'page_view', 'page_view', 'page_view', 'task_start', 'task_complete', 'export',
    ]);
    expect(events[1].props).toEqual({});
    expect(events[2].props).toEqual({});
    expect(events.every((event) => event.sid === '')).toBe(true);
    expect(events[5].props).toEqual({ format: 'vector-svg' });
  });

  it('only forwards allowlisted forecast actions, not input values or derived cards', async () => {
    const { fetchMock, gtag } = browser();
    const { reportPageView, track } = await import('../lib/analytics');
    reportPageView('/2027-forecast/');
    const privateFields = { month: 2, day: 29, card: 6, summary: 'private' };
    track('export', { ...privateFields, format: 'year-card-text' });
    track('cta_click', { ...privateFields, operation: 'sample-report' });
    track('cta_click', { operation: 'private' });
    const expected = [{ format: 'year-card-text' }, { operation: 'sample-report' }, {}];
    expect(fetchMock.mock.calls.slice(1).map(([, options]) => JSON.parse(options.body).props)).toEqual(expected);
    expect(gtag.mock.calls.map(([, , props]) => props)).toEqual(expected);
  });

  it('reports only the comparison CTA placement and respects withdrawal', async () => {
    const { fetchMock, listeners } = browser();
    const { initializeAnalytics, reportPageView, track } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/vs-costar/');
    track('cta_click', { placement: 'hero', url: '#private', birthDate: 'private' });
    track('cta_click', { placement: 'private' });
    listeners.get('shipsite:analytics-consent')?.({ detail: false } as CustomEvent<boolean>);
    track('cta_click', { placement: 'closing' });
    const clicks = fetchMock.mock.calls.slice(1).map(([, options]) => JSON.parse(options.body));
    expect(clicks).toEqual([
      { name: 'cta_click', path: '/vs-costar/', props: { placement: 'hero' }, sid: '' },
      { name: 'cta_click', path: '/vs-costar/', props: {}, sid: '' },
    ]);
  });

  it('does not activate production loaders on other hosts or development builds', async () => {
    const { scripts, fetchMock } = browser('unrelated.example');
    const { initializeAnalytics, reportPageView } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/');
    expect(scripts).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.resetModules();
    const dev = browser();
    vi.stubEnv('PROD', false);
    const analytics = await import('../lib/analytics');
    analytics.initializeAnalytics();
    analytics.reportPageView('/');
    expect(dev.scripts).toHaveLength(0);
    expect(dev.fetchMock).not.toHaveBeenCalled();
  });

  it('honors privacy signals and withdrawal without blocking actions', async () => {
    const { scripts, listeners, fetchMock } = browser();
    vi.stubGlobal('navigator', { globalPrivacyControl: true });
    const { initializeAnalytics, reportPageView, track } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/');
    expect(scripts).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubGlobal('navigator', { globalPrivacyControl: false });
    listeners.get('shipsite:analytics-consent')?.({ detail: false } as CustomEvent<boolean>);
    expect(() => track('task_start')).not.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
    listeners.get('shipsite:analytics-consent')?.({ detail: true } as CustomEvent<boolean>);
    expect(scripts).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    listeners.get('shipsite:analytics-consent')?.({ detail: false } as CustomEvent<boolean>);
    track('export', { format: 'poster' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps anonymous first-party preview events independent of vendor loading', async () => {
    const { scripts, fetchMock, gtag, clarity } = browser('review.arcanapair.pages.dev');
    const { initializeAnalytics, reportPageView, track } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/');
    track('task_error', { reason: 'invalid_date' });
    expect(scripts).toHaveLength(0);
    expect(gtag).not.toHaveBeenCalled();
    expect(clarity).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).props).toEqual({ reason: 'invalid_date' });
  });

  it('forwards consented production events to Clarity while skipping invite fragments', async () => {
    const { clarity, location } = browser();
    const { initializeAnalytics, reportPageView, track } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/');
    track('task_start');
    expect(clarity).toHaveBeenCalledWith('event', 'task_start');
    expect(clarity).toHaveBeenCalledWith('set', 'funnel_step', 'task_start');
    clarity.mockClear();
    location.hash = '#invite=secret-token';
    track('task_complete');
    expect(clarity).not.toHaveBeenCalled();
  });

  it('stamps data-shipsite-version-id on first-party events and strips it from third-party vendors', async () => {
    const { fetchMock, gtag } = browser();
    (globalThis.document as unknown as { documentElement?: { dataset: Record<string, string> } }).documentElement = {
      dataset: { shipsiteVersionId: 'ver_ap_468101f0a1b2' },
    };
    const { initializeAnalytics, reportPageView, track } = await import('../lib/analytics');
    initializeAnalytics();
    reportPageView('/');
    track('task_start');
    const firstParty = fetchMock.mock.calls.map(([, options]) => JSON.parse(options.body));
    expect(firstParty[0].props.site_version_id).toBe('ver_ap_468101f0a1b2');
    expect(firstParty[1].props).toEqual({ site_version_id: 'ver_ap_468101f0a1b2' });
    expect(gtag).toHaveBeenCalledWith('event', 'task_start', {});
  });
});
