import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { getArcana } from '../data/arcana';

export interface ReflectionMeridianProps {
  chart: MatrixChart;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  onInspectNode?: (nodeId: NodeId) => void;
  className?: string;
}

const CENTER_NODE_PAIRS: ReadonlyArray<{ physical: NodeId; emotional: NodeId; accent: string }> = [
  { physical: 'B', emotional: 'A', accent: '#EBD39D' },
  { physical: 'B1', emotional: 'A1', accent: '#C8B8E6' },
  { physical: 'B2', emotional: 'A2', accent: '#8CCFE0' },
  { physical: 'topHeart', emotional: 'leftHeart', accent: '#6ED4B3' },
  { physical: 'E', emotional: 'E', accent: '#F2C66D' },
  { physical: 'D2', emotional: 'C2', accent: '#EE955E' },
  { physical: 'D', emotional: 'C', accent: '#D86C58' },
];

const SPINE_Y = [64, 132, 200, 268, 336, 404, 472] as const;

function renderSacredLattice(idx: number, stroke: string) {
  switch (idx) {
    case 0: // Crown: 8-point celestial star
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.8">
          <rect x="-13" y="-13" width="26" height="26" />
          <rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" />
        </g>
      );
    case 1: // Third Eye: Dual-lens vesica
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.8">
          <ellipse cx="0" cy="0" rx="18" ry="10" />
          <circle cx="0" cy="0" r="10" />
        </g>
      );
    case 2: // Throat: Sound aperture octagon
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.8">
          <circle cx="0" cy="0" r="17" strokeDasharray="3 3" />
          <polygon points="0,-16 14,8 -14,8" />
        </g>
      );
    case 3: // Heart: Interlaced hexagram
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.8">
          <polygon points="0,-16 14,8 -14,8" />
          <polygon points="0,16 14,-8 -14,-8" />
        </g>
      );
    case 4: // Solar Plexus: Radiant compass diamond
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.85">
          <polygon points="0,-18 18,0 0,18 -18,0" />
          <circle cx="0" cy="0" r="13" />
        </g>
      );
    case 5: // Sacral: Harmonic crescent bowl
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.8">
          <circle cx="0" cy="0" r="16" />
          <path d="M -12,4 A 13,13 0 0,0 12,4" />
        </g>
      );
    default: // Root: Grounded architectural square
      return (
        <g stroke={stroke} fill="none" strokeWidth="0.85">
          <rect x="-14" y="-14" width="28" height="28" />
          <line x1="-18" y1="0" x2="18" y2="0" />
          <line x1="0" y1="-18" x2="0" y2="18" />
        </g>
      );
  }
}

export function ReflectionMeridian({
  chart,
  selectedIndex,
  onSelectIndex,
  onInspectNode,
  className,
}: ReflectionMeridianProps) {
  const uid = useId().replace(/:/g, '');
  const chakras = chart.chakras;
  const safeIdx = Math.max(0, Math.min(chakras.length - 1, selectedIndex));

  const ids = {
    spineGrad: `ap-rm-spn-${uid}`,
    dome: `ap-rm-dom-${uid}`,
    activeDome: `ap-rm-adom-${uid}`,
    glow: `ap-rm-glw-${uid}`,
  };

  const handleKeyDown = (event: KeyboardEvent, idx: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectIndex(idx);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      onSelectIndex(Math.min(chakras.length - 1, idx + 1));
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      onSelectIndex(Math.max(0, idx - 1));
    }
  };

  const numeralStyle = {
    fontVariantNumeric: 'lining-nums tabular-nums',
    fontFeatureSettings: '"lnum" 1, "tnum" 1',
  } as const;

  return (
    <div className={`ap-rm-layout ${className ?? ''}`.trim()}>
      <style>{`
        .ap-rm-layout {
          width: 100%;
          display: grid;
          grid-template-columns: minmax(210px, 34%) minmax(0, 66%);
          gap: 1.35rem;
          align-items: start;
        }
        .ap-rm-vertical-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1rem 0.65rem;
          border-radius: 10px;
          background: linear-gradient(180deg, rgba(14, 24, 20, 0.84) 0%, rgba(7, 13, 11, 0.92) 100%);
          border: 1px solid rgba(217, 179, 114, 0.28);
          box-shadow: inset 0 1px 0 rgba(255, 244, 212, 0.06);
        }
        .ap-rm-mobile-bar {
          display: none;
        }
        .ap-rm-ring-btn {
          cursor: pointer;
          outline: none;
        }
        .ap-rm-ring-btn:focus-visible .ap-rm-focus {
          opacity: 1;
        }
        @media (max-width: 859px) {
          .ap-rm-layout {
            grid-template-columns: minmax(0, 1fr);
            gap: 1rem;
          }
          .ap-rm-vertical-card {
            display: none;
          }
          .ap-rm-mobile-bar {
            display: grid;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            gap: 0.32rem;
            padding: 0.55rem 0.45rem;
            border-radius: 10px;
            background: rgba(11, 20, 17, 0.86);
            border: 1px solid rgba(217, 179, 114, 0.26);
          }
        }
      `}</style>

      {/* Desktop Left: Vertical Luminous Sacred-Geometry Meridian Astrolabe */}
      <div className="ap-rm-vertical-card">
        <svg
          viewBox="0 0 240 536"
          style={{ width: '100%', maxWidth: '236px', height: 'auto', display: 'block' }}
          role="group"
          aria-label="Seven luminous reflection centers vertical meridian"
        >
          <defs>
            <linearGradient id={ids.spineGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(217, 179, 114, 0.1)" />
              <stop offset="15%" stopColor="#E6C682" />
              <stop offset="50%" stopColor="#FFF0C6" />
              <stop offset="85%" stopColor="#E6C682" />
              <stop offset="100%" stopColor="rgba(217, 179, 114, 0.1)" />
            </linearGradient>

            <radialGradient id={ids.dome} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#24322D" />
              <stop offset="62%" stopColor="#0E1714" />
              <stop offset="100%" stopColor="#050908" />
            </radialGradient>

            <radialGradient id={ids.activeDome} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFF2C8" />
              <stop offset="58%" stopColor="#D7AC5D" />
              <stop offset="100%" stopColor="#8C6323" />
            </radialGradient>

            <filter id={ids.glow} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle flanking sinusoidal vesica threads */}
          <path
            d="M 120,24 Q 156,98 120,166 Q 84,234 120,302 Q 156,370 120,438 Q 98,482 120,514"
            fill="none"
            stroke="rgba(217, 179, 114, 0.2)"
            strokeWidth="0.85"
            strokeDasharray="3 4"
          />
          <path
            d="M 120,24 Q 84,98 120,166 Q 156,234 120,302 Q 84,370 120,438 Q 142,482 120,514"
            fill="none"
            stroke="rgba(217, 179, 114, 0.2)"
            strokeWidth="0.85"
            strokeDasharray="3 4"
          />

          {/* Glowing vertical golden meridian spine */}
          <line x1="120" y1="22" x2="120" y2="514" stroke={`url(#${ids.spineGrad})`} strokeWidth="1.8" />
          <polygon points="120,14 124,22 120,30 116,22" fill="#F6E2B0" />
          <polygon points="120,506 124,514 120,522 116,514" fill="#D4AF72" />

          {/* 7 Vertically Stacked Harmonic Sacred-Geometry Rings */}
          {chakras.map((row, idx) => {
            const cy = SPINE_Y[idx];
            const isSelected = idx === safeIdx;
            const pair = CENTER_NODE_PAIRS[idx] ?? CENTER_NODE_PAIRS[0];
            const ringR = isSelected ? 22 : 17.5;

            return (
              <g
                key={row.sanskrit}
                className="ap-rm-ring-btn"
                transform={`translate(120, ${cy})`}
                role="button"
                tabIndex={0}
                aria-label={`${row.sanskrit} — ${row.reflectionArea}. Synthesis Arcana ${row.synthesisArcana}.`}
                aria-pressed={isSelected}
                onClick={() => onSelectIndex(idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <circle cx="0" cy="0" r="28" fill="transparent" />

                <circle
                  className="ap-rm-focus"
                  cx="0"
                  cy="0"
                  r={ringR + 7}
                  fill="none"
                  stroke="#FCE7B2"
                  strokeWidth="1.5"
                  strokeDasharray="2.5 2.5"
                  opacity="0"
                />

                {/* Soft resonance halo + Physical / Emotional flanking numeral ticks when active */}
                {isSelected && (
                  <g pointerEvents="none">
                    <circle
                      cx="0"
                      cy="0"
                      r={ringR + 9}
                      fill={pair.accent}
                      opacity="0.14"
                      filter={`url(#${ids.glow})`}
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r={ringR + 4.5}
                      fill="none"
                      stroke={pair.accent}
                      strokeWidth="1.25"
                      filter={`url(#${ids.glow})`}
                    />

                    {/* Physical numeral tick (left) */}
                    <line x1={-ringR - 6} y1="0" x2="-58" y2="0" stroke="rgba(217, 179, 114, 0.45)" strokeWidth="0.9" />
                    <text
                      x="-64"
                      y="-7.5"
                      textAnchor="end"
                      dominantBaseline="central"
                      fill="#A9A08E"
                      fontFamily="Source Sans 3, system-ui, sans-serif"
                      fontSize="8.5"
                    >
                      Phys
                    </text>
                    <text
                      x="-64"
                      y="7.5"
                      textAnchor="end"
                      dominantBaseline="central"
                      fill="#F6E3B4"
                      fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                      fontWeight="600"
                      fontSize="12"
                      style={numeralStyle}
                    >
                      {row.physicalArcana}
                    </text>

                    {/* Emotional numeral tick (right) */}
                    <line x1={ringR + 6} y1="0" x2="58" y2="0" stroke="rgba(217, 179, 114, 0.45)" strokeWidth="0.9" />
                    <text
                      x="64"
                      y="-7.5"
                      textAnchor="start"
                      dominantBaseline="central"
                      fill="#A9A08E"
                      fontFamily="Source Sans 3, system-ui, sans-serif"
                      fontSize="8.5"
                    >
                      Emot
                    </text>
                    <text
                      x="64"
                      y="7.5"
                      textAnchor="start"
                      dominantBaseline="central"
                      fill="#F6E3B4"
                      fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                      fontWeight="600"
                      fontSize="12"
                      style={numeralStyle}
                    >
                      {row.emotionalArcana}
                    </text>
                  </g>
                )}

                {/* Delicate sacred-geometry lattice framing the medallion */}
                <g opacity={isSelected ? 0.78 : 0.34} pointerEvents="none">
                  {renderSacredLattice(idx, isSelected ? pair.accent : '#C8A565')}
                </g>

                {/* Center medallion */}
                <circle
                  cx="0"
                  cy="0"
                  r={ringR}
                  fill={isSelected ? `url(#${ids.activeDome})` : `url(#${ids.dome})`}
                  stroke={isSelected ? '#FFF4D0' : 'rgba(217, 179, 114, 0.52)'}
                  strokeWidth={isSelected ? 1.5 : 1.0}
                />
                <text
                  x="0"
                  y="0.6"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#120C04' : '#F4E2B6'}
                  fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                  fontWeight="600"
                  fontSize={isSelected ? 14 : 12}
                  style={numeralStyle}
                >
                  {row.synthesisArcana}
                </text>
              </g>
            );
          })}
        </svg>
        <div
          style={{
            marginTop: '0.25rem',
            fontSize: '0.76rem',
            fontStyle: 'italic',
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            color: '#ABA18E',
            textAlign: 'center',
          }}
        >
          Symbolic journaling meridian (cultural lens)
        </div>
      </div>

      {/* Mobile Compact Horizontal 7-Ring Sacred-Geometry Bar */}
      <div className="ap-rm-mobile-bar" role="tablist" aria-label="Seven symbolic reflection centers">
        {chakras.map((row, idx) => {
          const active = idx === safeIdx;
          return (
            <button
              key={`mob-${row.sanskrit}`}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectIndex(idx)}
              style={{
                minHeight: '44px',
                padding: '0.28rem 0.15rem',
                borderRadius: '7px',
                border: active
                  ? '1px solid #E5C27D'
                  : '1px solid rgba(217, 179, 114, 0.2)',
                background: active
                  ? 'linear-gradient(180deg, rgba(217, 179, 114, 0.22) 0%, rgba(16, 28, 24, 0.92) 100%)'
                  : 'rgba(8, 15, 13, 0.72)',
                color: active ? '#FCE8B6' : '#C9C0AF',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.1rem',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  ...numeralStyle,
                }}
              >
                {row.synthesisArcana}
              </span>
              <span style={{ fontSize: '0.66rem', color: active ? '#EAD29B' : '#968E7F', ...numeralStyle }}>
                {`0${row.index}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Column: 7 Crisp Hairline Interactive Symbolic Center Rows */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderTop: '1px solid rgba(217, 179, 114, 0.24)',
        }}
      >
        {chakras.map((row, idx) => {
          const isSelected = idx === safeIdx;
          const pair = CENTER_NODE_PAIRS[idx] ?? CENTER_NODE_PAIRS[0];
          const synthArcana = getArcana(row.synthesisArcana);

          return (
            <div
              key={row.sanskrit}
              style={{
                borderBottom: '1px solid rgba(217, 179, 114, 0.2)',
                background: isSelected
                  ? 'linear-gradient(90deg, rgba(217, 179, 114, 0.08) 0%, rgba(13, 23, 19, 0.45) 100%)'
                  : 'transparent',
                transition: 'background-color 180ms ease',
              }}
            >
              <button
                type="button"
                aria-expanded={isSelected}
                onClick={() => onSelectIndex(idx)}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  padding: '0.78rem 0.65rem',
                  background: 'transparent',
                  border: 'none',
                  color: '#F5EFE2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'baseline', gap: '0.7rem', minWidth: 0 }}>
                  <span
                    style={{
                      fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
                      fontSize: '0.8rem',
                      color: isSelected ? pair.accent : '#9B917E',
                      flexShrink: 0,
                      ...numeralStyle,
                    }}
                  >
                    {`0${row.index}`}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: '0.08rem', minWidth: 0 }}>
                    <span
                      style={{
                        fontFamily: 'Cormorant Garamond, Georgia, serif',
                        fontSize: '1.14rem',
                        fontWeight: 600,
                        color: isSelected ? '#F8E6BC' : '#ECE4D3',
                        lineHeight: 1.18,
                      }}
                    >
                      {row.sanskrit}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#AFA797' }}>
                      {row.reflectionArea}
                    </span>
                  </span>
                </span>

                {/* Compact Physical / Emotional / Synthesis triad */}
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    flexShrink: 0,
                    fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
                    fontSize: '0.86rem',
                    ...numeralStyle,
                  }}
                >
                  <span style={{ color: '#A9A08E' }}>{`${row.physicalArcana} / ${row.emotionalArcana}`}</span>
                  <span
                    style={{
                      minWidth: '30px',
                      height: '28px',
                      padding: '0 0.45rem',
                      borderRadius: '999px',
                      background: isSelected ? '#D9B372' : 'rgba(13, 23, 19, 0.9)',
                      border: isSelected
                        ? '1px solid #FFF2C8'
                        : '1px solid rgba(217, 179, 114, 0.36)',
                      color: isSelected ? '#0C120F' : '#F6E2B0',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {row.synthesisArcana}
                  </span>
                </span>
              </button>

              {isSelected && (
                <div
                  style={{
                    padding: '0 0.65rem 0.95rem 2.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.56, color: '#DBD3C3' }}>
                    {row.reflectionNote}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.86rem',
                      lineHeight: 1.5,
                      color: '#C7BEA9',
                      fontStyle: 'italic',
                    }}
                  >
                    {`${synthArcana.roman} ${synthArcana.title}: ${synthArcana.chakraCue}`}
                  </p>
                  {onInspectNode && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.15rem' }}>
                      <button
                        type="button"
                        onClick={() => onInspectNode(pair.physical)}
                        style={{
                          minHeight: '36px',
                          padding: '0.26rem 0.68rem',
                          borderRadius: '5px',
                          background: 'rgba(8, 15, 13, 0.82)',
                          border: '1px solid rgba(217, 179, 114, 0.32)',
                          color: '#EAD29B',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          ...numeralStyle,
                        }}
                      >
                        {`Inspect ${chart.nodes[pair.physical]?.shortLabel ?? pair.physical} (${row.physicalArcana})`}
                      </button>
                      {pair.emotional !== pair.physical && (
                        <button
                          type="button"
                          onClick={() => onInspectNode(pair.emotional)}
                          style={{
                            minHeight: '36px',
                            padding: '0.26rem 0.68rem',
                            borderRadius: '5px',
                            background: 'rgba(8, 15, 13, 0.82)',
                            border: '1px solid rgba(217, 179, 114, 0.32)',
                            color: '#EAD29B',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            ...numeralStyle,
                          }}
                        >
                          {`Inspect ${chart.nodes[pair.emotional]?.shortLabel ?? pair.emotional} (${row.emotionalArcana})`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
