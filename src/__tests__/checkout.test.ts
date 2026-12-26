import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearTrackedEvents, getTrackedEvents, trackEvent } from '../lib/analytics';
import {
  clearDemoUnlocks,
  getCheckoutConfig,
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

  it('defines clear Personal and Couples SKUs', () => {
    expect(SKU_CATALOG.personal.formattedPrice).toBe('$9.99');
    expect(SKU_CATALOG.personal.priceUsd).toBe(9.99);
    expect(SKU_CATALOG.couples.formattedPrice).toBe('$19.99');
    expect(SKU_CATALOG.couples.priceUsd).toBe(19.99);
  });

  it('defaults to demo mode when no provider checkout URLs are configured', () => {
    const config = getCheckoutConfig();
    expect(config.provider).toBe('demo');
    expect(config.isLiveCheckout).toBe(false);
    expect(config.supportEmail).toBe('hello@arcanapair.com');

    const launch = startCheckout('personal', 'Solo test');
    expect(launch.mode).toBe('demo');
    expect(launch.provider).toBe('demo');
    expect(launch.sku).toBe('personal');

    const events = getTrackedEvents();
    expect(events).toHaveLength(1);
    expect(events[0].event).toBe('checkout_opened');
    expect(events[0].props).toMatchObject({ sku: 'personal', provider: 'demo', mode: 'demo' });
  });

  it('persists local preview unlocks with Couples including Personal', () => {
    expect(isReportUnlocked('personal')).toBe(false);
    expect(isReportUnlocked('couples')).toBe(false);

    unlockDemoReport('personal');
    expect(isReportUnlocked('personal')).toBe(true);
    expect(isReportUnlocked('couples')).toBe(false);

    clearDemoUnlocks();
    unlockDemoReport('couples');
    expect(isReportUnlocked('personal')).toBe(true);
    expect(isReportUnlocked('couples')).toBe(true);

    clearDemoUnlocks();
    expect(isReportUnlocked('personal')).toBe(false);
    expect(isReportUnlocked('couples')).toBe(false);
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
