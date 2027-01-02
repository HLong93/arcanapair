import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import '../styles/costar-comparison.css';
import '../styles/four-pillars-comparison.css';
import {
  FOUR_PILLARS_FAQ,
  FOUR_PILLARS_ROWS,
  FOUR_PILLARS_SEO,
  FOUR_PILLARS_USE_CASES,
} from '../data/fourPillarsComparison';
import { playSwitchDetent } from '../lib/atelierAudio';
import type { AppRoute } from '../lib/routes';

export interface FourPillarsComparisonPageProps {
  onNavigate?: (path: AppRoute | string) => void;
}

export function FourPillarsComparisonPage({ onNavigate }: FourPillarsComparisonPageProps) {
  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: AppRoute | string) => {
    if (!onNavigate) return;
    event.preventDefault();
    playSwitchDetent();
    onNavigate(href);
  };

  return (
    <div className="ap-page-stage ap-costar-stage">
      <article className="ap-editorial-shell ap-costar ap-fp">
        <nav aria-label="Breadcrumb" className="ap-fp-breadcrumb">
          <a href="/" onClick={(e) => go(e, '/')}>
            ArcanaPair
          </a>
          <span aria-hidden="true">/</span>
          <span className="ap-fp-crumb-current">{FOUR_PILLARS_SEO.headline}</span>
        </nav>

        {/* Hero: Upfront Honesty + Immediate Free Calculator Entry */}
        <header className="ap-costar-hero ap-fp-hero">
          <div>
            <span className="ap-act-eyebrow">System Comparison Guide | Cultural Reflection Only</span>
            <h1>{FOUR_PILLARS_SEO.headline}</h1>
            <p>
              Looking for a Four Pillars of Destiny (BaZi) calculator? Let us be upfront: ArcanaPair does not calculate Chinese BaZi, Heavenly Stems, Earthly Branches, or Five Elements pillars. ArcanaPair is a free, browser-local 22-Arcana Destiny Matrix calculator that needs only a calendar birth date — no birth time or birthplace required.
            </p>
            <p className="ap-fp-followup">
              Both frameworks use a birthday for structured self-reflection, and people often search for one when exploring the other. Below is a clear, plain-language breakdown of how Eastern Four Pillars (BaZi) and Western 22-Arcana Destiny Matrix differ — plus a free way to test a date-only Destiny Matrix chart right now.
            </p>
            <div className="ap-costar-actions">
              <a className="ap-btn ap-btn-gold" href="/" onClick={(e) => go(e, '/')}>
                Try the free Destiny Matrix calculator (date only)
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a className="ap-hairline-link" href="#comparison">
                Jump to the comparison table
              </a>
            </div>
            <p className="ap-costar-note">
              100% browser-local and free to try. No sign-in, no birth time needed, for reflection only.
            </p>
          </div>

          <figure className="ap-fp-diagram" aria-label="Comparison schematic of Four Pillars BaZi versus Destiny Matrix">
            <div className="ap-fp-plate">
              <div className="ap-fp-plate-block">
                <span className="ap-fp-plate-kicker">Eastern Classical System</span>
                <strong>Four Pillars (BaZi)</strong>
                <div className="ap-fp-pillars-row tabular" aria-hidden="true">
                  <span>Year</span>
                  <span>Month</span>
                  <span>Day</span>
                  <span>Hour</span>
                </div>
                <p>Requires birth hour + solar terms (Jieqi) to derive Stems, Branches &amp; Five Phases.</p>
              </div>

              <div className="ap-fp-plate-divider" aria-hidden="true">
                <span>vs.</span>
              </div>

              <div className="ap-fp-plate-block is-matrix">
                <span className="ap-fp-plate-kicker">Available Free on ArcanaPair</span>
                <strong>Destiny Matrix (Rule v1.1)</strong>
                <div className="ap-fp-pillars-row tabular" aria-hidden="true">
                  <span>Day (A)</span>
                  <span>Month (B)</span>
                  <span>Year (C)</span>
                </div>
                <p>Calendar date only (1900-2100). Maps 39 octagram nodes across 22 Major Arcana.</p>
              </div>
            </div>
            <figcaption>Two separate cultural traditions — neither replaces the other.</figcaption>
          </figure>
        </header>

        {/* Side-by-Side Comparison Table */}
        <section id="comparison" className="ap-costar-compare-sec">
          <div className="ap-costar-sec-head">
            <h2>Four Pillars of Destiny (BaZi) vs. 22-Arcana Destiny Matrix</h2>
            <p className="ap-costar-sec-sub">
              Two distinct symbolic traditions — classical Chinese solar-calendar cosmology versus modern 22-Arcana birth-date numerology.
            </p>
          </div>
          <div className="ap-costar-ledger">
            <table aria-label="Four Pillars of Destiny and Destiny Matrix compared">
              <thead>
                <tr>
                  <th scope="col">Dimension</th>
                  <th scope="col">Four Pillars of Destiny (BaZi / 4 Pillars)</th>
                  <th scope="col" className="is-arcanapair">Destiny Matrix (ArcanaPair Rule v1.1)</th>
                </tr>
              </thead>
              <tbody>
                {FOUR_PILLARS_ROWS.map((row) => (
                  <tr key={row.dimension}>
                    <th scope="row">{row.dimension}</th>
                    <td data-col="Four Pillars of Destiny (BaZi / 4 Pillars)">{row.fourPillars}</td>
                    <td className="is-arcanapair" data-col="Destiny Matrix (ArcanaPair Rule v1.1)">
                      {row.destinyMatrix}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ap-costar-note">
            For reflection only. Neither Four Pillars of Destiny nor Destiny Matrix is a medical or psychological assessment, financial guidance, or a guarantee of life events. Both are cultural traditions best used as mirrors for thoughtful questions.
          </p>
        </section>

        {/* Worked Illustration: Same Birthday, Two Different Maps */}
        <section className="ap-fp-worked" aria-labelledby="fp-worked-heading">
          <div className="ap-costar-sec-head">
            <h2 id="fp-worked-heading">How the same birthday reads differently in each system</h2>
            <p className="ap-costar-sec-sub tabular">Take a single Gregorian date: July 14, 1988.</p>
          </div>

          <div className="ap-fp-two-col">
            <div className="ap-fp-card">
              <h3>What a Four Pillars (BaZi) reader asks next</h3>
              <p>
                A BaZi calculation cannot stop at the calendar date. It checks the Chinese solar calendar (in 1988, the solar year began at Lichun in February, and July 14 falls after Minor Heat / Xiaoshu in July) to assign Stem-Branch pairs for the Year, Month, and Day pillars — and still needs your exact birth hour (plus local solar time) to complete the fourth pillar and map Five Elements interactions.
              </p>
            </div>

            <div className="ap-fp-card is-matrix">
              <h3>What ArcanaPair’s Destiny Matrix calculates immediately from the date alone</h3>
              <p className="tabular">
                Under Rule v1.1, ArcanaPair reduces day 14 (A = 14), month 7 (B = 7), and year 1988 -&gt; 26 -&gt; 8 (C = 8). Adding them gives outer bottom vertex D = 29 -&gt; 11, Core Center E = 29 + 11 -&gt; 4, and Karmic Tail 15-8-11 (XV The Devil - VIII Justice - XI Strength). Every one of the 39 nodes can be checked on paper in two minutes — no birth certificate hour required.
              </p>
            </div>
          </div>

          <p className="ap-fp-inline-links">
            Curious how individual archetypes show up in a Destiny Matrix? Read our deep guides for{' '}
            <a href="/arcana/9" onClick={(e) => go(e, '/arcana/9')}>
              Arcana 9 (The Hermit)
            </a>{' '}
            and{' '}
            <a href="/arcana/15" onClick={(e) => go(e, '/arcana/15')}>
              Arcana 15 (The Devil)
            </a>
            , verify the open math in{' '}
            <a href="/methodology" onClick={(e) => go(e, '/methodology')}>
              Rule v1.1 Methodology
            </a>
            , or decode your bottom three numbers in the{' '}
            <a href="/karmic-tail" onClick={(e) => go(e, '/karmic-tail')}>
              Karmic Tail calculator
            </a>
            .
          </p>
        </section>

        {/* Which One Fits Your Question Today? */}
        <section aria-labelledby="fp-fit-heading">
          <h2 id="fp-fit-heading">Which One Fits Your Question Today?</h2>
          <div className="ap-fp-two-col">
            <div className="ap-fp-card">
              <h3>Use a dedicated Four Pillars (BaZi) tool if:</h3>
              <ul className="ap-fp-list">
                {FOUR_PILLARS_USE_CASES.bazi.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="ap-fp-card is-matrix">
              <h3>Try ArcanaPair’s Destiny Matrix if:</h3>
              <ul className="ap-fp-list">
                {FOUR_PILLARS_USE_CASES.matrix.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="ap-costar-closing-band ap-fp-entry-band">
            <div>
              <h3>Test your calendar date in 30 seconds — free</h3>
              <p>
                Enter any Gregorian birth date from 1900 to 2100 in the Destiny Matrix calculator to inspect all 39 nodes, your Karmic Tail, and your 2026 / 2027 Personal Year. Your date never leaves your browser.
              </p>
            </div>
            <div className="ap-costar-actions">
              <a className="ap-btn ap-btn-gold" href="/" onClick={(e) => go(e, '/')}>
                Open the free Destiny Matrix calculator
                <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="ap-btn ap-btn-brass" href="/karmic-tail" onClick={(e) => go(e, '/karmic-tail')}>
                Try the free Karmic Tail calculator
              </a>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions (6 Questions synced with FAQPage JSON-LD) */}
        <section className="ap-costar-faq" aria-labelledby="fp-faq-heading">
          <div className="ap-costar-faq-grid">
            <div className="ap-costar-faq-intro">
              <h2 id="fp-faq-heading">Frequently asked questions</h2>
              <p>
                Honest answers on how classical Chinese Four Pillars (BaZi) differs from 22-Arcana Destiny Matrix, what ArcanaPair calculates, and how privacy and pricing work.
              </p>
            </div>
            <div className="ap-costar-faq-list">
              {FOUR_PILLARS_FAQ.map(({ q, a }) => (
                <details key={q}>
                  <summary>
                    <span>{q}</span>
                    <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>

          {/* Pricing Transparency Strip & Related Comparisons */}
          <div className="ap-fp-pricing-strip">
            <p>
              <strong>Free calculator first — optional one-time reports only if you want more depth.</strong> Explore the full 39-node calculator and{' '}
              <a href="/sample-report" onClick={(e) => go(e, '/sample-report')}>
                sample readings
              </a>{' '}
              free before deciding. Optional one-time reports: $9.99 Personal (12-chapter solo monograph), $19.99 Couples (both solo folios plus merged compatibility reading), and $29.99 Family (up to 5 saved charts including the non-clinical Child Matrix). One-time purchase, no subscription,{' '}
              <a href="/legal#refunds" onClick={(e) => go(e, '/legal#refunds')}>
                7-day refund policy
              </a>
              . For reflection only.
            </p>
            <p className="ap-fp-related">
              Also comparing natal astrology apps? Read{' '}
              <a href="/vs-costar/" onClick={(e) => go(e, '/vs-costar/')}>
                ArcanaPair vs. Co-Star
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>{' '}
              or explore two dates in the{' '}
              <a href="/compatibility" onClick={(e) => go(e, '/compatibility')}>
                Couples Compatibility calculator
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              .
            </p>
          </div>
        </section>
      </article>
    </div>
  );
}
