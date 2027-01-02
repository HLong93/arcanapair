// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PricingPage } from '../pages/PricingPage';
import { PRICING_FAQ, PRICING_PATH } from '../data/pricing';
import { getRouteSeo } from '../lib/seo';
import { resolveRoute } from '../lib/routes';

const mockCheckout = vi.fn().mockResolvedValue({ ok: true });
const mockClaimRecovery = vi.fn().mockResolvedValue({ ok: true, grants: ['couples'], access: ['personal', 'couples'] });
const mockRequestRecoveryEmail = vi.fn().mockResolvedValue({ ok: true, emailed: true, code: 'AP-ABCD-EFGH-2345' });

vi.mock('../billing', () => ({
  useBilling: () => ({
    account: null,
    guest: false,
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
  checkout: (...args: unknown[]) => mockCheckout(...args),
  claimRecovery: (...args: unknown[]) => mockClaimRecovery(...args),
  requestRecoveryEmail: (...args: unknown[]) => mockRequestRecoveryEmail(...args),
  refreshBilling: vi.fn(),
}));

describe('/pricing/ route, SEO, and guest 1-click checkout UI', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    mockCheckout.mockClear();
    mockClaimRecovery.mockClear();
    mockRequestRecoveryEmail.mockClear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('resolves /pricing and /pricing/ to the canonical /pricing/ route with OfferCatalog and FAQPage JSON-LD', () => {
    expect(resolveRoute('/pricing')).toBe(PRICING_PATH);
    expect(resolveRoute('/pricing/')).toBe(PRICING_PATH);
    const seo = getRouteSeo(PRICING_PATH);
    expect(seo.canonical).toBe('https://arcanapair.com/pricing/');
    expect(seo.description).toContain('For symbolic reflection only');
    const catalog = seo.jsonLd.find((s) => s['@type'] === 'OfferCatalog') as {
      itemListElement: Array<{ price: string; priceCurrency: string }>;
    };
    expect(catalog.itemListElement.map((o) => o.price)).toEqual(['9.99', '19.99', '29.99']);
    expect(catalog.itemListElement.every((o) => o.priceCurrency === 'USD')).toBe(true);
    const faq = seo.jsonLd.find((s) => s['@type'] === 'FAQPage') as {
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    expect(faq.mainEntity).toHaveLength(PRICING_FAQ.length);
  });

  it('renders > 2,000 visible characters with exact prices, disclaimer, Clarity-masked optional email, and direct 1-click checkout', async () => {
    await act(async () => root.render(createElement(PricingPage)));

    const text = (container.textContent ?? '').replace(/\s+/g, ' ').trim();
    expect(text.length).toBeGreaterThan(2000);
    expect(text).toContain('$9.99');
    expect(text).toContain('$19.99');
    expect(text).toContain('$29.99');
    expect(text).toContain('For symbolic reflection only');
    expect(text).toContain('7-Day Full Refund');
    expect(text).toContain('No Subscription');
    expect(text).not.toContain('$4' + '.99');

    const emailInputs = container.querySelectorAll('input[type="email"]');
    expect(emailInputs.length).toBeGreaterThanOrEqual(3);
    for (const el of emailInputs) {
      expect(el.getAttribute('data-clarity-mask')).toBe('true');
    }

    const buyCouples = [...container.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Buy Couples Edition — $19.99')
    )!;
    await act(async () => buyCouples.click());
    expect(mockCheckout).toHaveBeenCalledTimes(1);
    expect(mockCheckout).toHaveBeenCalledWith(
      'couples',
      expect.objectContaining({
        surface: 'pricing_page',
        source: 'pricing_page',
      })
    );
  });

  it('submits AP-XXXX-XXXX-XXXX recovery code via claimRecovery', async () => {
    await act(async () => root.render(createElement(PricingPage)));
    const codeInput = container.querySelector<HTMLInputElement>('#pricing-restore-code')!;
    expect(codeInput.getAttribute('data-clarity-mask')).toBe('true');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(codeInput, 'AP-ABCD-EFGH-2345');
      codeInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const form = codeInput.closest('form')!;
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(mockClaimRecovery).toHaveBeenCalledWith({ code: 'AP-ABCD-EFGH-2345' });
  });
});
