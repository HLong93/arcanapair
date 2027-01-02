import { useMemo } from 'react';
import '../styles/home-below-fold.css';
import { ArrowUpRight, Grid2x2 } from 'lucide-react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import { describeBalanceBridge } from '../data/compatibility';
import { playSwitchDetent } from '../lib/atelierAudio';
import { ArcanaFoilCard } from './ArcanaFoilCard';
import type { AppRoute } from './Header';

export type SpreadKey = 'karmic' | 'talents' | 'bridge';

export interface HomeSpreadSectionProps {
  displayedChart: MatrixChart;
  activeSpread: SpreadKey;
  onChangeSpread: (spread: SpreadKey) => void;
  spreadInView: boolean;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onNavigate: (path: AppRoute) => void;
  onOpenVault: () => void;
}

export function HomeSpreadSection({
  displayedChart,
  activeSpread,
  onChangeSpread,
  spreadInView,
  onInspectNode,
  onNavigate,
  onOpenVault,
}: HomeSpreadSectionProps) {
  const spreadData = useMemo(() => {
    if (activeSpread === 'talents') {
      const [b, b1, b2] = displayedChart.talents;
      const aB = getArcana(b);
      const aB1 = getArcana(b1);
      const aB2 = getArcana(b2);
      return {
        heading: 'Your Talents Triad',
        numbers: `${b} – ${b1} – ${b2}`,
        prose: `Three upper-axis strengths tracing ${aB.keyword.toLowerCase()} through ${aB1.keyword.toLowerCase()} into ${aB2.keyword.toLowerCase()}. Flip any card to read its grounded daily craft.`,
        inspectNodeId: 'B' as NodeId,
        cards: [
          {
            nodeId: 'B' as NodeId,
            arcana: b,
            subtitle: aB.title,
            backSummary: aB.upright,
            backPractice: aB.weeklyMicroPractice,
            backPrompt: aB.reflectionPrompt,
          },
          {
            nodeId: 'B1' as NodeId,
            arcana: b1,
            subtitle: aB1.title,
            backSummary: aB1.essence,
            backPractice: aB1.weeklyMicroPractice,
            backPrompt: aB1.reflectionPrompt,
          },
          {
            nodeId: 'B2' as NodeId,
            arcana: b2,
            subtitle: aB2.title,
            backSummary: aB2.purposeTheme,
            backPractice: aB2.weeklyMicroPractice,
            backPrompt: aB2.reflectionPrompt,
          },
        ],
      };
    }

    if (activeSpread === 'bridge') {
      const l = displayedChart.nodes.L.value;
      const m = displayedChart.nodes.M.value;
      const k = displayedChart.nodes.K.value;
      const aL = getArcana(l);
      const aM = getArcana(m);
      const aK = getArcana(k);
      const bridgeNote = describeBalanceBridge(l, k, m);
      return {
        heading: 'Love & Money Bridge',
        numbers: `${l} – ${m} – ${k}`,
        prose: `${bridgeNote.tensionNote} Flip the hinge card to inspect how ${aM.title} translates reciprocity into steady livelihood.`,
        inspectNodeId: 'M' as NodeId,
        cards: [
          {
            nodeId: 'L' as NodeId,
            arcana: l,
            subtitle: aL.title,
            backSummary: aL.partnerNeeds,
            backPractice: aL.weeklyMicroPractice,
            backPrompt: aL.reflectionPrompt,
          },
          {
            nodeId: 'M' as NodeId,
            arcana: m,
            subtitle: aM.title,
            backSummary: bridgeNote.integrationCue,
            backPractice: aM.weeklyMicroPractice,
            backPrompt: aM.reflectionPrompt,
          },
          {
            nodeId: 'K' as NodeId,
            arcana: k,
            subtitle: aK.title,
            backSummary: aK.moneyUnlocker,
            backPractice: aK.weeklyMicroPractice,
            backPrompt: aK.reflectionPrompt,
          },
        ],
      };
    }

    const { inner, middle, outer } = displayedChart.karmicTail;
    const karmicEntry = describeKarmicTail(inner, middle, outer);
    const aInner = getArcana(inner);
    const aMiddle = getArcana(middle);
    const aOuter = getArcana(outer);
    return {
      heading: 'Your Karmic Tail Triad',
      numbers: `${inner} – ${middle} – ${outer}`,
      prose: `${karmicEntry.title}: ${karmicEntry.corePattern}`,
      inspectNodeId: 'D1' as NodeId,
      cards: [
        {
          nodeId: 'D2' as NodeId,
          arcana: inner,
          subtitle: aInner.title,
          backSummary: aInner.shadowSabotage,
          backPractice: aInner.weeklyMicroPractice,
          backPrompt: aInner.reflectionPrompt,
        },
        {
          nodeId: 'D1' as NodeId,
          arcana: middle,
          subtitle: aMiddle.title,
          backSummary: karmicEntry.growthInvitation,
          backPractice: karmicEntry.weeklyStep,
          backPrompt: karmicEntry.reflectionQuestion,
        },
        {
          nodeId: 'D' as NodeId,
          arcana: outer,
          subtitle: aOuter.title,
          backSummary: karmicEntry.relationalEcho,
          backPractice: aOuter.weeklyMicroPractice,
          backPrompt: aOuter.reflectionPrompt,
        },
      ],
    };
  }, [activeSpread, displayedChart]);

  return (
    <div className="ap-spread-grid">
      <div className="ap-spread-editorial">
        <div>
          <span className="ap-act-eyebrow">Your collectible Arcana spread</span>
          <h2 id="spread-act-heading" className="ap-spread-title">
            {spreadData.heading}
            <span className="ap-spread-numbers">— {spreadData.numbers}</span>
          </h2>
        </div>

        <div className="ap-spread-tabs no-print" role="tablist" aria-label="Select Arcana spread triad">
          {(
            [
              { id: 'karmic', label: 'Karmic Tail' },
              { id: 'talents', label: 'Talents Triad' },
              { id: 'bridge', label: 'Love & Money Bridge' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSpread === tab.id}
              className={activeSpread === tab.id ? 'ap-spread-tab is-active' : 'ap-spread-tab'}
              onClick={() => {
                playSwitchDetent();
                onChangeSpread(tab.id);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="ap-spread-prose">{spreadData.prose}</p>

        <div
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem 1.35rem', alignItems: 'center' }}
          className="no-print"
        >
          <button
            type="button"
            className="ap-hairline-link"
            onClick={() => onInspectNode(displayedChart, spreadData.inspectNodeId)}
          >
            Inspect arithmetic proof
            <ArrowUpRight size={15} strokeWidth={1.7} />
          </button>

          <button
            type="button"
            className="ap-hairline-link"
            style={{ color: 'var(--ivory-muted)', borderBottomColor: 'rgba(217, 179, 114, 0.3)' }}
            onClick={() => onNavigate('/karmic-tail')}
          >
            Browse all 26 Karmic Tails
          </button>

          <a
            className="ap-hairline-link"
            href="/destiny-matrix-love-line-calculator/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('/destiny-matrix-love-line-calculator/');
            }}
          >
            Open dedicated Love Line Calculator
            <ArrowUpRight size={14} strokeWidth={1.7} />
          </a>

          <button
            type="button"
            className="ap-hairline-link"
            onClick={() => {
              playSwitchDetent();
              onOpenVault();
            }}
          >
            <Grid2x2 size={14} strokeWidth={1.7} />
            Open 22 Arcana Vault
          </button>
        </div>
      </div>

      <div
        className={spreadInView ? 'ap-fanned-trio is-in-view' : 'ap-fanned-trio'}
        aria-label="Interactive three-card gold-foil spread"
      >
        <div className="ap-fan-slot is-left">
          <ArcanaFoilCard
            arcanaNumber={spreadData.cards[0].arcana}
            finish="copper-espresso"
            size="spread"
            initialTiltDeg={-7}
            subtitle={spreadData.cards[0].subtitle}
            backSummary={spreadData.cards[0].backSummary}
            backPractice={spreadData.cards[0].backPractice}
            backPrompt={spreadData.cards[0].backPrompt}
            onInspectMath={() => onInspectNode(displayedChart, spreadData.cards[0].nodeId)}
          />
        </div>

        <div className="ap-fan-slot is-center">
          <ArcanaFoilCard
            arcanaNumber={spreadData.cards[1].arcana}
            finish="ivory-gold"
            size="spread"
            initialTiltDeg={0}
            subtitle={spreadData.cards[1].subtitle}
            backSummary={spreadData.cards[1].backSummary}
            backPractice={spreadData.cards[1].backPractice}
            backPrompt={spreadData.cards[1].backPrompt}
            onInspectMath={() => onInspectNode(displayedChart, spreadData.cards[1].nodeId)}
          />
        </div>

        <div className="ap-fan-slot is-right">
          <ArcanaFoilCard
            arcanaNumber={spreadData.cards[2].arcana}
            finish="emerald-gold"
            size="spread"
            initialTiltDeg={7}
            subtitle={spreadData.cards[2].subtitle}
            backSummary={spreadData.cards[2].backSummary}
            backPractice={spreadData.cards[2].backPractice}
            backPrompt={spreadData.cards[2].backPrompt}
            onInspectMath={() => onInspectNode(displayedChart, spreadData.cards[2].nodeId)}
          />
        </div>
      </div>
    </div>
  );
}
