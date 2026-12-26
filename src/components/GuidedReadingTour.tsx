import { useEffect, useMemo, useState } from 'react';
import { getArcana } from '../data/arcana';
import {
  COMPATIBILITY_DATA,
  LOVE_MONEY_DYNAMIC_NOTES,
  describeBalanceBridge,
} from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { playSwitchDetent } from '../lib/atelierAudio';
import type { MatrixChart, NodeId } from '../types/matrix';

export type TourStopId = 'core' | 'karmic' | 'love_money' | 'talents' | 'purposes';

export const TOUR_STOP_IDS: readonly TourStopId[] = [
  'core',
  'karmic',
  'love_money',
  'talents',
  'purposes',
] as const;

export interface GuidedReadingTourProps {
  active: boolean;
  stopIndex: number;
  chart: MatrixChart;
  onChangeStop: (idx: number) => void;
  onClose: () => void;
  onInspectNode?: (nodeId: NodeId) => void;
}

interface TourStopContent {
  id: TourStopId;
  label: string;
  nodeId: NodeId;
  narration: string;
}

const TOUR_STYLE_ID = 'ap-v4-guided-tour-styles';

const TOUR_CSS = `
.ap-tour-ribbon {
  position: relative;
  top: auto;
  left: auto;
  transform: none;
  z-index: 25;
  width: min(880px, calc(100vw - 32px));
  margin: 0 auto;
  background: rgba(8, 14, 12, 0.94);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(217, 179, 114, 0.42);
  border-radius: 12px;
  box-shadow:
    0 18px 44px -12px rgba(0, 0, 0, 0.8),
    0 0 24px -8px rgba(217, 179, 114, 0.18),
    inset 0 1px 0 rgba(255, 244, 212, 0.14);
  color: #f3ece0;
  overflow: hidden;
  animation: apTourSlideIn 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes apTourSlideIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ap-tour-progress-track {
  width: 100%;
  height: 2px;
  background: rgba(217, 179, 114, 0.16);
}

.ap-tour-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #b88c42 0%, #f1d799 100%);
  transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ap-tour-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.05rem;
  padding: 0.5rem 0.9rem 0.56rem;
}

.ap-tour-copy {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.14rem;
}

.ap-tour-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.48rem;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.71rem;
  font-weight: 600;
  color: #e4c583;
  font-variant-numeric: lining-nums tabular-nums;
}

.ap-tour-stop-title {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.9rem;
  font-weight: 600;
  color: #f6e7c4;
}

.ap-tour-narration {
  margin: 0;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.8rem;
  line-height: 1.35;
  color: #ded6c8;
}

.ap-tour-actions {
  display: flex;
  align-items: center;
  gap: 0.34rem;
  flex-shrink: 0;
}

.ap-tour-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0.28rem 0.64rem;
  border-radius: 999px;
  border: 1px solid rgba(217, 179, 114, 0.34);
  background: rgba(18, 28, 24, 0.88);
  color: #efe7d8;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.76rem;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 150ms ease, background 150ms ease, color 150ms ease;
}

.ap-tour-btn:hover {
  border-color: #ebd094;
  background: rgba(28, 42, 36, 0.96);
  color: #ffffff;
}

.ap-tour-btn.is-active {
  border-color: #f0d494;
  background: rgba(217, 179, 114, 0.24);
  color: #f8e9c5;
}

.ap-tour-btn-quiet {
  border-color: transparent;
  background: transparent;
  color: #c8beae;
}

.ap-tour-btn-quiet:hover {
  border-color: rgba(217, 179, 114, 0.26);
  background: rgba(217, 179, 114, 0.1);
  color: #f6efe2;
}

@media (max-width: 820px) {
  .ap-tour-ribbon {
    position: fixed;
    top: auto;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 88;
    width: min(760px, calc(100vw - 24px));
    margin: 0;
  }

  @keyframes apTourSlideIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  .ap-tour-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
    padding: 0.65rem 0.82rem;
  }

  .ap-tour-actions {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ap-tour-ribbon,
  .ap-tour-progress-fill {
    animation: none;
    transition: none;
  }
}
`;

function ensureTourStyles(): void {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(TOUR_STYLE_ID)) {
    const style = document.createElement('style');
    style.id = TOUR_STYLE_ID;
    style.textContent = TOUR_CSS;
    document.head.appendChild(style);
  }
}

if (typeof document !== 'undefined') {
  ensureTourStyles();
}

function conciseClause(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const first = (clean.match(/[^.!?]+[.!?]+/)?.[0] ?? clean).trim();
  if (first.length <= maxChars) return first;
  for (const sep of ['—', ';', ':']) {
    const idx = first.indexOf(sep);
    if (idx >= 30 && idx <= maxChars - 1) {
      return `${first.slice(0, idx).replace(/[,;:\s—-]+$/, '').trim()}.`;
    }
  }
  return first;
}

function buildTourStops(chart: MatrixChart): TourStopContent[] {
  const coreEntry = getArcana(chart.nodes.E.value);
  const union = chart.kind === 'compatibility' ? COMPATIBILITY_DATA[chart.nodes.E.value] : null;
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
  const bridgeCue = LOVE_MONEY_DYNAMIC_NOTES[chart.nodes.M.value]?.bridgeCue;
  const talentTop = getArcana(chart.nodes.B.value);
  const personalP = getArcana(chart.nodes.personalPurpose.value);
  const socialP = getArcana(chart.nodes.socialPurpose.value);
  const spiritualP = getArcana(chart.nodes.spiritualPurpose.value);

  return [
    {
      id: 'core',
      label: 'Core Essence',
      nodeId: 'E',
      narration: union
        ? `Shared Center ${coreEntry.roman} (${union.unionTitle}): ${conciseClause(union.gift, 92)}`
        : `Core ${coreEntry.roman} (${coreEntry.title}): ${conciseClause(coreEntry.essence, 92)}`,
    },
    {
      id: 'karmic',
      label: `Karmic Tail ${chart.karmicTail.key}`,
      nodeId: 'D',
      narration: `${tail.title} — ${conciseClause(tail.growthInvitation, 98)}`,
    },
    {
      id: 'love_money',
      label: `Love & Money Bridge ${chart.nodes.L.value}-${chart.nodes.M.value}-${chart.nodes.K.value}`,
      nodeId: 'M',
      narration: bridgeCue
        ? `${bridge.headline} — ${bridgeCue}.`
        : `${bridge.headline}.`,
    },
    {
      id: 'talents',
      label: `Talents Triad ${chart.talents.join('-')}`,
      nodeId: 'B',
      narration: `${talentTop.roman} ${talentTop.title} leads with ${talentTop.keyword.toLowerCase()} across ${chart.talents.join(' - ')}.`,
    },
    {
      id: 'purposes',
      label: `Three Purposes ${personalP.number}/${socialP.number}/${spiritualP.number}`,
      nodeId: 'spiritualPurpose',
      narration: `Personal ${personalP.roman} and Social ${socialP.roman} converge in Spiritual ${spiritualP.roman} (${spiritualP.title}).`,
    },
  ];
}

export function GuidedReadingTour({
  active,
  stopIndex,
  chart,
  onChangeStop,
  onClose,
  onInspectNode,
}: GuidedReadingTourProps) {
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    ensureTourStyles();
  }, []);

  useEffect(() => {
    if (!active) {
      setAutoPlay(false);
    }
  }, [active]);

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setAutoPlay(false);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, onClose]);

  const stops = useMemo(() => buildTourStops(chart), [chart]);
  const safeIndex = Math.max(0, Math.min(stops.length - 1, stopIndex));
  const current = stops[safeIndex];

  useEffect(() => {
    if (!active || !autoPlay) return undefined;
    const id = window.setInterval(() => {
      const next = (safeIndex + 1) % stops.length;
      onChangeStop(next);
    }, 5500);
    return () => window.clearInterval(id);
  }, [active, autoPlay, safeIndex, stops.length, onChangeStop]);

  if (!active || !current) return null;

  const progressPct = ((safeIndex + 1) / stops.length) * 100;

  const handleManualStep = (nextIdx: number) => {
    setAutoPlay(false);
    playSwitchDetent();
    onChangeStop(nextIdx);
  };

  return (
    <aside
      className="ap-tour-ribbon no-print"
      role="region"
      aria-label="Guided Celestial Matrix Reading Tour"
      data-tour-stop={current.id}
    >
      <div className="ap-tour-progress-track" aria-hidden="true">
        <div className="ap-tour-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="ap-tour-inner">
        <div className="ap-tour-copy">
          <div className="ap-tour-meta">
            <span>
              Stop {safeIndex + 1} of {stops.length}
            </span>
            <span className="ap-tour-stop-title">{current.label}</span>
          </div>
          <p className="ap-tour-narration">{current.narration}</p>
        </div>

        <div className="ap-tour-actions">
          <button
            type="button"
            className="ap-tour-btn"
            onClick={() => handleManualStep((safeIndex - 1 + stops.length) % stops.length)}
            aria-label="Previous tour stop"
          >
            Previous
          </button>

          <button
            type="button"
            className="ap-tour-btn"
            onClick={() => handleManualStep((safeIndex + 1) % stops.length)}
            aria-label="Next tour stop"
          >
            Next
          </button>

          <button
            type="button"
            className={autoPlay ? 'ap-tour-btn is-active' : 'ap-tour-btn'}
            aria-pressed={autoPlay}
            onClick={() => {
              playSwitchDetent();
              setAutoPlay((prev) => !prev);
            }}
          >
            {autoPlay ? 'Pause' : 'Auto-play'}
          </button>

          {onInspectNode && (
            <button
              type="button"
              className="ap-tour-btn"
              onClick={() => onInspectNode(current.nodeId)}
            >
              Inspect math
            </button>
          )}

          <button
            type="button"
            className="ap-tour-btn ap-tour-btn-quiet"
            onClick={() => {
              setAutoPlay(false);
              onClose();
            }}
          >
            Exit tour
          </button>
        </div>
      </div>
    </aside>
  );
}
