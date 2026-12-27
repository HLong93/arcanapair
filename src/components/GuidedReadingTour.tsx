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
import '../styles/guided-tour.css';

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
