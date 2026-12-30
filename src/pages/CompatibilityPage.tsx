import type {OpenEdition} from '../lib/folio';
import {useBilling} from '../billing';
import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Compass,
  Download,
  HeartHandshake,
  MessageSquareQuote,
  Sparkles,
  Stamp,
} from 'lucide-react';
import type { MatrixChart, NodeId, SavedChartRecord } from '../types/matrix';
import {
  computeCompatibilityFromCharts,
  computeSoloMatrix,
  validateBirthDate,
} from '../lib/matrix';
import { synthesizePairDossier } from '../lib/synthesis';
import { listSavedCharts } from '../lib/vault';
import { SKU_CATALOG } from '../lib/checkout';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA, SAMPLE_PERSONAS } from '../data/compatibility';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { SAMPLE_PAIR, sameDate, SmartDateBar, type DateFields } from '../components/DateInstrument';
import { SamplePairButton } from '../components/SamplePairButton';
import { OrreryAstrolabe } from '../components/OrreryAstrolabe';
import { UnlockTrust } from '../components/UnlockTrust';
import { useOffer } from '../components/useFunnel';
import { HarmonicFusionViz, type HarmonicLens } from '../components/HarmonicFusionViz';
import { CoupleConversationDeck } from '../components/CoupleConversationDeck';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { PrintButton } from '../components/Print';
import type { AppRoute } from '../components/Header';
import type { PosterEdition } from '../lib/posterCanvas';

export interface CompatibilityPageProps {
  initialDateA?: DateFields;
  initialDateB?: DateFields;
  onNavigate: (path: AppRoute) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenInvite: (chart: MatrixChart) => void;
  onOpenPoster: (chart: MatrixChart, edition?: PosterEdition) => void;
  onOpenCheckout: OpenEdition;
  onOpenVault: () => void;
  vaultVersion?: number;
}

const { dateA: DEFAULT_A, dateB: DEFAULT_B } = SAMPLE_PAIR;

function matchesDate(fields: DateFields, sample: DateFields) {
  return Number(fields.day) === Number(sample.day) && Number(fields.month) === Number(sample.month) && fields.year === sample.year;
}

function parseDate(fields: DateFields) {
  const day = Number(fields.day);
  const month = Number(fields.month);
  const year = Number(fields.year);
  const check = validateBirthDate(year, month, day);
  if (!check.valid) return { valid: false as const, error: check.error ?? 'Invalid date.' };
  return { valid: true as const, day, month, year, label: fields.name.trim() || undefined };
}

export function CompatibilityPage({
  initialDateA,
  initialDateB,
  onNavigate,
  onInspectNode,
  onOpenInvite,
  onOpenPoster,
  onOpenCheckout,
  onOpenVault,
  vaultVersion = 0,
}: CompatibilityPageProps) {
  const [dateA, setDateA] = useState<DateFields>(initialDateA ?? DEFAULT_A);
  const [dateB, setDateB] = useState<DateFields>(initialDateB ?? DEFAULT_B);
  const [activeLens, setActiveLens] = useState<HarmonicLens>('shared');
  const [targetYear, setTargetYear] = useState<2026 | 2027>(2026);

  const billing = useBilling();
  const [showSample, setShowSample] = useState(false);
  const demo = showSample && sameDate(dateA, DEFAULT_A) && sameDate(dateB, DEFAULT_B);
  const savedCharts = useMemo(
    () => listSavedCharts(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vaultVersion]
  );

  const parsedA = useMemo(() => parseDate(dateA), [dateA]);
  const parsedB = useMemo(() => parseDate(dateB), [dateB]);
  const readingReady = parsedA.valid && parsedB.valid;
  const includesExample = (!initialDateA && matchesDate(dateA, DEFAULT_A)) || (!initialDateB && matchesDate(dateB, DEFAULT_B));

  const fallbackA = useMemo(
    () =>
      computeSoloMatrix({
        year: SAMPLE_PERSONAS.partnerA.year,
        month: SAMPLE_PERSONAS.partnerA.month,
        day: SAMPLE_PERSONAS.partnerA.day,
        label: SAMPLE_PERSONAS.partnerA.name,
      }),
    []
  );
  const fallbackB = useMemo(
    () =>
      computeSoloMatrix({
        year: SAMPLE_PERSONAS.partnerB.year,
        month: SAMPLE_PERSONAS.partnerB.month,
        day: SAMPLE_PERSONAS.partnerB.day,
        label: SAMPLE_PERSONAS.partnerB.name,
      }),
    []
  );

  const chartA = useMemo(() => {
    if (!parsedA.valid) return fallbackA;
    return computeSoloMatrix({
      year: parsedA.year,
      month: parsedA.month,
      day: parsedA.day,
      label: parsedA.label || 'Partner A',
    });
  }, [parsedA, fallbackA]);

  const chartB = useMemo(() => {
    if (!parsedB.valid) return fallbackB;
    return computeSoloMatrix({
      year: parsedB.year,
      month: parsedB.month,
      day: parsedB.day,
      label: parsedB.label || 'Partner B',
    });
  }, [parsedB, fallbackB]);

  const compatChart = useMemo(
    () => computeCompatibilityFromCharts(chartA, chartB),
    [chartA, chartB]
  );

  const pairDossier = useMemo(
    () => synthesizePairDossier(chartA, chartB, compatChart, targetYear),
    [chartA, chartB, compatChart, targetYear]
  );

  const unionEntry = COMPATIBILITY_DATA[compatChart.nodes.E.value];
  const sharedCore = getArcana(compatChart.nodes.E.value);
  const confirmedA = !sameDate(dateA, DEFAULT_A);
  const confirmedB = !sameDate(dateB, DEFAULT_B);
  // Reset the instance only for a new pair, not a name change or a rerender.
  const pairInstance = useMemo(() => ({}), [parsedA.day, parsedA.month, parsedA.year, parsedB.day, parsedB.month, parsedB.year]);
  const result = confirmedA && confirmedB;
  const offer = useOffer('couples', result ? 'result' : 'page', result ? pairInstance : null, parsedA.valid && parsedB.valid);

  const applySavedToSlot = (slot: 'A' | 'B', rec: SavedChartRecord) => {
    playPlateReveal();
    const fields: DateFields = {
      name: rec.name,
      day: String(rec.birthDate.day),
      month: String(rec.birthDate.month),
      year: String(rec.birthDate.year),
    };
    if (slot === 'A') setDateA(fields);
    else setDateB(fields);
  };

  return (
    <div className="ap-page-stage ap-calculator-page ap-compare-page">
      <div className="ap-editorial-shell" style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
        {/* Header */}
        <header className="ap-route-hero">
          <div>
            <span className="ap-act-eyebrow">Rule v1.1 Couples Compatibility Atelier</span>
            <h1 style={{ color: 'var(--ivory)' }}>
              Destiny Matrix Compatibility Calculator
            </h1>
            <p className="ap-print-only">
              {!readingReady ? 'Enter two valid dates to print a reading.' :
                `${includesExample ? 'Includes example data — ' : ''}Shared pace: ${targetYear} / Rule v1.1`}
            </p>
            <p className="no-print" style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '64ch', fontSize: '1.02rem' }}>
              Edit both dates to compare charts, or send a private invite that shares four chart values and keeps birth dates on your device.
            </p>
            <SamplePairButton onTry={() => {
              setDateA(DEFAULT_A);
              setDateB(DEFAULT_B);
              setActiveLens('shared');
              setShowSample(true);
            }} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button
              type="button"
              className="ap-btn ap-btn-wax"
              onClick={() => onOpenInvite(chartA)}
            >
              <Stamp size={15} strokeWidth={1.8} />
              Seal Private Partner Invite
            </button>
            <button
              type="button"
              className="ap-btn ap-btn-brass"
              onClick={() => onOpenPoster(compatChart, 'midnight')}
            >
              <Download size={15} strokeWidth={1.8} />
              Export Pair Poster / SVG
            </button>
            <PrintButton disabled={!readingReady} />
          </div>
        </header>

        {/* Side-by-Side Partner A & Partner B Casting Cards */}
        <section className="ap-pair-input-grid no-print" aria-label="Partner A and Partner B date inputs">
          <div className="ap-v3-folio-card ap-route-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <strong className="font-display" style={{ fontSize: '1.32rem', color: '#E58558' }}>
                Partner A — {chartA.label}
              </strong>
              <span className="ap-vertex-chip">
                Core <strong>{getArcana(chartA.nodes.E.value).roman}</strong>
              </span>
            </div>
            <SmartDateBar
              idPrefix="compat-a"
              fields={dateA}
              onChange={setDateA}
              error={parsedA.valid ? null : parsedA.error}
              showName
              namePlaceholder="Partner A name (optional)"
            />
            {savedCharts.length > 0 && (
              <div className="ap-vault-quickfill">
                <span style={{ fontSize: '0.76rem', color: 'var(--ivory-subtle)' }}>Vault quick-fill:</span>
                {savedCharts.slice(0, 4).map((rec) => (
                  <button
                    key={`a-${rec.id}`}
                    type="button"
                    className="ap-quickfill-chip"
                    onClick={() => applySavedToSlot('A', rec)}
                  >
                    {rec.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ap-v3-folio-card ap-route-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <strong className="font-display" style={{ fontSize: '1.32rem', color: '#6AC2A8' }}>
                Partner B — {chartB.label}
              </strong>
              <span className="ap-vertex-chip is-locked">
                Core <strong>{getArcana(chartB.nodes.E.value).roman}</strong>
              </span>
            </div>
            <SmartDateBar
              idPrefix="compat-b"
              fields={dateB}
              onChange={setDateB}
              error={parsedB.valid ? null : parsedB.error}
              showName
              namePlaceholder="Partner B name (optional)"
            />
            <div className="ap-vault-quickfill">
              {savedCharts.length > 0 ? (
                <>
                  <span style={{ fontSize: '0.76rem', color: 'var(--ivory-subtle)' }}>Vault quick-fill:</span>
                  {savedCharts.slice(0, 4).map((rec) => (
                    <button
                      key={`b-${rec.id}`}
                      type="button"
                      className="ap-quickfill-chip"
                      onClick={() => applySavedToSlot('B', rec)}
                    >
                      {rec.name}
                    </button>
                  ))}
                </>
              ) : (
                <button
                  type="button"
                  className="ap-quickfill-chip"
                  onClick={onOpenVault}
                >
                  <Archive size={13} />
                  Open Saved Charts Vault
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Live Harmonic Fusion Viz + Shared Union Summary */}
        <section id="pair-preview" tabIndex={-1} className={`ap-v3-folio-card${readingReady ? '' : ' no-print'}`}
          aria-label={demo ? 'Fictional couple compatibility matrix and reading' : 'Harmonic Pair Fusion geometry'}>
          <div className="ap-fusion-grid is-in-view">
            {demo ? (
              <div className="ap-orrery-frame">
                <OrreryAstrolabe chart={compatChart} onSelectNode={id => onInspectNode(compatChart, id)} />
              </div>
            ) : <div className="ap-fusion-viz-slot">
              <HarmonicFusionViz
                partnerAChart={chartA}
                partnerBChart={chartB}
                compatChart={compatChart}
                activeLens={activeLens}
                onSelectPartner={(lens) => {
                  playSwitchDetent();
                  setActiveLens(lens);
                }}
                onInspectCenter={() => onInspectNode(compatChart, 'E')}
              />
            </div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <WaxSealSvg size={54} variant="crimson" monogram={sharedCore.roman} />
                <div>
                  {demo && (
                    <span className="ap-demo-specimen-tag" style={{ marginBottom: '0.32rem' }}>
                      Fictional specimen — {SAMPLE_PAIR.label}
                    </span>
                  )}
                  <span className="ap-act-eyebrow" style={{ marginBottom: '0.1rem' }}>
                    Shared Center {sharedCore.roman} ({sharedCore.number}) — {sharedCore.title}
                  </span>
                  <h2 style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.2rem)', color: 'var(--ivory)' }}>
                    {unionEntry.unionTitle}
                  </h2>
                </div>
              </div>

              <p style={{ color: 'var(--ivory-muted)', lineHeight: 1.65 }}>
                {unionEntry.gift}
              </p>

              {pairDossier.sharedArcana.length > 0 && (
                <div className="ap-v3-inlay">
                  <strong style={{ fontSize: '0.84rem', color: 'var(--gold-bright)', display: 'block', marginBottom: '0.45rem' }}>
                    Mirrored &amp; Shared Arcana Across Your Primary Positions ({pairDossier.sharedArcana.length})
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {pairDossier.sharedArcana.slice(0, 6).map((item) => {
                      const arc = getArcana(item.arcana);
                      return (
                        <button
                          key={item.arcana}
                          type="button"
                          className="ap-quickfill-chip"
                          onClick={() => onNavigate(`/arcana/${item.arcana}`)}
                        >
                          {arc.roman} {arc.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {compatChart.alternateCenterNote && (
                <div className="ap-v3-inlay is-emerald" style={{ fontSize: '0.85rem', color: 'var(--ivory-muted)' }}>
                  <strong style={{ color: 'var(--emerald-glow)', display: 'block', marginBottom: '0.18rem' }}>
                    Open Rule v1.1 Center Proof
                  </strong>
                  {compatChart.alternateCenterNote.explanation}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                <button
                  type="button"
                  className="ap-btn ap-btn-gold"
                  onClick={() => onInspectNode(compatChart, 'E')}
                >
                  <Compass size={15} strokeWidth={1.8} />
                  Trace Merged Center E Proof
                </button>
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  onClick={() => onInspectNode(compatChart, 'D1')}
                >
                  Shared Karmic Tail ({compatChart.karmicTail.key})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 5-Chapter Cross-Synthesized Pair Dossier */}
        <section className={readingReady ? undefined : 'no-print'} aria-labelledby="pair-dossier-heading" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
            <div>
              <span className="ap-act-eyebrow">Deterministic 5-chapter synastry synthesis</span>
              <h2 id="pair-dossier-heading" style={{ color: 'var(--ivory)' }}>
                Five Chapters for {chartA.label} &amp; {chartB.label}
              </h2>
            </div>

            <div className="ap-py-year-tabs" role="tablist" aria-label="Select shared pace year">
              {([2026, 2027] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  role="tab"
                  aria-selected={targetYear === yr}
                  className={targetYear === yr ? 'ap-py-year-btn is-active' : 'ap-py-year-btn'}
                  onClick={() => {
                    playSwitchDetent();
                    setTargetYear(yr);
                  }}
                >
                  {yr} Pace
                </button>
              ))}
            </div>
          </div>

          <div className="ap-dossier-chapters-grid">
            {pairDossier.chapters.map((chapter) => {
              const isScript = chapter.index === 4;
              return (
                <article
                  key={chapter.index}
                  className={isScript ? 'ap-v3-folio-card ap-dossier-card is-highlight' : 'ap-v3-folio-card ap-dossier-card'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.6rem' }}>
                    <span className="tabular" style={{ fontSize: '0.78rem', color: 'var(--gold)', letterSpacing: '0.06em' }}>
                      CHAPTER 0{chapter.index}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ivory-subtle)' }}>
                      {chapter.subtitle}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.46rem', color: 'var(--ivory)', marginTop: '0.32rem' }}>
                    {chapter.title}
                  </h3>
                  <p style={{ marginTop: '0.65rem', fontSize: '0.94rem', color: 'var(--ivory-muted)', lineHeight: 1.65 }}>
                    {chapter.body}
                  </p>
                  {chapter.scriptOrPrompt && (
                    <div
                      className={isScript ? 'ap-v3-inlay is-copper' : 'ap-v3-inlay is-emerald'}
                      style={{ marginTop: '0.9rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}
                    >
                      {isScript ? (
                        <MessageSquareQuote size={18} color="#E58558" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                      ) : (
                        <HeartHandshake size={18} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                      )}
                      <p style={{ fontSize: '0.9rem', color: 'var(--ivory)', fontStyle: isScript ? 'italic' : 'normal' }}>
                        {chapter.scriptOrPrompt}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Couple Conversation Deck */}
        <section className="ap-v3-folio-card no-print" aria-label="Couple conversation card deck">
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <span className="ap-act-eyebrow">Draw a live conversation card</span>
            <h2 style={{ color: 'var(--ivory)' }}>Couple Conversation Deck</h2>
          </div>
          <CoupleConversationDeck
            compatChart={compatChart}
            partnerAChart={chartA}
            partnerBChart={chartB}
            partnerALabel={chartA.label}
            partnerBLabel={chartB.label}
            onOpenInvite={() => onOpenInvite(chartA)}
          />
        </section>

        {/* Couples Edition Collector CTA */}
        <section className="ap-edition-slab ap-edition-obsidian no-print" aria-label="Couples Edition monograph offer">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ maxWidth: '60ch', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                <span className="ap-edition-badge-crimson">{SKU_CATALOG.couples.badge}</span>
                <span className="ap-edition-badge-save">{SKU_CATALOG.couples.savingsLabel}</span>
              </div>
              <h2 style={{ fontSize: 'clamp(1.6rem, 2.4vw, 2.15rem)', color: 'var(--ivory)' }}>
                Unlock the Complete Couples Edition Monograph ({SKU_CATALOG.couples.formattedPrice})
              </h2>
              <p style={{ color: 'var(--ivory-muted)', fontSize: '0.94rem' }}>
                Includes both complete 12-chapter Personal Folios, your merged Rule v1.1 Compatibility Monograph, verbatim conflict repair scripts, 21-Day Reflection Checklists, and archival print-to-PDF layout — one-time purchase with a 7-day refund policy.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
                <strong className="ap-edition-price tabular" style={{ color: 'var(--gold-bright)' }}>
                  {SKU_CATALOG.couples.formattedPrice}
                </strong>
                {SKU_CATALOG.couples.anchorPriceUsd && (
                  <span className="ap-price-anchor tabular">
                    ${SKU_CATALOG.couples.anchorPriceUsd.toFixed(2)}
                  </span>
                )}
              </div>
              {!billing.access.includes('couples') && <UnlockTrust />}
              <button
                ref={offer.ref}
                type="button"
                className="ap-btn ap-btn-wax"
                disabled={!parsedA.valid || !parsedB.valid}
                onClick={event => {
                  offer.onClick(event);
                  onOpenCheckout('couples', compatChart.label, {dateA, dateB, view:'couples', confirmedA, confirmedB});
                }}
              >
                <Sparkles size={15} strokeWidth={1.8} />
                {billing.access.includes('couples') ? 'Open Couples Edition' : 'Unlock Couples Edition ($19.99)'}
              </button>
              <button
                type="button"
                className="ap-hairline-link"
                onClick={() => onNavigate('/sample-report')}
              >
                Read unedited Couples sample first
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
