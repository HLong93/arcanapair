import { ArrowRight, ArrowUpRight, ChevronDown, Sparkles } from 'lucide-react';
import '../styles/karmic-tail-guide.css';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { KARMIC_TAIL_GUIDES } from '../data/karmicTailGuides';
import { getArcana } from '../data/arcana';
import { playSwitchDetent } from '../lib/atelierAudio';
import type { AppRoute, KarmicTailGuideCode } from '../lib/routes';

export interface KarmicTailGuidePageProps {
  code: KarmicTailGuideCode;
  onNavigate: (path: AppRoute | string) => void;
}

const CARD_FINISHES = ['copper-espresso', 'ivory-gold', 'emerald-gold'] as const;
const SLOT_SHORT = ['D2 Inner', 'D1 Middle', 'D Outer'] as const;

export function KarmicTailGuidePage({ code, onNavigate }: KarmicTailGuidePageProps) {
  const guide = KARMIC_TAIL_GUIDES[code];

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: AppRoute | string) => {
    event.preventDefault();
    playSwitchDetent();
    onNavigate(href);
  };

  return (
    <div className="ap-page-stage ap-ktg-stage">
      <article className="ap-editorial-shell ap-ktg">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="ap-ktg-breadcrumb">
          <a href="/" onClick={(e) => go(e, '/')}>
            ArcanaPair
          </a>
          <span aria-hidden="true">/</span>
          <a href="/karmic-tail" onClick={(e) => go(e, '/karmic-tail')}>
            Karmic Tail Calculator
          </a>
          <span aria-hidden="true">/</span>
          <span className="ap-ktg-crumb-current tabular">{guide.code}</span>
        </nav>

        {/* Hero & Collectible 3-Card Triad Composition */}
        <header className="ap-ktg-hero">
          <div className="ap-ktg-hero-copy">
            <span className="ap-act-eyebrow">{guide.eyebrow}</span>
            <h1>{guide.h1}</h1>
            <p className="ap-ktg-lead">{guide.lead}</p>
            <div className="ap-ktg-actions">
              <a
                className="ap-btn ap-btn-gold"
                href={guide.primaryCta.href}
                onClick={(e) => go(e, guide.primaryCta.href)}
              >
                {guide.primaryCta.label}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a
                className="ap-btn ap-btn-brass"
                href={guide.secondaryCta.href}
                onClick={(e) => go(e, guide.secondaryCta.href)}
              >
                {guide.secondaryCta.label}
              </a>
            </div>
            <p className="ap-ktg-disclaimer">{guide.disclaimer}</p>
          </div>

          <figure className="ap-ktg-specimen">
            <div className="ap-ktg-spread" aria-hidden="true">
              <svg className="ap-ktg-halo" viewBox="0 0 400 400" fill="none" stroke="currentColor">
                <circle cx="200" cy="200" r="192" strokeWidth="0.7" strokeOpacity="0.45" />
                <circle cx="200" cy="200" r="174" strokeWidth="0.6" strokeDasharray="2 6" strokeOpacity="0.42" />
                <circle cx="200" cy="200" r="142" strokeWidth="0.5" strokeOpacity="0.24" />
              </svg>
              {guide.numbers.map((num, idx) => (
                <div
                  key={`${guide.code}-${idx}`}
                  className={`ap-ktg-card ${idx === 0 ? 'is-left' : idx === 1 ? 'is-center' : 'is-right'}`}
                >
                  <ArcanaCardArt number={num} finish={CARD_FINISHES[idx]} />
                </div>
              ))}
            </div>
            <figcaption>
              <span className="ap-ktg-caption-title tabular">
                Reading order: {guide.numbers[0]} - {guide.numbers[1]} - {guide.numbers[2]}
              </span>
              <span className="ap-ktg-caption-links">
                {guide.numbers.map((num, idx) => {
                  const arc = getArcana(num);
                  return (
                    <a
                      key={`${num}-${idx}`}
                      href={`/arcana/${num}`}
                      onClick={(e) => go(e, `/arcana/${num}`)}
                    >
                      {SLOT_SHORT[idx]}: {arc.roman} {arc.title}
                    </a>
                  );
                })}
              </span>
            </figcaption>
          </figure>
        </header>

        {/* Special Compatibility & Variant Proof Section (9-21-12) */}
        {guide.compatibilityVariantBlock && (
          <section className="ap-ktg-section" aria-labelledby="ktg-variant-heading">
            <h2 id="ktg-variant-heading">{guide.compatibilityVariantBlock.heading}</h2>
            <div className="ap-ktg-two-col">
              <div className="ap-ktg-panel is-highlight">
                <h3>{guide.compatibilityVariantBlock.mergedHeading}</h3>
                <p>{guide.compatibilityVariantBlock.mergedBody}</p>
                <div className="ap-ktg-trace tabular">
                  <span className="ap-ktg-trace-label">{guide.compatibilityVariantBlock.pairExampleLabel}</span>
                  <p>{guide.compatibilityVariantBlock.pairExampleSteps}</p>
                </div>
              </div>

              <div className="ap-ktg-panel">
                <h3>{guide.compatibilityVariantBlock.soloVariantHeading}</h3>
                <p>{guide.compatibilityVariantBlock.soloVariantBody}</p>
                <p className="ap-ktg-inline-foot">
                  Verify the exact open formulas in{' '}
                  <a href="/methodology" onClick={(e) => go(e, '/methodology')}>
                    Rule v1.1 Methodology
                  </a>
                  .
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Three-Number Structural Breakdown */}
        <section className="ap-ktg-section" aria-labelledby="ktg-structure-heading">
          <div className="ap-ktg-sec-head">
            <h2 id="ktg-structure-heading">
              Three-Number Structural Breakdown ({guide.numbers[0]} - {guide.numbers[1]} - {guide.numbers[2]})
            </h2>
            <p className="ap-ktg-sec-sub">Inward to outward reading order: D2, D1, then D.</p>
          </div>

          <ol className="ap-ktg-positions">
            {guide.positions.map((pos) => (
              <li key={pos.slot} className="ap-ktg-pos-card">
                <div className="ap-ktg-pos-head">
                  <span className="ap-ktg-pos-num tabular">{pos.arcanaNumber}</span>
                  <div>
                    <span className="ap-ktg-pos-slot">{pos.slot} — {pos.roleLabel}</span>
                    <h3>
                      <a href={`/arcana/${pos.arcanaNumber}`} onClick={(e) => go(e, `/arcana/${pos.arcanaNumber}`)}>
                        {pos.arcanaLabel}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </h3>
                  </div>
                </div>
                <p>{pos.body}</p>
              </li>
            ))}
          </ol>

          {guide.lookalikeNote && (
            <aside className="ap-ktg-lookalike">
              <h3>{guide.lookalikeNote.heading}</h3>
              <p>
                {guide.lookalikeNote.beforeLink}
                <a
                  href={guide.lookalikeNote.compareHref}
                  onClick={(e) => go(e, guide.lookalikeNote!.compareHref)}
                >
                  {guide.lookalikeNote.compareCode}
                </a>
                {guide.lookalikeNote.afterLink}
              </p>
            </aside>
          )}

          {guide.workedTrace && (
            <div className="ap-ktg-trace tabular">
              <div className="ap-ktg-trace-top">
                <span className="ap-ktg-trace-label">{guide.workedTrace.label}</span>
                <a href="/methodology" onClick={(e) => go(e, '/methodology')}>
                  Rule v1.1 Methodology
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
              <p>{guide.workedTrace.steps}</p>
            </div>
          )}
        </section>

        {/* Relationships & Work Reflection Prompts */}
        <section className="ap-ktg-section" aria-labelledby="ktg-prompts-heading">
          <h2 id="ktg-prompts-heading" className="sr-only">
            Relationships, Compatibility, Work and Career Reflection Prompts
          </h2>
          <div className="ap-ktg-two-col">
            <div className="ap-ktg-panel">
              <h3>{guide.relationships.heading}</h3>
              <p>
                <strong>{guide.relationships.frictionLabel}:</strong> {guide.relationships.friction}
              </p>
              <p>
                <strong>What helps:</strong> {guide.relationships.helps}
              </p>
              <blockquote className="ap-ktg-quote">
                <span className="ap-ktg-quote-label">Prompt for two</span>
                “{guide.relationships.promptForTwo}”
              </blockquote>
              <p className="ap-ktg-inline-foot">
                {guide.relationships.ctaPrefix}{' '}
                <a href="/compatibility" onClick={(e) => go(e, '/compatibility')}>
                  Couples Compatibility calculator
                </a>
                .
              </p>
            </div>

            <div className="ap-ktg-panel">
              <h3>Work, Money &amp; Career Reflection Prompts</h3>
              <p>{guide.career.intro}</p>
              <p>
                <strong>Habit shift:</strong> {guide.career.habitShift}
              </p>
              <p className="ap-ktg-soft-note">{guide.career.footnote}</p>
            </div>
          </div>
        </section>

        {/* 5-Step Pattern Reset & This Week's Practice */}
        <section className="ap-ktg-section" aria-labelledby="ktg-reset-heading">
          <div className="ap-ktg-reset-grid">
            <div>
              <h2 id="ktg-reset-heading">5-Step Pattern Reset &amp; This Week’s Practice</h2>
              <ol className="ap-ktg-steps">
                {guide.resetSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <aside className="ap-ktg-today-card">
              <span className="ap-ktg-today-kicker">
                <Sparkles size={15} aria-hidden="true" />
                Try this today
              </span>
              <p className="ap-ktg-today-text">{guide.tryToday}</p>
              <div className="ap-ktg-today-links">
                <a
                  className="ap-btn ap-btn-gold"
                  href="/karmic-tail"
                  onClick={(e) => go(e, '/karmic-tail')}
                >
                  Open Karmic Tail Calculator
                </a>
                <a
                  className="ap-btn ap-btn-brass"
                  href="/"
                  onClick={(e) => go(e, '/')}
                >
                  Cast Full 39-Node Chart
                </a>
              </div>
            </aside>
          </div>
        </section>

        {/* FAQs (100% synced with FAQPage JSON-LD) */}
        <section className="ap-ktg-section" aria-labelledby="ktg-faq-heading">
          <div className="ap-ktg-faq-grid">
            <div>
              <h2 id="ktg-faq-heading">Frequently Asked Questions ({guide.code})</h2>
              <p className="ap-ktg-faq-intro">
                Plain answers about Rule v1.1 arithmetic, popular nicknames, and grounded reflection habits.
              </p>
            </div>

            <div className="ap-ktg-faq-list">
              {guide.faqs.map(({ q, a }) => (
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
        </section>

        {/* Optional Report Bridge & Cross-Links */}
        <section className="ap-ktg-section ap-ktg-closing" aria-label="Optional report and related guides">
          <div className="ap-ktg-bridge-box">
            <p>
              {guide.reportBridge.beforeSampleLink}
              <a href="/sample-report" onClick={(e) => go(e, '/sample-report')}>
                {guide.reportBridge.sampleLinkLabel}
              </a>
              {guide.reportBridge.afterSampleLink}
            </p>
            <p className="ap-ktg-soft-note">
              For reflection only. Backed by our{' '}
              <a href="/legal#refunds" onClick={(e) => go(e, '/legal#refunds')}>
                7-day refund policy
              </a>
              .
            </p>
          </div>

          <nav className="ap-ktg-crosslinks" aria-label="Related guides and Arcana">
            {guide.crossLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="ap-ktg-chip"
                onClick={(e) => go(e, item.href)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </section>
      </article>
    </div>
  );
}
