import { useEffect } from 'react';
import '../styles/monograph-sheet.css';
import { ShieldCheck } from 'lucide-react';
import { getCheckoutConfig } from '../lib/checkout';
import { ArcanaSigil } from '../components/ArcanaSigils';

export function LegalPage() {
  const config = getCheckoutConfig();
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let cancelled = false;
    let userScrolled = false;
    const markUserScroll = () => {
      userScrolled = true;
    };
    const scrollToHash = (instant = false) => {
      if (cancelled) return;
      const id = window.location.hash.replace(/^#/, '');
      if (!id) return;
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: instant ? 'instant' : 'smooth', block: 'start' });
    };
    const alignIfIdle = () => {
      if (!userScrolled) scrollToHash(true);
    };
    scrollToHash(true);
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(alignIfIdle);
    });
    void document.fonts?.ready.then(alignIfIdle);
    if (document.readyState !== 'complete') {
      window.addEventListener('load', alignIfIdle, { once: true });
    }
    const onHashChange = () => {
      userScrolled = false;
      scrollToHash(false);
    };
    window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
    window.addEventListener('hashchange', onHashChange);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener('load', alignIfIdle);
      window.removeEventListener('wheel', markUserScroll);
      window.removeEventListener('touchstart', markUserScroll);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  return (
    <div className="ap-page-stage">
      <div className="ap-narrow">
        <article className="ap-v3-folio-card">
          <header style={{ borderBottom: '1px solid rgba(217, 179, 114, 0.3)', paddingBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="ap-drawer-sigil" aria-hidden="true">
                <ArcanaSigil number={5} size={36} tone="brass" decorative />
              </div>
              <div>
                <span className="ap-act-eyebrow" style={{ marginBottom: '0.24rem' }}>
                  Disclosures &amp; safeguards
                </span>
                <h1 style={{ color: 'var(--ivory)' }}>Policies and notices</h1>
                <p style={{ marginTop: '0.45rem', fontSize: '0.98rem', color: 'var(--ivory-muted)', maxWidth: '58ch' }}>
                  Plain-language disclosures governing cultural numerology content, local browser Vault privacy, one-time digital monograph orders, and our 7-day refund policy.
                </p>
              </div>
            </div>

            <nav
              aria-label="Policy sections"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.6rem 1.45rem',
                marginTop: '1.25rem',
                fontSize: '0.92rem',
                fontWeight: 500,
                color: 'var(--gold-bright)',
              }}
            >
              <a href="#disclaimer">Disclaimer</a>
              <a href="#privacy">Privacy &amp; Local Vault</a>
              <a href="#terms">Terms &amp; Pricing</a>
              <a href="#refunds">7-Day Refund Policy</a>
            </nav>
          </header>

          <section id="disclaimer" className="ap-v3-folio-section ap-reading-block" style={{ scrollMarginTop: '92px' }}>
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>
              Cultural numerology and self-reflection disclaimer
            </h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              ArcanaPair is a cultural numerology and self-reflection atelier inspired by 22 Arcana arithmetic. All readings, karmic tail guides, Child Matrix play prompts, 64-point age cycles, 2026 / 2027 Personal Year essays, symbolic reflection centers, and compatibility cues are original symbolic commentary meant to prompt personal journaling and thoughtful conversation.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Content on ArcanaPair does not predict future events and is not medical, pediatric, educational, psychological, mental-health, relationship-crisis, legal, tax, or financial advice. Do not rely on a numerology chart to make clinical, legal, safety, or financial decisions. If you are experiencing distress or an unsafe relationship, please contact qualified local support services.
            </p>
          </section>

          <section id="privacy" className="ap-v3-folio-section ap-reading-block" style={{ scrollMarginTop: '92px' }}>
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>Privacy policy &amp; Local Vault rights</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>No server storage of birth dates.</strong> All 39-node Rule v1.1 calculations, arithmetic traces, SVG exports, and PNG poster renders execute directly inside your browser. ArcanaPair does not transmit or save raw birth dates on a remote server or database.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Optional Soul-Mirror dossier.</strong> The free preview runs locally. When you compose a dossier, ArcanaPair receives derived Arcana numbers and tail codes, the relationship lens and target year. We do not include names or raw birth dates in this request. If configured, an external AI provider processes these details to write the report. Our endpoint temporarily counts requests by IP address in memory to limit traffic.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Saved Charts Local Vault &amp; Clear-All rights.</strong> Charts you choose to save are stored exclusively inside your own browser&apos;s <code>localStorage</code> under key <code>arcanapair_vault_v1</code> (up to 50 records), alongside optional 21-day workbook checkmarks. You may export a JSON backup or delete individual entries or Clear All records at any moment inside the Saved Charts Drawer, or by clearing browser site storage.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Optional language suggestions.</strong> If you opt in using the home page footer, local storage remembers your permission and when to hide suggestions, not which language you chose. Switching languages hides suggestions for 180 days. Dismissing a suggestion hides them until you uncheck the box or clear site data. This choice is separate from analytics.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Wax-sealed partner invite links.</strong> Stamped partner links encode four reduced corner values (<span className="tabular">A, B, C, D</span>), an optional display name, and an expiry timestamp after the <code>#</code> URL fragment, which browsers never send in HTTP requests to servers.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Payment processing.</strong> During checkout this tab keeps a temporary copy of the selected chart fields in session storage for up to two hours. You can clear it from the report. A first-party cookie links your purchase to this browser. Keep your receipt if you change devices or clear site data. Waffo processes the payment details. ArcanaPair never sees or stores card numbers.
            </p>
          </section>

          <section id="terms" className="ap-v3-folio-section ap-reading-block" style={{ scrollMarginTop: '92px' }}>
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>Terms of service &amp; transparent one-time pricing</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              You may use the free ArcanaPair calculators, 26 Karmic Tails archive, 22 Arcana library, Child Matrix tool, vector SVG export, and poster studio for personal, non-commercial reflection. Every paid digital edition is a <strong style={{ color: 'var(--ivory)' }}>one-time purchase that never auto-renews</strong>:
            </p>
            <ul style={{ marginTop: '0.6rem', paddingLeft: '1.25rem', color: 'var(--ivory-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <li><strong style={{ color: 'var(--ivory)' }}>Personal Folio — $9.99 one-time:</strong> Complete 12-chapter personal monograph &amp; printable A4 PDF.</li>
              <li><strong style={{ color: 'var(--ivory)' }}>Couples Edition — $19.99 one-time:</strong> Includes 2 Personal Folios + Shared Reading, merged Compatibility Monograph &amp; repair scripts.</li>
              <li><strong style={{ color: 'var(--ivory)' }}>Family &amp; Circle 5-Chart Pass — $29.99 one-time:</strong> Personal, Couples, and Child Matrix Folios for up to 5 charts in your local Vault plus a printable Gift Keepsake Certificate.</li>
            </ul>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              You agree not to scrape, resell, or redistribute our original monograph prose as a competing commercial product. If these rules are broken, we may suspend access to the affected reports or revoke the permission to reuse them. Contact support to request a review. This does not limit statutory consumer rights. Because ArcanaPair runs deterministically under Rule v1.1, repeating the same inputs always produces the exact same numeric result.
            </p>
          </section>

          <section id="refunds" className="ap-v3-folio-section ap-reading-block" style={{ scrollMarginTop: '92px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.58rem', marginBottom: '0.4rem' }}>
              <ShieldCheck size={22} strokeWidth={1.8} color="#6AC2A8" />
              <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>7-day refund policy</h2>
            </div>
            <div className="ap-v3-inlay is-emerald" style={{ marginTop: '0.75rem' }}>
              <p style={{ color: 'var(--ivory)', fontSize: '0.96rem' }}>
                Every paid digital edition is backed by a straightforward <strong>7-day refund policy</strong>. If a report does not meet your expectations for any reason, write to{' '}
                <a href={`mailto:${supportEmail}`} style={{ fontWeight: 600, color: 'var(--gold-bright)' }}>
                  {supportEmail}
                </a>{' '}
                within 7 calendar days of purchase with the email address or order reference used at checkout, and we will issue a full refund to your original payment method.
              </p>
            </div>
            <p style={{ marginTop: '0.8rem', color: 'var(--ivory-muted)' }}>
              To inspect the exact prose quality, print pagination, and 39-node mathematical appendix before ordering, you can read the complete unedited{' '}
              <a href="/sample-report" style={{ color: 'var(--gold-bright)' }}>
                sample monograph
              </a>{' '}
              at any time without payment.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
