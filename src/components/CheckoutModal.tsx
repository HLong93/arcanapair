import { useEffect, useMemo } from 'react';
import { Check, ExternalLink, ShieldCheck, X } from 'lucide-react';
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
  contextLabel?: string;
  onClose: () => void;
  onUnlocked: (sku: CheckoutSku) => void;
  onSelectSample: () => void;
}

export function CheckoutModal({
  sku,
  contextLabel,
  onClose,
  onUnlocked,
  onSelectSample,
}: CheckoutModalProps) {
  useEffect(() => {
    if (!sku) return;
    startCheckout(sku, contextLabel);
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
  const targetUrl = config.urls[sku];
  const isRedirect = config.isLiveCheckout && Boolean(targetUrl);
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

  const handleDemoUnlock = () => {
    unlockDemoReport(sku);
    onUnlocked(sku);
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
            ) : (
              <div className="ap-drawer-sigil" style={{ width: 52, height: 52 }} aria-hidden="true">
                <ArcanaSigil number={4} size={32} tone="brass" decorative />
              </div>
            )}
            <div>
              <h2 id="checkout-modal-title" style={{ fontSize: '1.72rem', color: 'var(--ivory)' }}>
                {item.title}
              </h2>
              <p style={{ fontSize: '0.9rem', marginTop: '0.16rem' }}>
                {contextLabel ? `Prepared for ${contextLabel}` : 'Complete archival print-ready monograph edition'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="ap-icon-close"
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
            gap: '1rem',
            padding: '0.9rem 1.05rem',
            borderRadius: '10px',
            background: 'rgba(6, 11, 10, 0.85)',
            border: '1px solid var(--gold-hairline-strong)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span style={{ fontSize: '0.92rem', color: 'var(--ivory)', fontWeight: 500 }}>
              One-time purchase — no subscription
            </span>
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
              Backed by our 7-day refund policy
            </span>
          </div>
          <strong className="ap-edition-price" style={{ color: 'var(--gold-bright)' }}>
            {item.formattedPrice}
          </strong>
        </div>

        <ul className="ap-edition-list" style={{ color: 'var(--ivory)' }}>
          {item.includes.map((line) => (
            <li key={line}>
              <Check size={16} strokeWidth={1.9} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        {isRedirect && targetUrl ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '0.25rem' }}>
            <a
              href={targetUrl}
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
                Unlock complete edition locally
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
