import { ArrowUpRight } from 'lucide-react';
import '../styles/home-demo-reading.css';
import type { MatrixChart, NodeId } from '../types/matrix';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { getArcanaMeta } from '../data/arcanaMeta';
import { SAMPLE_PAIR } from '../lib/dateFields';
import { WaxSealSvg } from './WaxSealSvg';

export interface HomeDemoReadingProps {
  chart: MatrixChart;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
}

export function HomeDemoReading({ chart, onInspectNode }: HomeDemoReadingProps) {
  const coreEntry = getArcanaMeta(chart.nodes.E.value);
  const demo = COMPATIBILITY_DATA[chart.nodes.E.value];
  if (!demo) return null;

  return (
    <div className="ap-demo-reading">
      <div className="ap-demo-reading-head">
        <WaxSealSvg size={48} variant="crimson" monogram={coreEntry.roman} />
        <div className="ap-demo-reading-title">
          <div className="ap-demo-badge-row">
            <span className="ap-demo-specimen-tag">Fictional specimen</span>
            <span className="ap-demo-center-chip tabular">
              Center {coreEntry.roman} — {coreEntry.title}
            </span>
          </div>
          <h2>{demo.unionTitle}</h2>
          <span className="ap-demo-pair-names">{SAMPLE_PAIR.label}</span>
        </div>
      </div>

      <div className="ap-demo-ledger">
        <div className="ap-demo-ledger-row">
          <span className="ap-demo-row-label">Shared center {coreEntry.roman}</span>
          <p>{demo.gift}</p>
        </div>
        <div className="ap-demo-ledger-row is-friction">
          <span className="ap-demo-row-label">Where they clash</span>
          <p>{demo.friction}</p>
        </div>
      </div>

      <blockquote className="ap-demo-cue">
        <span className="ap-demo-cue-label">Table question</span>
        <p>{demo.communicationCue}</p>
      </blockquote>

      <div className="ap-demo-actions">
        <button
          type="button"
          className="ap-hairline-link"
          onClick={() =>
            document.getElementById('act-fusion')?.scrollIntoView({ block: 'start' })
          }
        >
          Explore their pair reading <ArrowUpRight size={15} />
        </button>
        <button
          type="button"
          className="ap-demo-math-btn"
          onClick={() => onInspectNode(chart, 'E')}
        >
          Inspect Center {coreEntry.roman} math
        </button>
      </div>
    </div>
  );
}
