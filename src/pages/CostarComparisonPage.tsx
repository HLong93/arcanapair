import { ArrowRight } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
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
    <div className="ap-page-stage">
      <article className="ap-editorial-shell ap-costar">
        <header className="ap-costar-hero">
          <div>
            <span className="ap-act-eyebrow">A guide for couples by ArcanaPair</span>
            <h1>{comparisonHeadline}</h1>
            <p>Co-Star gives you personalized horoscopes on your phone. Want to sit down together and explore one shared symbol? ArcanaPair turns two birth dates into a Major Arcana Destiny Matrix in your browser.</p>
            <div className="ap-costar-actions">
              <PairLink placement="hero" />
              <a href="#differences">Compare the two</a>
            </div>
            <p className="ap-costar-note">Try sample dates for free. No sign-in or download needed.</p>
          </div>
          <figure>
            <div className="ap-costar-spread" aria-hidden="true">
              <ArcanaCardArt number={10} finish="copper-espresso" />
              <ArcanaCardArt number={7} finish="emerald-gold" />
              <ArcanaCardArt number={8} finish="ivory-gold" />
            </div>
            <figcaption>Our sample pair’s shared center: <a href="#justice">VIII, Justice</a></figcaption>
          </figure>
        </header>

        <section id="differences">
          <h2>Which reading fits your question?</h2>
          <table aria-label="ArcanaPair and Co-Star compared">
            <thead>
              <tr><th scope="col">Your choice</th><th scope="col">ArcanaPair</th><th scope="col">Co-Star</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Method</th><td>Birth-date numerology and 22 Major Arcana</td><td>Astrology and personalized horoscopes</td></tr>
              <tr><th scope="row">Where to start</th><td>Web calculator with a sample couple</td><td>Mobile app with a personal birth chart</td></tr>
              <tr><th scope="row">What to explore</th><td>A shared chart, its arithmetic and questions for two</td><td>Daily readings and astrological compatibility</td></tr>
              <tr><th scope="row">Cost</th><td>Free chart. Optional Couples report: {SKU_CATALOG.couples.formattedPrice} USD, paid once.</td><td>Check the current app listing for features and local prices.</td></tr>
            </tbody>
          </table>
          <p className="ap-costar-note">We publish ArcanaPair. This independent comparison refers to <a href="https://www.costarastrology.com/" rel="noreferrer">Co-Star’s official site</a>. The Co-Star name belongs to its owner and is used only to identify the app. We are not affiliated with, sponsored by or endorsed by Co-Star.</p>
        </section>

        <section id="justice" className="ap-costar-example">
          <div>
            <span className="ap-act-eyebrow">Inside the free chart</span>
            <h2>Who planned the trip?</h2>
            <p>One of you booked the tickets. The other spent three evenings comparing routes. Did you split the work fairly?</p>
          </div>
          <div>
            <p>In our sample, Claire’s center is 10 and Julian’s is 7. Their shared center is <a href="/arcana/8">8, Justice</a>, not 17. <a href="/methodology">Rule v1.1</a> combines the outer points of their charts first, then works inward to find the new center.</p>
            <p>Try Justice as a prompt. Each of you can name one task the other might have missed, then pick one to trade next time. The card gives you a question about fairness. You decide what feels fair.</p>
            <p>That exercise is free. For a longer written reading, <a href="/sample-report">preview the Couples report</a> before buying. You’ll sign in with Google at checkout. See the <a href="/legal#refunds">refund policy</a>.</p>
          </div>
        </section>

        <section className="ap-costar-faq">
          <h2>Frequently asked questions</h2>
          {comparisonFaq.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <div className="ap-costar-actions">
            <PairLink placement="closing" />
            <a href="/legal#privacy">How your dates are handled</a>
          </div>
        </section>
      </article>
    </div>
  );
}
