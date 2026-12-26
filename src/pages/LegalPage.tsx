import { ShieldCheck } from 'lucide-react';
import { getCheckoutConfig } from '../lib/checkout';
import { ArcanaSigil } from '../components/ArcanaSigils';

export function LegalPage() {
  const config = getCheckoutConfig();
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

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
                  Plain-language disclosures governing cultural numerology content, local browser privacy, digital monograph orders, and our 7-day refund policy.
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
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Service</a>
              <a href="#refunds">7-Day Refund Policy</a>
            </nav>
          </header>

          <section id="disclaimer" className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>
              Cultural numerology and self-reflection disclaimer
            </h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              ArcanaPair is a cultural numerology and self-reflection tool inspired by 22 Arcana arithmetic. All readings, karmic tail notes, age cycles, symbolic reflection centers, and compatibility cues are original symbolic commentary meant to prompt personal journaling and thoughtful conversation.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Content on ArcanaPair does not predict future events and is not medical, psychological, mental-health, relationship-crisis, legal, tax, or financial advice. Do not rely on a numerology chart to make clinical, legal, safety, or financial decisions. If you are experiencing distress or an unsafe relationship, please contact qualified local support services.
            </p>
          </section>

          <section id="privacy" className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>Privacy policy</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>No server storage of birth dates.</strong> All matrix calculations, arithmetic traces, and archival PNG poster renders execute directly inside your browser. ArcanaPair does not transmit or save raw birth dates on a remote server or database.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Wax-sealed partner invite links.</strong> When you stamp a partner link, the link encodes four reduced corner values (<span className="tabular">A, B, C, D</span>), an optional display name, and an expiry timestamp after the <code>#</code> URL fragment. Browsers do not include the fragment portion in HTTP requests to servers. A local record of invitations you stamped stays in your browser&apos;s <code>localStorage</code> solely so you can revoke links on that device.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Lightweight product events.</strong> Funnel tracking strips birth date, name, email, and token fields before recording anonymous event names locally (or to an optional first-party HTTPS beacon when configured). Clearing your browser storage removes all locally stored invitations, unlocks, and event records.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong style={{ color: 'var(--ivory)' }}>Payment processing.</strong> When live checkout is enabled, payment details are handled directly by the authorized third-party payment processor displayed on the checkout screen. ArcanaPair does not see or store card numbers.
            </p>
          </section>

          <section id="terms" className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.7rem' }}>Terms of service</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              You may use the free ArcanaPair calculator, formula inspector, and 9:16 poster studio for personal, non-commercial reflection. Paid digital editions (Personal Folio at <span className="tabular" style={{ color: 'var(--ivory)' }}>$9.99</span> one-time and Couples Edition at <span className="tabular" style={{ color: 'var(--ivory)' }}>$19.99</span> one-time) grant you a personal license to read, print, and save PDF copies for yourself and your partner.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              You agree not to scrape, resell, or redistribute our original monograph prose as a competing commercial product. Because ArcanaPair runs deterministically under Rule v1.0, repeating the same inputs always produces the exact same numeric result.
            </p>
          </section>

          <section id="refunds" className="ap-v3-folio-section ap-reading-block">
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
              To inspect the exact prose quality, print pagination, and mathematical appendix before ordering, you can read the complete unedited{' '}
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
