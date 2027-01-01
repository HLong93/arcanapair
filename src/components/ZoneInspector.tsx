import { ArrowUpRight, Download } from 'lucide-react';
import '../styles/monograph-sheet.css';
import type { MatrixChart, NodeId } from '../types/matrix';
import type { OctagramZone } from './OctagramSvg';
import { getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import { COMPATIBILITY_DATA, describeBalanceBridge } from '../data/compatibility';
import { ArcanaSigil, type ArcanaSigilTone } from './ArcanaSigils';
import { WaxSealSvg } from './WaxSealSvg';
import { playSwitchDetent } from '../lib/atelierAudio';

/**
 * Crisp non-distorting notched antique brass corner frame matching concept_atelier_hero.jpg.
 * Renders four fixed-aspect 18x18 corner notch brackets joined by exact 1px hairlines.
 */
export function NotchedBrassFrame({
  stroke = '#B99862',
  inset = 9,
}: {
  stroke?: string;
  inset?: number;
}) {
  const cornerStyle = (pos: 'tl' | 'tr' | 'bl' | 'br'): React.CSSProperties => {
    const rot =
      pos === 'tl' ? 0 : pos === 'tr' ? 90 : pos === 'br' ? 180 : 270;
    return {
      position: 'absolute',
      width: 18,
      height: 18,
      top: pos === 'tl' || pos === 'tr' ? 0 : undefined,
      bottom: pos === 'bl' || pos === 'br' ? 0 : undefined,
      left: pos === 'tl' || pos === 'bl' ? 0 : undefined,
      right: pos === 'tr' || pos === 'br' ? 0 : undefined,
      transform: `rotate(${rot}deg)`,
      pointerEvents: 'none',
    };
  };

  return (
    <div
      className="ap-notched-frame"
      aria-hidden="true"
      style={{ inset }}
    >
      {/* Top & bottom hairlines spanning between corner notches */}
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 17,
          right: 17,
          height: 1,
          background: stroke,
          opacity: 0.72,
        }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: 0,
          left: 17,
          right: 17,
          height: 1,
          background: stroke,
          opacity: 0.72,
        }}
      />
      {/* Left & right hairlines */}
      <span
        style={{
          position: 'absolute',
          left: 0,
          top: 17,
          bottom: 17,
          width: 1,
          background: stroke,
          opacity: 0.72,
        }}
      />
      <span
        style={{
          position: 'absolute',
          right: 0,
          top: 17,
          bottom: 17,
          width: 1,
          background: stroke,
          opacity: 0.72,
        }}
      />
      {/* Four stepped corner notch SVG ornaments */}
      {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
        <svg key={pos} viewBox="0 0 18 18" style={cornerStyle(pos)} fill="none">
          <path
            d="M 0.5,18 L 0.5,7.5 L 7.5,7.5 L 7.5,0.5 L 18,0.5"
            stroke={stroke}
            strokeWidth="1.15"
            strokeOpacity="0.88"
          />
          <rect
            x="2"
            y="2"
            width="3.6"
            height="3.6"
            stroke={stroke}
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
        </svg>
      ))}
    </div>
  );
}

export interface ZoneInspectorProps {
  chart: MatrixChart;
  activeZone: OctagramZone;
  selectedNodeId: NodeId | null;
  onZoneChange: (zone: OctagramZone) => void;
  onInspectNode: (nodeId: NodeId) => void;
  onOpenInvite: () => void;
  onOpenPoster: () => void;
}

function firstCompleteSentence(text: string, maxChars = 175): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  const match = clean.match(/^[^.!?]+[.!?]/);
  if (match && match[0].length <= maxChars) {
    return match[0];
  }
  const cut = clean.slice(0, maxChars).replace(/\s+\S*$/, '').replace(/[,;:\-—]+$/, '');
  return `${cut}.`;
}

export function ZoneInspector({
  chart,
  activeZone,
  selectedNodeId,
  onZoneChange,
  onInspectNode,
  onOpenInvite,
  onOpenPoster,
}: ZoneInspectorProps) {
  const core = getArcana(chart.nodes.E.value);
  const compatEntry =
    chart.kind === 'compatibility' ? COMPATIBILITY_DATA[chart.nodes.E.value] : null;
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
  const talentLead = getArcana(chart.talents[0]);
  const personalPurpose = getArcana(chart.nodes.personalPurpose.value);

  // Determine dynamic spotlight header based on activeZone
  const spotlight: {
    sigilNumber: number;
    sigilTone: ArcanaSigilTone;
    title: string;
    prose: string;
    inspectId: NodeId;
  } = (() => {
    switch (activeZone) {
      case 'karmic':
        return {
          sigilNumber: chart.karmicTail.middle,
          sigilTone: 'sage',
          title: `${chart.karmicTail.key} — ${tail.title}`,
          prose: tail.corePattern,
          inspectId: 'D1',
        };
      case 'love_money':
        return {
          sigilNumber: chart.nodes.M.value,
          sigilTone: 'copper',
          title: 'Love & Money Bridge',
          prose: `${bridge.headline}.`,
          inspectId: 'M',
        };
      case 'talents':
        return {
          sigilNumber: chart.talents[0],
          sigilTone: 'brass',
          title: `${talentLead.roman} — ${talentLead.title}`,
          prose: talentLead.upright,
          inspectId: 'B',
        };
      case 'purposes':
        return {
          sigilNumber: personalPurpose.number,
          sigilTone: 'ink',
          title: `${personalPurpose.roman} — ${personalPurpose.title}`,
          prose: personalPurpose.purposeTheme,
          inspectId: 'personalPurpose',
        };
      case 'ancestral': {
        const sArcana = getArcana(chart.nodes.S.value);
        return {
          sigilNumber: sArcana.number,
          sigilTone: 'brass',
          title: `Ancestral Lineage — ${sArcana.roman} ${sArcana.title}`,
          prose: `Paternal triads ${chart.ancestralTriads.paternalSpiritual.join('-')} and ${chart.ancestralTriads.paternalMaterial.join('-')} meet maternal lines ${chart.ancestralTriads.maternalSpiritual.join('-')} and ${chart.ancestralTriads.maternalMaterial.join('-')} around lineage center ${chart.nodes.S.value}.`,
          inspectId: 'S',
        };
      }
      case 'core':
      case 'all':
      default:
        return {
          sigilNumber: core.number,
          sigilTone: 'copper',
          title: compatEntry
            ? `${core.roman} — ${compatEntry.unionTitle}`
            : `${core.roman} — ${core.title}`,
          prose: compatEntry ? compatEntry.gift : core.essence,
          inspectId: 'E',
        };
    }
  })();

  const ledgerRows: Array<{
    nodeId: NodeId;
    zone: OctagramZone;
    label: string;
    valueText: string;
    tone?: 'copper' | 'sage';
  }> = [
    {
      nodeId: 'E',
      zone: 'core',
      label: chart.kind === 'compatibility' ? 'Shared center' : 'Core energy',
      valueText: String(chart.nodes.E.value),
      tone: 'copper',
    },
    {
      nodeId: 'D1',
      zone: 'karmic',
      label: 'Karmic tail',
      valueText: chart.karmicTail.key,
      tone: 'sage',
    },
    {
      nodeId: 'B',
      zone: 'talents',
      label: 'Talents triad',
      valueText: chart.talents.join('-'),
    },
    {
      nodeId: 'L',
      zone: 'love_money',
      label: 'Love line',
      valueText: chart.loveLine.join('-'),
      tone: 'copper',
    },
    {
      nodeId: 'K',
      zone: 'love_money',
      label: 'Money line',
      valueText: chart.moneyLine.join('-'),
    },
    {
      nodeId: 'personalPurpose',
      zone: 'purposes',
      label: 'Purposes',
      valueText: `${chart.nodes.personalPurpose.value} / ${chart.nodes.socialPurpose.value} / ${chart.nodes.spiritualPurpose.value}`,
    },
    {
      nodeId: 'S',
      zone: 'ancestral',
      label: 'Ancestral lines',
      valueText: `${chart.nodes.F.value}-${chart.nodes.F1.value}-${chart.nodes.F2.value} | ${chart.nodes.G.value}-${chart.nodes.G1.value}-${chart.nodes.G2.value}`,
    },
  ];

  const shortProse = firstCompleteSentence(spotlight.prose, 170);
  const settleKey = `${chart.kind}-${chart.nodes.A.value}-${chart.nodes.B.value}-${chart.nodes.C.value}-${chart.nodes.E.value}-${activeZone}`;

  return (
    <aside className="ap-ivory-folio" aria-label="Collector Arcana Folio">
      <NotchedBrassFrame stroke="#B99862" inset={9} />

      <div className="ap-folio-content">
        {/* Top Engraved Sigil Cartouche & Archetype Title with subtle ink-settle crossfade */}
        <div key={settleKey} className="ap-ink-settle" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div className="ap-folio-head">
            <div className="ap-sigil-cartouche" aria-hidden="true">
              <ArcanaSigil
                number={spotlight.sigilNumber}
                size={44}
                tone={spotlight.sigilTone}
                decorative
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 className="ap-folio-title">{spotlight.title}</h2>
            </div>
          </div>

          <p className="ap-folio-prose">{shortProse}</p>
        </div>

        {/* Love & Money visual bridge bar when Love & Money spotlighted */}
        {activeZone === 'love_money' && (
          <div className="ap-folio-zone-meta tabular" aria-label="Love and Money bridge nodes">
            <span>
              Love <strong style={{ color: 'var(--copper)' }}>{chart.nodes.L.value}</strong>
            </span>
            <span style={{ color: 'var(--brass-deep)' }}>—</span>
            <span>
              Bridge <strong style={{ color: 'var(--copper)' }}>{chart.nodes.M.value}</strong>
            </span>
            <span style={{ color: 'var(--brass-deep)' }}>—</span>
            <span>
              Money <strong>{chart.nodes.K.value}</strong>
            </span>
          </div>
        )}

        {/* 6 Crisp Collector Ledger Rows */}
        <div className="ap-folio-ledger" role="region" aria-label="Matrix summary ledger">
          {ledgerRows.map((row) => {
            const isActive =
              selectedNodeId === row.nodeId ||
              (activeZone !== 'all' && activeZone === row.zone && row.nodeId !== 'K');
            return (
              <button
                key={row.nodeId}
                type="button"
                className={isActive ? 'ap-folio-row is-active' : 'ap-folio-row'}
                onClick={() => {
                  playSwitchDetent();
                  onZoneChange(row.zone);
                  onInspectNode(row.nodeId);
                }}
              >
                <span className="ap-folio-row-label">{row.label}</span>
                <span
                  className={`ap-folio-row-val${
                    row.tone === 'copper' ? ' is-copper' : row.tone === 'sage' ? ' is-sage' : ''
                  }`}
                >
                  {row.valueText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quiet Arithmetic Proof Drilldown */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem' }}>
          <button
            type="button"
            className="ap-link-button"
            style={{
              fontSize: '0.84rem',
              minHeight: '36px',
              paddingBlock: '0.35rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.22rem',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
            onClick={() => onInspectNode(spotlight.inspectId)}
          >
            Inspect arithmetic proof
            <ArrowUpRight size={13} strokeWidth={1.8} />
          </button>
          <span
            className="tabular"
            title={chart.label}
            style={{
              fontSize: '0.76rem',
              color: 'var(--etch-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
            }}
          >
            {chart.label}
          </span>
        </div>

        {/* Sculpted Crimson Wax Seal + Primary Invitation / Poster CTA */}
        <div className="ap-folio-wax-row">
          <WaxSealSvg
            size={52}
            variant="crimson"
            monogram={core.roman}
            label={`Wax seal stamped with Arcana ${core.roman}`}
          />
          {chart.kind === 'compatibility' ? (
            <button
              type="button"
              className="ap-btn ap-btn-wax ap-folio-wax-btn"
              onClick={onOpenPoster}
            >
              <Download size={15} strokeWidth={1.8} />
              Export Couple Poster
            </button>
          ) : (
            <button
              type="button"
              className="ap-btn ap-btn-wax ap-folio-wax-btn"
              onClick={onOpenInvite}
            >
              Seal Partner Invite
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
