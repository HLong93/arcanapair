'use client'
import {useSyncExternalStore} from 'react'
import {
  emitPricingMicroscope,
  notifyCheckoutIntent,
  type MicroscopeSource,
  type MicroscopeSurface,
} from './lib/pricingMicroscope'
import type {CheckoutSku} from './types/matrix'

type Receipt = 'pending' | 'confirmed' | 'unknown' | 'expired' | 'refunded'
type Plan = {
  account?: {label:string; confirmation?:string} | null
  guest?: boolean
  products: string[]
  grants: string[]
  access: string[]
  credits: number
  ready: boolean
  mode: string
  receiptStatus?: Receipt
}
type Billing = Plan & { phase: 'loading' | 'loaded' | 'failed', opening: boolean, returning: boolean }
export type CheckoutOptions = {
  saveDraft?: () => void
  email?: string
  surface?: MicroscopeSurface
  source?: MicroscopeSource
  silentAlert?: boolean
}
export type RecoveryResponse = {
  ok: boolean
  emailed?: boolean
  code?: string
  error?: string
}
export type ClaimResponse = {
  ok: boolean
  grants?: string[]
  access?: string[]
  error?: string
}

const receiptKey = 'checkout.ref.v1'
const empty: Billing = {products:[], grants:[], access:[], credits:0, ready:false, mode:'setup',
  phase:'loading', opening:false, returning:false}
const isReturning = () => typeof window !== 'undefined' && new URLSearchParams(location.search).get('waffo') === 'return'
const isCheckoutSku = (sku: string): sku is CheckoutSku =>
  sku === 'personal' || sku === 'couples' || sku === 'family'

export function isValidWaffoRedirect(url: string): URL | null {
  try {
    const target = new URL(url)
    if (
      target.protocol === 'https:' &&
      !target.username &&
      !target.password &&
      !target.port &&
      /^(?:[a-z0-9-]+\.)*waffo\.(?:ai|com)$/i.test(target.hostname)
    ) {
      return target
    }
  } catch { /* Invalid URL */ }
  return null
}

let current: Billing = {...empty, returning:isReturning()}
const listeners = new Set<() => void>()
let timer: number | undefined
let retries = 0
let inflight: Promise<Plan> | undefined

function update(patch: Partial<Billing>) {
  current = {...current, ...patch}
  for (const render of listeners) render()
}

function clearReturn() {
  const url = new URL(location.href)
  url.searchParams.delete('waffo')
  history.replaceState(history.state, '', url)
  try { sessionStorage.removeItem(receiptKey) } catch { /* No local receipt */ }
}

async function requestPlan(ref?: string | null): Promise<Plan> {
  const r = await fetch('/api/pay/plan', {
    cache: 'no-store', signal: AbortSignal.timeout(12000),
    headers: ref ? {'X-Checkout-Ref': ref} : {},
  })
  if (!r.ok) throw Error('unavailable')
  const data = await r.json()
  if (!Array.isArray(data.grants) || !Array.isArray(data.products) || !Number.isInteger(data.credits)) throw Error('invalid')
  return {...data, access: data.access ?? data.grants}
}

// All views use the same verified balance and share one polling loop.
export function readPlan(): Promise<Plan> {
  if (!inflight) {
    const returning = isReturning()
    let ref: string | null = null
    if (returning) {
      try { ref = sessionStorage.getItem(receiptKey) } catch { /* Tabs opened by the provider may be new. */ }
    }
    inflight = requestPlan(ref).then(data => {
      const status = returning
        ? data.receiptStatus ?? (data.grants.length ? 'confirmed' : 'pending')
        : undefined
      const pending = returning && status === 'pending'
      if (returning && !pending) clearReturn()
      update({...data, phase:'loaded', receiptStatus:status, returning:pending})
      return data
    }).catch(error => {
      // A transient failure must neither manufacture a demo grant nor discard a verified one.
      update({phase:'failed', ready:false, products:[], returning, receiptStatus:undefined})
      throw error
    }).finally(() => {
      inflight = undefined
      window.clearTimeout(timer)
      if (listeners.size) {
        const delay = current.returning && retries++ < 18 ? 2500 : current.phase === 'failed' || current.returning ? 30000 : 120000
        timer = window.setTimeout(refreshBilling, delay)
      }
    })
  }
  return inflight
}

export function refreshBilling() { void readPlan().catch(() => undefined) }

function resume() {
  update({opening:false})
  refreshBilling()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    refreshBilling()
    window.addEventListener('focus', refreshBilling)
    window.addEventListener('pageshow', resume)
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size) {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refreshBilling)
      window.removeEventListener('pageshow', resume)
    }
  }
}

export function useBilling() {
  return useSyncExternalStore(subscribe, () => current, () => empty)
}

export async function checkout(
  sku: string,
  saveDraftOrOptions?: (() => void) | CheckoutOptions,
): Promise<{ok: boolean; error?: string}> {
  if (current.opening || current.returning || !current.products.includes(sku)) {
    return {ok: false, error: 'unavailable'}
  }
  const options: CheckoutOptions = typeof saveDraftOrOptions === 'function'
    ? {saveDraft: saveDraftOrOptions}
    : (saveDraftOrOptions ?? {})
  update({opening:true})
  let message = 'Checkout is temporarily unavailable. Please try again in a moment.'
  let code = 'checkout_failed'
  try {
    if (!navigator.cookieEnabled) {
      code = 'cookies_disabled'
      message = 'Checkout requires first-party cookies and tab storage. Enable them for this site and try again.'
      throw Error('cookies')
    }
    sessionStorage.removeItem(receiptKey)
    options.saveDraft?.()
    notifyCheckoutIntent()

    const payload: Record<string, string> = {sku}
    if (current.account?.confirmation) {
      payload.confirmation = current.account.confirmation
    } else if (options.email?.trim()) {
      payload.email = options.email.trim()
    }

    const r = await fetch('/api/pay/checkout', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      const apiError = typeof data?.error === 'string' ? data.error : ''
      code = apiError || 'checkout_failed'
      if (apiError === 'already_owned') {
        message = 'This edition is already unlocked in your browser.'
      } else if (apiError === 'invalid_email') {
        message = 'Please enter a valid backup email address, or leave it blank.'
      } else if (apiError === 'account_changed') {
        message = 'Your session changed. Refreshing your access now — please try again.'
      }
      throw Error(code)
    }

    const ref = typeof data?.ref === 'string' ? data.ref : ''
    const target = typeof data?.redirect === 'string' ? isValidWaffoRedirect(data.redirect) : null
    if (!target || !/^[a-f0-9-]{36}$/i.test(ref)) {
      code = 'invalid_checkout'
      message = 'Received an invalid checkout destination. Please try again.'
      throw Error(code)
    }

    // Confirm the browser persisted the HttpOnly guest/session cookie before leaving the site.
    const check = await requestPlan(ref)
    if (check.receiptStatus !== 'pending') {
      code = 'cookie_not_saved'
      message = 'Allow first-party cookies in this browser so your purchase can be restored.'
      throw Error(code)
    }

    sessionStorage.setItem(receiptKey, ref)
    if (isCheckoutSku(sku)) {
      emitPricingMicroscope(
        'waffo_redirect',
        {
          sku,
          surface: options.surface ?? 'checkout_modal',
          source: options.source ?? 'checkout_modal',
          provider: 'waffo',
        },
        {useBeacon: true},
      )
    }
    window.location.assign(target.href)
    return {ok: true}
  } catch {
    update({opening:false})
    refreshBilling()
    if (!options.silentAlert) {
      window.alert(message)
    }
    return {ok: false, error: code}
  }
}

export async function requestRecoveryEmail(email: string): Promise<RecoveryResponse> {
  try {
    const r = await fetch('/api/pay/recovery', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: email.trim()}),
      signal: AbortSignal.timeout(15000),
    })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      return {ok: false, error: typeof data?.error === 'string' ? data.error : 'request_failed'}
    }
    return {
      ok: true,
      emailed: Boolean(data.emailed),
      code: typeof data.code === 'string' ? data.code : undefined,
    }
  } catch {
    return {ok: false, error: 'network_error'}
  }
}

export async function claimRecovery(input: {token?: string; code?: string}): Promise<ClaimResponse> {
  try {
    const payload = input.token
      ? {token: input.token.trim().toLowerCase()}
      : {code: (input.code ?? '').trim().toUpperCase()}
    const r = await fetch('/api/pay/claim', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      return {ok: false, error: typeof data?.error === 'string' ? data.error : 'invalid_claim'}
    }
    refreshBilling()
    return {
      ok: true,
      grants: Array.isArray(data.grants) ? data.grants : undefined,
      access: Array.isArray(data.access) ? data.access : undefined,
    }
  } catch {
    return {ok: false, error: 'network_error'}
  }
}
