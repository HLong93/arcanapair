import { useMemo, useState, type MouseEvent } from 'react';
import { ArrowUp, Check, Download } from 'lucide-react';
import { PrintButton } from './Print';
import type { MatrixChart, NodeId } from '../types/matrix';
import { ALL_NODE_IDS, computePersonalYear } from '../lib/matrix';
import { synthesizePairDossier, synthesizePersonalDossier } from '../lib/synthesis';
import { getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import { COMPATIBILITY_DATA, describeBalanceBridge } from '../data/compatibility';
import { getAncestralProgram, getUniversalYearBackdrop } from '../data/ancestral';
import { OctagramSvg } from './OctagramSvg';
import { ArcanaSigil } from './ArcanaSigils';
import { WaxSealSvg } from './WaxSealSvg';

export interface ReportSampleNavigation {
  directoryId: string;
  sharedReadingId: string;
  partnerAChecklistId: string;
  partnerBChecklistId: string;
  appendixId: string;
  onReturnToDirectory?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface ReportViewProps {
  soloChartA: MatrixChart;
  soloChartB?: MatrixChart | null;
  compatibilityChart?: MatrixChart | null;
  editionLabel: string;
  selectedNodeId?: NodeId | null;
  onSelectNode?: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenPoster?: (chart: MatrixChart) => void;
  supportEmail?: string;
  sampleNavigation?: ReportSampleNavigation;
}

interface SoloChecklistNavigation {
  id: string;
  directoryId: string;
  personLabel: string;
  onReturnToDirectory?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function SampleBackToDirectoryLink({
  directoryId,
  onReturnToDirectory,
}: {
  directoryId: string;
  onReturnToDirectory?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <a
      href={`#${directoryId}`}
      className="no-print ap-sample-back-link"
      onClick={onReturnToDirectory}
    >
      <ArrowUp size={13} strokeWidth={1.85} aria-hidden="true" />
      <span>Back to Explore this sample</span>
    </a>
  );
}

/**
 * Complete 39-node Rule v1.1 appendix code map.
 * leftHeart -> 'HW' and topHeart -> 'HN' so 'H1' and 'H2' belong exclusively
 * to the ancestral Paternal Material inner nodes.
 */
const APPENDIX_NODE_CODES: Record<NodeId, string> = {
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  E: 'E',
  F: 'F',
  G: 'G',
  H: 'H',
  I: 'I',
  S: 'S',
  F1: 'F1',
  F2: 'F2',
  G1: 'G1',
  G2: 'G2',
  H1: 'H1',
  H2: 'H2',
  I1: 'I1',
  I2: 'I2',
  A1: 'A1',
  A2: 'A2',
  B1: 'B1',
  B2: 'B2',
  C1: 'C1',
  C2: 'C2',
  D1: 'D1',
  D2: 'D2',
  leftHeart: 'HW',
  topHeart: 'HN',
  L: 'L',
  M: 'M',
  K: 'K',
  sky: 'Sky',
  earth: 'Earth',
  personalPurpose: 'P1',
  maleLine: 'M-Line',
  femaleLine: 'F-Line',
  socialPurpose: 'P2',
  spiritualPurpose: 'P3',
  planetaryPurpose: 'P4',
};

function formatAppendixFormula(formula: string): string {
  return formula
    .replace(/\bplanetaryPurpose\b/g, 'P4')
    .replace(/\bspiritualPurpose\b/g, 'P3')
    .replace(/\bsocialPurpose\b/g, 'P2')
    .replace(/\bpersonalPurpose\b/g, 'P1')
    .replace(/\bfemaleLine\b/g, 'F-Line')
    .replace(/\bmaleLine\b/g, 'M-Line')
    .replace(/\bleftHeart\b/g, 'HW')
    .replace(/\btopHeart\b/g, 'HN')
    .replace(/\bsky\b/g, 'Sky')
    .replace(/\bearth\b/g, 'Earth');
}

function readChecklistProgress(storageKey: string): number[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 21);
  } catch {
    return [];
  }
}

function writeChecklistProgress(storageKey: string, days: number[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(storageKey, JSON.stringify(days));
  } catch {
    // Ignore private-mode storage errors.
  }
}

function ChapterCrest({
  number,
  tone = 'copper',
  title,
  subtitle,
}: {
  number: number;
  tone?: 'ink' | 'copper' | 'brass' | 'sage';
  title: string;
  subtitle?: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          border: '1px solid var(--etch-rule-strong)',
          background: 'var(--linen-elevated)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
        aria-hidden="true"
      >
        <ArcanaSigil number={number} size={30} tone={tone} decorative />
      </div>
      <div>
        <h3 style={{ color: 'var(--etch-ink)' }}>{title}</h3>
        {subtitle && (
          <span
            className="tabular"
            style={{ fontSize: '0.84rem', color: 'var(--etch-muted)', display: 'block', marginTop: '0.08rem' }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function SoloMonographChapters({
  chart,
  headingPrefix,
  onSelectNode,
  checklistNavigation,
}: {
  chart: MatrixChart;
  headingPrefix?: string;
  onSelectNode?: (chart: MatrixChart, nodeId: NodeId) => void;
  checklistNavigation?: SoloChecklistNavigation;
}) {
  const dossier = useMemo(
    () => synthesizePersonalDossier(chart, { targetYear: 2026 }),
    [chart]
  );
  const py2027 = useMemo(() => computePersonalYear(chart, 2027), [chart]);
  const months2027 = useMemo(
    () =>
      MONTH_NAMES.map((monthName, index) => ({
        monthName,
        arc: getArcana(((py2027.personalYearArcana + index) % 22) + 1),
      })),
    [py2027.personalYearArcana]
  );
  const backdrop2027 = useMemo(
    () => getUniversalYearBackdrop(2027, py2027.universalYearArcana),
    [py2027.universalYearArcana]
  );

  const checklistKey = `arcanapair_wb21_${chart.nodes.A.value}_${chart.nodes.B.value}_${chart.nodes.C.value}_${chart.nodes.D.value}`;
  const [checkedDays, setCheckedDays] = useState<number[]>(() =>
    readChecklistProgress(checklistKey)
  );

  const toggleDay = (day: number) => {
    setCheckedDays((prev) => {
      const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b);
      writeChecklistProgress(checklistKey, next);
      return next;
    });
  };

  const core = getArcana(chart.nodes.E.value);
  const personality = getArcana(chart.nodes.A.value);
  const talent = getArcana(chart.nodes.B.value);
  const material = getArcana(chart.nodes.C.value);
  const tail = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );
  const bridge = describeBalanceBridge(
    chart.nodes.L.value,
    chart.nodes.K.value,
    chart.nodes.M.value
  );
  const loveArcana = getArcana(chart.nodes.L.value);
  const moneyArcana = getArcana(chart.nodes.K.value);
  const personalPurpose = getArcana(chart.nodes.personalPurpose.value);
  const socialPurpose = getArcana(chart.nodes.socialPurpose.value);
  const spiritualPurpose = getArcana(chart.nodes.spiritualPurpose.value);

  const py2026Arc = getArcana(dossier.personalYear.personalYearArcana);
  const py2027Arc = getArcana(py2027.personalYearArcana);

  const [f0, f1, f2] = chart.ancestralTriads.paternalSpiritual;
  const [g0, g1, g2] = chart.ancestralTriads.maternalSpiritual;
  const [h0, h1, h2] = chart.ancestralTriads.paternalMaterial;
  const [i0, i1, i2] = chart.ancestralTriads.maternalMaterial;
  const patSpirit = getAncestralProgram(f0);
  const matSpirit = getAncestralProgram(g0);
  const patMat = getAncestralProgram(h0);
  const matMat = getAncestralProgram(i0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {/* Solo Opening Plate & Core Arcana */}
      <div className="ap-monograph-section">
        <div className="ap-split-2" style={{ alignItems: 'center' }}>
          <div className="ap-reading-block">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '0.85rem' }}>
              <div className="ap-sigil-cartouche" aria-hidden="true">
                <ArcanaSigil number={core.number} size={42} tone="copper" decorative />
              </div>
              <div>
                <span
                  className="font-display"
                  style={{ fontStyle: 'italic', color: 'var(--brass-deep)', fontSize: '1rem', display: 'block' }}
                >
                  {headingPrefix ? `${headingPrefix} folio` : 'Personal folio'}
                </span>
                <h2 style={{ color: 'var(--etch-ink)', marginTop: '0.1rem' }}>{chart.label}</h2>
                {chart.birthDateSummary && (
                  <p className="tabular" style={{ fontSize: '0.88rem', marginTop: '0.12rem' }}>
                    Reference date: {chart.birthDateSummary}
                  </p>
                )}
              </div>
            </div>

            <p>
              <strong style={{ color: 'var(--etch-ink)' }}>
                Core center {core.roman} ({core.number}), {core.title}:
              </strong>{' '}
              {core.essence}
            </p>
            <p style={{ marginTop: '0.6rem' }}>{core.upright}</p>

            <div className="ap-inlay is-copper" style={{ marginTop: '0.95rem' }}>
              <strong style={{ fontSize: '0.86rem', color: 'var(--copper)' }}>
                Why Others Misread You — {dossier.maskVsCore.headline}
              </strong>
              <p style={{ marginTop: '0.22rem', fontSize: '0.92rem' }}>
                {dossier.maskVsCore.body}
              </p>
              <p style={{ fontStyle: 'italic', marginTop: '0.26rem', fontSize: '0.88rem' }}>
                Mirror prompt: {dossier.maskVsCore.prompt}
              </p>
            </div>
          </div>

          <div className="ap-plate-wrap" style={{ maxWidth: '410px' }}>
            <div className="ap-plate-frame" style={{ boxShadow: '0 14px 32px -12px rgba(24, 22, 20, 0.22)' }}>
              <OctagramSvg
                chart={chart}
                plateTheme="linen"
                compact
                selectedNodeId={null}
                interactive={Boolean(onSelectNode)}
                onSelectNode={(nodeId) => onSelectNode?.(chart, nodeId)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Repeating Arcana Amplifier Findings */}
      {dossier.repeatingArcana.length > 0 && (
        <div className="ap-monograph-section ap-print-keep-together">
          <ChapterCrest
            number={dossier.repeatingArcana[0].arcana}
            tone="brass"
            title="Repeating Arcana Signatures"
            subtitle={`${dossier.repeatingArcana.length} recurring themes across key octagon positions`}
          />
          <div className="ap-split-2" style={{ marginTop: '0.95rem', gap: '1rem 1.8rem' }}>
            {dossier.repeatingArcana.slice(0, 4).map((finding) => {
              const arc = getArcana(finding.arcana);
              return (
                <div key={finding.arcana} className="ap-inlay">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                    <strong style={{ color: 'var(--etch-ink)' }}>
                      {arc.roman} {arc.title} ({finding.count}x)
                    </strong>
                    <span className="ap-tag">
                      {finding.tier === 'dominant-signature' ? 'Dominant Signature' : 'Harmonic Echo'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.87rem', marginTop: '0.32rem' }}>{finding.synthesis}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Outer Vertices Summary */}
      <div className="ap-monograph-section">
        <ChapterCrest
          number={personality.number}
          tone="ink"
          title="Three foundational vertices & shadow sabotage loops"
          subtitle={`Day A ${personality.number} | Month B ${talent.number} | Year C ${material.number}`}
        />
        <div className="ap-split-2" style={{ marginTop: '1.15rem', gap: '1.5rem 2.25rem' }}>
          <div className="ap-reading-block">
            <strong className="font-display" style={{ fontSize: '1.22rem', color: 'var(--etch-ink)' }}>
              Day vertex A — {personality.number} {personality.title}
            </strong>
            <p style={{ marginTop: '0.28rem', fontSize: '0.93rem' }}>{personality.essence}</p>
            <p style={{ marginTop: '0.32rem', fontSize: '0.88rem' }}>
              <strong style={{ color: 'var(--etch-ink)' }}>Shadow sabotage loop:</strong> {personality.shadowSabotage}
            </p>
          </div>
          <div className="ap-reading-block">
            <strong className="font-display" style={{ fontSize: '1.22rem', color: 'var(--etch-ink)' }}>
              Month vertex B — {talent.number} {talent.title}
            </strong>
            <p style={{ marginTop: '0.28rem', fontSize: '0.93rem' }}>{talent.essence}</p>
            <p style={{ marginTop: '0.32rem', fontSize: '0.88rem' }}>
              Talent triad (<span className="tabular">{chart.talents.join('-')}</span>): {talent.firstAction}
            </p>
          </div>
          <div className="ap-reading-block">
            <strong className="font-display" style={{ fontSize: '1.22rem', color: 'var(--etch-ink)' }}>
              Year vertex C — {material.number} {material.title}
            </strong>
            <p style={{ marginTop: '0.28rem', fontSize: '0.93rem' }}>{material.moneyUnlocker}</p>
          </div>
          <div className="ap-reading-block">
            <strong className="font-display" style={{ fontSize: '1.22rem', color: 'var(--sage)' }}>
              Karmic tail ({chart.karmicTail.key}) — {tail.title}
            </strong>
            <p style={{ marginTop: '0.28rem', fontSize: '0.93rem' }}>{tail.corePattern}</p>
            <p style={{ marginTop: '0.32rem', fontSize: '0.88rem' }}>
              Growth invitation: {tail.growthInvitation}
            </p>
          </div>
        </div>
      </div>

      {/* Karmic Tail Deep Dive + 5-Step Reset */}
      <div className="ap-monograph-section ap-reading-block">
        <ChapterCrest
          number={chart.karmicTail.middle}
          tone="sage"
          title={`Karmic tail & 5-Step Reset: ${tail.title}`}
          subtitle={`Triad ${chart.karmicTail.key}`}
        />
        <p style={{ marginTop: '0.85rem' }}>{tail.shadowLoop}</p>
        <p style={{ marginTop: '0.55rem' }}>
          <strong style={{ color: 'var(--etch-ink)' }}>In close relationships:</strong> {tail.relationalEcho}
        </p>

        <ol style={{ margin: '0.8rem 0 0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.36rem', color: 'var(--etch-muted)', fontSize: '0.92rem' }}>
          {tail.fiveStepReset.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>

        <div className="ap-inlay is-sage" style={{ marginTop: '0.9rem' }}>
          <strong style={{ fontSize: '0.86rem', color: 'var(--sage)' }}>Grounded affirmation &amp; weekly step</strong>
          <p style={{ fontStyle: 'italic', marginTop: '0.18rem', fontSize: '0.93rem' }}>
            &ldquo;{tail.affirmation}&rdquo;
          </p>
          <p style={{ marginTop: '0.28rem', fontSize: '0.88rem' }}>
            Week-1 step: {tail.weeklyStep}
          </p>
        </div>
      </div>

      {/* Love & Money Bridge */}
      <div className="ap-monograph-section">
        <ChapterCrest
          number={chart.nodes.M.value}
          tone="copper"
          title="Love, money, and the connecting bridge"
          subtitle={`Love ${chart.loveLine.join('-')} | Money ${chart.moneyLine.join('-')}`}
        />
        <p style={{ marginTop: '0.75rem', maxWidth: '72ch' }}>
          <strong style={{ color: 'var(--etch-ink)' }}>{bridge.headline}:</strong> {bridge.tensionNote}{' '}
          {bridge.integrationCue}
        </p>
        <div className="ap-split-2" style={{ marginTop: '1.1rem' }}>
          <div className="ap-reading-block">
            <strong className="font-display" style={{ fontSize: '1.18rem', color: 'var(--copper)' }}>
              Love line ({chart.loveLine.join('-')}) — {loveArcana.title}
            </strong>
            <p style={{ marginTop: '0.3rem', fontSize: '0.93rem' }}>{loveArcana.partnerNeeds}</p>
          </div>
          <div className="ap-reading-block">
            <strong className="font-display" style={{ fontSize: '1.18rem', color: 'var(--etch-ink)' }}>
              Money line ({chart.moneyLine.join('-')}) — {moneyArcana.title}
            </strong>
            <p style={{ marginTop: '0.3rem', fontSize: '0.93rem' }}>{moneyArcana.moneyUnlocker}</p>
          </div>
        </div>
      </div>

      {/* Ancestral Paternal & Maternal Triads (Rule v1.1 39-Node Proof) */}
      <div className="ap-monograph-section ap-print-keep-together">
        <ChapterCrest
          number={chart.nodes.S.value}
          tone="brass"
          title="Ancestral Paternal & Maternal Triads (Rule v1.1)"
          subtitle={`Lineage Center S = ${chart.nodes.S.value} | Core Center E = ${chart.nodes.E.value}`}
        />
        <div className="ap-split-2" style={{ marginTop: '1rem', gap: '1.1rem 1.8rem' }}>
          <div className="ap-inlay">
            <strong style={{ color: 'var(--etch-ink)' }}>
              Paternal Spiritual ({f0}-{f1}-{f2}) — {getArcana(f0).title}
            </strong>
            <p style={{ fontSize: '0.88rem', marginTop: '0.28rem' }}>{patSpirit.paternalGift}</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.24rem' }}>
              <strong style={{ color: 'var(--etch-ink)' }}>Task:</strong> {patSpirit.paternalTask}
            </p>
          </div>
          <div className="ap-inlay">
            <strong style={{ color: 'var(--etch-ink)' }}>
              Maternal Spiritual ({g0}-{g1}-{g2}) — {getArcana(g0).title}
            </strong>
            <p style={{ fontSize: '0.88rem', marginTop: '0.28rem' }}>{matSpirit.maternalGift}</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.24rem' }}>
              <strong style={{ color: 'var(--etch-ink)' }}>Task:</strong> {matSpirit.maternalTask}
            </p>
          </div>
          <div className="ap-inlay">
            <strong style={{ color: 'var(--etch-ink)' }}>
              Paternal Material ({h0}-{h1}-{h2}) — {getArcana(h0).title}
            </strong>
            <p style={{ fontSize: '0.88rem', marginTop: '0.28rem' }}>{patMat.paternalGift}</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.24rem' }}>
              <strong style={{ color: 'var(--etch-ink)' }}>Task:</strong> {patMat.paternalTask}
            </p>
          </div>
          <div className="ap-inlay">
            <strong style={{ color: 'var(--etch-ink)' }}>
              Maternal Material ({i0}-{i1}-{i2}) — {getArcana(i0).title}
            </strong>
            <p style={{ fontSize: '0.88rem', marginTop: '0.28rem' }}>{matMat.maternalGift}</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.24rem' }}>
              <strong style={{ color: 'var(--etch-ink)' }}>Task:</strong> {matMat.maternalTask}
            </p>
          </div>
        </div>
        <div className="ap-inlay is-sage" style={{ marginTop: '0.85rem' }}>
          <strong style={{ fontSize: '0.84rem', color: 'var(--sage)' }}>
            S vs. E ancestral anchor disclosure (S ≡ 2E mod 9)
          </strong>
          <p style={{ fontSize: '0.84rem', marginTop: '0.2rem' }}>
            {chart.ancestralTriads.alternateAncestralNote.explanation}
          </p>
        </div>
      </div>

      {/* 2026 & 2027 Personal Year + 12 Monthly Transition Cues + 64-Point Precision Highlights */}
      <div className="ap-monograph-section">
        <div className="ap-print-keep-together">
          <ChapterCrest
            number={py2026Arc.number}
            tone="copper"
            title="2026 & 2027 Personal Year Resonance"
            subtitle={`2026: ${py2026Arc.roman} ${py2026Arc.title} | 2027: ${py2027Arc.roman} ${py2027Arc.title}`}
          />
          <div className="ap-split-2" style={{ marginTop: '0.95rem' }}>
            <div className="ap-inlay is-copper">
              <strong style={{ color: 'var(--etch-ink)' }}>
                2026 Personal Year — {py2026Arc.roman} {py2026Arc.title} ({py2026Arc.number})
              </strong>
              <p className="tabular" style={{ fontSize: '0.8rem', marginTop: '0.16rem' }}>
                {dossier.personalYear.formula}
              </p>
              <p style={{ fontSize: '0.89rem', marginTop: '0.3rem' }}>{py2026Arc.annualTheme}</p>
            </div>
            <div className="ap-inlay">
              <strong style={{ color: 'var(--etch-ink)' }}>
                2027 Personal Year — {py2027Arc.roman} {py2027Arc.title} ({py2027Arc.number})
              </strong>
              <p className="tabular" style={{ fontSize: '0.8rem', marginTop: '0.16rem' }}>
                {py2027.formula}
              </p>
              <p style={{ fontSize: '0.89rem', marginTop: '0.3rem' }}>{py2027Arc.annualTheme}</p>
              <p style={{ fontSize: '0.82rem', marginTop: '0.28rem', color: 'var(--etch-muted)' }}>
                <strong style={{ color: 'var(--etch-ink)' }}>Universal Year {py2027.universalYearArcana} backdrop ({backdrop2027.title}):</strong>{' '}
                {backdrop2027.collectiveTone}
              </p>
            </div>
          </div>
          {dossier.activeAgePoint && dossier.exactAge !== undefined && (
            <p style={{ marginTop: '0.7rem', fontSize: '0.88rem' }}>
              <strong style={{ color: 'var(--etch-ink)' }}>64-Point Precision Ring Locator:</strong>{' '}
              At age <span className="tabular">{dossier.exactAge.toFixed(2)}</span>, your active 1.25-year window is{' '}
              <span className="tabular">{dossier.activeAgePoint.startAge}–{dossier.activeAgePoint.endAge}</span> governed by{' '}
              <strong style={{ color: 'var(--copper)' }}>
                {getArcana(dossier.activeAgePoint.arcana).roman} {getArcana(dossier.activeAgePoint.arcana).title}
              </strong>{' '}
              (<span className="tabular">{dossier.activeAgePoint.formula}</span>).
            </p>
          )}
        </div>

        <div className="ap-print-keep-together" style={{ marginTop: '1rem' }}>
          <h4 style={{ color: 'var(--etch-ink)', fontSize: '1.08rem', marginBottom: '0.22rem' }}>
            2027 Monthly Transition Cues (Jan–Dec)
          </h4>
          <p style={{ fontSize: '0.84rem', marginBottom: '0.55rem' }}>
            Twelve monthly focus shifts stepping sequentially around the 22 Major Arcana from your 2027 Year Card ({py2027Arc.roman} {py2027Arc.title}).
          </p>
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Arcana</th>
                  <th>Theme</th>
                  <th>Transition cue</th>
                </tr>
              </thead>
              <tbody>
                {months2027.map(({ monthName, arc }) => (
                  <tr key={monthName}>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{monthName}</td>
                    <td className="tabular" style={{ whiteSpace: 'nowrap' }}>
                      {arc.roman} {arc.title}
                    </td>
                    <td>{arc.keyword}</td>
                    <td>{arc.firstAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Three Purposes Synthesis */}
      <div className="ap-monograph-section ap-print-keep-together">
        <ChapterCrest
          number={personalPurpose.number}
          tone="brass"
          title="Three purposes synthesis"
          subtitle={`Personal ${personalPurpose.number} | Social ${socialPurpose.number} | Spiritual ${spiritualPurpose.number}`}
        />
        <div className="ap-table-wrap" style={{ marginTop: '0.9rem' }}>
          <table className="ap-table">
            <thead>
              <tr>
                <th>Horizon</th>
                <th className="num">Arcana</th>
                <th>Archetype</th>
                <th>Reflective direction</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Personal (Sky + Earth)</td>
                <td className="num">{personalPurpose.number}</td>
                <td>{personalPurpose.title}</td>
                <td>{personalPurpose.purposeTheme}</td>
              </tr>
              <tr>
                <td>Social (Ancestral lines)</td>
                <td className="num">{socialPurpose.number}</td>
                <td>{socialPurpose.title}</td>
                <td>{socialPurpose.purposeTheme}</td>
              </tr>
              <tr>
                <td>Spiritual synthesis</td>
                <td className="num">{spiritualPurpose.number}</td>
                <td>{spiritualPurpose.title}</td>
                <td>{spiritualPurpose.purposeTheme}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Age Cycles (Decades + 64-pt Note) */}
      <div className="ap-monograph-section ap-print-keep-together">
        <h3 style={{ color: 'var(--etch-ink)' }}>Age cycles from 0 to 80 years (64-point binary midpoint ring)</h3>
        <div className="ap-table-wrap" style={{ marginTop: '0.75rem' }}>
          <table className="ap-table">
            <thead>
              <tr>
                <th>Span</th>
                <th className="num">Midpoint</th>
                <th>Archetype</th>
                <th>1.25-yr sequence</th>
              </tr>
            </thead>
            <tbody>
              {chart.ageCycles.map((cycle, decadeIdx) => {
                const entry = getArcana(cycle.arcana);
                const slice = chart.ageTimeline.slice(decadeIdx * 8, decadeIdx * 8 + 8);
                return (
                  <tr key={`${cycle.startAge}-${cycle.endAge}`}>
                    <td className="tabular" style={{ whiteSpace: 'nowrap' }}>
                      {cycle.startAge}–{cycle.endAge}
                    </td>
                    <td className="num">{cycle.arcana}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{entry.title}</td>
                    <td className="tabular" style={{ fontSize: '0.84rem' }}>
                      {slice.map((p) => p.arcana).join(' - ')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7 Symbolic Reflection Centers */}
      <div className="ap-monograph-section ap-print-keep-together">
        <h3 style={{ color: 'var(--etch-ink)' }}>Seven symbolic reflection centers</h3>
        <p style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
          Cultural imagery only — these centers describe reflective themes rather than bodily or medical conditions.
        </p>
        <div className="ap-table-wrap" style={{ marginTop: '0.75rem' }}>
          <table className="ap-table">
            <thead>
              <tr>
                <th>Center</th>
                <th className="num">Physical</th>
                <th className="num">Emotional</th>
                <th className="num">Synthesis</th>
                <th>Reflection lens</th>
              </tr>
            </thead>
            <tbody>
              {chart.chakras.map((row) => (
                <tr key={row.index}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <strong style={{ color: 'var(--etch-ink)' }}>{row.sanskrit}</strong>
                    <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--etch-muted)' }}>
                      {row.reflectionArea}
                    </span>
                  </td>
                  <td className="num">{row.physicalArcana}</td>
                  <td className="num">{row.emotionalArcana}</td>
                  <td className="num" style={{ fontWeight: 600, color: 'var(--copper)' }}>
                    {row.synthesisArcana}
                  </td>
                  <td>{row.reflectionNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive & Printable 21-Day Self-Reflection Checklist */}
      <div
        className="ap-monograph-section print-break-before"
        data-sample-checklist-owner={checklistNavigation ? chart.label : undefined}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.6rem' }}>
          <div>
            {checklistNavigation && (
              <span
                id={`${checklistNavigation.id}-owner`}
                className="no-print ap-sample-person-badge"
              >
                {checklistNavigation.personLabel}
              </span>
            )}
            <h3
              id={checklistNavigation?.id}
              tabIndex={checklistNavigation ? -1 : undefined}
              aria-describedby={checklistNavigation ? `${checklistNavigation.id}-owner` : undefined}
              className={checklistNavigation ? 'ap-sample-target-heading' : undefined}
              data-sample-person={checklistNavigation ? chart.label : undefined}
              style={{ color: 'var(--etch-ink)' }}
            >
              21-Day Self-Reflection Checklist
            </h3>
            <p style={{ fontSize: '0.86rem', marginTop: '0.18rem' }}>
              Check off each day locally on screen, or print for a calm pen-and-paper journal.
            </p>
          </div>
          {checklistNavigation ? (
            <div className="no-print ap-sample-checklist-controls">
              <SampleBackToDirectoryLink
                directoryId={checklistNavigation.directoryId}
                onReturnToDirectory={checklistNavigation.onReturnToDirectory}
              />
              <span className="ap-tag tabular">
                {checkedDays.length} / 21 completed
              </span>
            </div>
          ) : (
            <span className="ap-tag tabular no-print">
              {checkedDays.length} / 21 completed
            </span>
          )}
        </div>

        <div className="ap-checklist-grid">
          {dossier.checklist21Day.map((item) => {
            const done = checkedDays.includes(item.day);
            return (
              <div
                key={item.day}
                className={done ? 'ap-check-row is-done' : 'ap-check-row'}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`Mark Day ${item.day} complete: ${item.title}`}
                  className={done ? 'ap-check-box is-done' : 'ap-check-box'}
                  onClick={() => toggleDay(item.day)}
                >
                  {done && <Check size={13} strokeWidth={2.5} />}
                </button>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'baseline' }}>
                    <strong className="tabular" style={{ fontSize: '0.84rem', color: 'var(--copper)' }}>
                      Day {String(item.day).padStart(2, '0')}
                    </strong>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--etch-ink)' }}>
                      {item.title}
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--etch-muted)' }}>
                      ({item.phase})
                    </span>
                  </div>
                  <p style={{ fontSize: '0.84rem', marginTop: '0.18rem' }}>
                    {item.microAction}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ReportView({
  soloChartA,
  soloChartB,
  compatibilityChart,
  editionLabel,
  selectedNodeId = null,
  onSelectNode,
  onOpenPoster,
  supportEmail = 'hello@arcanapair.com',
  sampleNavigation,
}: ReportViewProps) {
  const compatEntry = compatibilityChart
    ? COMPATIBILITY_DATA[compatibilityChart.nodes.E.value]
    : null;
  const compatTail = compatibilityChart
    ? describeKarmicTail(
        compatibilityChart.karmicTail.inner,
        compatibilityChart.karmicTail.middle,
        compatibilityChart.karmicTail.outer
      )
    : null;
  const compatBridge = compatibilityChart
    ? describeBalanceBridge(
        compatibilityChart.nodes.L.value,
        compatibilityChart.nodes.K.value,
        compatibilityChart.nodes.M.value
      )
    : null;

  const pairDossier = useMemo(() => {
    if (!compatibilityChart || !soloChartB) return null;
    return synthesizePairDossier(soloChartA, soloChartB, compatibilityChart, 2026);
  }, [soloChartA, soloChartB, compatibilityChart]);

  const pairDossier2027 = useMemo(() => {
    if (!compatibilityChart || !soloChartB) return null;
    return synthesizePairDossier(soloChartA, soloChartB, compatibilityChart, 2027);
  }, [soloChartA, soloChartB, compatibilityChart]);

  const appendixChart = compatibilityChart ?? soloChartA;

  return (
    <article className="ap-report">
      {/* Masthead */}
      <div
        style={{
          borderBottom: '2px solid var(--etch-ink)',
          paddingBottom: '1.35rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="no-print" aria-hidden="true">
            <WaxSealSvg
              size={58}
              variant="crimson"
              monogram={getArcana((compatibilityChart ?? soloChartA).nodes.E.value).roman}
            />
          </div>
          <div>
            <span
              className="font-display"
              style={{ fontStyle: 'italic', color: 'var(--copper)', fontSize: '1.1rem', display: 'block' }}
            >
              {editionLabel}
            </span>
            <h1 style={{ marginTop: '0.15rem', color: 'var(--etch-ink)' }}>
              {compatibilityChart ? compatibilityChart.label : soloChartA.label}
            </h1>
            <p style={{ marginTop: '0.35rem', fontSize: '0.94rem' }}>
              39-node 22 Arcana cultural numerology monograph calculated deterministically under Rule v1.1.
            </p>
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <PrintButton className="ap-btn ap-btn-ink" />
          {onOpenPoster && (
            <button
              type="button"
              className="ap-btn ap-btn-linen"
              onClick={() => onOpenPoster(compatibilityChart ?? soloChartA)}
            >
              <Download size={16} strokeWidth={1.6} />
              Export Atelier
            </button>
          )}
        </div>
      </div>

      {/* Compatibility Chapter first when present */}
      {compatibilityChart && compatEntry && compatTail && compatBridge && (
        <section className="ap-monograph-section">
          <div className="ap-split-2" style={{ alignItems: 'center' }}>
            <div className="ap-reading-block">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: sampleNavigation ? '0.55rem' : '0.85rem' }}>
                <div className="ap-sigil-cartouche" aria-hidden="true">
                  <ArcanaSigil number={compatibilityChart.nodes.E.value} size={42} tone="copper" decorative />
                </div>
                <div style={sampleNavigation ? { minWidth: 0, flex: 1 } : undefined}>
                  <span className="ap-tag ap-tag-copper">Merged-vertices compatibility</span>
                  <h2
                    id={sampleNavigation?.sharedReadingId}
                    tabIndex={sampleNavigation ? -1 : undefined}
                    aria-describedby={sampleNavigation ? `${sampleNavigation.sharedReadingId}-context` : undefined}
                    className={sampleNavigation ? 'ap-sample-target-heading' : undefined}
                    data-sample-section={sampleNavigation ? 'shared-reading' : undefined}
                    style={{ marginTop: '0.32rem', color: 'var(--etch-ink)' }}
                  >
                    {compatEntry.unionTitle}
                  </h2>
                </div>
              </div>
              {sampleNavigation && (
                <div className="no-print ap-sample-target-meta">
                  <span
                    id={`${sampleNavigation.sharedReadingId}-context`}
                    className="ap-sample-target-context"
                  >
                    Sample shared reading ({soloChartA.label}{soloChartB ? ` & ${soloChartB.label}` : ''})
                  </span>
                  <SampleBackToDirectoryLink
                    directoryId={sampleNavigation.directoryId}
                    onReturnToDirectory={sampleNavigation.onReturnToDirectory}
                  />
                </div>
              )}

              <p>
                <strong style={{ color: 'var(--etch-ink)' }}>
                  Shared core {compatibilityChart.nodes.E.value} ({getArcana(compatibilityChart.nodes.E.value).title}):
                </strong>{' '}
                {compatEntry.whyYouMet}
              </p>
              <p style={{ marginTop: '0.55rem' }}>
                <strong style={{ color: 'var(--etch-ink)' }}>Emotional safety:</strong> {compatEntry.emotionalSafety}
              </p>
              <div className="ap-inlay is-copper" style={{ marginTop: '0.85rem' }}>
                <strong style={{ fontSize: '0.88rem', color: 'var(--copper)' }}>Verbatim conflict repair script</strong>
                <p style={{ marginTop: '0.18rem', fontSize: '0.94rem', fontStyle: 'italic' }}>
                  {compatEntry.conflictRepairScript}
                </p>
              </div>
              <p style={{ marginTop: '0.7rem' }}>
                <strong style={{ color: 'var(--etch-ink)' }}>Shared money rhythm:</strong> {compatEntry.sharedMoneyRhythm}
              </p>
              <p style={{ marginTop: '0.5rem' }}>
                <strong style={{ color: 'var(--etch-ink)' }}>10-Minute Couple Ritual:</strong> {compatEntry.tenMinuteRitual}
              </p>
              <p style={{ marginTop: '0.5rem' }}>
                <strong style={{ color: 'var(--etch-ink)' }}>Long-Term Shared Horizon:</strong> {compatEntry.longTermHorizon}
              </p>
              {compatibilityChart.alternateCenterNote && (
                <div className="ap-inlay is-sage" style={{ marginTop: '0.9rem' }}>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--sage)' }}>
                    Why calculators sometimes differ
                  </strong>
                  <p style={{ fontSize: '0.87rem', marginTop: '0.18rem' }}>
                    {compatibilityChart.alternateCenterNote.explanation}
                  </p>
                </div>
              )}
            </div>

            <div className="ap-plate-wrap" style={{ maxWidth: '430px' }}>
              <div className="ap-plate-frame" style={{ boxShadow: '0 14px 32px -12px rgba(24, 22, 20, 0.22)' }}>
                <OctagramSvg
                  chart={compatibilityChart}
                  plateTheme="linen"
                  compact
                  selectedNodeId={selectedNodeId}
                  interactive={Boolean(onSelectNode)}
                  onSelectNode={(nodeId) => onSelectNode?.(compatibilityChart, nodeId)}
                />
              </div>
            </div>
          </div>

          {pairDossier && (
            <div className="ap-inlay" style={{ marginTop: '1.15rem' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--etch-ink)' }}>
                2026 &amp; 2027 Shared Annual Pace &amp; Mirrored Arcana
              </strong>
              <p style={{ fontSize: '0.9rem', marginTop: '0.24rem' }}>{pairDossier.sharedPaceNote}</p>
              {pairDossier2027 && (
                <p style={{ fontSize: '0.9rem', marginTop: '0.28rem' }}>{pairDossier2027.sharedPaceNote}</p>
              )}
              {pairDossier.sharedArcana.length > 0 && (
                <p style={{ fontSize: '0.86rem', marginTop: '0.32rem' }}>
                  <strong style={{ color: 'var(--etch-ink)' }}>
                    Mirrored positions ({pairDossier.sharedArcana.length}):
                  </strong>{' '}
                  {pairDossier.sharedArcana
                    .slice(0, 6)
                    .map((item) => {
                      const arc = getArcana(item.arcana);
                      return `${arc.roman} ${arc.title}`;
                    })
                    .join(', ')}
                </p>
              )}
            </div>
          )}

          <div className="ap-split-2" style={{ marginTop: '1.35rem' }}>
            <div className="ap-reading-block">
              <strong className="font-display" style={{ fontSize: '1.18rem', color: 'var(--sage)' }}>
                Shared karmic tail ({compatibilityChart.karmicTail.key}) — {compatTail.title}
              </strong>
              <p style={{ marginTop: '0.28rem', fontSize: '0.93rem' }}>{compatTail.relationalEcho}</p>
            </div>
            <div className="ap-reading-block">
              <strong className="font-display" style={{ fontSize: '1.18rem', color: 'var(--copper)' }}>
                {compatBridge.headline}
              </strong>
              <p style={{ marginTop: '0.28rem', fontSize: '0.93rem' }}>{compatBridge.integrationCue}</p>
            </div>
          </div>
        </section>
      )}

      {/* Partner A Solo Monograph */}
      <div className={compatibilityChart ? 'print-break-before' : ''}>
        <SoloMonographChapters
          chart={soloChartA}
          headingPrefix={soloChartB ? 'Partner A' : undefined}
          onSelectNode={onSelectNode}
          checklistNavigation={
            sampleNavigation
              ? {
                  id: sampleNavigation.partnerAChecklistId,
                  directoryId: sampleNavigation.directoryId,
                  personLabel: `${soloChartA.label} (Partner A sample)`,
                  onReturnToDirectory: sampleNavigation.onReturnToDirectory,
                }
              : undefined
          }
        />
      </div>

      {/* Partner B Solo Monograph */}
      {soloChartB && (
        <div className="print-break-before">
          <SoloMonographChapters
            chart={soloChartB}
            headingPrefix="Partner B"
            onSelectNode={onSelectNode}
            checklistNavigation={
              sampleNavigation
                ? {
                    id: sampleNavigation.partnerBChecklistId,
                    directoryId: sampleNavigation.directoryId,
                    personLabel: `${soloChartB.label} (Partner B sample)`,
                    onReturnToDirectory: sampleNavigation.onReturnToDirectory,
                  }
                : undefined
            }
          />
        </div>
      )}

      {/* Complete Rule v1.1 39-Node Calculation Appendix */}
      <section className="ap-monograph-section print-break-before">
        {sampleNavigation ? (
          <div className="ap-sample-appendix-head">
            <div>
              <span
                id={`${sampleNavigation.appendixId}-context`}
                className="no-print ap-sample-person-badge"
              >
                Sample calculation proof ({appendixChart.label})
              </span>
              <h2
                id={sampleNavigation.appendixId}
                tabIndex={-1}
                aria-describedby={`${sampleNavigation.appendixId}-context`}
                className="ap-sample-target-heading"
                data-sample-section="calculation-appendix"
                style={{ color: 'var(--etch-ink)' }}
              >
                Rule v1.1 39-node calculation appendix
              </h2>
            </div>
            <SampleBackToDirectoryLink
              directoryId={sampleNavigation.directoryId}
              onReturnToDirectory={sampleNavigation.onReturnToDirectory}
            />
          </div>
        ) : (
          <h2 style={{ color: 'var(--etch-ink)' }}>Rule v1.1 39-node calculation appendix</h2>
        )}
        <p style={{ marginTop: '0.35rem', maxWidth: '72ch' }}>
          Every Arcana value shown in this monograph is deterministically derived from the matrix vertices below
          ({appendixChart.label}). Heart nodes use HW / HN while ancestral inner nodes use F1–I2 anchored to lineage center S.
        </p>
        <div className="ap-table-wrap" style={{ marginTop: '0.85rem' }}>
          <table className="ap-table ap-appendix-table">
            <thead>
              <tr>
                <th>Node</th>
                <th>Label</th>
                <th className="num">Value</th>
                <th>Formula</th>
              </tr>
            </thead>
            <tbody>
              {ALL_NODE_IDS.map((id) => {
                const node = appendixChart.nodes[id];
                return (
                  <tr key={id}>
                    <td className="tabular" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {APPENDIX_NODE_CODES[id]}
                    </td>
                    <td>{node.label}</td>
                    <td className="num" style={{ fontWeight: 600, color: 'var(--copper)' }}>{node.value}</td>
                    <td className="tabular" style={{ fontSize: '0.84rem' }}>
                      {formatAppendixFormula(node.formula)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Refund & Reflection Colophon */}
      <section
        className="ap-report-colophon"
        style={{
          borderTop: '1px solid var(--etch-rule-strong)',
          paddingTop: '1.15rem',
          marginTop: '0.9rem',
          fontSize: '0.87rem',
          color: 'var(--etch-muted)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem',
        }}
      >
        <p>
          <strong style={{ color: 'var(--etch-ink)' }}>Cultural reflection notice:</strong> ArcanaPair applies traditional 22 Arcana numeric archetypes for personal reflection and conversation. It makes no predictive, medical, diagnostic, legal, or financial claims.
        </p>
        <p>
          <strong style={{ color: 'var(--etch-ink)' }}>7-day refund policy:</strong> Paid editions are covered by a 7-day refund policy with no hidden conditions. Contact{' '}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with your order reference if a report does not meet your expectations.
        </p>
      </section>
    </article>
  );
}
