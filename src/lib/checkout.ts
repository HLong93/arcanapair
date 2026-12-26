import type { CheckoutSku } from '../types/matrix';
import { trackEvent } from './analytics';

export type CheckoutProvider = 'waffo' | 'paypal' | 'creem' | 'demo';

export interface SkuDefinition {
  sku: CheckoutSku;
  title: string;
  priceUsd: number;
  formattedPrice: string;
  billingNote: string;
  summary: string;
  includes: string[];
}

export interface CheckoutConfig {
  provider: CheckoutProvider;
  requestedProvider: CheckoutProvider;
  isLiveCheckout: boolean;
  supportEmail: string;
  paypalClientId?: string;
  urls: Record<CheckoutSku, string | undefined>;
}

export interface CheckoutLaunchResult {
  mode: 'redirect' | 'demo';
  provider: CheckoutProvider;
  sku: CheckoutSku;
  url?: string;
  contextLabel?: string;
}

export const CHECKOUT_UNLOCK_STORAGE_KEY = 'arcanapair_demo_unlocks_v1';
const DEFAULT_SUPPORT_EMAIL = 'hello@arcanapair.com';

export const SKU_CATALOG: Record<CheckoutSku, SkuDefinition> = {
  personal: {
    sku: 'personal',
    title: 'Personal Folio',
    priceUsd: 9.99,
    formattedPrice: '$9.99',
    billingNote: 'One-time purchase with a 7-day refund policy',
    summary:
      'Complete deterministic reading for one birth date, formatted as a print-ready monograph with open Rule v1.0 appendix.',
    includes: [
      'Full 31-node octagon reading with exact arithmetic trace',
      'Karmic Tail triad guide and reflective practice prompts',
      'Love, Money, Talents, and Purpose chapters',
      'Age Cycles (0–80) and 7 symbolic reflection centers',
      'Print-to-PDF monograph layout and high-resolution poster export',
    ],
  },
  couples: {
    sku: 'couples',
    title: 'Couples Edition',
    priceUsd: 19.99,
    formattedPrice: '$19.99',
    billingNote: 'One-time purchase with a 7-day refund policy',
    summary:
      'Everything in both Personal Folios plus the shared compatibility matrix, bridge prompts, and archival poster kit.',
    includes: [
      'Personal Folio for Partner A and Partner B',
      'Merged-vertices Compatibility Matrix (Rule v1.0)',
      'Union gifts, friction patterns, and conversation cues',
      'Shared Love & Money bridge plus 9:16 couple poster PNG',
      'Print-ready combined monograph PDF with formula appendix',
    ],
  },
};

function getEnvValue(key: string): string | undefined {
  if (typeof import.meta === 'undefined' || !import.meta.env) return undefined;
  const value = import.meta.env[key];
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function isSafeCheckoutUrl(url: string | undefined): url is string {
  if (!url) return false;
  return (
    url.startsWith('https://') ||
    url.startsWith('http://localhost:') ||
    url.startsWith('http://127.0.0.1:')
  );
}

function normalizeProvider(raw: string | undefined): CheckoutProvider {
  const lower = (raw ?? 'demo').toLowerCase();
  if (lower === 'waffo' || lower === 'paypal' || lower === 'creem' || lower === 'demo') {
    return lower;
  }
  return 'demo';
}

export function getCheckoutConfig(): CheckoutConfig {
  const requestedProvider = normalizeProvider(getEnvValue('VITE_PAYMENT_PROVIDER'));
  const supportEmail = getEnvValue('VITE_SUPPORT_EMAIL') ?? DEFAULT_SUPPORT_EMAIL;
  const paypalClientId = getEnvValue('VITE_PAYPAL_CLIENT_ID');

  const providerUrlMap: Record<CheckoutProvider, Record<CheckoutSku, string | undefined>> = {
    waffo: {
      personal: getEnvValue('VITE_WAFFO_CHECKOUT_URL_PERSONAL'),
      couples: getEnvValue('VITE_WAFFO_CHECKOUT_URL_COUPLES'),
    },
    paypal: {
      personal: getEnvValue('VITE_PAYPAL_CHECKOUT_URL_PERSONAL'),
      couples: getEnvValue('VITE_PAYPAL_CHECKOUT_URL_COUPLES'),
    },
    creem: {
      personal: getEnvValue('VITE_CREEM_CHECKOUT_URL_PERSONAL'),
      couples: getEnvValue('VITE_CREEM_CHECKOUT_URL_COUPLES'),
    },
    demo: {
      personal: undefined,
      couples: undefined,
    },
  };

  const selectedUrls = providerUrlMap[requestedProvider];
  const safePersonal = isSafeCheckoutUrl(selectedUrls.personal) ? selectedUrls.personal : undefined;
  const safeCouples = isSafeCheckoutUrl(selectedUrls.couples) ? selectedUrls.couples : undefined;
  const isLiveCheckout = requestedProvider !== 'demo' && Boolean(safePersonal || safeCouples);

  return {
    provider: isLiveCheckout ? requestedProvider : 'demo',
    requestedProvider,
    isLiveCheckout,
    supportEmail,
    paypalClientId,
    urls: {
      personal: safePersonal,
      couples: safeCouples,
    },
  };
}

export function startCheckout(sku: CheckoutSku, contextLabel?: string): CheckoutLaunchResult {
  const config = getCheckoutConfig();
  const targetUrl = config.urls[sku];
  const canRedirect = config.isLiveCheckout && isSafeCheckoutUrl(targetUrl);

  trackEvent('checkout_opened', {
    sku,
    provider: canRedirect ? config.provider : 'demo',
    mode: canRedirect ? 'redirect' : 'demo',
  });

  if (canRedirect && targetUrl) {
    return {
      mode: 'redirect',
      provider: config.provider,
      sku,
      url: targetUrl,
      contextLabel,
    };
  }

  return {
    mode: 'demo',
    provider: 'demo',
    sku,
    contextLabel,
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readUnlockedSet(): Set<CheckoutSku> {
  const storage = getStorage();
  if (!storage) return new Set();
  try {
    const raw = storage.getItem(CHECKOUT_UNLOCK_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const set = new Set<CheckoutSku>();
    for (const item of parsed) {
      if (item === 'personal' || item === 'couples') {
        set.add(item);
      }
    }
    return set;
  } catch {
    return new Set();
  }
}

export function unlockDemoReport(sku: CheckoutSku): void {
  const storage = getStorage();
  const set = readUnlockedSet();
  set.add(sku);
  if (sku === 'couples') {
    set.add('personal');
  }

  if (storage) {
    try {
      storage.setItem(CHECKOUT_UNLOCK_STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage errors in private contexts.
    }
  }

  trackEvent('demo_unlocked', { sku });
}

export function isReportUnlocked(sku: CheckoutSku): boolean {
  const set = readUnlockedSet();
  if (sku === 'personal') {
    return set.has('personal') || set.has('couples');
  }
  return set.has('couples');
}

export function clearDemoUnlocks(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(CHECKOUT_UNLOCK_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
