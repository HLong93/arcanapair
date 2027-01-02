import type { CheckoutSku } from '../types/matrix';
import { trackEvent } from './analytics';

export type CheckoutProvider = 'waffo' | 'paypal' | 'creem' | 'demo';

export interface SkuDefinition {
  sku: CheckoutSku;
  title: string;
  priceUsd: number;
  formattedPrice: string;
  valueNote?: string;
  badge?: string;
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
    billingNote: 'Pay once — no subscription, 7-day full refund',
    summary:
      'All 12 chapters written for your birth date, with step-by-step Rule v1.1 math, a 21-day reflection workbook, and instant browser print-to-PDF.',
    includes: [
      'All 39 matrix positions explained with open arithmetic (including Ancestral Triads)',
      'Outer Mask vs. Core Self, Repeating Arcana patterns, and your 5-Step Karmic Tail Reset',
      '64-point 1.25-year age timeline plus dedicated 2026 and 2027 Personal Year chapters',
      'Love, Money, Talents, Purpose, and 7 symbolic reflection centers in plain English',
      'Checkable 21-Day Reflection Workbook, print-to-PDF layout, and vector SVG export',
    ],
  },
  couples: {
    sku: 'couples',
    title: 'Couples Edition',
    priceUsd: 19.99,
    formattedPrice: '$19.99',
    valueNote: 'Includes 2 Personal Folios + Shared Reading',
    badge: 'Recommended for Couples',
    billingNote: 'Pay once — no subscription, 7-day full refund',
    summary:
      'Both full 12-chapter Personal Folios plus your merged Compatibility Matrix, 5 relationship chapters, word-for-word conflict repair scripts, and printable poster kit.',
    includes: [
      'Complete 12-chapter Personal Folios for Partner A and Partner B (2 full readings)',
      'Merged Compatibility Matrix (Rule v1.1) showing how your two charts combine',
      '5 relationship chapters: Why You Met, Emotional Safety, Money Rhythm, and Conflict Repair Scripts',
      'Weekly 10-Minute Couple Ritual, 2026 and 2027 shared pace, and printable poster kit',
      'Combined browser print-to-PDF edition with complete formula appendix',
    ],
  },
  family: {
    sku: 'family',
    title: 'Family & Circle Pass',
    priceUsd: 29.99,
    formattedPrice: '$29.99',
    valueNote: 'Up to 5 charts in your local Vault',
    badge: '5-Chart Pass',
    billingNote: 'Pay once — no subscription, 7-day full refund',
    summary:
      'Personal, Couples, and non-clinical Child Matrix readings for up to 5 charts saved in your browser Vault, plus a printable Gift Keepsake Certificate.',
    includes: [
      'Everything in Personal Folio and Couples Edition unlocked together',
      'Gentle, non-clinical Child Matrix and Parent-Child Communication Bridge readings',
      'Up to 5 full printable readings for partners, children, parents, or close friends',
      '1-click Compare Any 2 compatibility reports straight from your Saved Charts Vault',
      'Printable Gift Keepsake Certificate with instant local browser print-to-PDF after unlock',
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
      family: getEnvValue('VITE_WAFFO_CHECKOUT_URL_FAMILY'),
    },
    paypal: {
      personal: getEnvValue('VITE_PAYPAL_CHECKOUT_URL_PERSONAL'),
      couples: getEnvValue('VITE_PAYPAL_CHECKOUT_URL_COUPLES'),
      family: getEnvValue('VITE_PAYPAL_CHECKOUT_URL_FAMILY'),
    },
    creem: {
      personal: getEnvValue('VITE_CREEM_CHECKOUT_URL_PERSONAL'),
      couples: getEnvValue('VITE_CREEM_CHECKOUT_URL_COUPLES'),
      family: getEnvValue('VITE_CREEM_CHECKOUT_URL_FAMILY'),
    },
    demo: {
      personal: undefined,
      couples: undefined,
      family: undefined,
    },
  };

  const selectedUrls = providerUrlMap[requestedProvider];
  const safePersonal = isSafeCheckoutUrl(selectedUrls.personal) ? selectedUrls.personal : undefined;
  const safeCouples = isSafeCheckoutUrl(selectedUrls.couples) ? selectedUrls.couples : undefined;
  const safeFamily = isSafeCheckoutUrl(selectedUrls.family) ? selectedUrls.family : undefined;
  const isLiveCheckout =
    requestedProvider !== 'demo' && Boolean(safePersonal || safeCouples || safeFamily);

  return {
    provider: isLiveCheckout ? requestedProvider : 'demo',
    requestedProvider,
    isLiveCheckout,
    supportEmail,
    paypalClientId,
    urls: {
      personal: safePersonal,
      couples: safeCouples,
      family: safeFamily,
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
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const set = new Set<CheckoutSku>();
    for (const item of parsed) {
      if (item === 'personal' || item === 'couples' || item === 'family') {
        set.add(item);
      }
    }
    return set;
  } catch {
    return new Set();
  }
}

export function getUnlockedSkus(): CheckoutSku[] {
  const set = readUnlockedSet();
  const ordered: CheckoutSku[] = [];
  if (set.has('personal') || set.has('couples') || set.has('family')) {
    ordered.push('personal');
  }
  if (set.has('couples') || set.has('family')) {
    ordered.push('couples');
  }
  if (set.has('family')) {
    ordered.push('family');
  }
  return ordered;
}

export function unlockDemoReport(sku: CheckoutSku): void {
  const storage = getStorage();
  const set = readUnlockedSet();
  set.add(sku);
  if (sku === 'couples') {
    set.add('personal');
  } else if (sku === 'family') {
    set.add('personal');
    set.add('couples');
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
    return set.has('personal') || set.has('couples') || set.has('family');
  }
  if (sku === 'couples') {
    return set.has('couples') || set.has('family');
  }
  return set.has('family');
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
