import { getCheckoutConfig } from '../lib/checkout';
import { BrandMark, type AppRoute } from './Header';

export interface FooterProps {
  onNavigate: (path: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const config = getCheckoutConfig();
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

  const go = (event: React.MouseEvent<HTMLAnchorElement>, path: AppRoute, hash?: string) => {
    event.preventDefault();
    onNavigate(path);
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  };

  return (
    <footer className="ap-footer no-print">
      <div className="ap-shell">
        <div className="ap-footer-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', maxWidth: '52ch' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
              <BrandMark size={22} />
              <span
                className="font-display"
                style={{ fontSize: '1.38rem', fontWeight: 500, color: 'var(--ivory)' }}
              >
                ArcanaPair
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.62 }}>
              Cultural numerology and self-reflection atelier built on the 22 Arcana Destiny Matrix.
              Every Rule v1.0 reduction executes locally inside your browser. Birth dates never leave
              this device, and wax-sealed partner links carry only four derived vertices inside the URL fragment.
            </p>
            <p style={{ fontSize: '0.84rem' }}>
              Support and 7-day refund requests:{' '}
              <a href={`mailto:${supportEmail}`} style={{ color: 'var(--gold-bright)' }}>
                {supportEmail}
              </a>
            </p>
          </div>

          <div>
            <h3 className="ap-footer-heading">Atelier</h3>
            <ul className="ap-footer-links">
              <li>
                <a href="/" onClick={(e) => go(e, '/')}>
                  Celestial Orrery
                </a>
              </li>
              <li>
                <a href="/sample-report" onClick={(e) => go(e, '/sample-report')}>
                  Sample Monograph Folio
                </a>
              </li>
              <li>
                <a href="/methodology" onClick={(e) => go(e, '/methodology')}>
                  Rule v1.0 Methodology
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="ap-footer-heading">Policies</h3>
            <ul className="ap-footer-links">
              <li>
                <a href="/legal#disclaimer" onClick={(e) => go(e, '/legal', 'disclaimer')}>
                  Reflection Disclaimer
                </a>
              </li>
              <li>
                <a href="/legal#privacy" onClick={(e) => go(e, '/legal', 'privacy')}>
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/legal#terms" onClick={(e) => go(e, '/legal', 'terms')}>
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/legal#refunds" onClick={(e) => go(e, '/legal', 'refunds')}>
                  7-Day Refund Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ap-footer-base">
          <span>
            Cultural numerology for reflection only. Not medical, legal, financial, or relationship-crisis advice.
          </span>
          <span className="tabular">© {new Date().getFullYear()} ArcanaPair — Rule v1.0</span>
        </div>
      </div>
    </footer>
  );
}
