import { useEffect, useRef, useState } from 'react';
import '../styles/invite-panel.css';
import { Check, Copy, Lock, Share2, Shield, Stamp, Trash2, X } from 'lucide-react';
import type { MatrixChart } from '../types/matrix';
import {
  createInvite,
  listLocalInvites,
  revokeInvite,
  type CreatedInvite,
  type LocalInviteRecord,
} from '../lib/invite';
import { trackEvent } from '../lib/analytics';
import { playSwitchDetent, playWaxStamp } from '../lib/atelierAudio';
import { WaxSealSvg } from './WaxSealSvg';

export interface InvitePanelProps {
  chart: MatrixChart;
  open: boolean;
  onClose: () => void;
  onSwitchToBothDates: () => void;
}

const TTL_OPTIONS = [
  { days: 1, label: '1 day' },
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
] as const;

function formatDateShort(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function InvitePanel({
  chart,
  open,
  onClose,
  onSwitchToBothDates,
}: InvitePanelProps) {
  const [name, setName] = useState(
    chart.birthDateSummary && chart.label === chart.birthDateSummary ? '' : chart.label
  );
  const [ttlDays, setTtlDays] = useState<number>(7);
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<LocalInviteRecord[]>([]);
  const [isStamping, setIsStamping] = useState(false);
  const [shimmerNonce, setShimmerNonce] = useState(0);
  const stampTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (stampTimerRef.current !== null) {
        window.clearTimeout(stampTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setName(
      chart.birthDateSummary && chart.label === chart.birthDateSummary
        ? ''
        : chart.label === 'Preview plate'
          ? ''
          : chart.label
    );
    setHistory(listLocalInvites());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, chart.birthDateSummary, chart.label]);

  if (!open) return null;

  const handleGenerate = (event: React.FormEvent) => {
    event.preventDefault();
    const displayName = name.trim() || 'Your partner';
    const invite = createInvite(chart, displayName, ttlDays);
    setCreated(invite);
    setCopied(false);
    setHistory(listLocalInvites());
    setShimmerNonce((n) => n + 1);
    playWaxStamp();
    trackEvent('invite_created', { ttlDays });

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!reduced) {
      setIsStamping(true);
      if (stampTimerRef.current !== null) {
        window.clearTimeout(stampTimerRef.current);
      }
      stampTimerRef.current = window.setTimeout(() => {
        setIsStamping(false);
        stampTimerRef.current = null;
      }, 340);
    }
  };

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    if (!created) return;
    playSwitchDetent();
    try {
      await navigator.clipboard.writeText(created.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (!created || !canNativeShare) return;
    playSwitchDetent();
    try {
      await navigator.share({
        title: 'ArcanaPair — Sealed Compatibility Invitation',
        text: `${created.payload.name} sealed four derived matrix vertices for you to compare privately on ArcanaPair (no birth date shared).`,
        url: created.url,
      });
    } catch {
      // User dismissed share sheet or browser declined cleanly.
    }
  };

  const handleRevoke = (token: string) => {
    revokeInvite(token);
    setHistory(listLocalInvites());
    if (created?.payload.token === token) {
      setCreated(null);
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
        aria-labelledby="invite-panel-title"
      >
        <div className="ap-dialog-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
            <WaxSealSvg
              size={58}
              variant="crimson"
              state={isStamping ? 'stamping' : 'intact'}
              label="Wax sealed private partner invitation"
            />
            <div>
              <h2 id="invite-panel-title" style={{ fontSize: '1.7rem', color: 'var(--ivory)' }}>
                Heirloom Invitation Studio
              </h2>
              <p style={{ fontSize: '0.9rem', marginTop: '0.18rem' }}>
                Stamp a private fragment link carrying only four derived vertices. Your birth date never leaves this device.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ap-icon-close"
            onClick={onClose}
            aria-label="Close invitation studio"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Heirloom Cotton Envelope Preview Band */}
        <div
          style={{
            padding: '0.95rem 1.08rem',
            borderRadius: '10px',
            border: '1px solid rgba(217, 179, 114, 0.34)',
            background:
              'linear-gradient(135deg, rgba(246, 238, 224, 0.08) 0%, rgba(12, 22, 18, 0.92) 55%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.68rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.48rem', fontSize: '0.84rem', color: 'var(--emerald-glow)', fontWeight: 600 }}>
            <Shield size={15} strokeWidth={1.75} />
            <span>4-Vertex Privacy Vault — sealed inside #invite=ap1...</span>
          </div>

          <div className="ap-vertex-seal-row">
            {(['A', 'B', 'C', 'D'] as const).map((vid) => (
              <span key={vid} className="ap-vertex-chip">
                <span>Vertex {vid}</span>
                <strong>{chart.nodes[vid].value}</strong>
              </span>
            ))}
            <span className="ap-vertex-chip is-locked">
              <Lock size={12} strokeWidth={1.9} />
              <span>Birth date stays local</span>
            </span>
          </div>

          <p style={{ fontSize: '0.8rem', lineHeight: 1.48, color: 'var(--ivory-subtle)' }}>
            Everything after <code>#</code> stays strictly in the browser and is never transmitted to any web server.
          </p>
        </div>

        {/* Invitation Form (ZERO native <select>) */}
        <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div className="ap-field">
            <label htmlFor="invite-name-input">Name or initials stamped on the envelope</label>
            <input
              id="invite-name-input"
              type="text"
              maxLength={40}
              className="ap-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="For example, Claire"
            />
          </div>

          <div className="ap-field">
            <span style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--ivory-muted)' }}>
              Seal expiration window
            </span>
            <div className="ap-ttl-group" role="radiogroup" aria-label="Invitation expiration window">
              {TTL_OPTIONS.map((opt) => {
                const active = ttlDays === opt.days;
                return (
                  <button
                    key={opt.days}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={active ? 'ap-ttl-btn is-active' : 'ap-ttl-btn'}
                    onClick={() => {
                      if (!active) playSwitchDetent();
                      setTtlDays(opt.days);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.78rem', alignItems: 'center', paddingTop: '0.15rem' }}>
            <button type="submit" className="ap-btn ap-btn-wax">
              <Stamp size={16} strokeWidth={1.7} />
              {created ? 'Stamp a fresh sealed link' : 'Stamp wax-sealed link'}
            </button>
            <button
              type="button"
              className="ap-link-button"
              style={{ fontSize: '0.88rem' }}
              onClick={() => {
                onClose();
                onSwitchToBothDates();
              }}
            >
              Or compare two dates right here
            </button>
          </div>
        </form>

        {/* Generated Fragment Link Output */}
        {created && (
          <div key={shimmerNonce} className="ap-sealed-link-box is-fresh">
            <label
              htmlFor="generated-invite-url"
              style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gold-bright)' }}
            >
              Private invitation sealed (expires {formatDateShort(created.payload.expiresAt)})
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <input
                id="generated-invite-url"
                type="text"
                readOnly
                className="ap-input"
                value={created.url}
                onFocus={(e) => e.currentTarget.select()}
                style={{ fontSize: '0.83rem', flex: '1 1 200px', minWidth: 0 }}
              />
              <button
                type="button"
                className={copied ? 'ap-btn ap-btn-wax' : 'ap-btn ap-btn-brass'}
                onClick={handleCopy}
                style={{ whiteSpace: 'nowrap', flexShrink: 0, minHeight: '42px' }}
              >
                {copied ? <Check size={16} strokeWidth={2} /> : <Copy size={16} strokeWidth={1.7} />}
                {copied ? 'Sealed & Copied' : 'Copy link'}
              </button>
              {canNativeShare && (
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  onClick={handleNativeShare}
                  style={{ whiteSpace: 'nowrap', flexShrink: 0, minHeight: '42px' }}
                >
                  <Share2 size={16} strokeWidth={1.7} />
                  Share
                </button>
              )}
            </div>
            <p style={{ fontSize: '0.81rem' }}>
              When your partner opens this link, they break the wax seal, enter their own birth date, and reveal your merged Pair Orrery locally.
            </p>
          </div>
        )}

        {/* Local Revocation Ledger */}
        {history.length > 0 && (
          <div style={{ borderTop: '1px solid var(--gold-hairline)', paddingTop: '0.95rem' }}>
            <h3 style={{ fontSize: '1.08rem', color: 'var(--ivory)', marginBottom: '0.45rem' }}>
              Invitations sealed in this browser
            </h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {history.slice(0, 5).map((item) => {
                const expired = Date.now() > item.expiresAt;
                return (
                  <li
                    key={item.token}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.52rem 0',
                      borderBottom: '1px solid rgba(217, 179, 114, 0.14)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ color: 'var(--ivory)' }}>{item.name}</strong>
                      <span
                        className="tabular"
                        style={{ color: 'var(--ivory-subtle)', display: 'block', fontSize: '0.79rem' }}
                      >
                        {item.revoked
                          ? 'Revoked on this device'
                          : expired
                            ? `Expired ${formatDateShort(item.expiresAt)}`
                            : `Active until ${formatDateShort(item.expiresAt)}`}
                      </span>
                    </div>
                    {!item.revoked && !expired && (
                      <button
                        type="button"
                        className="ap-btn ap-btn-sm ap-btn-quiet"
                        onClick={() => handleRevoke(item.token)}
                        aria-label={`Revoke invitation for ${item.name}`}
                      >
                        <Trash2 size={14} strokeWidth={1.6} />
                        Revoke
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
