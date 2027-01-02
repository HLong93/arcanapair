import { ArrowRight, ChevronDown } from 'lucide-react';
import '../styles/costar-comparison.css';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { comparisonFaq, comparisonHeadline } from '../data/costarComparison';
import { track } from '../lib/analytics';
import { SKU_CATALOG } from '../lib/checkout';

function PairLink({ placement }: { placement: 'hero' | 'closing' }) {
  return (
    <a className="ap-btn ap-btn-gold" href="/compatibility" onClick={() => track('cta_click', { placement })}>
      Try the free pair chart <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

export function CostarComparisonPage() {
  return (
    <div className="ap-page-stage ap-costar-stage">
      <article className="ap-editorial-shell ap-costar">
        <header className="ap-costar-hero">
          <div>
            <span className="ap-act-eyebrow">Honest Comparison — Browser Numerology vs. Astrology App</span>
            <h1>{comparisonHeadline}</h1>
            <p>Co-Star sends daily natal horoscopes to your phone — and needs your exact birth time, birthplace, and an app download. ArcanaPair opens in any browser with just two calendar dates, builds one shared Major Arcana chart, and gives you concrete questions to talk through together.</p>
            <div className="ap-costar-actions">
              <PairLink placement="hero" />
              <a className="ap-hairline-link" href="#differences">Compare the two</a>
            </div>
            <p className="ap-costar-note">Free chart with sample dates ready. No app download, no birth time, no account required.</p>
          </div>
          <figure>
            <div className="ap-costar-spread" aria-hidden="true">
              <svg className="ap-costar-halo" viewBox="0 0 400 400" fill="none" stroke="currentColor">
                <circle cx="200" cy="200" r="192" strokeWidth="0.7" strokeOpacity="0.48" />
                <circle cx="200" cy="200" r="176" strokeWidth="0.6" strokeDasharray="2 6" strokeOpacity="0.45" />
                <circle cx="200" cy="200" r="144" strokeWidth="0.5" strokeOpacity="0.26" />
              </svg>
              <div className="ap-costar-card is-left">
                <ArcanaCardArt number={10} finish="copper-espresso" />
              </div>
              <div className="ap-costar-card is-right">
                <ArcanaCardArt number={7} finish="emerald-gold" />
              </div>
              <div className="ap-costar-card is-center">
                <ArcanaCardArt number={8} finish="ivory-gold" />
              </div>
            </div>
            <figcaption>
              <span>Our sample pair’s shared center: <a href="#justice">VIII, Justice</a></span>
              <span className="ap-costar-caption-sub tabular">Claire X + Julian VII → Merged Center VIII</span>
            </figcaption>
          </figure>
        </header>

        <section id="differences" className="ap-costar-compare-sec">
          <div className="ap-costar-sec-head">
            <h2>Side-by-Side: What Changes When You Compare Two Dates</h2>
            <p className="ap-costar-sec-sub">Co-Star tracks planetary transits in a mobile app. ArcanaPair turns two calendar dates into transparent Major Arcana math you can read together right now.</p>
          </div>
          <div className="ap-costar-ledger">
            <table aria-label="ArcanaPair and Co-Star compared">
              <thead>
                <tr>
                  <th scope="col">Your choice</th>
                  <th scope="col" className="is-arcanapair">ArcanaPair</th>
                  <th scope="col">Co-Star</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Method</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">Birth-date arithmetic mapped to the 22 Major Arcana (open formulas)</td>
                  <td data-col="Co-Star">Natal astrology and personalized daily horoscopes</td>
                </tr>
                <tr>
                  <th scope="row">Details needed</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">Two calendar dates only — no birth time or birthplace</td>
                  <td data-col="Co-Star">Birth date, exact time, and birthplace for a full natal chart</td>
                </tr>
                <tr>
                  <th scope="row">Where to start</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">Instant web calculator with a sample couple — no app or sign-in</td>
                  <td data-col="Co-Star">Mobile app download with a personal account</td>
                </tr>
                <tr>
                  <th scope="row">Privacy for two</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">Runs locally in your browser; private invite shares 4 derived numbers, never your birthday</td>
                  <td data-col="Co-Star">Account-based profiles inside the app</td>
                </tr>
                <tr>
                  <th scope="row">What you get together</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">One merged shared chart, step-by-step math, and conversation prompts for two</td>
                  <td data-col="Co-Star">Daily updates and astrological compatibility readings</td>
                </tr>
                <tr>
                  <th scope="row">Pricing</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">Free chart forever. Optional Couples Edition: {SKU_CATALOG.couples.formattedPrice} USD once (no subscription, 7-day refund).</td>
                  <td data-col="Co-Star">Check Co-Star’s current app store listing for plans and local pricing.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="ap-costar-note">We publish ArcanaPair. This independent comparison refers to <a href="https://www.costarastrology.com/" rel="noreferrer">Co-Star’s official site</a>. The Co-Star name belongs to its owner and is used only to identify the app. We are not affiliated with, sponsored by or endorsed by Co-Star.</p>
        </section>

        <section id="justice" className="ap-costar-example">
          <div className="ap-costar-example-lead">
            <div className="ap-costar-seal-row">
              <WaxSealSvg size={46} variant="crimson" monogram="VIII" />
              <span className="ap-act-eyebrow">Inside the free chart</span>
            </div>
            <h2>Who planned the trip?</h2>
            <p className="ap-costar-quote">One of you booked the tickets. The other spent three evenings comparing routes. Did you split the work fairly?</p>
            <div className="ap-costar-triad-plaque tabular" aria-label="Sample merged center derivation">
              <div className="ap-costar-triad-step">
                <span>Claire</span>
                <strong>X</strong>
              </div>
              <span className="ap-costar-triad-op" aria-hidden="true">+</span>
              <div className="ap-costar-triad-step">
                <span>Julian</span>
                <strong>VII</strong>
              </div>
              <span className="ap-costar-triad-op" aria-hidden="true">→</span>
              <div className="ap-costar-triad-step is-merged">
                <span>Shared center</span>
                <strong>VIII Justice</strong>
              </div>
            </div>
          </div>
          <div className="ap-costar-example-body">
            <p>In our sample, Claire’s center is 10 and Julian’s is 7. Their shared center is <a href="/arcana/8">8, Justice</a>, not 17. <a href="/methodology">Rule v1.1</a> combines the outer points of their charts first, then works inward to find the new center.</p>
            <p className="ap-costar-prompt-box">Try Justice as a prompt. Each of you can name one task the other might have missed, then pick one to trade next time. The card gives you a question about fairness. You decide what feels fair.</p>
            <p>
              <strong>What stays free:</strong> Your full 39-node merged chart, step-by-step Rule v1.1 math, Couple Conversation Deck, private invite link, and 9:16 share card export.
            </p>
            <p>
              <strong>What the optional {SKU_CATALOG.couples.formattedPrice} Couples Edition adds (paid once, no subscription):</strong> Complete 12-chapter Personal Folios for both partners, 5 relationship chapters (Why You Met, Emotional Safety, Money Rhythm, Conflict Repair Scripts, and your 2026 / 2027 Shared Pace), a weekly 10-minute couple ritual, and instant browser print-to-PDF.{' '}
              <a href="/sample-report">Preview an unedited sample report first</a>. Google sign-in is used only at checkout to link and restore your purchase, backed by our <a href="/legal#refunds">7-day refund policy</a>.
            </p>
          </div>
        </section>

        <section className="ap-costar-faq">
          <div className="ap-costar-faq-grid">
            <div className="ap-costar-faq-intro">
              <h2>Frequently asked questions</h2>
              <p>Straight answers on how ArcanaPair differs from natal astrology apps, what stays private, and what is free.</p>
            </div>
            <div className="ap-costar-faq-list">
              {comparisonFaq.map(({ q, a }) => (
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

          <div className="ap-costar-closing-band">
            <div>
              <h3>See your shared Major Arcana in 30 seconds</h3>
              <p>Test the sample couple (Claire + Julian) or enter your own two dates privately in your browser — no app, no birth time, no sign-in.</p>
            </div>
            <div className="ap-costar-actions">
              <PairLink placement="closing" />
              <a className="ap-hairline-link" href="/matrix-destiny-alternative/">Matrix-Destiny alternative</a>
              <a className="ap-hairline-link" href="/legal#privacy">How your dates are handled</a>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
