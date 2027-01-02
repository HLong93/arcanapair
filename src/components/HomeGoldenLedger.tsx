import '../styles/home-golden-ledger.css';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import type { CheckoutSku } from '../types/matrix';
import type { AppRoute } from '../lib/routes';
import {
  HOME_ANTI_SUB_STRIP,
  HOME_EDITION_ROWS,
  HOME_FREE_ITEMS,
  HOME_GOLDEN_FAQ,
  HOME_REFLECTION_DISCLAIMER,
  HOME_TOOL_CLUSTER,
} from '../data/homeGoldenCopy';

export interface HomeGoldenLedgerProps {
  onFocusCalculator: () => void;
  onOpenCheckout: (sku: CheckoutSku) => void;
  onNavigate: (path: AppRoute) => void;
}

export function HomeGoldenLedger({
  onFocusCalculator,
  onOpenCheckout,
  onNavigate,
}: HomeGoldenLedgerProps) {
  const handleLink = (href: AppRoute) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="ap-golden-sections no-print">
      <hr className="ap-horizon-rule" />

      {/* Section 2 & 3: What You Get Free + Open Arithmetic & Privacy Proof */}
      <section className="ap-act-section ap-golden-sec" aria-labelledby="home-free-heading">
        <div className="ap-editorial-shell ap-golden-stack">
          <header className="ap-golden-head">
            <h2 id="home-free-heading">Check your whole chart free before paying a cent</h2>
            <p>
              Most Destiny Matrix sites lock half your numbers behind a monthly subscription or hide how they got the result. ArcanaPair computes the full chart in your tab first.
            </p>
          </header>

          <dl className="ap-golden-free-grid">
            {HOME_FREE_ITEMS.map((item) => (
              <div key={item.title} className="ap-golden-free-row">
                <dt>
                  <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                  <span>{item.title}</span>
                </dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>

          <aside className="ap-golden-math-band" aria-labelledby="home-open-math-heading">
            <div className="ap-golden-math-copy">
              <h3 id="home-open-math-heading">Open math you can verify with pencil and paper</h3>
              <p>
                Rule v1.1 reduces any sum above 22 by adding its digits until it lands between 1 and 22 (for example, 23 becomes 5, while 22 stays 22). Every node on ArcanaPair shows its formula on click. Raw birth dates stay inside your browser tab, and even partner invite links transmit only four derived vertex numbers.
              </p>
            </div>
            <a
              href="/methodology"
              className="ap-hairline-link ap-golden-math-link"
              onClick={handleLink('/methodology')}
            >
              Inspect the full Rule v1.1 specification
              <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
            </a>
          </aside>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* Section 4: $9.99 / $19.99 / $29.99 One-Time Comparison Anchor */}
      <section className="ap-act-section ap-golden-sec" aria-labelledby="home-compare-editions-heading">
        <div className="ap-editorial-shell ap-golden-stack">
          <header className="ap-golden-head">
            <h2 id="home-compare-editions-heading">
              Want the full written folio? Pay once, print locally, zero subscriptions.
            </h2>
            <p>
              Every paid edition is a one-time purchase. You open and print your A4 PDF right in your browser after unlock (no waiting on missing emails), backed by a 7-day full refund. All chapters are written as structured prompts for personal reflection only.
            </p>
          </header>

          <ul className="ap-golden-trust-bar" aria-label="One-time purchase guarantees">
            {HOME_ANTI_SUB_STRIP.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="ap-golden-table-wrap">
            <table className="ap-golden-table" aria-label="ArcanaPair free calculator and one-time written editions">
              <thead>
                <tr>
                  <th scope="col">Edition</th>
                  <th scope="col">Price (One-Time)</th>
                  <th scope="col">Best For</th>
                  <th scope="col">Exact Deliverables</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {HOME_EDITION_ROWS.map((row) => (
                  <tr
                    key={row.id}
                    className={row.id === 'couples' ? 'is-featured' : undefined}
                  >
                    <th scope="row" data-col="Edition">
                      <span className="ap-golden-ed-name">{row.edition}</span>
                      {row.badge && <span className="ap-golden-ed-badge">{row.badge}</span>}
                    </th>
                    <td data-col="Price (One-Time)" className="ap-golden-price tabular">
                      {row.priceLabel}
                    </td>
                    <td data-col="Best For">{row.bestFor}</td>
                    <td data-col="Exact Deliverables">{row.deliverables}</td>
                    <td data-col="Action" className="ap-golden-action-cell">
                      {row.id === 'free' ? (
                        <button
                          type="button"
                          className="ap-btn ap-btn-sm ap-btn-brass"
                          onClick={onFocusCalculator}
                        >
                          {row.ctaLabel}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={
                            row.id === 'couples'
                              ? 'ap-btn ap-btn-sm ap-btn-wax'
                              : row.id === 'personal'
                                ? 'ap-btn ap-btn-sm ap-btn-gold'
                                : 'ap-btn ap-btn-sm ap-btn-brass'
                          }
                          onClick={() => onOpenCheckout(row.id as CheckoutSku)}
                        >
                          {row.ctaLabel}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ap-golden-table-foot">
            <p className="ap-golden-specimen-line">
              Want to read a complete unedited layout before buying?{' '}
              <a
                href="/sample-report"
                className="ap-chart-link"
                onClick={handleLink('/sample-report')}
              >
                Inspect the free Sample Monograph Specimen
              </a>
              .
            </p>
            <p className="ap-golden-disclaimer">{HOME_REFLECTION_DISCLAIMER}</p>
          </div>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* Section 5 & 6: Internal Link Hub + High-Intent FAQ (synced 1:1 with FAQPage JSON-LD) */}
      <section className="ap-act-section ap-golden-sec" aria-labelledby="home-cluster-heading">
        <div className="ap-editorial-shell ap-golden-stack">
          <div className="ap-golden-cluster-block">
            <h2 id="home-cluster-heading">Explore specialized calculators &amp; system guides</h2>
            <ul className="ap-golden-cluster-list">
              {HOME_TOOL_CLUSTER.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={handleLink(item.href)}>
                    <span className="ap-golden-cluster-title">
                      <span>{item.label}</span>
                      <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <span className="ap-golden-cluster-note">{item.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ap-golden-faq-grid" aria-labelledby="home-faq-heading">
            <div className="ap-golden-faq-intro">
              <h2 id="home-faq-heading">Common questions about Destiny Matrix charts</h2>
              <p>
                Straight answers on Rule v1.1 arithmetic differences, birth-time privacy, one-time pricing, and symbolic boundaries.
              </p>
            </div>
            <div className="ap-golden-faq-list">
              {HOME_GOLDEN_FAQ.map(({ q, a }) => (
                <details key={q} className="ap-golden-faq-item">
                  <summary>
                    <span>{q}</span>
                    <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
