import { ArrowRight, ChevronDown } from 'lucide-react';
import '../styles/costar-comparison.css';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { matrixDestinyFaq, matrixDestinyHeadline } from '../data/matrixDestinyComparison';
import { track } from '../lib/analytics';
import { SKU_CATALOG } from '../lib/checkout';

function CompatibilityCta({ placement, label }: { placement: 'hero' | 'closing'; label: string }) {
  return (
    <a className="ap-btn ap-btn-gold" href="/compatibility" onClick={() => track('cta_click', { placement })}>
      {label} <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

export function MatrixDestinyAlternativePage() {
  return (
    <div className="ap-page-stage ap-costar-stage">
      <article className="ap-editorial-shell ap-costar">
        <header className="ap-costar-hero">
          <div>
            <span className="ap-act-eyebrow">Independent comparison by ArcanaPair</span>
            <h1>{matrixDestinyHeadline}</h1>
            <p>
              Tired of entering two birth dates only to hit a paywall before you understand a single number?
              ArcanaPair calculates your personal chart, compatibility matrix, and all 26 Karmic Tails free in
              your browser — with every formula shown step by step and no account required.
            </p>
            <div className="ap-costar-actions">
              <CompatibilityCta placement="hero" label="Try the free compatibility chart" />
              <a className="ap-hairline-link" href="/karmic-tail">Decode a Karmic Tail (no birthday required)</a>
            </div>
            <p className="ap-costar-note">
              Try the built-in sample couple first. Raw birth dates stay in your browser. Strictly for reflection only.
            </p>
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
              <span>Open Rule v1.1 merge trace: <a href="#merge-math">VIII, Justice</a></span>
              <span className="ap-costar-caption-sub tabular">Claire X + Julian VII → Outer corners merged → VIII</span>
            </figcaption>
          </figure>
        </header>

        <section id="pain-points" className="ap-costar-pain-sec">
          <div className="ap-costar-sec-head">
            <h2>Why People Search for a Matrix-Destiny Alternative</h2>
            <p className="ap-costar-sec-sub">Three common friction points after the colorful octagram appears.</p>
          </div>
          <p className="ap-costar-lead-note">
            Most Destiny Matrix sites do the first step well: you type in two birthdays and get a colorful
            octagram full of numbers like 6, 8, 17, or 18-6-6. Then three frustrations usually show up:
          </p>
          <ol className="ap-costar-pain-grid">
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">01</span>
              <h3>Raw numbers without plain-English context</h3>
              <p>
                Without knowing how the shared center was calculated — or how to turn a triad into a real
                conversation — the chart feels like a cryptic puzzle.
              </p>
            </li>
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">02</span>
              <h3>Compatibility explanations lock up quickly</h3>
              <p>
                Many calculators show the diagram, then gate almost every relationship interpretation behind
                multi-tier packs or high-ticket bundles before you can judge the writing quality.
              </p>
            </li>
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">03</span>
              <h3>Partner privacy feels unclear</h3>
              <p>
                Entering a partner’s birth date into a form that also asks for names, gender, or account
                registration makes people hesitate — especially when you’re just curious.
              </p>
            </li>
          </ol>
          <p className="ap-costar-lead-note">
            ArcanaPair is built for a quieter, more transparent workflow: see the arithmetic first, test a
            fictional sample pair if you don’t want to type real dates yet, and only pay once if you want a
            full written folio to read together.
          </p>
        </section>

        <section id="differences" className="ap-costar-compare-sec">
          <div className="ap-costar-sec-head">
            <h2>ArcanaPair vs. Matrix-Destiny.com at a Glance</h2>
            <p className="ap-costar-sec-sub">Open browser arithmetic alongside traditional reading packs.</p>
          </div>
          <div className="ap-costar-ledger">
            <table aria-label="ArcanaPair and Matrix-Destiny.com compared">
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col" className="is-arcanapair">ArcanaPair</th>
                  <th scope="col">Matrix-Destiny.com</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Starting a compatibility check</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">
                    Free in-browser calculator with a built-in fictional sample couple; no signup required.
                  </td>
                  <td data-col="Matrix-Destiny.com">
                    Free calculator preview available; personal and compatibility forms ask for birth dates
                    (and optional name/gender on solo charts).
                  </td>
                </tr>
                <tr>
                  <th scope="row">Calculation transparency</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">
                    Full <strong>Rule v1.1</strong> math published openly (39 nodes, 64 age points); shows exact
                    corner-merge derivation.
                  </td>
                  <td data-col="Matrix-Destiny.com">
                    Automated chart output; formula choices between conventions are not walked through node by
                    node on the free view.
                  </td>
                </tr>
                <tr>
                  <th scope="row">Karmic Tail lookup without birthday</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">
                    Yes — open <a href="/karmic-tail">/karmic-tail</a>, click “I know my numbers,” and read all
                    26 canonical triads directly.
                  </td>
                  <td data-col="Matrix-Destiny.com">
                    Birth-date-first lookup flow.
                  </td>
                </tr>
                <tr>
                  <th scope="row">Partner privacy</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">
                    Raw birth dates compute locally in your browser; invite links share 4 derived chart values
                    rather than a raw birthday.
                  </td>
                  <td data-col="Matrix-Destiny.com">
                    Standard web form submission; check their live privacy page for current storage terms.
                  </td>
                </tr>
                <tr>
                  <th scope="row">Tone &amp; framing</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">
                    Grounded, modern self-reflection prompts; explicitly <strong>for reflection only</strong> (no
                    destiny verdicts).
                  </td>
                  <td data-col="Matrix-Destiny.com">
                    Traditional Destiny Matrix reading style with broad forecast and life-zone interpretations.
                  </td>
                </tr>
                <tr>
                  <th scope="row">Pricing model</th>
                  <td className="is-arcanapair" data-col="ArcanaPair">
                    Free core charts &amp; sample readings; optional one-time folios:{' '}
                    <strong>{SKU_CATALOG.personal.formattedPrice} Personal</strong>,{' '}
                    <strong>{SKU_CATALOG.couples.formattedPrice} Couples</strong> (2 personal folios + shared
                    reading), <strong>{SKU_CATALOG.family.formattedPrice} Family</strong> (up to 5 charts). No
                    subscription.
                  </td>
                  <td data-col="Matrix-Destiny.com">
                    One-time reading packs and multi-reading bundles (check Matrix-Destiny’s live checkout page
                    for current single-reading, 10-reading pack, and unlimited-tier pricing).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="ap-costar-note">
            Disclosure: We publish ArcanaPair. This independent comparison references publicly visible features of
            Matrix-Destiny.com as of January 2027. Matrix-Destiny is the trademark of its respective owner and is
            used solely to identify the service; ArcanaPair is not affiliated with, sponsored by, or endorsed by
            Matrix-Destiny.
          </p>
        </section>

        <section id="merge-math" className="ap-costar-example">
          <div className="ap-costar-example-lead">
            <div className="ap-costar-seal-row">
              <WaxSealSvg size={46} variant="crimson" monogram="VIII" />
              <span className="ap-act-eyebrow">Worked arithmetic proof</span>
            </div>
            <h2>Why Two Destiny Matrix Calculators Give Different Compatibility Numbers</h2>
            <p className="ap-costar-quote">
              If two calculators return different shared centers for the same couple, nothing is broken — they
              follow different addition conventions.
            </p>
            <div className="ap-costar-triad-plaque tabular" aria-label="Comparison of direct-sum and Rule v1.1 corner-merge conventions">
              <div className="ap-costar-triad-step">
                <span>Direct-sum</span>
                <strong>10 + 7 = 17</strong>
              </div>
              <span className="ap-costar-triad-op" aria-hidden="true">vs</span>
              <div className="ap-costar-triad-step">
                <span>Claire + Julian</span>
                <strong>Corners first</strong>
              </div>
              <span className="ap-costar-triad-op" aria-hidden="true">→</span>
              <div className="ap-costar-triad-step is-merged">
                <span>Rule v1.1 center</span>
                <strong>VIII Justice</strong>
              </div>
            </div>
          </div>
          <div className="ap-costar-example-body">
            <p>
              Take our built-in sample pair, <strong>Claire</strong> (personal center <strong>X / 10</strong>) and{' '}
              <strong>Julian</strong> (personal center <strong>VII / 7</strong>). Under a direct-sum convention,
              you add both personal centers (<code>10 + 7 = 17</code>). Under ArcanaPair’s{' '}
              <a href="/methodology">Rule v1.1 convention</a>, you combine the four outer corners of both charts
              first, then work inward to derive the merged center — which produces{' '}
              <a href="/arcana/8"><strong>VIII / 8 (Justice)</strong></a>, not 17.
            </p>
            <p className="ap-costar-prompt-box">
              On ArcanaPair, you don’t have to take that on faith. Every compatibility chart includes an open
              formula trace so you can check each reduction yourself, then turn the shared archetype into a real,
              practical question for two people (for example, using Justice as a prompt to talk openly about how
              everyday chores or trip planning are split).
            </p>
            <p>
              Already have a three-number Karmic Tail written down from another site (like <strong>6–5–17</strong>{' '}
              or <strong>15–8–11</strong>)? Jump straight into the <a href="/karmic-tail">Karmic Tail archive</a>,
              select <strong>“I know my numbers,”</strong> and read the reflection breakdown without entering a
              birth date at all. You can also compare our approach with astrology apps in{' '}
              <a href="/vs-costar/">ArcanaPair vs Co-Star</a> or explore date-night prompts on{' '}
              <a href="/for-couples/">Destiny Matrix for couples</a>.
            </p>
          </div>
        </section>

        <section id="decision-guide" className="ap-costar-decision-sec">
          <div className="ap-costar-sec-head">
            <h2>When to Choose Matrix-Destiny vs. When to Choose ArcanaPair</h2>
            <p className="ap-costar-sec-sub">Pick the workflow that matches how you actually plan to read.</p>
          </div>
          <div className="ap-costar-decision-grid">
            <div className="ap-costar-decision-panel">
              <h3>Stick with Matrix-Destiny.com if:</h3>
              <ul>
                <li>
                  You want a multi-reading bundle (such as a 10-chart pack or unlimited-date tier) to run charts
                  for dozens of friends or clients at once.
                </li>
                <li>
                  You already like their traditional Destiny Matrix reading style and want to keep all your
                  historical charts inside one existing account.
                </li>
              </ul>
            </div>
            <div className="ap-costar-decision-panel is-arcanapair">
              <h3>Choose ArcanaPair if:</h3>
              <ul>
                <li>
                  You want to <strong>check compatibility math transparently</strong> under published{' '}
                  <a href="/methodology">Rule v1.1</a> before spending a dollar.
                </li>
                <li>
                  You prefer <strong>zero-signup, browser-local privacy</strong> — including inviting a partner
                  via four derived chart numbers instead of sending raw birth dates over chat.
                </li>
                <li>
                  You want calm, psychologically grounded conversation prompts (<strong>for reflection only</strong>)
                  instead of fatalistic “good match / doomed match” labels.
                </li>
                <li>
                  You want clear, flat one-time pricing ({SKU_CATALOG.personal.formattedPrice} Personal /{' '}
                  {SKU_CATALOG.couples.formattedPrice} Couples / {SKU_CATALOG.family.formattedPrice} Family) with a
                  full <a href="/sample-report">sample report</a> you can inspect before buying.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="ap-costar-faq">
          <div className="ap-costar-faq-grid">
            <div className="ap-costar-faq-intro">
              <h2>Frequently asked questions</h2>
              <p>
                Clear answers on free compatibility math, calculation conventions, partner privacy, and one-time
                folio editions.
              </p>
            </div>
            <div className="ap-costar-faq-list">
              {matrixDestinyFaq.map(({ q, a }) => (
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
              <h3>Check the Math First, Pay Only If You Want the Full Folio</h3>
              <p>
                Open the fictional sample pair or calculate your own compatibility matrix privately in your
                browser — zero signup, zero pressure, strictly for reflection only.
              </p>
            </div>
            <div className="ap-costar-actions">
              <CompatibilityCta placement="closing" label="Open Free Compatibility Calculator" />
              <a className="ap-hairline-link" href="/vs-thematrixofdestiny/">ArcanaPair vs TheMatrixOfDestiny</a>
              <a className="ap-hairline-link" href="/sample-report">Preview the Sample Report</a>
              <a className="ap-hairline-link" href="/legal#privacy">How your dates are handled</a>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
