import {useBilling, checkout, refreshBilling} from '../billing';
import {saveDraft} from '../lib/handoff';
import type {FolioDraft} from '../lib/folio';
import {trackEvent} from '../lib/analytics';
import { UnlockTrust } from './UnlockTrust';
import { useOffer } from './useFunnel';
import { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, Gift, ShieldCheck, X } from 'lucide-react';
import type { CheckoutSku } from '../types/matrix';
import {
  getCheckoutConfig,
  SKU_CATALOG,
  startCheckout,
  unlockDemoReport,
} from '../lib/checkout';
import { WaxSealSvg } from './WaxSealSvg';
import { ArcanaSigil } from './ArcanaSigils';
import {
  emitCheckoutClick,
  emitPricingMicroscope,
  emitPricingViewOnce,
  emitSampleOpenOnce,
} from '../lib/pricingMicroscope';

export interface CheckoutModalProps {
  sku: CheckoutSku;
  draft: FolioDraft;
  contextLabel?: string;
  onClose: () => void;
  onUnlocked: (sku: CheckoutSku) => void;
  onSelectSample: () => void;
}

export function CheckoutModal({
  sku,
  contextLabel,
  draft,
  onClose,
  onUnlocked,
  onSelectSample,
}: CheckoutModalProps) {
  const billing = useBilling();
  const offer = useOffer(sku, 'panel', sku);
  const [giftConfirmed, setGiftConfirmed] = useState(false);

  useEffect(() => {
    setGiftConfirmed(false);
    emitPricingViewOnce({ sku, surface: 'checkout_modal', source: 'checkout_modal' });
    if (import.meta.env.DEV) startCheckout(sku, contextLabel);
    else trackEvent('checkout_opened', {sku, provider:'waffo', mode:'redirect'});
  }, [sku, contextLabel]);

  const config = useMemo(() => getCheckoutConfig(), [sku]);

  const item = SKU_CATALOG[sku];
  const isCouples = sku === 'couples';
  const isFamily = sku === 'family';
  const targetUrl = config.urls[sku];
  const isRedirect = config.isLiveCheckout && Boolean(targetUrl);
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

  const handleDemoUnlock = () => {
    emitCheckoutClick({ sku, surface: 'checkout_modal', source: 'checkout_modal', provider: 'demo' });
    unlockDemoReport(sku);
    if (isFamily) {
      setGiftConfirmed(true);
      window.setTimeout(() => {
        onUnlocked(sku);
      }, 900);
    } else {
      onUnlocked(sku);
    }
  };

  const handleOpenSample = () => {
    emitSampleOpenOnce({ sku, surface: 'checkout_modal', source: 'checkout_modal' });
    onSelectSample();
  };

  return (
    <>
        <div className="ap-dialog-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0, flex: '1 1 auto' }}>
            <div style={{ flexShrink: 0 }}>
              {isCouples ? (
                <WaxSealSvg size={54} variant="crimson" monogram="II" />
              ) : isFamily ? (
                <WaxSealSvg size={54} variant="copper" monogram="V" />
              ) : (
                <div className="ap-drawer-sigil" style={{ width: 52, height: 52 }} aria-hidden="true">
                  <ArcanaSigil number={4} size={32} tone="brass" decorative />
                </div>
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem', marginBottom: '0.18rem' }}>
                {item.badge && (
                  <span className="ap-edition-badge-crimson">{item.badge}</span>
                )}
              </div>
              <h2 id="checkout-modal-title" style={{ fontSize: '1.72rem', color: 'var(--ivory)', overflowWrap: 'anywhere' }}>
                {item.title}
              </h2>
              <p style={{ fontSize: '0.9rem', marginTop: '0.14rem', overflowWrap: 'anywhere' }}>
                {contextLabel ? `Prepared for ${contextLabel}` : 'One-time digital edition — ready to read and save as PDF'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="ap-icon-close"
            style={{ minWidth: '40px', minHeight: '40px' }}
            onClick={onClose}
            aria-label="Close collector edition checkout"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div className="ap-checkout-price-card">
          <div className="ap-checkout-price-top">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.22rem' }}>
              <span className="font-display" style={{ fontSize: '1.08rem', color: 'var(--ivory)', fontStyle: 'italic' }}>
                One-time purchase — never renews
              </span>
              {item.valueNote && (
                <span className="ap-edition-value-note">{item.valueNote}</span>
              )}
              <span
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--emerald-glow)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <ShieldCheck size={14} strokeWidth={1.8} />
                Covered by our 7-day refund policy
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.55rem' }}>
              <strong className="ap-edition-price" style={{ color: 'var(--gold-bright)' }}>
                {item.formattedPrice}
              </strong>
            </div>
          </div>
          <UnlockTrust />
        </div>

        <ul className="ap-edition-list" style={{ color: 'var(--ivory)' }}>
          {item.includes.map((line) => (
            <li key={line}>
              <Check size={16} strokeWidth={1.9} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        {isFamily && (
          <div
            className="ap-v3-inlay is-emerald"
            style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}
          >
            <Gift size={18} strokeWidth={1.8} color="#F2D9A2" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
            <div style={{ fontSize: '0.85rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--gold-bright)', display: 'block', marginBottom: '0.15rem' }}>
                Includes Printable Gift Keepsake Certificate
              </strong>
              {giftConfirmed
                ? 'Family & Circle Pass unlocked — Gift Keepsake Certificate and all 5-Chart Personal, Couples, and Child Matrix Folios are now open in this browser.'
                : 'Unlocks Personal, Couples, and Child Matrix monographs together across up to 5 charts in your local Vault, with a printable keepsake presentation page.'}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--ivory-muted)', lineHeight: 1.55 }}>
          <p>
            <strong style={{ color: 'var(--ivory)' }}>How checkout works:</strong> You’ll sign in with Google first so your one-time purchase stays linked to your account if you ever need to restore it. Checkout runs securely through Waffo, which only sees the edition you chose — never your birth dates.
          </p>
          <p>
            <strong style={{ color: 'var(--ivory)' }}>Right after payment:</strong> Your current dates stay in this tab for up to 2 hours, so your full report opens immediately to read or print to PDF locally.{' '}
            <a href="/api/pay/account" style={{ color: 'var(--gold-bright)', textDecoration: 'underline' }}>
              Google account and purchase recovery
            </a>
          </p>
        </div>
        {billing.access.includes(sku) ? (
          <button type="button" className="ap-btn ap-btn-wax" onClick={() => onUnlocked(sku)}>View unlocked report</button>
        ) : billing.returning ? (
          <button type="button" className="ap-btn ap-btn-wax" onClick={refreshBilling}>Check pending payment</button>
        ) : billing.products.includes(sku) ? (
          <button ref={offer.ref} type="button" className="ap-btn ap-btn-wax" disabled={billing.opening}
            onClick={event => {
              offer.onClick(event);
              emitCheckoutClick({
                sku,
                surface: 'checkout_modal',
                source: 'checkout_modal',
                provider: 'waffo',
              });
              void checkout(sku, () => saveDraft(draft));
            }}>
            {billing.opening ? 'Opening secure checkout…' : `Pay ${item.formattedPrice} Once — Unlock ${item.title}`}
          </button>
        ) : !import.meta.env.DEV ? (
          <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {billing.phase === 'loading' ? 'Checking your access…' : <>
              <p>Checkout is temporarily unavailable. Already paid? Check access here or contact {supportEmail} with your receipt.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                <button type="button" className="ap-btn ap-btn-brass" onClick={refreshBilling}>Check again</button>
                <button type="button" className="ap-btn ap-btn-brass" onClick={handleOpenSample}>Read sample</button>
              </div>
            </>}
          </div>
        ) : isRedirect && targetUrl ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '0.25rem' }}>
            <a
              href={targetUrl}
              data-shipsite-checkout=""
              data-product={sku}
              data-shipsite-cta=""
              data-shipsite-moment="result"
              data-shipsite-offer={sku}
              className="ap-btn ap-btn-wax"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                emitCheckoutClick({
                  sku,
                  surface: 'checkout_modal',
                  source: 'checkout_modal',
                  provider: config.provider,
                });
                if (config.provider === 'waffo') {
                  emitPricingMicroscope(
                    'waffo_redirect',
                    {
                      sku,
                      surface: 'checkout_modal',
                      source: 'checkout_modal',
                      provider: 'waffo',
                    },
                    { useBeacon: true },
                  );
                }
              }}
            >
              Continue to secure checkout ({config.provider})
              <ExternalLink size={15} strokeWidth={1.7} />
            </a>
            <p style={{ fontSize: '0.83rem' }}>
              Covered by our 7-day refund policy. For support write to{' '}
              <a href={`mailto:${supportEmail}`} style={{ color: 'var(--gold-bright)' }}>
                {supportEmail}
              </a>
              .
            </p>
          </div>
        ) : (
          <div
            style={{
              borderTop: '1px solid var(--gold-hairline)',
              paddingTop: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <div
              style={{
                padding: '0.8rem 0.95rem',
                borderRadius: '9px',
                border: '1px solid rgba(217, 179, 114, 0.32)',
                background: 'rgba(217, 179, 114, 0.08)',
                fontSize: '0.86rem',
                color: 'var(--ivory-muted)',
              }}
            >
              Live card checkout (Waffo, PayPal, and Creem) is awaiting merchant review. No payment is collected here — you can unlock the complete deterministic edition locally in this browser right now to inspect the finished monograph and A4 PDF print layout.
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="ap-btn ap-btn-wax" onClick={handleDemoUnlock}>
                {giftConfirmed ? 'Unlocked — opening folio...' : 'Unlock complete edition locally'}
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-brass"
                onClick={handleOpenSample}
              >
                Inspect sample monograph
              </button>
            </div>
          </div>
        )}

        <p
          style={{
            fontSize: '0.79rem',
            color: 'var(--ivory-subtle)',
            borderTop: '1px solid rgba(217, 179, 114, 0.16)',
            paddingTop: '0.75rem',
          }}
        >
          Cultural numerology and self-reflection digital edition. Not predictive, medical, legal, or financial advice.
        </p>
    </>
  );
}

