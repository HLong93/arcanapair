// HLO-1439: First-party pricing micro-funnel & 1-tap exit hesitation survey emitter.
// Writes strictly to first-party /api/events -> D1 shipsite_events (cookie-free, zero PII).
import type { CheckoutSku } from '../types/matrix';

export const PRICING_EVENTS_ENDPOINT = '/api/events';
export const PRICING_EXIT_SURVEY_STORAGE_KEY = 'ap_pricing_exit_survey_v1';
export const EXIT_SURVEY_MIN_DWELL_MS = 15_000;
export const CHECKOUT_CLICK_WINDOW_EVENT = 'arcanapair:checkout-click';

export type PricingMicroscopeEventName =
  | 'pricing_view'
  | 'sample_open'
  | 'checkout_click'
  | 'auth_wall_hit'
  | 'waffo_redirect'
  | 'pricing_exit_survey';

export type ExitSurveyReason =
  | 'too_expensive'
  | 'want_sample'
  | 'no_google_login'
  | 'one_time_only'
  | 'just_browsing';

export type AuthWallReason =
  | 'google_sign_in_redirect'
  | 'sign_in_required'
  | 'sign_in_prompt'
  | 'sign_in_cancelled'
  | 'sign_in_failed'
  | 'session_expired'
  | 'google_script_error';

export type MicroscopeSurface =
  | 'pricing_page'
  | 'editions_vitrine'
  | 'dossier_preview'
  | 'checkout_modal'
  | 'karmic_bridge'
  | 'money_line_bridge'
  | 'child_pass'
  | 'soul_mirror'
  | 'footer_pricing'
  | 'sample_report'
  | 'account_checkout';

export type MicroscopeSource =
  | 'pricing_page'
  | 'home_editions'
  | 'compatibility_preview'
  | 'forecast_preview'
  | 'karmic_tail'
  | 'money_line'
  | 'child_matrix'
  | 'soul_mirror_couples'
  | 'soul_mirror_personal'
  | 'checkout_modal'
  | 'footer_pricing'
  | 'exit_bubble'
  | 'sample_cta'
  | 'account_checkout';

export type MicroscopeProvider = 'waffo' | 'paypal' | 'creem' | 'demo';

export interface MicroscopeProps {
  sku?: CheckoutSku;
  surface?: MicroscopeSurface;
  source?: MicroscopeSource;
  provider?: MicroscopeProvider;
  reason?: ExitSurveyReason | AuthWallReason;
  site_version_id?: string;
  probe?: 1;
}

export interface MicroscopePayload {
  name: PricingMicroscopeEventName;
  path: string;
  props: MicroscopeProps;
  sid: '';
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export const EXIT_SURVEY_OPTIONS: ReadonlyArray<{
  reason: 'too_expensive' | 'want_sample' | 'no_google_login' | 'just_browsing';
  label: string;
}> = [
  { reason: 'too_expensive', label: 'Price feels high' },
  { reason: 'want_sample', label: 'Want to see a full sample first' },
  { reason: 'no_google_login', label: "Don't want to sign in first" },
  { reason: 'just_browsing', label: 'Just exploring for now' },
];

const VALID_SKUS = new Set<string>(['personal', 'couples', 'family']);
const VALID_EXIT_REASONS = new Set<string>([
  'too_expensive',
  'want_sample',
  'no_google_login',
  'one_time_only',
  'just_browsing',
]);
const VALID_AUTH_REASONS = new Set<string>([
  'google_sign_in_redirect',
  'sign_in_required',
  'sign_in_prompt',
  'sign_in_cancelled',
  'sign_in_failed',
  'session_expired',
  'google_script_error',
]);
const VALID_SURFACES = new Set<string>([
  'pricing_page',
  'editions_vitrine',
  'dossier_preview',
  'checkout_modal',
  'karmic_bridge',
  'money_line_bridge',
  'child_pass',
  'soul_mirror',
  'footer_pricing',
  'sample_report',
  'account_checkout',
]);
const VALID_SOURCES = new Set<string>([
  'pricing_page',
  'home_editions',
  'compatibility_preview',
  'forecast_preview',
  'karmic_tail',
  'money_line',
  'child_matrix',
  'soul_mirror_couples',
  'soul_mirror_personal',
  'checkout_modal',
  'footer_pricing',
  'exit_bubble',
  'sample_cta',
  'account_checkout',
]);
const VALID_PROVIDERS = new Set<string>(['waffo', 'paypal', 'creem', 'demo']);
const VERSION_ID_RE = /^ver_[a-zA-Z0-9_.-]{1,76}$/;
const SAFE_PATH_RE = /^\/[a-z0-9/-]*$/;
const HEADLESS_UA_RE =
  /(headlesschrome|playwright|puppeteer|selenium|webdriver|phantomjs|lighthouse|\bbot\b|crawler|spider|curl\/|wget\/)/i;

type MicroscopeWindow = Window & {
  doNotTrack?: string;
  __SHIPSITE_ANALYTICS_CONSENT__?: boolean;
  __shipsiteAnalyticsConsent?: boolean;
  __shipsiteTest?: boolean;
  __shipsiteOwner?: boolean;
};

let sessionCheckoutClicked = false;
const seenPricingViews = new Set<string>();
let lastSampleOpenAt = 0;

export function resetMicroscopeSessionState(): void {
  sessionCheckoutClicked = false;
  seenPricingViews.clear();
  lastSampleOpenAt = 0;
}

export function hasSessionCheckoutIntent(): boolean {
  return sessionCheckoutClicked;
}

export function isPrivacyOptedOut(targetWin?: Partial<MicroscopeWindow> | null): boolean {
  const w = targetWin ?? (typeof window === 'undefined' ? null : (window as MicroscopeWindow));
  if (!w) return true;
  if (w.__SHIPSITE_ANALYTICS_CONSENT__ === false || w.__shipsiteAnalyticsConsent === false) {
    return true;
  }
  const hash = w.location?.hash ?? '';
  if (hash.includes('invite=')) return true;
  const nav = (w.navigator ?? (typeof navigator !== 'undefined' ? navigator : undefined)) as
    | (Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string })
    | undefined;
  if (nav?.globalPrivacyControl) return true;
  const dntSignals = [nav?.doNotTrack, nav?.msDoNotTrack, w.doNotTrack];
  return dntSignals.some((v) => /^(1|yes)$/i.test(String(v ?? '')));
}

export function isAutomatedClient(targetWin?: Partial<MicroscopeWindow> | null): boolean {
  const w = targetWin ?? (typeof window === 'undefined' ? null : (window as MicroscopeWindow));
  const nav = (w?.navigator ?? (typeof navigator !== 'undefined' ? navigator : undefined)) as
    | (Navigator & { webdriver?: boolean })
    | undefined;
  if (nav?.webdriver === true) return true;
  if (HEADLESS_UA_RE.test(nav?.userAgent || '')) return true;
  const host = (w?.location?.hostname || '').toLowerCase();
  if (host && host !== 'arcanapair.com' && host !== 'www.arcanapair.com') return true;
  return false;
}

export function canEmitMicroscope(targetWin?: Partial<MicroscopeWindow> | null): boolean {
  const w = targetWin ?? (typeof window === 'undefined' ? null : (window as MicroscopeWindow));
  if (!w) return false;
  if (w.top !== undefined && w.top !== w) return false;
  if (w.__shipsiteTest || w.__shipsiteOwner) return false;
  if (isPrivacyOptedOut(w)) return false;
  return true;
}

export function normalizeMicroscopePath(raw?: string): string {
  const source =
    raw ?? (typeof window !== 'undefined' ? window.location?.pathname || '/' : '/');
  const cleaned = source.split(/[?#]/, 1)[0].trim().toLowerCase() || '/';
  if (cleaned.length <= 120 && SAFE_PATH_RE.test(cleaned)) {
    return cleaned;
  }
  return '/';
}

function readDocumentVersionId(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const raw = document.documentElement?.dataset?.shipsiteVersionId;
  return typeof raw === 'string' && VERSION_ID_RE.test(raw) ? raw : undefined;
}

export function buildMicroscopePayload(
  name: PricingMicroscopeEventName,
  path: string,
  props: MicroscopeProps = {},
  options: { probe?: boolean } = {},
): MicroscopePayload {
  const safePath = normalizeMicroscopePath(path);
  const clean: MicroscopeProps = {};
  if (typeof props.sku === 'string' && VALID_SKUS.has(props.sku)) {
    clean.sku = props.sku as CheckoutSku;
  }
  if (typeof props.surface === 'string' && VALID_SURFACES.has(props.surface)) {
    clean.surface = props.surface;
  }
  if (typeof props.source === 'string' && VALID_SOURCES.has(props.source)) {
    clean.source = props.source;
  }
  if (typeof props.provider === 'string' && VALID_PROVIDERS.has(props.provider)) {
    clean.provider = props.provider;
  }
  if (
    name === 'pricing_exit_survey' &&
    typeof props.reason === 'string' &&
    VALID_EXIT_REASONS.has(props.reason)
  ) {
    clean.reason = props.reason as ExitSurveyReason;
  } else if (
    name === 'auth_wall_hit' &&
    typeof props.reason === 'string' &&
    VALID_AUTH_REASONS.has(props.reason)
  ) {
    clean.reason = props.reason as AuthWallReason;
  }

  const versionId =
    typeof props.site_version_id === 'string' && VERSION_ID_RE.test(props.site_version_id)
      ? props.site_version_id
      : readDocumentVersionId();
  if (versionId) {
    clean.site_version_id = versionId;
  }

  const markProbe = options.probe ?? isAutomatedClient();
  if (markProbe) {
    clean.probe = 1;
  }

  return { name, path: safePath, props: clean, sid: '' };
}

export interface EmitOptions {
  path?: string;
  fetchImpl?: typeof fetch;
  allowed?: () => boolean;
  probe?: boolean;
  useBeacon?: boolean;
}

export function emitPricingMicroscope(
  name: PricingMicroscopeEventName,
  props: MicroscopeProps = {},
  options: EmitOptions = {},
): boolean {
  const allow = options.allowed ? options.allowed() : canEmitMicroscope();
  if (!allow) return false;
  if (
    name === 'pricing_exit_survey' &&
    (typeof props.reason !== 'string' || !VALID_EXIT_REASONS.has(props.reason))
  ) {
    return false;
  }

  const path = normalizeMicroscopePath(options.path);
  const payload = buildMicroscopePayload(name, path, props, { probe: options.probe });
  const serialized = JSON.stringify(payload);

  try {
    if (
      options.useBeacon &&
      !options.fetchImpl &&
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      const sent = navigator.sendBeacon(
        PRICING_EVENTS_ENDPOINT,
        new Blob([serialized], { type: 'application/json' }),
      );
      if (sent) return true;
    }

    const send = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
    if (!send) return false;
    void Promise.resolve(
      send(PRICING_EVENTS_ENDPOINT, {
        method: 'POST',
        mode: 'same-origin',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
      }),
    ).catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}

export function notifyCheckoutIntent(): void {
  sessionCheckoutClicked = true;
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(CHECKOUT_CLICK_WINDOW_EVENT));
    }
  } catch {
    // Never delay or block checkout flows.
  }
}

export function emitPricingViewOnce(
  props: MicroscopeProps = {},
  options: EmitOptions = {},
): boolean {
  const path = normalizeMicroscopePath(options.path);
  const key = `${path}::${props.surface ?? 'default'}::${props.sku ?? ''}`;
  if (seenPricingViews.has(key)) return false;
  const ok = emitPricingMicroscope('pricing_view', props, { ...options, path });
  if (ok) seenPricingViews.add(key);
  return ok;
}

export function emitSampleOpenOnce(
  props: MicroscopeProps = {},
  options: EmitOptions & { nowMs?: number } = {},
): boolean {
  const now = options.nowMs ?? Date.now();
  if (lastSampleOpenAt > 0 && now - lastSampleOpenAt < 3_000) return false;
  const ok = emitPricingMicroscope('sample_open', props, options);
  if (ok) lastSampleOpenAt = now;
  return ok;
}

export function emitCheckoutClick(
  props: MicroscopeProps = {},
  options: EmitOptions = {},
): boolean {
  notifyCheckoutIntent();
  return emitPricingMicroscope('checkout_click', props, options);
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function readConsumed(storage: StorageLike | null): boolean {
  if (!storage) return false;
  try {
    const val = storage.getItem(PRICING_EXIT_SURVEY_STORAGE_KEY);
    return val === 'shown' || val === 'submitted' || val === 'dismissed';
  } catch {
    return false;
  }
}

function writeConsumed(
  storage: StorageLike | null,
  value: 'shown' | 'submitted' | 'dismissed',
): void {
  if (!storage) return;
  try {
    storage.setItem(PRICING_EXIT_SURVEY_STORAGE_KEY, value);
  } catch {
    // Private browsing or blocked storage falls back to in-memory cap.
  }
}

export interface ExitSurveyControllerOptions {
  path: string;
  surface: MicroscopeSurface;
  source?: MicroscopeSource;
  sku?: CheckoutSku;
  minDwellMs?: number;
  storage?: StorageLike | null;
  emit?: typeof emitPricingMicroscope;
}

export interface ExitSurveyState {
  open: boolean;
  submitted: boolean;
  dismissed: boolean;
  consumed: boolean;
  checkoutClicked: boolean;
}

export function createExitSurveyController(options: ExitSurveyControllerOptions) {
  const storage = options.storage === undefined ? getDefaultStorage() : options.storage;
  const minDwellMs = options.minDwellMs ?? EXIT_SURVEY_MIN_DWELL_MS;
  const emit = options.emit ?? emitPricingMicroscope;
  const source: MicroscopeSource = options.source ?? 'exit_bubble';

  let open = false;
  let submitted = false;
  let dismissed = false;
  let checkoutClicked = sessionCheckoutClicked;
  let consumed = readConsumed(storage);

  function getState(): ExitSurveyState {
    return { open, submitted, dismissed, consumed, checkoutClicked };
  }

  function canTrigger(elapsedMs: number): boolean {
    return (
      elapsedMs >= minDwellMs &&
      !consumed &&
      !checkoutClicked &&
      !open &&
      !submitted &&
      !dismissed
    );
  }

  function tryTrigger(elapsedMs: number): boolean {
    if (!canTrigger(elapsedMs)) return false;
    consumed = true;
    open = true;
    writeConsumed(storage, 'shown');
    return true;
  }

  function markCheckoutClicked(): void {
    checkoutClicked = true;
    open = false;
  }

  function dismiss(): void {
    open = false;
    dismissed = true;
    consumed = true;
    writeConsumed(storage, 'dismissed');
  }

  function submit(reason: string, skuOverride?: CheckoutSku): boolean {
    if (!VALID_EXIT_REASONS.has(reason)) return false;
    if (submitted) return false;
    submitted = true;
    consumed = true;
    writeConsumed(storage, 'submitted');
    const resolvedSku = skuOverride ?? options.sku;
    emit(
      'pricing_exit_survey',
      {
        ...(resolvedSku ? { sku: resolvedSku } : {}),
        surface: options.surface,
        source,
        reason: reason as ExitSurveyReason,
      },
      { path: options.path },
    );
    return true;
  }

  return {
    getState,
    canTrigger,
    tryTrigger,
    markCheckoutClicked,
    dismiss,
    submit,
  };
}

export function shouldTriggerMobileUpwardExit(input: {
  maxScrollY: number;
  currentScrollY: number;
  upwardBurstPx: number;
}): boolean {
  return input.maxScrollY >= 200 && (input.upwardBurstPx >= 120 || input.currentScrollY <= 80);
}
