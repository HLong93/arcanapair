export type AnalyticsEventName =
  | 'chart_completed'
  | 'node_math_opened'
  | 'invite_created'
  | 'invite_accepted'
  | 'compat_completed'
  | 'poster_exported'
  | 'sample_viewed'
  | 'checkout_opened'
  | 'demo_unlocked';

export interface AnalyticsRecord {
  event: AnalyticsEventName;
  timestamp: number;
  props: Record<string, string | number | boolean>;
}

export const ANALYTICS_STORAGE_KEY = 'arcanapair_analytics_v1';
const MAX_LOCAL_EVENTS = 100;
const BLOCKED_PROP_PATTERN = /birth|dob|year|month|day|email|phone|name|token|hash|fragment|url/i;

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

function sanitizeProps(
  props?: Record<string, unknown>
): Record<string, string | number | boolean> {
  const safe: Record<string, string | number | boolean> = {};
  if (!props) return safe;

  for (const [key, value] of Object.entries(props)) {
    if (BLOCKED_PROP_PATTERN.test(key)) continue;
    if (typeof value === 'boolean') {
      safe[key] = value;
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      safe[key] = value;
    } else if (typeof value === 'string') {
      safe[key] = value.slice(0, 80);
    }
  }

  return safe;
}

export function getTrackedEvents(): AnalyticsRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalyticsRecord[]) : [];
  } catch {
    return [];
  }
}

export function clearTrackedEvents(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(ANALYTICS_STORAGE_KEY);
  } catch {
    // Ignore restricted storage environments.
  }
}

export function trackEvent(
  event: AnalyticsEventName,
  props?: Record<string, unknown>
): AnalyticsRecord {
  const record: AnalyticsRecord = {
    event,
    timestamp: Date.now(),
    props: sanitizeProps(props),
  };

  const storage = getStorage();
  if (storage) {
    try {
      const existing = getTrackedEvents();
      const next = [...existing.slice(-(MAX_LOCAL_EVENTS - 1)), record];
      storage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota or privacy-mode storage errors.
    }
  }

  const beaconUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_ANALYTICS_BEACON_URL as string | undefined)
      : undefined;

  if (
    beaconUrl &&
    beaconUrl.startsWith('https://') &&
    typeof navigator !== 'undefined' &&
    typeof navigator.sendBeacon === 'function'
  ) {
    try {
      const blob = new Blob([JSON.stringify(record)], { type: 'application/json' });
      navigator.sendBeacon(beaconUrl, blob);
    } catch {
      // Beacon delivery is best-effort only.
    }
  }

  return record;
}
