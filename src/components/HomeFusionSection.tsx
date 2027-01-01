import { useMemo } from 'react';
import '../styles/home-below-fold.css';
import type { MatrixChart, NodeId } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { playSwitchDetent } from '../lib/atelierAudio';
import { HarmonicFusionViz, type HarmonicLens } from './HarmonicFusionViz';
import { CoupleConversationDeck } from './CoupleConversationDeck';

function firstSentence(prose: string): string {
  const match = prose.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : prose;
}

export interface HomeFusionSectionProps {
  fusionData: {
    partnerA: MatrixChart;
    partnerB: MatrixChart;
    compat: MatrixChart;
    labelA: string;
    labelB: string;
  };
  pairLens: HarmonicLens;
  onChangePairLens: (lens: HarmonicLens) => void;
  fusionInView: boolean;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenInvite: () => void;
}

export function HomeFusionSection({
  fusionData,
  pairLens,
  onChangePairLens,
  fusionInView,
  onInspectNode,
  onOpenInvite,
}: HomeFusionSectionProps) {
  const synastryFocusCopy = useMemo(() => {
    if (pairLens === 'A') {
      const arc = getArcana(fusionData.partnerA.nodes.E.value);
      return {
        heading: `${fusionData.labelA} — Core ${arc.roman} (${arc.title})`,
        summary: firstSentence(arc.partnerNeeds),
        cue: arc.weeklyMicroPractice,
        accent: '#E58558',
      };
    }
    if (pairLens === 'B') {
      const arc = getArcana(fusionData.partnerB.nodes.E.value);
      return {
        heading: `${fusionData.labelB} — Core ${arc.roman} (${arc.title})`,
        summary: firstSentence(arc.partnerNeeds),
        cue: arc.weeklyMicroPractice,
        accent: '#6AC2A8',
      };
    }
    const union = COMPATIBILITY_DATA[fusionData.compat.nodes.E.value];
    const arc = getArcana(fusionData.compat.nodes.E.value);
    return {
      heading: `Shared Union ${arc.roman} — ${union.unionTitle}`,
      summary: firstSentence(union.whyYouMet),
      cue: union.conflictRepairScript,
      accent: '#F2D9A2',
    };
  }, [pairLens, fusionData]);

  return (
    <>
      <div className={fusionInView ? 'ap-fusion-grid is-in-view' : 'ap-fusion-grid'}>
        <div className="ap-fusion-viz-slot">
          <HarmonicFusionViz
            partnerAChart={fusionData.partnerA}
            partnerBChart={fusionData.partnerB}
            compatChart={fusionData.compat}
            activeLens={pairLens}
            onSelectPartner={(lens) => {
              playSwitchDetent();
              onChangePairLens(lens);
            }}
            onInspectCenter={() => onInspectNode(fusionData.compat, 'E')}
          />
        </div>

        <div className="ap-fusion-deck-slot">
          <CoupleConversationDeck
            compatChart={fusionData.compat}
            partnerAChart={fusionData.partnerA}
            partnerBChart={fusionData.partnerB}
            partnerALabel={fusionData.labelA}
            partnerBLabel={fusionData.labelB}
            onOpenInvite={onOpenInvite}
          />
        </div>
      </div>

      <div className="ap-synastry-lens-card" aria-live="polite">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.26rem', maxWidth: '64ch' }}>
          <strong
            className="font-display"
            style={{ fontSize: '1.26rem', color: synastryFocusCopy.accent, fontWeight: 500 }}
          >
            {synastryFocusCopy.heading}
          </strong>
          <p style={{ fontSize: '0.92rem', color: 'var(--ivory)' }}>{synastryFocusCopy.summary}</p>
          <p style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)', fontStyle: 'italic' }}>
            {synastryFocusCopy.cue}
          </p>
        </div>

        <div className="ap-synastry-lens-pills no-print" role="tablist" aria-label="Synastry lens perspective">
          {(
            [
              { id: 'A', label: fusionData.labelA.split(' ')[0] || 'Partner A' },
              { id: 'shared', label: 'Shared Union' },
              { id: 'B', label: fusionData.labelB.split(' ')[0] || 'Partner B' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={pairLens === opt.id}
              className={pairLens === opt.id ? 'ap-pair-lens-btn is-active' : 'ap-pair-lens-btn'}
              onClick={() => {
                playSwitchDetent();
                onChangePairLens(opt.id);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
