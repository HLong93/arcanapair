import type {OpenEdition} from '../lib/folio';
import '../styles/karmic-child-pages.css';
import '../styles/home-vitrine.css';
import {useBilling} from '../billing';
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  Archive,
  Compass,
  Download,
  HeartHandshake,
  MessageSquareQuote,
  Stamp,
} from 'lucide-react';
import type { MatrixChart, NodeId, SavedChartRecord } from '../types/matrix';
import {
  computeCompatibilityFromCharts,
  computeSoloMatrix,
} from '../lib/matrix';
import { validateDateFields } from '../lib/dateFields';
import { synthesizePairDossier } from '../lib/synthesis';
import { listSavedCharts } from '../lib/vault';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA, SAMPLE_PERSONAS } from '../data/compatibility';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { SAMPLE_PAIR, sameDate, SmartDateBar, type DateFields } from '../components/DateInstrument';
import { SamplePairButton } from '../components/SamplePairButton';
import { OrreryAstrolabe } from '../components/OrreryAstrolabe';
import { useOffer } from '../components/useFunnel';
import { MonographDossierPreview } from '../components/MonographDossierPreview';
import { HarmonicFusionViz, type HarmonicLens } from '../components/HarmonicFusionViz';
import { CoupleConversationDeck } from '../components/CoupleConversationDeck';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { SoulMirrorSection } from '../components/SoulMirrorSection';
import { EmailSummaryCard } from '../components/EmailSummaryCard';
import { PrintButton } from '../components/Print';
import type { AppRoute } from '../components/Header';
import type { PartnerCorePair, PosterEdition } from '../lib/posterCanvas';
import type { ExportFormat } from '../components/PosterExport';

export interface CompatibilityPageProps {
  initialDateA?: DateFields;
  initialDateB?: DateFields;
  onNavigate: (path: AppRoute | `${AppRoute}#${string}`) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenInvite: (chart: MatrixChart) => void;
  onOpenPoster: (
    chart: MatrixChart,
    edition?: PosterEdition,
    initialFormat?: ExportFormat,
    partnerCores?: PartnerCorePair,
    trigger?: HTMLElement | null
  ) => void;
  onOpenCheckout: OpenEdition;
  onOpenVault: () => void;
  vaultVersion?: number;
}

const { dateA: DEFAULT_A, dateB: DEFAULT_B } = SAMPLE_PAIR;

function matchesDate(fields: DateFields, sample: DateFields) {
  return Number(fields.day) === Number(sample.day) && Number(fields.month) === Number(sample.month) && fields.year === sample.year;
}

function parseDate(fields: DateFields) {
  const check = validateDateFields(fields);
  if (!check.valid) return { valid: false as const, error: check.error };
  return {
    valid: true as const,
    day: check.day,
    month: check.month,
    year: check.year,
    label: fields.name.trim() || undefined,
  };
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
  const paceTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handlePaceKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const years = [2026, 2027] as const;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % years.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + years.length) % years.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = years.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    playSwitchDetent();
    setTargetYear(years[nextIndex]);
    paceTabRefs.current[nextIndex]?.focus();
  };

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
    setShowSample(false);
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
            <span className="ap-act-eyebrow">Free Couples Compatibility Chart — No Birth Time Needed</span>
            <h1 style={{ color: 'var(--ivory)' }}>
              Destiny Matrix Compatibility Calculator
            </h1>
            <p className="ap-print-only">
              {!readingReady ? 'Enter two valid dates to print a reading.' :
                `${includesExample ? 'Includes example data — ' : ''}Shared pace: ${targetYear} / Rule v1.1`}
            </p>
            <p className="no-print" style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '64ch', fontSize: '1.02rem' }}>
              Enter two birth dates to see your shared Major Arcana, friction points, and date-night prompts in seconds. Don’t want to type your birthday on someone else’s screen? Send a private invite link that shares only four derived numbers.
            </p>
            <p className="no-print" style={{ marginTop: '0.45rem', color: 'var(--ivory-muted)', fontSize: '0.94rem' }}>
              Only have one birth date?{' '}
              <a
                className="ap-chart-link"
                href="/destiny-matrix-love-line-calculator/"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/destiny-matrix-love-line-calculator/');
                }}
              >
                Calculate your personal Love Line first
              </a>
              .
            </p>
            <SamplePairButton onTry={() => {
              setDateA(DEFAULT_A);
              setDateB(DEFAULT_B);
              setActiveLens('shared');
              setShowSample(true);
            }} />
            <nav className="no-print" aria-label="Available languages" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.75rem', fontSize: '0.88rem' }}>
              <a href="/es/compatibilidad/" lang="es" hrefLang="es" style={{ color: 'var(--gold-bright)' }}>
                Español (Compatibilidad de pareja)
              </a>
              <span aria-hidden="true">/</span>
              <a href="/pt/compatibilidade/" lang="pt-BR" hrefLang="pt-BR" style={{ color: 'var(--gold-bright)' }}>
                Português (Compatibilidade de casal)
              </a>
            </nav>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button
              type="button"
              className="ap-btn ap-btn-wax"
              onClick={() => onOpenInvite(chartA)}
            >
              <Stamp size={15} strokeWidth={1.8} />
              Send Private Invite Link
            </button>
            <button
              type="button"
              className="ap-btn ap-btn-brass"
              disabled={!readingReady}
              onClick={(event) =>
                onOpenPoster(
                  compatChart,
                  'midnight',
                  'poster',
                  {
                    a: chartA.nodes.E.value,
                    b: chartB.nodes.E.value,
                  },
                  event.currentTarget
                )
              }
            >
              <Download size={15} strokeWidth={1.8} />
              Export 9:16 Share Card / SVG
            </button>
            <PrintButton disabled={!readingReady} />
          </div>
        </header>

        {/* Side-by-Side Partner A & Partner B Casting Cards */}
        <section className="ap-pair-input-grid no-print" aria-label="Partner A and Partner B date inputs">
          <div className="ap-v3-folio-card ap-route-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <strong className="font-display" style={{ fontSize: '1.32rem', color: '#E58558', minWidth: 0, overflowWrap: 'anywhere' }}>
                Partner A — {chartA.label}
              </strong>
              <span className="ap-vertex-chip" style={{ flexShrink: 0 }}>
                Core <strong>{getArcana(chartA.nodes.E.value).roman}</strong>
              </span>
            </div>
            <SmartDateBar
              idPrefix="compat-a"
              fields={dateA}
              onChange={(next) => {
                setShowSample(false);
                setDateA(next);
              }}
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
              <strong className="font-display" style={{ fontSize: '1.32rem', color: '#6AC2A8', minWidth: 0, overflowWrap: 'anywhere' }}>
                Partner B — {chartB.label}
              </strong>
              <span className="ap-vertex-chip is-locked" style={{ flexShrink: 0 }}>
                Core <strong>{getArcana(chartB.nodes.E.value).roman}</strong>
              </span>
            </div>
            <SmartDateBar
              idPrefix="compat-b"
              fields={dateB}
              onChange={(next) => {
                setShowSample(false);
                setDateB(next);
              }}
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
                <button
                  type="button"
                  className="ap-btn ap-btn-wax no-print"
                  disabled={!readingReady}
                  onClick={(event) =>
                    onOpenPoster(
                      compatChart,
                      'midnight',
                      'poster',
                      {
                        a: chartA.nodes.E.value,
                        b: chartB.nodes.E.value,
                      },
                      event.currentTarget
                    )
                  }
                >
                  <Download size={15} strokeWidth={1.8} />
                  Preview 9:16 Share Card
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Personalized Soul-Mirror Editorial Synthesis (Free Emotional Mirror + Zero-PII 5-Chapter Dossier) */}
        <SoulMirrorSection
          chartA={chartA}
          chartB={chartB}
          compatChart={compatChart}
          sharedArcanaNumbers={pairDossier.sharedArcana.map((item) => item.arcana)}
          targetYear={targetYear}
          readingReady={readingReady}
          unlockedCouples={billing.access.includes('couples') || billing.access.includes('family')}
          onUnlockCouples={() => {
            onOpenCheckout('couples', compatChart.label, {
              dateA,
              dateB,
              view: 'couples',
              confirmedA,
              confirmedB,
            });
          }}
          onOpenSample={() => onNavigate('/sample-report')}
        />

        {/* 5-Chapter Cross-Synthesized Pair Dossier */}
        <section className={readingReady ? undefined : 'no-print'} aria-labelledby="pair-dossier-heading" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
            <div style={{ minWidth: 0, maxWidth: '100%' }}>
              <span className="ap-act-eyebrow">Deterministic 5-chapter synastry synthesis</span>
              <h2 id="pair-dossier-heading" style={{ color: 'var(--ivory)', overflowWrap: 'anywhere' }}>
                Five Chapters for {chartA.label} &amp; {chartB.label}
              </h2>
            </div>

            <div className="ap-py-year-tabs" role="tablist" aria-label="Select shared pace year">
              {([2026, 2027] as const).map((yr, idx) => (
                <button
                  key={yr}
                  ref={(el) => {
                    paceTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  tabIndex={targetYear === yr ? 0 : -1}
                  aria-selected={targetYear === yr}
                  className={targetYear === yr ? 'ap-py-year-btn is-active' : 'ap-py-year-btn'}
                  onKeyDown={(event) => handlePaceKeyDown(event, idx)}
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
                  style={{ minWidth: 0, overflowWrap: 'anywhere' }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.25rem 0.6rem' }}>
                    <span className="tabular" style={{ fontSize: '0.78rem', color: 'var(--gold)', letterSpacing: '0.06em', flexShrink: 0 }}>
                      CHAPTER 0{chapter.index}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ivory-subtle)', minWidth: 0, overflowWrap: 'anywhere' }}>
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

        {/* Compliant First-Party Compatibility Email Summary Capture (Zero birth dates or names) */}
        <EmailSummaryCard
          mode="pair"
          coreArcana={compatChart.nodes.E.value}
          coreRoman={sharedCore.roman}
          coreTitle={sharedCore.title}
          karmicTailKey={compatChart.karmicTail.key}
          sharedCenter={compatChart.nodes.E.value}
          sharedUnionTitle={unionEntry.unionTitle}
          talentsTriad={[
            compatChart.nodes.B.value,
            compatChart.nodes.B1.value,
            compatChart.nodes.B2.value,
          ]}
          moneyLoveBridge={[
            compatChart.nodes.L.value,
            compatChart.nodes.M.value,
            compatChart.nodes.K.value,
          ]}
          summaryNote={unionEntry.gift.slice(0, 220)}
        />

        {/* Archival Collector Monograph Preview & Edition Value Anchor */}
        <MonographDossierPreview
          mode="couples"
          chartA={chartA}
          chartB={chartB}
          compatChart={compatChart}
          pairDossier={pairDossier}
          targetYear={targetYear}
          unlockedSkus={billing.access}
          disabled={!parsedA.valid || !parsedB.valid}
          primaryOfferRef={offer.ref}
          onPrimaryOfferClick={offer.onClick}
          onUnlock={(sku) => {
            const label =
              sku === 'personal'
                ? chartA.label
                : sku === 'family'
                  ? `${compatChart.label} — Family & Circle Vault`
                  : compatChart.label;
            onOpenCheckout(sku, label, {
              dateA,
              dateB: sku === 'personal' ? undefined : dateB,
              view: sku === 'personal' ? 'personal' : 'couples',
              confirmedA,
              confirmedB: sku === 'personal' ? false : confirmedB,
            });
          }}
          onOpenSample={() => onNavigate('/sample-report')}
          onOpenRefundPolicy={() => onNavigate('/legal#refunds')}
        />
      </div>
    </div>
  );
}
