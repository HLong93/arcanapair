import { useId, useState } from 'react';
import {
  Calculator,
  ChevronDown,
  ChevronUp,
  FileText,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import type { ArcanaEntry, KarmicTailEntry, MatrixChart } from '../types/matrix';
import { computePersonalYear, computeSoloMatrix } from '../lib/matrix';
import { findCanonicalKarmicTail } from '../data/karmicTails';
import { getArcana } from '../data/arcana';
import { playSwitchDetent } from '../lib/atelierAudio';
import '../styles/personal-toc-preview.css';

export interface TrustBarItem {
  id: 'no-subscription' | 'instant-pdf' | 'open-math-refund';
  title: string;
  detail: string;
}

export const ANTI_SUBSCRIPTION_TRUST_ITEMS: readonly TrustBarItem[] = [
  {
    id: 'no-subscription',
    title: 'Zero subscriptions',
    detail: '$9.99 Personal / $19.99 Couples paid once, never auto-renews',
  },
  {
    id: 'instant-pdf',
    title: 'Instant in-browser A4 PDF',
    detail: 'opens immediately in this tab, never waits on missing emails',
  },
  {
    id: 'open-math-refund',
    title: 'Open Rule v1.1 math + 7-day refund',
    detail: 'every node verifiable before and after purchase',
  },
];

function TrustIcon({ id }: { id: TrustBarItem['id'] }) {
  if (id === 'no-subscription') {
    return <ShieldCheck size={16} strokeWidth={1.85} aria-hidden="true" />;
  }
  if (id === 'instant-pdf') {
    return <FileText size={16} strokeWidth={1.85} aria-hidden="true" />;
  }
  return <Calculator size={16} strokeWidth={1.85} aria-hidden="true" />;
}

export interface AntiSubscriptionTrustBarProps {
  compact?: boolean;
  className?: string;
}

export function AntiSubscriptionTrustBar({
  compact = false,
  className = '',
}: AntiSubscriptionTrustBarProps) {
  const classes = [
    'ap-trust-bar-3',
    compact ? 'is-compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <ul className={classes} aria-label="One-time purchase guarantees">
      {ANTI_SUBSCRIPTION_TRUST_ITEMS.map((item) => (
        <li key={item.id} className="ap-trust-bar-item">
          <span className="ap-trust-bar-icon">
            <TrustIcon id={item.id} />
          </span>
          <span className="ap-trust-bar-copy">
            <strong>{item.title}</strong> — {item.detail}
          </span>
        </li>
      ))}
    </ul>
  );
}

export interface PersonalTocRow {
  code: 'Ch. 01' | 'Ch. 03' | 'Ch. 05' | 'Ch. 07' | 'Ch. 10';
  title: string;
  isExample: boolean;
}

export interface BuildPersonalTocRowsInput {
  chart?: MatrixChart | null;
  tail?: KarmicTailEntry | null;
  yearCardOverride?: ArcanaEntry | null;
}

const EXAMPLE_CHART = computeSoloMatrix({
  year: 1988,
  month: 7,
  day: 14,
  label: 'Example',
});
const EXAMPLE_TAIL = findCanonicalKarmicTail(EXAMPLE_CHART.karmicTail.key)!;
const EXAMPLE_PY2027 = getArcana(computePersonalYear(EXAMPLE_CHART, 2027).personalYearArcana);

export function buildPersonalTocRows({
  chart,
  tail,
  yearCardOverride,
}: BuildPersonalTocRowsInput = {}): PersonalTocRow[] {
  const hasChart = Boolean(chart);
  const src = chart ?? EXAMPLE_CHART;

  const nodeA = src.nodes.A.value;
  const nodeE = src.nodes.E.value;
  const nodeL = src.nodes.L.value;
  const nodeM = src.nodes.M.value;
  const nodeK = src.nodes.K.value;
  const nodeS = src.nodes.S.value;

  const hasRealTail = Boolean(tail || chart);
  const resolvedTail =
    tail ??
    (chart ? findCanonicalKarmicTail(chart.karmicTail.key) : undefined) ??
    EXAMPLE_TAIL;
  const d2 = resolvedTail.inner;
  const d1 = resolvedTail.middle;
  const d = resolvedTail.outer;

  const hasRealYearCard = Boolean(yearCardOverride || chart);
  const py2027 = yearCardOverride
    ? yearCardOverride
    : chart
      ? getArcana(computePersonalYear(chart, 2027).personalYearArcana)
      : EXAMPLE_PY2027;

  return [
    {
      code: 'Ch. 01',
      title: `Mask vs. Core Tension: Vertex A (${nodeA}) vs. Center E (${nodeE})`,
      isExample: !hasChart,
    },
    {
      code: 'Ch. 03',
      title: `Karmic Tail ${d2}-${d1}-${d} (${resolvedTail.title}) — Full 5-Step Reset`,
      isExample: !hasRealTail,
    },
    {
      code: 'Ch. 05',
      title: `Love (${nodeL}) × Hinge (${nodeM}) × Money (${nodeK}) Balance Bridge`,
      isExample: !hasChart,
    },
    {
      code: 'Ch. 07',
      title: `Ancestral Triads (Lineage Center S = ${nodeS}) & 39-Node Proof`,
      isExample: !hasChart,
    },
    {
      code: 'Ch. 10',
      title: `2027 Year Card ${py2027.roman} ${py2027.title} + 12 Monthly Cues & 21-Day Checklist`,
      isExample: !hasRealYearCard,
    },
  ];
}

export interface PersonalTocPreviewProps extends BuildPersonalTocRowsInput {
  defaultExpanded?: boolean;
  showTrustBar?: boolean;
  compact?: boolean;
  onSelectChapter?: (code: string) => void;
}

export function PersonalTocPreview({
  chart,
  tail,
  yearCardOverride,
  defaultExpanded = true,
  showTrustBar = true,
  compact = false,
  onSelectChapter,
}: PersonalTocPreviewProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const listId = useId();

  const rows = buildPersonalTocRows({ chart, tail, yearCardOverride });
  const hasRealChart = Boolean(chart);
  const hasExampleRows = rows.some((row) => row.isExample);

  const heading = hasRealChart
    ? 'Inside Your 12-Chapter Personal Folio'
    : 'Inside the 12-Chapter Personal Folio';

  return (
    <div className={`ap-ptoc${compact ? ' is-compact' : ''}`}>
      <button
        type="button"
        className="ap-ptoc-toggle"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => {
          playSwitchDetent();
          setExpanded((prev) => !prev);
        }}
      >
        <span className="ap-ptoc-heading-group">
          <span className="ap-ptoc-title">{heading}</span>
          <span className="ap-ptoc-sub">
            {hasRealChart
              ? 'Populated live from your Rule v1.1 chart nodes'
              : 'Preview of 5 chapters inside the Personal Folio ($9.99 once)'}
          </span>
        </span>
        <span className="ap-ptoc-chevron" aria-hidden="true">
          {expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </span>
      </button>

      {expanded && (
        <div id={listId} className="ap-ptoc-panel">
          {hasExampleRows && (
            <p className="ap-ptoc-example-note">
              Rows marked <strong>Example</strong> use a sample chart (July 14, 1988). Enter your
              birth date to compute every node.
            </p>
          )}

          <div className="ap-ptoc-list" role="list" aria-label="Preview of Personal Folio chapters">
            {rows.map((row) => {
              const isSelected = activeCode === row.code;
              return (
                <div key={row.code} role="listitem">
                  <button
                    type="button"
                    className={`ap-ptoc-row${isSelected ? ' is-active' : ''}`}
                    onClick={() => {
                      playSwitchDetent();
                      setActiveCode(row.code);
                      onSelectChapter?.(row.code);
                    }}
                  >
                    <span className="ap-ptoc-row-main">
                      <span className="ap-ptoc-code tabular">{row.code}</span>
                      <span className="ap-ptoc-row-title">{row.title}</span>
                    </span>
                    <span className="ap-ptoc-badges">
                      {row.isExample && <span className="ap-ptoc-example-badge">Example</span>}
                      <span className="ap-ptoc-lock">
                        <Lock size={12} strokeWidth={2} aria-hidden="true" />
                        <span>Locked in Free View</span>
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showTrustBar && <AntiSubscriptionTrustBar compact={compact} />}
    </div>
  );
}
