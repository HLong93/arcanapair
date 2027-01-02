import { useMemo, useState } from 'react';
import '../styles/arcana-pages.css';
import '../styles/karmic-child-pages.css';
import '../styles/monograph-sheet.css';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Sparkles,
} from 'lucide-react';
import type { ArcanaNumber, MatrixChart, NodeId } from '../types/matrix';
import {
  ALL_NODE_IDS,
  computePersonalYear,
  computeSoloMatrix,
} from '../lib/matrix';
import { validateDateFields } from '../lib/dateFields';
import { ARCANA_QUADRANTS, getArcana } from '../data/arcana';
import { ARCANA_BACKLINKS, type InlineSegment } from '../data/arcanaBacklinks';
import { playSwitchDetent } from '../lib/atelierAudio';
import { ArcanaFoilCard } from '../components/ArcanaFoilCard';
import { SmartDateBar, type DateFields } from '../components/DateInstrument';
import type { AppRoute } from '../components/Header';

export interface ArcanaDetailPageProps {
  arcanaNumber: ArcanaNumber;
  onNavigate: (path: AppRoute) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
}

const DEFAULT_CHECK_DATE: DateFields = { name: '', day: '14', month: '7', year: '1988' };

function renderInlineSegments(
  segments: readonly InlineSegment[],
  onNavigate: (path: AppRoute) => void
) {
  return segments.map((seg, idx) => {
    if (typeof seg === 'string') return seg;
    return (
      <a
        key={`${seg.href}-${idx}`}
        href={seg.href}
        className="ap-arcana-inline-link"
        onClick={(e) => {
          e.preventDefault();
          playSwitchDetent();
          onNavigate(seg.href);
        }}
      >
        {seg.label}
      </a>
    );
  });
}

export function ArcanaDetailPage({
  arcanaNumber,
  onNavigate,
  onInspectNode,
}: ArcanaDetailPageProps) {
  const safeNum = Math.max(1, Math.min(22, Math.trunc(arcanaNumber))) as ArcanaNumber;
  const entry = getArcana(safeNum);
  const backlink = ARCANA_BACKLINKS[safeNum];
  const quadrantMeta = ARCANA_QUADRANTS[entry.quadrant];
  const prevNum = safeNum === 1 ? 22 : safeNum - 1;
  const nextNum = safeNum === 22 ? 1 : safeNum + 1;
  const prevEntry = getArcana(prevNum);
  const nextEntry = getArcana(nextNum);

  const [checkFields, setCheckFields] = useState<DateFields>(DEFAULT_CHECK_DATE);

  const parsedCheck = useMemo(() => {
    const res = validateDateFields(checkFields);
    if (!res.valid) return { valid: false as const, error: res.error };
    return { valid: true as const, day: res.day, month: res.month, year: res.year };
  }, [checkFields]);

  const checkChart = useMemo(() => {
    if (!parsedCheck.valid) return null;
    return computeSoloMatrix({
      year: parsedCheck.year,
      month: parsedCheck.month,
      day: parsedCheck.day,
    });
  }, [parsedCheck]);

  const matchingNodes = useMemo(() => {
    if (!checkChart) return [];
    return ALL_NODE_IDS.filter((id) => checkChart.nodes[id].value === safeNum).map(
      (id) => checkChart.nodes[id]
    );
  }, [checkChart, safeNum]);

  const py2026 = useMemo(
    () => (checkChart ? computePersonalYear(checkChart, 2026) : null),
    [checkChart]
  );
  const py2027 = useMemo(
    () => (checkChart ? computePersonalYear(checkChart, 2027) : null),
    [checkChart]
  );

  return (
    <div className="ap-page-stage">
      <div className="ap-editorial-shell" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--ivory-muted)' }}>
          <a
            href="/"
            className="ap-breadcrumb-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            Orrery
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/arcana"
            className="ap-breadcrumb-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/arcana');
            }}
          >
            22 Major Arcana
          </a>
          <span aria-hidden="true">/</span>
          <span style={{ color: 'var(--gold-bright)' }}>
            {entry.roman} {entry.title}
          </span>
        </nav>

        {/* Above-the-Fold Calculator & Karmic Tail Diversion Strip */}
        <aside
          className={`ap-arcana-context-strip${backlink.priority ? ' is-priority' : ''}`}
          aria-label="Full chart calculators"
        >
          <Compass size={17} className="ap-arcana-context-icon" aria-hidden="true" />
          <p>
            {backlink.priority && (
              <strong className="ap-arcana-context-lead">
                Want your full chart instead of one card?{' '}
              </strong>
            )}
            {renderInlineSegments(backlink.topStrip, onNavigate)}
          </p>
        </aside>

        {/* Hero with 3D Foil Card & Monograph Intro */}
        <section className="ap-v3-folio-card">
          <div className="ap-arcana-detail-hero">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <ArcanaFoilCard
                arcanaNumber={safeNum}
                finish="obsidian-gold"
                size="hero"
                initialTiltDeg={3}
                backSummary={entry.upright}
                backPractice={entry.weeklyMicroPractice}
                backPrompt={entry.reflectionPrompt}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                <span className="ap-vertex-chip">Arcana {safeNum} of 22</span>
                <span className="ap-vertex-chip is-locked">{quadrantMeta.label} Quadrant</span>
                <span className="ap-vertex-chip">{entry.element}</span>
              </div>

              <h1 style={{ color: 'var(--ivory)' }}>
                {entry.roman} — {entry.title}
              </h1>

              <p className="font-display" style={{ fontSize: '1.28rem', fontStyle: 'italic', color: 'var(--gold-bright)' }}>
                {entry.keyword} — {quadrantMeta.subtitle}
              </p>

              <p style={{ fontSize: '1.02rem', color: 'var(--ivory)', lineHeight: 1.68 }}>
                {entry.essence}
              </p>

              <div className="ap-v3-inlay is-emerald">
                <strong style={{ fontSize: '0.84rem', color: 'var(--emerald-glow)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Sparkles size={14} />
                  Try This in the Next 7 Days
                </strong>
                <p style={{ fontSize: '0.92rem', color: 'var(--ivory)', marginTop: '0.24rem' }}>
                  {entry.weeklyMicroPractice}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Deep Essay Grid */}
        <section className="ap-split-2" aria-label="In-depth archetype study">
          <article className="ap-v3-folio-card ap-route-panel">
            <h2 style={{ fontSize: '1.52rem', color: 'var(--gold-bright)' }}>
              Constructive Expression
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              {entry.upright}
            </p>
            <p style={{ marginTop: '0.7rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              <strong style={{ color: 'var(--ivory)' }}>Calling &amp; Craft:</strong> {entry.purposeTheme}
            </p>
          </article>

          <article className="ap-v3-folio-card ap-route-panel">
            <h2 style={{ fontSize: '1.52rem', color: 'var(--copper-glow)' }}>
              Shadow Sabotage Loop
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              {entry.shadowSabotage}
            </p>
            <p style={{ marginTop: '0.7rem', fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--ivory)' }}>
              Mirror question: {entry.reflectionPrompt}
            </p>
          </article>

          <article className="ap-v3-folio-card ap-route-panel">
            <h2 style={{ fontSize: '1.52rem', color: 'var(--ivory)' }}>
              Love &amp; Partner Needs
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              {entry.partnerNeeds}
            </p>
            <p style={{ marginTop: '0.65rem', color: 'var(--ivory-muted)', fontSize: '0.92rem' }}>
              {entry.loveTheme}
            </p>
          </article>

          <article className="ap-v3-folio-card ap-route-panel">
            <h2 style={{ fontSize: '1.52rem', color: 'var(--ivory)' }}>
              Money Channel Unlocker
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              {entry.moneyUnlocker}
            </p>
            <p style={{ marginTop: '0.65rem', color: 'var(--ivory-muted)', fontSize: '0.92rem' }}>
              {entry.moneyTheme}
            </p>
          </article>

          <article className="ap-v3-folio-card ap-route-panel">
            <h2 style={{ fontSize: '1.52rem', color: 'var(--emerald-glow)' }}>
              Child Gift Lens (Non-Clinical)
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              {entry.childGiftLens}
            </p>
            <p style={{ marginTop: '0.65rem', color: 'var(--ivory)', fontSize: '0.92rem' }}>
              <strong>Caregiver cue:</strong> {entry.childCareCue}
            </p>
          </article>

          <article className="ap-v3-folio-card ap-route-panel">
            <h2 style={{ fontSize: '1.52rem', color: 'var(--gold-bright)' }}>
              2026 / 2027 Annual Theme
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
              {entry.annualTheme}
            </p>
            <p style={{ marginTop: '0.65rem', color: 'var(--ivory-muted)', fontSize: '0.92rem' }}>
              <strong style={{ color: 'var(--ivory)' }}>First grounded step:</strong> {entry.firstAction}
            </p>
          </article>
        </section>

        {/* Mid-Page Karmic Tail & Full Chart Callout */}
        <section
          className="ap-v3-folio-card ap-arcana-tail-callout"
          aria-labelledby="arcana-karmic-bridge-heading"
        >
          <div className="ap-arcana-tail-callout-inner">
            <span className="ap-act-eyebrow" style={{ marginBottom: 0 }}>
              Rule v1.1 chart placement &amp; karmic tail bridge
            </span>
            <h2 id="arcana-karmic-bridge-heading" style={{ fontSize: '1.58rem', color: 'var(--ivory)' }}>
              {backlink.midHeading}
            </h2>
            <p className="ap-arcana-tail-callout-body">
              {renderInlineSegments(backlink.midBody, onNavigate)}
            </p>
          </div>
        </section>

        {/* Interactive Mini Calculator: Check if Arcana N sits in your chart */}
        <section className="ap-v3-folio-card" aria-labelledby="arcana-checker-heading">
          <div className="ap-split-2" style={{ alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <span className="ap-act-eyebrow" style={{ marginBottom: 0 }}>
                Live 39-node chart scanner
              </span>
              <h2 id="arcana-checker-heading" style={{ fontSize: '1.65rem', color: 'var(--ivory)' }}>
                Check if {entry.roman} {entry.title} ({safeNum}) Sits in Your Chart
              </h2>
              <SmartDateBar
                idPrefix="arcana-check"
                fields={checkFields}
                onChange={setCheckFields}
                error={parsedCheck.valid ? null : parsedCheck.error}
              />
            </div>

            <div className="ap-v3-inlay" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {checkChart && matchingNodes.length > 0 ? (
                <>
                  <strong style={{ color: 'var(--emerald-glow)' }}>
                    Yes — Arcana {safeNum} appears in {matchingNodes.length} position{matchingNodes.length > 1 ? 's' : ''} of your 39-node matrix:
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {matchingNodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        className="ap-quickfill-chip"
                        onClick={() => onInspectNode(checkChart, node.id)}
                      >
                        <Compass size={13} />
                        {node.shortLabel} ({node.id})
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ color: 'var(--ivory-muted)', fontSize: '0.92rem' }}>
                  Arcana {safeNum} ({entry.title}) does not sit on the 39 static nodes of this birth date — it may still visit temporarily as a Personal Year or 1.25-year precision age milestone.
                </p>
              )}

              {py2026 && py2027 && (
                <p className="tabular" style={{ fontSize: '0.84rem', color: 'var(--ivory-subtle)' }}>
                  Your Personal Years: 2026 = {getArcana(py2026.personalYearArcana).roman} ({py2026.personalYearArcana}) | 2027 = {getArcana(py2027.personalYearArcana).roman} ({py2027.personalYearArcana})
                  {(py2026.personalYearArcana === safeNum || py2027.personalYearArcana === safeNum) && ' — Active Annual Match!'}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Prev / Next Arcana Navigation */}
        <nav className="ap-arcana-pager" aria-label="Previous and next Arcana">
          <a
            href={`/arcana/${prevNum}`}
            className="ap-btn ap-btn-brass"
            onClick={(e) => {
              e.preventDefault();
              playSwitchDetent();
              onNavigate(`/arcana/${prevNum}`);
            }}
          >
            <ArrowLeft size={15} />
            {prevEntry.roman} {prevEntry.title}
          </a>

          <a
            href="/arcana"
            className="ap-btn ap-btn-quiet"
            onClick={(e) => {
              e.preventDefault();
              playSwitchDetent();
              onNavigate('/arcana');
            }}
          >
            All 22 Arcana
          </a>

          <a
            href={`/arcana/${nextNum}`}
            className="ap-btn ap-btn-brass"
            onClick={(e) => {
              e.preventDefault();
              playSwitchDetent();
              onNavigate(`/arcana/${nextNum}`);
            }}
          >
            {nextEntry.roman} {nextEntry.title}
            <ArrowRight size={15} />
          </a>
        </nav>
      </div>
    </div>
  );
}
