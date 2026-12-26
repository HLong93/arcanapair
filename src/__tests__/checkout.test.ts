import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearTrackedEvents, getTrackedEvents, trackEvent } from '../lib/analytics';
import {
  clearDemoUnlocks,
  getCheckoutConfig,
  getUnlockedSkus,
  isReportUnlocked,
  SKU_CATALOG,
  startCheckout,
  unlockDemoReport,
} from '../lib/checkout';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('checkout abstraction & privacy-safe analytics', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    clearDemoUnlocks();
    clearTrackedEvents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defines clear Personal, Couples, and Family SKUs with transparent value anchoring', () => {
    expect(SKU_CATALOG.personal.formattedPrice).toBe('$9.99');
    expect(SKU_CATALOG.personal.priceUsd).toBe(9.99);

    expect(SKU_CATALOG.couples.formattedPrice).toBe('$19.99');
    expect(SKU_CATALOG.couples.priceUsd).toBe(19.99);
    expect(SKU_CATALOG.couples.anchorPriceUsd).toBe(29.97);
    expect(SKU_CATALOG.couples.savingsLabel).toBe('Save $9.98');
    expect(SKU_CATALOG.couples.badge).toBe('Most Chosen by Pairs');

    expect(SKU_CATALOG.family.formattedPrice).toBe('$29.99');
    expect(SKU_CATALOG.family.priceUsd).toBe(29.99);
    expect(SKU_CATALOG.family.anchorPriceUsd).toBe(49.95);
    expect(SKU_CATALOG.family.savingsLabel).toBe('Save $19.96');
    expect(SKU_CATALOG.family.badge).toBe('5-Chart Pass');
  });

  it('defaults to demo mode when no provider checkout URLs are configured', () => {
    const config = getCheckoutConfig();
    expect(config.provider).toBe('demo');
    expect(config.isLiveCheckout).toBe(false);
    expect(config.supportEmail).toBe('hello@arcanapair.com');
    expect(config.urls.family).toBeUndefined();

    const launch = startCheckout('personal', 'Solo test');
    expect(launch.mode).toBe('demo');
    expect(launch.provider).toBe('demo');
    expect(launch.sku).toBe('personal');

    const familyLaunch = startCheckout('family', 'Family test');
    expect(familyLaunch.mode).toBe('demo');
    expect(familyLaunch.sku).toBe('family');

    const events = getTrackedEvents();
    expect(events).toHaveLength(2);
    expect(events[0].event).toBe('checkout_opened');
    expect(events[0].props).toMatchObject({ sku: 'personal', provider: 'demo', mode: 'demo' });
    expect(events[1].props).toMatchObject({ sku: 'family', provider: 'demo', mode: 'demo' });
  });

  it('persists local preview unlocks with Couples including Personal and Family unlocking all three', () => {
    expect(isReportUnlocked('personal')).toBe(false);
    expect(isReportUnlocked('couples')).toBe(false);
    expect(isReportUnlocked('family')).toBe(false);
    expect(getUnlockedSkus()).toEqual([]);

    unlockDemoReport('personal');
    expect(isReportUnlocked('personal')).toBe(true);
    expect(isReportUnlocked('couples')).toBe(false);
    expect(isReportUnlocked('family')).toBe(false);
    expect(getUnlockedSkus()).toEqual(['personal']);

    clearDemoUnlocks();
    unlockDemoReport('couples');
    expect(isReportUnlocked('personal')).toBe(true);
    expect(isReportUnlocked('couples')).toBe(true);
    expect(isReportUnlocked('family')).toBe(false);
    expect(getUnlockedSkus()).toEqual(['personal', 'couples']);

    clearDemoUnlocks();
    unlockDemoReport('family');
    expect(isReportUnlocked('personal')).toBe(true);
    expect(isReportUnlocked('couples')).toBe(true);
    expect(isReportUnlocked('family')).toBe(true);
    expect(getUnlockedSkus()).toEqual(['personal', 'couples', 'family']);

    clearDemoUnlocks();
    expect(isReportUnlocked('personal')).toBe(false);
    expect(isReportUnlocked('couples')).toBe(false);
    expect(isReportUnlocked('family')).toBe(false);
    expect(getUnlockedSkus()).toEqual([]);
  });

  it('strips sensitive birthdate and identity fields from analytics events', () => {
    const record = trackEvent('chart_completed', {
      kind: 'solo',
      isCanonical: true,
      birthDate: '1988-07-14',
      year: 1988,
      month: 7,
      day: 14,
      email: 'reader@example.com',
      name: 'Claire',
      token: 'secret123',
      inviteUrl: 'https://arcanapair.com/#invite=ap1.secret',
    });

    expect(record.props).toEqual({ kind: 'solo', isCanonical: true });
    expect(getTrackedEvents()[0].props).toEqual({ kind: 'solo', isCanonical: true });
  });
});
