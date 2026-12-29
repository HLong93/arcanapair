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

export interface CheckoutModalProps {
  sku: CheckoutSku | null;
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
    if (!sku) return;
    if (import.meta.env.DEV) startCheckout(sku, contextLabel);
    else trackEvent('checkout_opened', {sku, provider:'waffo', mode:'redirect'});
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sku, contextLabel, onClose]);

  const config = useMemo(() => getCheckoutConfig(), [sku]);

  if (!sku) return null;

  const item = SKU_CATALOG[sku];
  const isCouples = sku === 'couples';
  const isFamily = sku === 'family';
  const targetUrl = config.urls[sku];
  const isRedirect = config.isLiveCheckout && Boolean(targetUrl);
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

  const handleDemoUnlock = () => {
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

  return (
    <div
      className="ap-backdrop is-centered no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ap-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
      >
        <div className="ap-dialog-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            {isCouples ? (
              <WaxSealSvg size={54} variant="crimson" monogram="II" />
            ) : isFamily ? (
              <WaxSealSvg size={54} variant="copper" monogram="V" />
            ) : (
              <div className="ap-drawer-sigil" style={{ width: 52, height: 52 }} aria-hidden="true">
                <ArcanaSigil number={4} size={32} tone="brass" decorative />
              </div>
            )}
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem', marginBottom: '0.18rem' }}>
                {item.badge && (
                  <span className="ap-edition-badge-crimson">{item.badge}</span>
                )}
                {item.savingsLabel && (
                  <span className="ap-edition-badge-save">{item.savingsLabel}</span>
                )}
              </div>
              <h2 id="checkout-modal-title" style={{ fontSize: '1.72rem', color: 'var(--ivory)' }}>
                {item.title}
              </h2>
              <p style={{ fontSize: '0.9rem', marginTop: '0.14rem' }}>
                {contextLabel ? `Prepared for ${contextLabel}` : 'Complete archival print-ready monograph edition'}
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

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem 1rem',
            padding: '0.95rem 1.05rem',
            borderRadius: '10px',
            background: 'rgba(6, 11, 10, 0.85)',
            border: '1px solid var(--gold-hairline-strong)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <UnlockTrust />
            <span
              style={{
                fontSize: '0.8rem',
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
            {item.anchorPriceUsd && (
              <span className="ap-price-anchor tabular">${item.anchorPriceUsd.toFixed(2)}</span>
            )}
            <strong className="ap-edition-price" style={{ color: 'var(--gold-bright)' }}>
              {item.formattedPrice}
            </strong>
          </div>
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

        <p style={{fontSize:'0.85rem', color:'var(--ivory-muted)'}}>
          This tab will keep your chart details for up to two hours to restore your report after checkout.
          Waffo receives only the product selection. Sign in with Google before payment. <a href="/api/pay/account" style={{color:"inherit",textDecoration:"underline"}}>Google account and purchase recovery</a>
        </p>
        {billing.access.includes(sku) ? (
          <button type="button" className="ap-btn ap-btn-wax" onClick={() => onUnlocked(sku)}>View unlocked report</button>
        ) : billing.returning ? (
          <button type="button" className="ap-btn ap-btn-wax" onClick={refreshBilling}>Check pending payment</button>
        ) : billing.products.includes(sku) ? (
          <button ref={offer.ref} type="button" className="ap-btn ap-btn-wax" disabled={billing.opening}
            onClick={event => {
              offer.onClick(event);
              void checkout(sku, () => saveDraft(draft));
            }}>
            {billing.opening ? 'Opening secure checkout…' : `Continue to Waffo for ${item.formattedPrice} — ${item.title}`}
          </button>
        ) : !import.meta.env.DEV ? (
          <div role="status">
            {billing.phase === 'loading' ? 'Checking your access…' : <>
              <p>Checkout is temporarily unavailable. Already paid? Check access here or contact {supportEmail} with your receipt.</p>
              <button type="button" className="ap-btn ap-btn-brass" onClick={refreshBilling}>Check again</button>
              <button type="button" className="ap-btn ap-btn-brass" onClick={onSelectSample}>Read sample</button>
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
                onClick={() => {
                  onClose();
                  onSelectSample();
                }}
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
      </div>
    </div>
  );
}

