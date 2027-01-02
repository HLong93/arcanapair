import { type FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Gift, KeyRound, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { checkout, claimRecovery, refreshBilling, requestRecoveryEmail, useBilling } from '../billing';
import { PRICING_COMPARISON_ROWS, PRICING_FAQ, PRICING_PATH, PRICING_SAMPLE_HIGHLIGHTS } from '../data/pricing';
import { getCheckoutConfig, SKU_CATALOG } from '../lib/checkout';
import type { FolioDraft } from '../lib/folio';
import { saveDraft } from '../lib/handoff';
import {
  emitCheckoutClick,
  emitPricingViewOnce,
  emitSampleOpenOnce,
} from '../lib/pricingMicroscope';
import type { AppRoute } from '../lib/routes';
import { SAMPLE_PAIR } from '../lib/dateFields';
import type { CheckoutSku } from '../types/matrix';
import { ArcanaSigil } from '../components/ArcanaSigils';
import { PricingExitSurvey } from '../components/PricingExitSurvey';
import { UnlockTrust } from '../components/UnlockTrust';
import { WaxSealSvg } from '../components/WaxSealSvg';
import '../styles/home-vitrine.css';
import '../styles/pricing-page.css';

export interface PricingPageProps {
  onNavigate?: (path: AppRoute | `${AppRoute}#${string}`) => void;
  onOpenCheckout?: (sku: CheckoutSku, label: string, draft: FolioDraft) => void;
}

const EDITION_ORDER: readonly CheckoutSku[] = ['personal', 'couples', 'family'];
const EMAIL_CHECK_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function defaultDraftForSku(sku: CheckoutSku): FolioDraft {
  return {
    dateA: { ...SAMPLE_PAIR.dateA },
    dateB: sku === 'personal' ? undefined : { ...SAMPLE_PAIR.dateB! },
    view: sku === 'personal' ? 'personal' : 'couples',
    confirmedA: false,
    confirmedB: false,
  };
}

export function PricingPage({ onNavigate, onOpenCheckout }: PricingPageProps) {
  const billing = useBilling();
  const supportEmail = getCheckoutConfig().supportEmail || 'hello@arcanapair.com';
  const [cardEmails, setCardEmails] = useState<Record<CheckoutSku, string>>({
    personal: '',
    couples: '',
    family: '',
  });
  const [cardErrors, setCardErrors] = useState<Partial<Record<CheckoutSku, string>>>({});
  const [restoreCode, setRestoreCode] = useState('');
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [restoreResult, setRestoreResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [backupEmail, setBackupEmail] = useState('');
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupResult, setBackupResult] = useState<{ ok: boolean; code?: string; message: string } | null>(null);

  useEffect(() => {
    emitPricingViewOnce({ surface: 'pricing_page', source: 'pricing_page' });
  }, []);

  const hasAnyAccess = billing.access.length > 0;

  const go = (event: React.MouseEvent<HTMLAnchorElement>, path: AppRoute, hash?: string) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(hash ? `${path}#${hash}` : path);
  };

  const handleSampleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    emitSampleOpenOnce({ surface: 'pricing_page', source: 'pricing_page' });
    go(event, '/sample-report');
  };

  const handleBuy = (sku: CheckoutSku) => {
    const trimmedEmail = cardEmails[sku].trim();
    if (trimmedEmail && !EMAIL_CHECK_RE.test(trimmedEmail)) {
      setCardErrors((prev) => ({
        ...prev,
        [sku]: 'Enter a valid backup email, or leave it blank to pay immediately.',
      }));
      return;
    }
    setCardErrors((prev) => ({ ...prev, [sku]: undefined }));

    const item = SKU_CATALOG[sku];
    if (billing.products.includes(sku)) {
      emitCheckoutClick({
        sku,
        surface: 'pricing_page',
        source: 'pricing_page',
        provider: 'waffo',
      });
      void checkout(sku, {
        saveDraft: () => saveDraft(defaultDraftForSku(sku)),
        email: trimmedEmail || undefined,
        surface: 'pricing_page',
        source: 'pricing_page',
      });
      return;
    }

    if (onOpenCheckout) {
      onOpenCheckout(sku, `${item.title} — confirm birth dates in folio`, defaultDraftForSku(sku));
    } else if (typeof window !== 'undefined') {
      window.location.assign('/#act-editions');
    }
  };

  const handleRestoreSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = restoreCode.trim().toUpperCase();
    if (!cleaned || restoreBusy) return;
    setRestoreBusy(true);
    setRestoreResult(null);
    const res = await claimRecovery({ code: cleaned });
    setRestoreBusy(false);
    if (!res.ok) {
      setRestoreResult({
        ok: false,
        message: 'Could not verify that recovery code. Check the AP-XXXX-XXXX-XXXX format or use your email link.',
      });
      return;
    }
    setRestoreCode('');
    setRestoreResult({
      ok: true,
      message: 'Purchase restored in this browser. Your unlocked editions are ready to open.',
    });
  };

  const handleBackupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = backupEmail.trim();
    if (!cleaned || backupBusy) return;
    setBackupBusy(true);
    setBackupResult(null);
    const res = await requestRecoveryEmail(cleaned);
    setBackupBusy(false);
    if (!res.ok) {
      setBackupResult({
        ok: false,
        message: res.error === 'invalid_email'
          ? 'Enter a valid email address.'
          : 'Could not create a backup link right now. Please try again.',
      });
      return;
    }
    setBackupEmail('');
    setBackupResult({
      ok: true,
      code: res.code,
      message: res.emailed
        ? 'Recovery link sent to your email. Save this backup code too:'
        : 'Backup code created (save it now — email delivery is currently unavailable):',
    });
  };

  return (
    <div className="ap-pricing-page">
      <div className="ap-editorial-shell">
        <header className="ap-pricing-hero">
          <span className="ap-act-eyebrow">Transparent one-time pricing</span>
          <h1>ArcanaPair Pricing — One-Time Digital Editions</h1>
          <p className="ap-pricing-lead">
            The 39-node Destiny Matrix calculator, Couples Compatibility overview, Karmic Tail lookup,
            and 2027 Personal Year Card remain free forever. Choose an optional written edition below
            when you want complete chapters and a print-ready A4 PDF — with no subscription and no
            account required before checkout.
          </p>

          <ul className="ap-pricing-trust-bar" aria-label="Purchase guarantees">
            <li className="ap-pricing-trust-pill"><ShieldCheck size={14} strokeWidth={1.8} /> Pay Once, Keep Forever</li>
            <li className="ap-pricing-trust-pill"><Check size={14} strokeWidth={1.8} /> No Subscription</li>
            <li className="ap-pricing-trust-pill"><RefreshCw size={14} strokeWidth={1.8} /> 7-Day Full Refund</li>
            <li className="ap-pricing-trust-pill"><KeyRound size={14} strokeWidth={1.8} /> Zero Signup Required</li>
            <li className="ap-pricing-trust-pill"><Lock size={14} strokeWidth={1.8} /> Birth Dates Stay on Your Device</li>
          </ul>

          <p className="ap-pricing-disclaimer">
            <strong>For symbolic reflection only.</strong> ArcanaPair editions are cultural numerology
            and journaling guides built from open Rule v1.1 arithmetic. They are not predictive,
            medical, legal, financial, or relationship-crisis advice.
          </p>
        </header>

        <section aria-label="One-time edition plans">
          <div className="ap-pricing-grid">
            {EDITION_ORDER.map((sku) => {
              const item = SKU_CATALOG[sku];
              const isCouples = sku === 'couples';
              const isFamily = sku === 'family';
              const isUnlocked = billing.access.includes(sku);
              const isReady = billing.products.includes(sku);
              const emailInputId = `pricing-backup-email-${sku}`;
              return (
                <article
                  key={sku}
                  className={
                    isCouples
                      ? 'ap-edition-slab ap-edition-obsidian ap-pricing-card ap-pricing-card-featured'
                      : sku === 'personal'
                        ? 'ap-edition-slab ap-edition-ivory ap-pricing-card ap-pricing-card-light'
                        : 'ap-edition-slab ap-edition-obsidian ap-pricing-card'
                  }
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    <div className="ap-pricing-card-head">
                      <div>
                        {item.badge && (
                          <span className="ap-edition-badge-crimson" style={{ marginBottom: '0.35rem', display: 'inline-block' }}>
                            {item.badge}
                          </span>
                        )}
                        <h2>{item.title}</h2>
                      </div>
                      {isCouples ? (
                        <WaxSealSvg size={44} variant="crimson" monogram="II" />
                      ) : isFamily ? (
                        <WaxSealSvg size={44} variant="copper" monogram="V" />
                      ) : (
                        <div className="ap-pricing-sigil-cartouche" aria-hidden="true">
                          <ArcanaSigil number={4} size={26} tone="copper" decorative />
                        </div>
                      )}
                    </div>

                    <div className="ap-pricing-price-block">
                      <strong className="ap-pricing-amount">{item.formattedPrice}</strong>
                      <span className="ap-pricing-billing-note">{item.billingNote}</span>
                      {item.valueNote && (
                        <span className="ap-edition-value-note" style={{ alignSelf: 'flex-start', marginTop: '0.2rem' }}>
                          {item.valueNote}
                        </span>
                      )}
                    </div>

                    <p className="ap-pricing-card-summary">
                      {item.summary}
                    </p>

                    <ul className="ap-edition-list" style={{ margin: 0 }}>
                      {item.includes.map((line) => (
                        <li key={line}>
                          <Check size={16} strokeWidth={1.9} color={sku === 'personal' ? '#204A3F' : '#6AC2A8'} style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="ap-pricing-card-actions">
                    {!isUnlocked && (
                      <div className="ap-pricing-email-field">
                        <label htmlFor={emailInputId}>Optional backup email (not required to pay)</label>
                        <input
                          id={emailInputId}
                          type="email"
                          autoComplete="email"
                          data-clarity-mask="true"
                          placeholder="Leave blank, or you@example.com"
                          value={cardEmails[sku]}
                          onChange={(event) => {
                            const val = event.target.value;
                            setCardEmails((prev) => ({ ...prev, [sku]: val }));
                            if (cardErrors[sku]) {
                              setCardErrors((prev) => ({ ...prev, [sku]: undefined }));
                            }
                          }}
                        />
                        {cardErrors[sku] && (
                          <p role="alert" className="ap-pricing-field-error">
                            {cardErrors[sku]}
                          </p>
                        )}
                      </div>
                    )}

                    {isUnlocked ? (
                      <a
                        href={sku === 'couples' ? '/compatibility' : sku === 'family' ? '/child-matrix' : '/'}
                        className={sku === 'personal' ? 'ap-btn ap-btn-ink' : 'ap-btn ap-btn-brass'}
                        style={{ width: '100%', minHeight: '48px', textAlign: 'center' }}
                      >
                        Unlocked — Open your chart
                      </a>
                    ) : billing.returning ? (
                      <button
                        type="button"
                        className={sku === 'personal' ? 'ap-btn ap-btn-ink' : 'ap-btn ap-btn-wax'}
                        style={{ width: '100%', minHeight: '48px' }}
                        onClick={refreshBilling}
                      >
                        Check pending payment
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={billing.opening && isReady}
                        className={sku === 'personal' ? 'ap-btn ap-btn-ink' : isFamily ? 'ap-btn ap-btn-gold' : 'ap-btn ap-btn-wax'}
                        style={{ width: '100%', minHeight: '48px' }}
                        onClick={() => handleBuy(sku)}
                      >
                        {billing.opening && isReady
                          ? 'Opening secure Waffo checkout…'
                          : isFamily
                            ? `Unlock Family Pass — ${item.formattedPrice}`
                            : `Buy ${item.title} — ${item.formattedPrice}`}
                      </button>
                    )}

                    {!isUnlocked && (
                      <UnlockTrust />
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="restore" className="ap-pricing-restore-box" aria-labelledby="restore-heading">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Gift size={18} strokeWidth={1.8} color="#F2D9A2" aria-hidden="true" />
            <h2 id="restore-heading" style={{ margin: 0, fontSize: '1.35rem', color: 'var(--ivory)' }}>
              Restore a Past Purchase or Save a Backup Code
            </h2>
          </div>

          <div className="ap-pricing-restore-grid">
            <div>
              <p style={{ margin: 0, color: 'var(--ivory-muted)', fontSize: '0.92rem', lineHeight: 1.56 }}>
                Already bought an edition without signing in? Enter your{' '}
                <strong style={{ color: 'var(--ivory)' }}>AP-XXXX-XXXX-XXXX</strong> recovery code, or
                click the private recovery link from your email to restore access in this browser.
              </p>
              <form className="ap-pricing-inline-form" onSubmit={handleRestoreSubmit}>
                <label htmlFor="pricing-restore-code" className="skip-link">
                  Recovery code
                </label>
                <input
                  id="pricing-restore-code"
                  type="text"
                  autoComplete="off"
                  data-clarity-mask="true"
                  placeholder="AP-XXXX-XXXX-XXXX"
                  value={restoreCode}
                  onChange={(e) => setRestoreCode(e.target.value)}
                />
                <button type="submit" className="ap-btn ap-btn-brass" disabled={restoreBusy}>
                  {restoreBusy ? 'Checking…' : 'Restore Access'}
                </button>
              </form>
              {restoreResult && (
                <p
                  role="status"
                  style={{
                    margin: '0.6rem 0 0',
                    fontSize: '0.86rem',
                    color: restoreResult.ok ? 'var(--emerald-glow)' : '#F6B89D',
                  }}
                >
                  {restoreResult.message}
                </p>
              )}
              <p style={{ margin: '0.75rem 0 0', fontSize: '0.84rem', color: 'var(--ivory-subtle)' }}>
                Signed in with Google before?{' '}
                <a href="/api/pay/account" style={{ color: 'var(--gold-bright)', textDecoration: 'underline' }}>
                  Restore with Google
                </a>
              </p>
            </div>

            <div>
              {hasAnyAccess ? (
                <>
                  <p style={{ margin: 0, color: 'var(--emerald-glow)', fontSize: '0.92rem', fontWeight: 600 }}>
                    Active in this browser: {billing.access.join(', ')}
                  </p>
                  <p style={{ margin: '0.35rem 0 0', color: 'var(--ivory-muted)', fontSize: '0.86rem', lineHeight: 1.5 }}>
                    Save a cross-device recovery link and backup code to your email anytime.
                  </p>
                  <form className="ap-pricing-inline-form" onSubmit={handleBackupSubmit}>
                    <label htmlFor="pricing-active-backup-email" className="skip-link">
                      Backup email address
                    </label>
                    <input
                      id="pricing-active-backup-email"
                      type="email"
                      required
                      data-clarity-mask="true"
                      placeholder="you@example.com"
                      value={backupEmail}
                      onChange={(e) => setBackupEmail(e.target.value)}
                    />
                    <button type="submit" className="ap-btn ap-btn-brass" disabled={backupBusy}>
                      {backupBusy ? 'Saving…' : 'Email Backup Code'}
                    </button>
                  </form>
                  {backupResult && (
                    <div role="status" style={{ marginTop: '0.55rem' }}>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.84rem',
                          color: backupResult.ok ? 'var(--emerald-glow)' : '#F6B89D',
                        }}
                      >
                        {backupResult.message}
                      </p>
                      {backupResult.code && <code className="ap-pricing-code-pill">{backupResult.code}</code>}
                    </div>
                  )}
                </>
              ) : (
                <p style={{ margin: 0, color: 'var(--ivory-muted)', fontSize: '0.88rem', lineHeight: 1.58 }}>
                  Need help locating an earlier order or requesting a 7-day refund? Write to{' '}
                  <a href={`mailto:${supportEmail}`} style={{ color: 'var(--gold-bright)' }}>
                    {supportEmail}
                  </a>{' '}
                  with your Waffo receipt reference and we will help you right away.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="ap-pricing-section" aria-labelledby="compare-heading">
          <h2 id="compare-heading">Free Calculators vs One-Time Written Editions</h2>
          <p style={{ margin: 0, color: 'var(--ivory-muted)', fontSize: '0.94rem', lineHeight: 1.6 }}>
            Every core number and verification formula stays free without sign-in. Paid editions unlock
            long-form written synthesis, conflict repair dialogue prompts, and printable A4 PDF layouts.
          </p>
          <div className="ap-pricing-table-wrap">
            <table className="ap-pricing-table">
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">Free Forever</th>
                  <th scope="col">Personal ($9.99)</th>
                  <th scope="col">Couples ($19.99)</th>
                  <th scope="col">Family ($29.99)</th>
                </tr>
              </thead>
              <tbody>
                {PRICING_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td>{row.feature}</td>
                    <td>{row.free}</td>
                    <td>{row.personal}</td>
                    <td>{row.couples}</td>
                    <td>{row.family}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav className="ap-pricing-tool-links" aria-label="Free calculator links">
            <a href="/" onClick={(e) => go(e, '/')}>Destiny Matrix Orrery</a>
            <a href="/compatibility" onClick={(e) => go(e, '/compatibility')}>Couples Compatibility</a>
            <a href="/karmic-tail" onClick={(e) => go(e, '/karmic-tail')}>Karmic Tail Calculator</a>
            <a href="/2027-forecast/" onClick={(e) => go(e, '/2027-forecast/')}>2027 Year Card</a>
            <a href="/destiny-matrix-money-line-calculator/" onClick={(e) => go(e, '/destiny-matrix-money-line-calculator/')}>Money Line Calculator</a>
            <a href="/destiny-matrix-love-line-calculator/" onClick={(e) => go(e, '/destiny-matrix-love-line-calculator/')}>Love Line Calculator</a>
            <a href="/child-matrix" onClick={(e) => go(e, '/child-matrix')}>Child Matrix</a>
          </nav>
        </section>

        <section className="ap-pricing-section" aria-labelledby="sample-preview-heading">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.75rem' }}>
            <h2 id="sample-preview-heading">Preview Before You Buy</h2>
            <a href="/sample-report" className="ap-hairline-link" onClick={handleSampleClick}>
              Open complete unedited sample report
              <ArrowUpRight size={15} strokeWidth={1.7} />
            </a>
          </div>
          <p style={{ margin: 0, color: 'var(--ivory-muted)', fontSize: '0.94rem', lineHeight: 1.6 }}>
            Inspect real writing depth, chapter structure, and Rule v1.1 formula transparency before
            paying a single dollar.
          </p>
          <div className="ap-pricing-sample-grid">
            {PRICING_SAMPLE_HIGHLIGHTS.map((item) => (
              <article key={item.title} className="ap-pricing-sample-card">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ap-pricing-section" aria-labelledby="pricing-faq-heading">
          <h2 id="pricing-faq-heading">Pricing, Privacy &amp; Refund FAQ</h2>
          <div className="ap-pricing-faq-list">
            {PRICING_FAQ.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="ap-pricing-disclaimer" style={{ marginTop: '2rem' }}>
          For symbolic reflection only. Cultural numerology digital editions created for personal
          reflection and conversation — not predictive, medical, legal, financial, or crisis advice.
          Read our full <a href="/legal#refunds" onClick={(e) => go(e, '/legal', 'refunds')} style={{ color: 'var(--gold-bright)', textDecoration: 'underline' }}>7-day refund policy</a>
          {' and '}
          <a href="/legal#privacy" onClick={(e) => go(e, '/legal', 'privacy')} style={{ color: 'var(--gold-bright)', textDecoration: 'underline' }}>privacy commitments</a>.
        </p>
      </div>

      <PricingExitSurvey
        surface="pricing_page"
        path={PRICING_PATH}
        source="exit_bubble"
        armed={!hasAnyAccess}
        disabled={hasAnyAccess}
      />
    </div>
  );
}

export default PricingPage;
