// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const REF = '12345678-1234-1234-1234-123456789abc';
const WAFFO_URL = 'https://checkout.waffo.ai/pay?session=abc123';

describe('guest direct checkout & recovery client (src/billing.ts)', () => {
  const assignSpy = vi.fn();
  const alertSpy = vi.fn();

  beforeEach(() => {
    vi.resetModules();
    assignSpy.mockReset();
    alertSpy.mockReset();
    window.sessionStorage.clear();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        href: 'https://arcanapair.com/pricing/',
        origin: 'https://arcanapair.com',
        hostname: 'arcanapair.com',
        pathname: '/pricing/',
        search: '',
        hash: '',
        assign: assignSpy,
      },
    });
    vi.stubGlobal('alert', alertSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('validates Waffo redirect origins strictly', async () => {
    const { isValidWaffoRedirect } = await import('../billing');
    expect(isValidWaffoRedirect('https://checkout.waffo.ai/session')).not.toBeNull();
    expect(isValidWaffoRedirect('https://cashier.waffo.com/session')).not.toBeNull();
    expect(isValidWaffoRedirect('http://checkout.waffo.ai/session')).toBeNull();
    expect(isValidWaffoRedirect('https://waffo.ai.evil.com/session')).toBeNull();
    expect(isValidWaffoRedirect('https://user:pass@checkout.waffo.ai/session')).toBeNull();
    expect(isValidWaffoRedirect('https://checkout.waffo.ai:8443/session')).toBeNull();
  });

  it('POSTs directly to /api/pay/checkout without Google redirect, verifies HttpOnly cookie via receiptStatus=pending, emits waffo_redirect and zero auth_wall_hit', async () => {
    const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      const path = String(url);
      if (path === '/api/pay/plan') {
        const refHeader = (init?.headers as Record<string, string> | undefined)?.['X-Checkout-Ref'];
        return Response.json({
          account: null,
          guest: false,
          products: ['personal', 'couples', 'family'],
          grants: [],
          access: [],
          credits: 0,
          ready: true,
          mode: 'prod',
          receiptStatus: refHeader === REF ? 'pending' : undefined,
        });
      }
      if (path === '/api/pay/checkout') {
        return Response.json({ redirect: WAFFO_URL, ref: REF, mode: 'guest' });
      }
      return new Response(null, { status: 204 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { readPlan, checkout } = await import('../billing');
    await readPlan();

    const result = await checkout('couples', {
      email: 'guest@example.com',
      surface: 'pricing_page',
      source: 'pricing_page',
      silentAlert: true,
    });

    expect(result.ok).toBe(true);
    expect(assignSpy).toHaveBeenCalledTimes(1);
    expect(assignSpy).toHaveBeenCalledWith(WAFFO_URL);
    expect(assignSpy).not.toHaveBeenCalledWith(expect.stringContaining('/api/pay/account'));

    const checkoutCall = fetchMock.mock.calls.find(([u]) => String(u) === '/api/pay/checkout');
    expect(checkoutCall).toBeDefined();
    expect(JSON.parse(String(checkoutCall?.[1]?.body))).toEqual({
      sku: 'couples',
      email: 'guest@example.com',
    });

    const eventBodies = fetchMock.mock.calls
      .filter(([u]) => String(u) === '/api/events' || String(u) === '/api/_site/events')
      .map(([, init]) => JSON.parse(String(init?.body)));
    expect(eventBodies.some((e) => e.name === 'auth_wall_hit')).toBe(false);
    expect(eventBodies.some((e) => e.name === 'waffo_redirect' && e.props?.sku === 'couples')).toBe(true);
    // Email must never leak into shipsite_events
    expect(JSON.stringify(eventBodies)).not.toContain('guest@example.com');
    expect(window.sessionStorage.getItem('checkout.ref.v1')).toBe(REF);
  });

  it('rejects non-Waffo redirect URLs and refuses navigation if cookie was not persisted', async () => {
    const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
      const path = String(url);
      if (path === '/api/pay/plan') {
        return Response.json({
          account: null,
          products: ['personal'],
          grants: [],
          access: [],
          credits: 0,
          ready: true,
          mode: 'prod',
          receiptStatus: 'unknown',
        });
      }
      if (path === '/api/pay/checkout') {
        return Response.json({ redirect: 'https://evil.example/pay', ref: REF, mode: 'guest' });
      }
      return new Response(null, { status: 204 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { readPlan, checkout } = await import('../billing');
    await readPlan();
    const res = await checkout('personal', { silentAlert: true });
    expect(res.ok).toBe(false);
    expect(res.error).toBe('invalid_checkout');
    expect(assignSpy).not.toHaveBeenCalled();
  });

  it('calls /api/pay/recovery and /api/pay/claim cleanly', async () => {
    const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
      const path = String(url);
      if (path === '/api/pay/recovery') {
        return Response.json({ ok: true, emailed: true, code: 'AP-ABCD-EFGH-2345' });
      }
      if (path === '/api/pay/claim') {
        return Response.json({ ok: true, grants: ['couples'], access: ['personal', 'couples'] });
      }
      return Response.json({
        account: null,
        products: ['personal', 'couples', 'family'],
        grants: ['couples'],
        access: ['personal', 'couples'],
        credits: 0,
        ready: true,
        mode: 'prod',
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { requestRecoveryEmail, claimRecovery } = await import('../billing');
    const rec = await requestRecoveryEmail('user@example.com');
    expect(rec).toEqual({ ok: true, emailed: true, code: 'AP-ABCD-EFGH-2345' });

    const claim = await claimRecovery({ code: 'ap-abcd-efgh-2345' });
    expect(claim).toEqual({ ok: true, grants: ['couples'], access: ['personal', 'couples'] });
  });
});
