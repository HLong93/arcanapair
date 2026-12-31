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

import type { AppRoute } from '../components/Header';
import type { LocalizedLanguage } from '../i18n/landings';

type MeasuredRoute = AppRoute | LocalizedLanguage['path'];

const analyticsTags = {
  plausible: {
    src: 'https://plausible.shipsolo.io/js/script.js',
    domain: 'arcanapair.com',
  },
} as const;

type SiteEventName = 'page_view' | 'cta_click' | 'task_start' | 'task_complete' | 'task_error' | 'export' | 'tool_job';
type SiteProps = Record<string, string | number | boolean>;
type MeasurementWindow = Window & {
  __shipsiteEvents?: Array<{ name: string; path: string; at: string }>;
  gtag?: (command: string, name: string, props: SiteProps) => void;
  plausible?: (name: string, options: { props: SiteProps }) => void;
  clarity?: (...args: unknown[]) => void;
};

let initialized = false;
let allowed = true;
let currentRoute: MeasuredRoute | undefined;
let lastReportedRoute: MeasuredRoute | undefined;
let firstRoute = true;
let taskStartedAt: number | undefined;
let hasStarted = false;
let pendingJob: SiteProps | undefined;

function privacyAllowsMeasurement(): boolean {
  if (!allowed) return false;
  if (typeof navigator === 'undefined') return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const legacy = typeof window !== 'undefined' && (window as Window & { doNotTrack?: string }).doNotTrack;
  return !nav.globalPrivacyControl && ![nav.doNotTrack, nav.msDoNotTrack, legacy].some(v => /^(1|yes)$/i.test(String(v)));
}

function isProductionSite(): boolean {
  return import.meta.env.PROD && typeof window !== 'undefined' &&
    window.location.hostname === analyticsTags.plausible.domain;
}

export function canReport(): boolean {
  if (!import.meta.env.PROD || typeof window === 'undefined' || !privacyAllowsMeasurement()) return false;
  const host = window.location.hostname;
  return isProductionSite() || host === 'arcanapair.pages.dev' || host.endsWith('.arcanapair.pages.dev');
}

function loadPlausible(): void {
  if (!isProductionSite() || !privacyAllowsMeasurement() || typeof document === 'undefined') return;
  const { src, domain } = analyticsTags.plausible;
  // Do not initialize a URL-reading vendor on a private invitation fragment.
  if (window.location.hash.includes('invite=')) return;
  try {
    if (document.querySelector(`script[src="${src}"]`)) return;
    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    script.setAttribute('data-domain', domain);
    script.referrerPolicy = 'origin';
    document.head.appendChild(script);
  } catch {
    // A blocked vendor must not prevent the app or first-party collection.
  }
}

export function initializeAnalytics(): void {
  if (initialized || typeof window === 'undefined' || !import.meta.env.PROD) return;
  initialized = true;
  window.addEventListener('shipsite:analytics-consent', (event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (typeof detail !== 'boolean') return;
    allowed = detail;
    if (!allowed) {
      taskStartedAt = undefined;
      pendingJob = undefined;
      hasStarted = false;
      return;
    }
    loadPlausible();
    if (currentRoute) reportPageView(currentRoute);
  });
  window.addEventListener('pagehide', () => finishToolJob('leave'));
  loadPlausible();
}

function entranceProps(): SiteProps {
  const props: SiteProps = {};
  try {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'reload') return props;
    const referrer = document.referrer ? new URL(document.referrer).hostname : '';
    if (referrer === window.location.hostname) return props;
    props.entrance = true;
    if (referrer && referrer.length <= 80) props.referrer = referrer;
    const params = new URLSearchParams(window.location.search);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const value = params.get(key);
      if (!value || !/^[a-z][a-z0-9_.-]{0,39}$/i.test(value)) continue;
      if (key === 'utm_content' && !/^(header|footer|hero|sidebar|nav|banner|inline|button|link|card|result|pricing|[a-z]+[-_]cta)$/i.test(value)) continue;
      props[key] = value;
    }
  } catch {
    // Unavailable navigation timing or malformed referrers are not fatal.
  }
  return props;
}

export function reportPageView(route: MeasuredRoute): void {
  if (currentRoute !== route) {
    if (currentRoute) finishToolJob('leave');
    currentRoute = route;
    taskStartedAt = undefined;
  }
  if (!canReport() || route === lastReportedRoute) return;
  loadPlausible();
  const props = firstRoute ? entranceProps() : {};
  firstRoute = false;
  lastReportedRoute = route;
  track('page_view', props);
}

const VERSION_ID_PATTERN = /^ver_[a-zA-Z0-9_.-]{1,76}$/;

function documentVersionId(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const raw = document.documentElement?.dataset?.shipsiteVersionId;
  return typeof raw === 'string' && VERSION_ID_PATTERN.test(raw) ? raw : undefined;
}

// Only explicit, non-identifying measurement fields cross the network boundary.
function siteProps(name: SiteEventName, input: SiteProps): SiteProps {
  const props: SiteProps = {};
  if (name === 'page_view' && input.entrance === true) {
    props.entrance = true;
    for (const key of ['referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const value = input[key];
      if (typeof value === 'string' && /^[a-z0-9_.-]{1,80}$/i.test(value)) props[key] = value;
    }
  }
  if (name === 'cta_click' && (input.placement === 'hero' || input.placement === 'closing')) {
    props.placement = input.placement;
  }
  if (name === 'task_start' && input.retry === true) props.retry = true;
  if ((name === 'task_error' || name === 'tool_job') && input.reason === 'invalid_date') {
    props.reason = 'invalid_date';
  }
  if (name === 'cta_click' && (input.operation === 'compatibility' || input.operation === 'sample-report')) {
    props.operation = input.operation;
  }
  if (name === 'export' && typeof input.format === 'string' &&
      ['poster', 'foil-card', 'karmic-card', 'vector-svg', 'print', 'year-card-text', 'year-card-png', 'year-card-svg', 'compat-summary-text'].includes(input.format)) {
    props.format = input.format;
  }
  if (name === 'tool_job') {
    props.lane = 'device';
    if (input.outcome === 'ok' || input.outcome === 'error') props.outcome = input.outcome;
    if (typeof input.ms === 'number' && Number.isFinite(input.ms)) props.ms = Math.max(0, Math.round(input.ms));
    if (typeof input.next === 'string' && ['play', 'download', 'adjust', 'retry', 'another', 'leave'].includes(input.next)) {
      props.next = input.next;
    }
  }
  if (input.probe === 1) props.probe = 1;
  const versionId =
    typeof input.site_version_id === 'string' && /^[a-z0-9_.-]{1,80}$/i.test(input.site_version_id)
      ? input.site_version_id
      : documentVersionId();
  if (versionId) {
    props.site_version_id = versionId;
  }
  return props;
}

export function track(name: SiteEventName, input: SiteProps = {}): void {
  if (!canReport() || !currentRoute) return;
  const path = currentRoute;
  const props = siteProps(name, input);
  const browser = window as MeasurementWindow;
  const body = JSON.stringify({ name, path, props, sid: '' });
  try {
    (browser.__shipsiteEvents ??= []).push({ name, path, at: new Date().toISOString() });
  } catch {
    // Diagnostics must not interfere with delivery.
  }
  try {
    const sent = name === 'tool_job' && props.next === 'leave' &&
      navigator.sendBeacon?.('/api/_site/events', new Blob([body], { type: 'application/json' }));
    if (!sent) {
      void fetch('/api/_site/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      }).catch(() => undefined);
    }
  } catch {
    // Measurement is best-effort and never blocks the calculator.
  }
  // Existing vendor loaders own their automatic page views and GA configuration.
  if (!isProductionSite() || window.location.hash.includes('invite=')) return;
  if (name !== 'page_view') {
    const vendorProps = { ...props };
    delete vendorProps.site_version_id;
    delete vendorProps.probe;
    try { browser.gtag?.('event', name, vendorProps); } catch { /* Vendor unavailable. */ }
    try { browser.plausible?.(name, { props: vendorProps }); } catch { /* Vendor unavailable. */ }
  }
  try {
    browser.clarity?.('event', name);
    browser.clarity?.('set', 'funnel_step', name);
  } catch { /* Vendor unavailable. */ }
}

export function finishToolJob(next: 'play' | 'download' | 'adjust' | 'retry' | 'another' | 'leave'): void {
  if (!pendingJob) return;
  const job = pendingJob;
  pendingJob = undefined;
  track('tool_job', { ...job, next });
}

export function startChartTask(): void {
  if (!canReport() || !currentRoute || taskStartedAt !== undefined) return;
  finishToolJob(pendingJob?.outcome === 'error' ? 'retry' : 'another');
  taskStartedAt = performance.now();
  track('task_start', hasStarted ? { retry: true } : {});
  hasStarted = true;
}

export function finishChartTask(error?: 'invalid_date'): void {
  if (taskStartedAt === undefined) return;
  const ms = performance.now() - taskStartedAt;
  taskStartedAt = undefined;
  pendingJob = error ? { outcome: 'error', reason: error, ms } : { outcome: 'ok', ms };
  if (error) track('task_error', { reason: error });
  else track('task_complete');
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

  if (!privacyAllowsMeasurement()) return record;

  // Preserve the legacy diagnostics separately from anonymous site events.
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
