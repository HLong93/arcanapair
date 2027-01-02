// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PricingPage } from '../pages/PricingPage';
import { AccountNav } from '../components/AccountNav';
import { PRICING_FAQ, PRICING_PATH } from '../data/pricing';
import { getRouteSeo } from '../lib/seo';
import { resolveRoute } from '../lib/routes';

const mockCheckout = vi.fn().mockResolvedValue({ ok: true });
const mockClaimRecovery = vi.fn().mockResolvedValue({ ok: true, grants: ['couples'], access: ['personal', 'couples'] });
const mockRequestRecoveryEmail = vi.fn().mockResolvedValue({ ok: true, emailed: true, code: 'AP-ABCD-EFGH-2345' });
const mockBillingState = {
  account: null as { label: string } | null,
  guest: false,
  products: ['personal', 'couples', 'family'],
  grants: [] as string[],
  access: [] as string[],
  credits: 0,
  ready: true,
  mode: 'prod',
  phase: 'loaded' as const,
  opening: false,
  returning: false,
};

vi.mock('../billing', () => ({
  useBilling: () => mockBillingState,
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
    mockBillingState.account = null;
    mockBillingState.guest = false;
    mockBillingState.grants = [];
    mockBillingState.access = [];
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

  it('uses .ap-edition-ivory (not .ap-edition-parchment), .ap-pricing-sigil-cartouche, and .ap-edition-obsidian on tier cards', async () => {
    await act(async () => root.render(createElement(PricingPage)));
    const cards = [...container.querySelectorAll<HTMLElement>('.ap-pricing-card')];
    expect(cards).toHaveLength(3);

    expect(cards[0].classList.contains('ap-edition-slab')).toBe(true);
    expect(cards[0].classList.contains('ap-edition-ivory')).toBe(true);
    expect(cards[0].classList.contains('ap-edition-parchment')).toBe(false);
    expect(cards[0].querySelector('.ap-pricing-sigil-cartouche')).not.toBeNull();
    expect(cards[0].querySelector('.ap-drawer-sigil')).toBeNull();

    expect(cards[1].classList.contains('ap-edition-obsidian')).toBe(true);
    expect(cards[2].classList.contains('ap-edition-obsidian')).toBe(true);
  });

  it('assigns unique backup email input IDs via useId when AccountNav is mounted twice', async () => {
    mockBillingState.guest = true;
    mockBillingState.grants = ['personal'];
    mockBillingState.access = ['personal'];

    await act(async () =>
      root.render(
        createElement('div', null, createElement(AccountNav), createElement(AccountNav))
      )
    );

    const inputs = [...container.querySelectorAll<HTMLInputElement>('form.ap-backup-form input[type="email"]')];
    const labels = [...container.querySelectorAll<HTMLLabelElement>('form.ap-backup-form label')];
    expect(inputs).toHaveLength(2);
    expect(labels).toHaveLength(2);
    expect(inputs[0].id).toBeTruthy();
    expect(inputs[1].id).toBeTruthy();
    expect(inputs[0].id).not.toBe(inputs[1].id);
    expect(labels[0].htmlFor).toBe(inputs[0].id);
    expect(labels[1].htmlFor).toBe(inputs[1].id);
  });
});
