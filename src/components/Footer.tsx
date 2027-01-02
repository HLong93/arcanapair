import { memo } from 'react';
import { getCheckoutConfig, SKU_CATALOG } from '../lib/checkout';
import { BrandMark, type AppRoute } from './Header';
import { useFunnel } from './useFunnel';
import { FooterLanguages } from './LanguageLinks';
import { emitPricingViewOnce, emitSampleOpenOnce } from '../lib/pricingMicroscope';

export interface FooterProps {
  onNavigate: (path: AppRoute | `${AppRoute}#${string}`) => void;
  isHome?: boolean;
}

function FooterImpl({ onNavigate, isHome = false }: FooterProps) {
  const measure = useFunnel('page');
  const config = getCheckoutConfig();
  const supportEmail = config.supportEmail || 'hello@arcanapair.com';

  const go = (event: React.MouseEvent<HTMLAnchorElement>, path: AppRoute, hash?: string) => {
    event.preventDefault();
    onNavigate(hash ? `${path}#${hash}` : path);
  };

  return (
    <footer className="ap-footer no-print">
      <div className="ap-shell">
        <section id="pricing" aria-labelledby="folio-pricing" style={{marginBottom:'2rem'}}>
          <h2 className="ap-footer-heading" id="folio-pricing">Digital report pricing</h2>
          <ul className="ap-footer-links" style={{display:'flex',flexWrap:'wrap',gap:'0.75rem 2rem'}}>
            {(['personal', 'couples', 'family'] as const).map(sku => (
              <li key={sku}>
                {sku[0].toUpperCase() + sku.slice(1)}{' '}
                <strong className="tabular">{SKU_CATALOG[sku].formattedPrice}</strong>
              </li>
            ))}
          </ul>
          <p>One-time prices in USD. No account required to buy; restore anytime with your recovery code, backup email link, or Google.
            {' '}<a href="/pricing/" onClick={e => {
              emitPricingViewOnce({ surface: 'footer_pricing', source: 'footer_pricing' });
              go(e, '/pricing/');
            }}>Compare editions</a>
            {' / '}<a href="/sample-report" onClick={e => {
              emitSampleOpenOnce({ surface: 'footer_pricing', source: 'footer_pricing' });
              go(e, '/sample-report');
            }}>See a sample report</a>
            {' / '}<a href="/legal#refunds" onClick={e => go(e, '/legal', 'refunds')}>Refund policy</a>
          </p>
        </section>
        <div className="ap-footer-grid ap-footer-grid-4">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', maxWidth: '46ch' }}>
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
              Cultural numerology and self-reflection atelier built on the 39-node 22 Arcana Destiny Matrix.
              Every Rule v1.1 reduction and Saved Vault entry stays strictly inside your browser. Wax-sealed
              partner links share only four derived vertices inside the URL fragment.
            </p>
            <p style={{ fontSize: '0.84rem' }}>
              Support and 7-day refund requests:{' '}
              <a href={`mailto:${supportEmail}`} style={{ color: 'var(--gold-bright)' }}>
                {supportEmail}
              </a>
            </p>
          </div>

          <div>
            <h3 className="ap-footer-heading">Calculators</h3>
            <ul className="ap-footer-links">
              <li>
                <a href="/" onClick={(e) => go(e, '/')}>
                  Celestial Orrery
                </a>
              </li>
              <li>
                <a href="/2027-forecast/" onClick={(e) => go(e, '/2027-forecast/')}>
                  2027 Personal Year Card
                </a>
              </li>
              <li>
                <a href="/compatibility" onClick={(e) => go(e, '/compatibility')}>
                  Couples Compatibility
                </a>
              </li>
              <li>
                <a href="/karmic-tail" onClick={(e) => go(e, '/karmic-tail')}>
                  Karmic Tail Calculator
                </a>
              </li>
              <li>
                <a href="/destiny-matrix-money-line-calculator/" onClick={(e) => go(e, '/destiny-matrix-money-line-calculator/')}>
                  Money Line Calculator
                </a>
              </li>
              <li>
                <a href="/destiny-matrix-love-line-calculator/" onClick={(e) => go(e, '/destiny-matrix-love-line-calculator/')}>
                  Love Line Calculator
                </a>
              </li>
              <li>
                <a href="/child-matrix" onClick={(e) => go(e, '/child-matrix')}>
                  Child Matrix
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="ap-footer-heading">Library &amp; Folios</h3>
            <ul className="ap-footer-links">
              <li><a href="/pricing/" onClick={event => {
                if (event.isTrusted) measure('nav_pricing_click');
                emitPricingViewOnce({ surface: 'footer_pricing', source: 'footer_pricing' });
                go(event, '/pricing/');
              }}>Report pricing</a></li>
              <li><a href="/for-couples/" onClick={e => go(e, '/for-couples/')}>For couples</a></li>
              <li><a href="/vs-costar/" onClick={(e) => go(e, '/vs-costar/')}>ArcanaPair vs Co-Star</a></li>
              <li><a href="/destiny-matrix-vs-four-pillars/" onClick={(e) => go(e, '/destiny-matrix-vs-four-pillars/')}>Destiny Matrix vs Four Pillars</a></li>
              <li><a href="/matrix-destiny-alternative/" onClick={(e) => go(e, '/matrix-destiny-alternative/')}>Matrix-Destiny Alternative</a></li>
              <li><a href="/vs-thematrixofdestiny/" onClick={(e) => go(e, '/vs-thematrixofdestiny/')}>ArcanaPair vs TheMatrixOfDestiny</a></li>
              <li><a href="/widgets/daily-arcana">Embed a Daily Arcana card</a></li>
              <li>
                <a href="/arcana" onClick={(e) => go(e, '/arcana')}>
                  22 Major Arcana
                </a>
              </li>
              <li>
                <a href="/sample-report" onClick={(e) => {
                  emitSampleOpenOnce({ surface: 'footer_pricing', source: 'footer_pricing' });
                  go(e, '/sample-report');
                }}>
                  Sample Monograph Folio
                </a>
              </li>
              <li>
                <a href="/methodology" onClick={(e) => go(e, '/methodology')}>
                  Rule v1.1 Methodology
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="ap-footer-heading">Help &amp; policies</h3>
            <ul className="ap-footer-links">
              <li><a href="/help/" onClick={e => go(e, '/help/')}>Help Center</a></li>
              <li>
                <a href="/legal#disclaimer" onClick={(e) => go(e, '/legal', 'disclaimer')}>
                  Reflection Disclaimer
                </a>
              </li>
              <li>
                <a href="/legal#privacy" onClick={(e) => go(e, '/legal', 'privacy')}>
                  Privacy &amp; Local Vault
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

        {isHome && <FooterLanguages current="en" />}
        <div className="ap-footer-base">
          <span>
            Cultural numerology for reflection only. Not medical, legal, financial, or relationship-crisis advice.
          </span>
          <span className="tabular">© {new Date().getFullYear()} ArcanaPair — Rule v1.1</span>
        </div>
      </div>
    </footer>
  );
}

export const Footer = memo(FooterImpl);
