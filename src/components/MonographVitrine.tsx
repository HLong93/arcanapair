import { useEffect, useMemo, useRef, useState } from 'react';
import '../styles/home-vitrine.css';
import '../styles/monograph-sheet.css';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  Unlock,
} from 'lucide-react';
import type { BirthDateInput, CheckoutSku, MatrixChart, PersonalDossier } from '../types/matrix';
import { synthesizePersonalDossier } from '../lib/synthesis';
import { SKU_CATALOG } from '../lib/checkout';
import { getArcana } from '../data/arcana';
import { FIT_CHECK_COPY, TRUST_PILLARS } from '../data/workbook';
import { playSwitchDetent } from '../lib/atelierAudio';
import { InteractiveBookPreview } from './InteractiveBookPreview';
import { AntiSubscriptionTrustBar } from './PersonalTocPreview';
import { UnlockTrust } from './UnlockTrust';
import { useOffer } from './useFunnel';
import { ArcanaSigil } from './ArcanaSigils';
import { WaxSealSvg } from './WaxSealSvg';
import { PricingExitSurvey } from './PricingExitSurvey';
import {
  emitCheckoutClick,
  emitPricingViewOnce,
  emitSampleOpenOnce,
} from '../lib/pricingMicroscope';
import '../styles/dossier-preview.css';

export interface MonographVitrineProps {
  displayedChart: MatrixChart;
  soloChartA: MatrixChart;
  compatLabel: string;
  pairResult: object | null;
  dossier?: PersonalDossier;
  birthDate?: BirthDateInput;
  targetYear?: number;
  isPersonalUnlocked: boolean;
  isCouplesUnlocked: boolean;
  isFamilyUnlocked: boolean;
  onOpenSample: () => void;
  onOpenCheckout: (sku: CheckoutSku, contextLabel: string) => void;
}

export function MonographVitrine({
  displayedChart,
  soloChartA,
  compatLabel,
  pairResult,
  dossier: dossierProp,
  birthDate,
  targetYear = 2026,
  isPersonalUnlocked,
  isCouplesUnlocked,
  isFamilyUnlocked,
  onOpenSample,
  onOpenCheckout,
}: MonographVitrineProps) {
  const [expandedChapter, setExpandedChapter] = useState<number>(1);
  const [pricingSeen, setPricingSeen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const coreEntry = getArcana(displayedChart.nodes.E.value);
  const dossier = useMemo(
    () => dossierProp ?? synthesizePersonalDossier(displayedChart, { birthDate, targetYear }),
    [dossierProp, displayedChart, birthDate, targetYear]
  );
  const offer = useOffer('couples', pairResult ? 'result' : 'page', pairResult);

  useEffect(() => {
    const markSeen = () => {
      setPricingSeen(true);
      emitPricingViewOnce(
        { surface: 'editions_vitrine', source: 'home_editions' },
        { path: '/' },
      );
    };
    if (
      typeof window !== 'undefined' &&
      (window.location.hash === '#act-editions' || window.location.hash === '#pricing')
    ) {
      markSeen();
      return;
    }
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          markSeen();
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleOpenSample = () => {
    emitSampleOpenOnce(
      { surface: 'editions_vitrine', source: 'home_editions' },
      { path: '/' },
    );
    onOpenSample();
  };

  const handleOpenCheckout = (sku: CheckoutSku, contextLabel: string) => {
    emitCheckoutClick(
      { sku, surface: 'editions_vitrine', source: 'home_editions' },
      { path: '/' },
    );
    onOpenCheckout(sku, contextLabel);
  };

  return (
    <section ref={sectionRef} className="ap-act-section no-print" aria-labelledby="editions-act-heading">
      <div className="ap-editorial-shell">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1rem 2rem',
          }}
        >
          <div style={{ maxWidth: '64ch' }}>
            <span className="ap-act-eyebrow">Free chart above — optional written editions below</span>
            <h2 id="editions-act-heading" style={{ color: 'var(--ivory)' }}>
              Keep the Calculator Free. Unlock the Full Written Guide When You’re Ready.
            </h2>
            <p style={{ marginTop: '0.48rem', color: 'var(--ivory-muted)', fontSize: '0.98rem' }}>
              Your live chart, 64-point age timeline, and SVG exports stay free forever. Read Chapter 1 for your birth date below right now — then decide if you want all 12 chapters and a print-ready PDF for a single one-time payment.
            </p>
          </div>

          <button
            type="button"
            className="ap-hairline-link"
            onClick={handleOpenSample}
          >
            Inspect complete unedited A4 sample
            <ArrowUpRight size={15} strokeWidth={1.7} />
          </button>
        </div>

        {/* Openable 3D Book + Live 12-Chapter Interactive Monograph TOC */}
        <div className="ap-vitrine-split">
          <div className="ap-vitrine-book-col">
            <InteractiveBookPreview
              chart={displayedChart}
              onOpenSample={handleOpenSample}
            />
          </div>

          <div className="ap-vitrine-toc-col" aria-label="12-chapter live monograph table of contents">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.85rem' }}>
              <div>
                <span className="font-display" style={{ fontStyle: 'italic', fontSize: '0.98rem', color: 'var(--gold)' }}>
                  Built from your exact chart numbers — preview before paying
                </span>
                <h3 style={{ fontSize: '1.38rem', color: 'var(--ivory)', marginTop: '0.12rem' }}>
                  Read Chapter 1 Free, Browse Chapters 2–12
                </h3>
              </div>
              <span className="ap-vertex-chip is-locked">
                <Unlock size={11} strokeWidth={2} />
                Ch. 1 Free
              </span>
            </div>

            <div className="ap-toc-list">
              {dossier.chapters.map((chapter) => {
                const isOpen = expandedChapter === chapter.index;
                const isFree = !chapter.previewLocked || isPersonalUnlocked;
                return (
                  <div
                    key={chapter.slug}
                    className={
                      isOpen
                        ? isFree
                          ? 'ap-toc-item is-open is-free'
                          : 'ap-toc-item is-open'
                        : 'ap-toc-item'
                    }
                  >
                    <button
                      type="button"
                      className="ap-toc-trigger"
                      aria-expanded={isOpen}
                      onClick={() => {
                        playSwitchDetent();
                        setExpandedChapter(isOpen ? 0 : chapter.index);
                      }}
                    >
                      <span className="ap-toc-num tabular">
                        {String(chapter.index).padStart(2, '0')}
                      </span>
                      <span className="ap-toc-titles">
                        <strong style={{ color: isOpen ? 'var(--gold-bright)' : 'var(--ivory)' }}>
                          {chapter.title}
                        </strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--ivory-subtle)' }}>
                          {chapter.subtitle}
                        </span>
                      </span>
                      <span className="ap-toc-right">
                        <span className="ap-toc-arcana-row">
                          {chapter.arcanaRefs.slice(0, 3).map((num) => (
                            <span key={num} className="ap-toc-arcana-chip tabular">
                              {getArcana(num).roman}
                            </span>
                          ))}
                        </span>
                        {isFree ? (
                          <span className="ap-toc-state is-free">Read</span>
                        ) : (
                          <Lock size={14} strokeWidth={1.8} color="#B2925A" aria-label="Included in full monograph" />
                        )}
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="ap-toc-body">
                        {isFree ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.78rem' }}>
                            {chapter.sections.map((sec) => (
                              <div key={sec.heading} style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
                                <strong className="font-display" style={{ fontSize: '1.08rem', color: 'var(--gold-bright)' }}>
                                  {sec.heading}
                                </strong>
                                <p style={{ fontSize: '0.9rem', color: 'var(--ivory-muted)', lineHeight: 1.6 }}>
                                  {sec.body}
                                </p>
                                {sec.prompt && (
                                  <p style={{ fontSize: '0.84rem', color: 'var(--emerald-glow)', fontStyle: 'italic' }}>
                                    Mirror question: {sec.prompt}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.72rem' }}>
                            <div className="ap-toc-specimen">
                              <div className="ap-toc-specimen-head">
                                <span className="font-display" style={{ fontStyle: 'italic', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                                  Folio Plate — Ch.&nbsp;{String(chapter.index).padStart(2, '0')}
                                </span>
                                <span className="tabular" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                                  {chapter.sections.length} printable spreads
                                </span>
                              </div>

                              <ul className="ap-toc-specimen-sections">
                                {chapter.sections.map((sec, idx) => (
                                  <li key={sec.heading}>
                                    <span className="tabular" style={{ fontSize: '0.76rem', color: '#7d5b24' }}>
                                      {chapter.index}.{idx + 1}
                                    </span>
                                    <span>{sec.heading}</span>
                                  </li>
                                ))}
                              </ul>

                              <p className="ap-toc-specimen-copy">
                                {chapter.teaser} {chapter.sections[0]?.body.slice(0, 145).replace(/\s+\S*$/, '')}...
                              </p>

                              <div className="ap-toc-specimen-footer">
                                <span className="ap-toc-specimen-price tabular">
                                  Personal {SKU_CATALOG.personal.formattedPrice} / Couples {SKU_CATALOG.couples.formattedPrice} one-time
                                </span>
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-ink"
                                  style={{ minHeight: '44px', padding: '0.45rem 1.05rem', fontSize: '0.86rem' }}
                                  onClick={() => handleOpenCheckout('personal', soloChartA.label)}
                                >
                                  Unlock all 12 chapters — {SKU_CATALOG.personal.formattedPrice}
                                </button>
                              </div>
                            </div>
                            {!isPersonalUnlocked && <UnlockTrust />}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Two Balanced Collector Edition Slabs */}
        <div className="ap-editions-pair-grid">
          {/* Personal Folio ($9.99) — Harmonized Aged Museum Cotton Parchment */}
          <article className="ap-edition-slab ap-edition-ivory">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
                <div>
                  <span
                    className="font-display"
                    style={{ fontStyle: 'italic', fontSize: '1rem', color: 'var(--gold-deep)' }}
                  >
                    For One Birth Date — Pay Once
                  </span>
                  <h3 style={{ fontSize: '1.86rem', color: 'var(--etch-ink)', marginTop: '0.1rem' }}>
                    {SKU_CATALOG.personal.title}
                  </h3>
                </div>
                <div className="ap-sigil-cartouche" style={{ width: 52, height: 52 }} aria-hidden="true">
                  <ArcanaSigil number={coreEntry.number} size={32} tone="copper" decorative />
                </div>
              </div>

              <div className="ap-edition-price-stack">
                <strong className="ap-edition-price" style={{ color: 'var(--etch-ink)' }}>
                  {SKU_CATALOG.personal.formattedPrice}
                </strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--etch-muted)' }}>
                  {SKU_CATALOG.personal.billingNote}
                </span>
              </div>

              <p style={{ fontSize: '0.92rem', color: 'var(--etch-muted)' }}>
                {SKU_CATALOG.personal.summary}
              </p>

              <ul className="ap-edition-list" style={{ color: 'var(--etch-ink)' }}>
                {SKU_CATALOG.personal.includes.map((line) => (
                  <li key={line}>
                    <Check size={16} strokeWidth={2} color="#204A3F" style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              {!isPersonalUnlocked && <UnlockTrust />}
            </div>

            <button
              type="button"
              className="ap-btn ap-btn-ink"
              style={{ width: '100%', minHeight: '52px' }}
              onClick={() => handleOpenCheckout('personal', soloChartA.label)}
            >
              {isPersonalUnlocked ? 'Open unlocked Personal Folio' : `Unlock Personal Folio — ${SKU_CATALOG.personal.formattedPrice}`}
            </button>
          </article>

          {/* Couples Edition ($19.99) — Deep Obsidian & Crimson Wax */}
          <article className="ap-edition-slab ap-edition-obsidian">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                    <span className="ap-edition-badge-crimson">
                      {SKU_CATALOG.couples.badge ?? 'Recommended for Couples'}
                    </span>
                  </div>
                  <span
                    className="font-display"
                    style={{ fontStyle: 'italic', fontSize: '1rem', color: 'var(--gold)' }}
                  >
                    For Two Partners — Recommended
                  </span>
                  <h3 style={{ fontSize: '1.86rem', color: 'var(--ivory)', marginTop: '0.06rem' }}>
                    {SKU_CATALOG.couples.title}
                  </h3>
                </div>
                <WaxSealSvg size={50} variant="crimson" monogram="II" />
              </div>

              <div className="ap-edition-price-stack">
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem' }}>
                  <strong className="ap-edition-price" style={{ color: 'var(--gold-bright)' }}>
                    {SKU_CATALOG.couples.formattedPrice}
                  </strong>
                </div>
                {SKU_CATALOG.couples.valueNote && (
                  <span className="ap-edition-value-note">
                    {SKU_CATALOG.couples.valueNote}
                  </span>
                )}
                <span style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)' }}>
                  {SKU_CATALOG.couples.billingNote}
                </span>
              </div>

              <p style={{ fontSize: '0.92rem', color: 'var(--ivory-muted)' }}>
                {SKU_CATALOG.couples.summary}
              </p>

              <ul className="ap-edition-list" style={{ color: 'var(--ivory)' }}>
                {SKU_CATALOG.couples.includes.map((line) => (
                  <li key={line}>
                    <Check size={16} strokeWidth={2} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              {!isCouplesUnlocked && <UnlockTrust />}
              <button
                ref={offer.ref}
                type="button"
                className="ap-btn ap-btn-wax"
                style={{ width: '100%', minHeight: '52px' }}
                onClick={event => {
                  offer.onClick(event);
                  handleOpenCheckout('couples', compatLabel);
                }}
              >
                {isCouplesUnlocked ? 'Open unlocked Couples Monograph' : `Unlock Couples Monograph — ${SKU_CATALOG.couples.formattedPrice}`}
              </button>
            </div>
          </article>
        </div>

        {/* Compact Horizontal 3rd Collector Strip: Family & Circle 5-Chart Pass */}
        <article className="ap-family-pass-strip" aria-label="Family and Circle 5-Chart Pass">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxWidth: '64ch' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span className="ap-vertex-chip" style={{ borderColor: 'rgba(217, 179, 114, 0.48)', color: 'var(--gold-bright)' }}>
                <Gift size={12} strokeWidth={1.8} />
                {SKU_CATALOG.family.badge ?? '5-Chart Pass'}
              </span>
              {SKU_CATALOG.family.valueNote && (
                <span className="ap-edition-value-note">
                  {SKU_CATALOG.family.valueNote}
                </span>
              )}
            </div>
            <h3 style={{ fontSize: '1.46rem', color: 'var(--ivory)' }}>
              {SKU_CATALOG.family.title} — Personal + Couples + Child Matrix Folios
            </h3>
            <p style={{ fontSize: '0.89rem', color: 'var(--ivory-muted)', lineHeight: 1.54 }}>
              Cover up to 5 people saved in your browser Vault — partners, kids, parents, or close friends — with Personal, Couples, and non-clinical Child Matrix readings plus a printable Gift Keepsake Certificate.
            </p>
            {!isFamilyUnlocked && <UnlockTrust />}
          </div>

          <div className="ap-family-pass-cta">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.55rem' }}>
              <strong className="ap-edition-price tabular" style={{ fontSize: '2rem', color: 'var(--gold-bright)' }}>
                {SKU_CATALOG.family.formattedPrice}
              </strong>
            </div>
            <button
              type="button"
              className="ap-btn ap-btn-gold"
              style={{ minHeight: '50px' }}
              onClick={() => handleOpenCheckout('family', `${soloChartA.label} — Family & Circle Vault`)}
            >
              <Sparkles size={15} strokeWidth={1.8} />
              {isFamilyUnlocked ? 'Open unlocked Family Pass' : `Unlock 5-Chart Family Pass — ${SKU_CATALOG.family.formattedPrice}`}
            </button>
          </div>
        </article>

        {/* 3-Point Anti-Subscription Guarantee Strip */}
        <AntiSubscriptionTrustBar />

        {/* 4-Pillar Trust Bar */}
        <div className="ap-trust-pillars-grid" aria-label="ArcanaPair trust commitments">
          {TRUST_PILLARS.map((pillar) => (
            <div key={pillar.id} className="ap-trust-pillar">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--gold-bright)' }}>
                <ShieldCheck size={15} strokeWidth={1.8} color="#6AC2A8" />
                {pillar.title}
              </strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)', lineHeight: 1.54 }}>
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Honest Underwriting-Grade "Is This For You / Not For You" Strip */}
        <div className="ap-fit-check-grid" aria-label="Honest editorial fit check">
          <div className="ap-fit-col is-yes">
            <h3 style={{ fontSize: '1.28rem', color: 'var(--emerald-glow)' }}>
              {FIT_CHECK_COPY.forYouTitle}
            </h3>
            <ul>
              {FIT_CHECK_COPY.forYou.map((item) => (
                <li key={item}>
                  <Check size={15} strokeWidth={2} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ap-fit-col is-no">
            <h3 style={{ fontSize: '1.28rem', color: 'var(--copper-glow)' }}>
              {FIT_CHECK_COPY.notForYouTitle}
            </h3>
            <ul>
              {FIT_CHECK_COPY.notForYou.map((item) => (
                <li key={item}>
                  <span aria-hidden="true" style={{ color: 'var(--copper-glow)', fontWeight: 700, flexShrink: 0 }}>—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <PricingExitSurvey
        surface="editions_vitrine"
        path="/"
        armed={pricingSeen}
        disabled={isPersonalUnlocked || isCouplesUnlocked || isFamilyUnlocked}
      />
    </section>
  );
}
