import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { ArcanaSigil } from './ArcanaSigils';

export interface CelestialHorizonArcProps {
  chart: MatrixChart;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  currentAge?: number | null;
  onInspectVertex?: (nodeId: NodeId) => void;
  className?: string;
}

const VIEW_W = 780;
const VIEW_H = 292;
const PIVOT_X = 390;
const PIVOT_Y = 432;
const ARC_R = 330;
const OUTER_TICK_R = 360;
const LABEL_R = 383;
const INNER_TRACK_R = 300;

function arcPoint(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((PIVOT_X + Math.sin(rad) * radius).toFixed(2)),
    y: Number((PIVOT_Y - Math.cos(rad) * radius).toFixed(2)),
  };
}

function describeArcPath(startDeg: number, endDeg: number, radius: number): string {
  const start = arcPoint(startDeg, radius);
  const end = arcPoint(endDeg, radius);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg >= startDeg ? 1 : 0;
  return `M ${start.x},${start.y} A ${radius},${radius} 0 ${largeArc},${sweep} ${end.x},${end.y}`;
}

// 8 decade angles spanning 112 deg inside the 120 deg celestial horizon arch (-56 deg to +56 deg, step 16 deg)
const DECADE_ANGLES = [-56, -40, -24, -8, 8, 24, 40, 56] as const;

// 61 graduated astronomical degree ticks across the 120-deg arch (-60 deg to +60 deg)
const HORIZON_TICKS = Array.from({ length: 61 }, (_, i) => {
  const deg = -60 + i * 2;
  const isDecade = (deg + 56) % 16 === 0 && deg >= -56 && deg <= 56;
  const isMajor = deg % 10 === 0;
  const innerR = isDecade ? OUTER_TICK_R - 13 : isMajor ? OUTER_TICK_R - 9 : OUTER_TICK_R - 5.5;
  const p1 = arcPoint(deg, innerR);
  const p2 = arcPoint(deg, OUTER_TICK_R);
  return {
    deg,
    x1: p1.x,
    y1: p1.y,
    x2: p2.x,
    y2: p2.y,
    width: isDecade ? 1.45 : isMajor ? 0.95 : 0.6,
    opacity: isDecade ? 0.9 : isMajor ? 0.56 : 0.3,
  };
});

export function CelestialHorizonArc({
  chart,
  selectedIndex,
  onSelectIndex,
  currentAge = null,
  onInspectVertex,
  className,
}: CelestialHorizonArcProps) {
  const uid = useId().replace(/:/g, '');
  const cycles = chart.ageCycles;
  const safeIndex = Math.max(0, Math.min(cycles.length - 1, selectedIndex));
  const activeCycle = cycles[safeIndex];
  const activeArcana = getArcana(activeCycle.arcana);
  const fromNode = chart.nodes[activeCycle.fromNode];
  const toNode = chart.nodes[activeCycle.toNode];

  const validCurrentAge =
    typeof currentAge === 'number' && Number.isFinite(currentAge) && currentAge >= 0 && currentAge <= 80
      ? Math.floor(currentAge)
      : null;
  const currentDecadeIdx = validCurrentAge !== null ? Math.min(7, Math.floor(validCurrentAge / 10)) : null;

  const selectedAngle = DECADE_ANGLES[safeIndex] ?? 0;

  const ids = {
    brassGrad: `ap-cha-brs-${uid}`,
    activeArcGrad: `ap-cha-act-${uid}`,
    domeGrad: `ap-cha-dom-${uid}`,
    selDomeGrad: `ap-cha-sdom-${uid}`,
    glow: `ap-cha-glw-${uid}`,
    needleClip: `ap-cha-clp-${uid}`,
  };

  const handleKeyDown = (event: KeyboardEvent, idx: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectIndex(idx);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      onSelectIndex(Math.min(cycles.length - 1, idx + 1));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onSelectIndex(Math.max(0, idx - 1));
    }
  };

  const numeralStyle = {
    fontVariantNumeric: 'lining-nums tabular-nums',
    fontFeatureSettings: '"lnum" 1, "tnum" 1',
  } as const;

  const baseArcD = describeArcPath(-60, 60, ARC_R);
  const outerRimD = describeArcPath(-61, 61, OUTER_TICK_R);
  const innerRimD = describeArcPath(-58, 58, INNER_TRACK_R);
  const illuminatedArcD =
    safeIndex > 0 ? describeArcPath(DECADE_ANGLES[0], selectedAngle, ARC_R) : '';

  return (
    <div
      className={className}
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.15rem',
      }}
    >
      {/* Pulsing "You are here — Age X" antique-gold indicator pill when active solo age is within 0..80 */}
      {validCurrentAge !== null && currentDecadeIdx !== null && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => onSelectIndex(currentDecadeIdx)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              minHeight: '36px',
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              background:
                safeIndex === currentDecadeIdx
                  ? 'rgba(217, 179, 114, 0.16)'
                  : 'rgba(11, 20, 17, 0.84)',
              border: '1px solid rgba(217, 179, 114, 0.5)',
              color: '#F6E2B0',
              fontSize: '0.82rem',
              fontWeight: 500,
              cursor: 'pointer',
              ...numeralStyle,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#5EE0B6',
                boxShadow: '0 0 8px rgba(94, 224, 182, 0.85)',
              }}
            />
            <span>{`You are here — Age ${validCurrentAge} (Decade ${cycles[currentDecadeIdx].startAge}–${cycles[currentDecadeIdx].endAge})`}</span>
          </button>
        </div>
      )}

      {/* Sweeping 120-Degree Luminous Golden Astronomical Horizon Dial */}
      <div style={{ width: '100%', maxWidth: '820px', margin: '0 auto' }}>
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          role="group"
          aria-label="0 to 80 year Celestial Horizon Arc"
        >
          <defs>
            <style>{`
              .ap-cha-needle {
                transform-origin: ${PIVOT_X}px ${PIVOT_Y}px;
                transition: transform 540ms cubic-bezier(0.22, 1, 0.36, 1);
              }
              .ap-cha-node {
                cursor: pointer;
                outline: none;
              }
              .ap-cha-node:focus-visible .ap-cha-focus {
                opacity: 1;
              }
              .ap-cha-here-pulse {
                animation: apChaPulse 2.8s ease-in-out infinite;
              }
              @keyframes apChaPulse {
                0%, 100% { opacity: 0.48; }
                50% { opacity: 1; }
              }
              @media (prefers-reduced-motion: reduce) {
                .ap-cha-needle {
                  transition: none !important;
                }
                .ap-cha-here-pulse {
                  animation: none !important;
                }
              }
            `}</style>

            <linearGradient id={ids.brassGrad} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9A7435" />
              <stop offset="28%" stopColor="#E6C57E" />
              <stop offset="50%" stopColor="#FFF0C6" />
              <stop offset="72%" stopColor="#E6C57E" />
              <stop offset="100%" stopColor="#9A7435" />
            </linearGradient>

            <linearGradient id={ids.activeArcGrad} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D9944A" />
              <stop offset="50%" stopColor="#FCE7B2" />
              <stop offset="100%" stopColor="#E5BA6E" />
            </linearGradient>

            <radialGradient id={ids.domeGrad} cx="35%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#26342F" />
              <stop offset="58%" stopColor="#101A17" />
              <stop offset="100%" stopColor="#050A08" />
            </radialGradient>

            <radialGradient id={ids.selDomeGrad} cx="35%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFF1C6" />
              <stop offset="55%" stopColor="#D8AD5E" />
              <stop offset="100%" stopColor="#8E6424" />
            </radialGradient>

            <filter id={ids.glow} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <clipPath id={ids.needleClip}>
              <rect x="0" y="0" width={VIEW_W} height={VIEW_H - 12} />
            </clipPath>
          </defs>

          {/* Outer graduated astronomical brass arch & ticks */}
          <path d={outerRimD} fill="none" stroke={`url(#${ids.brassGrad})`} strokeWidth="1.25" opacity="0.68" />
          <path d={innerRimD} fill="none" stroke="rgba(217, 179, 114, 0.24)" strokeWidth="0.85" strokeDasharray="3 5" />

          {HORIZON_TICKS.map((t) => (
            <line
              key={t.deg}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#E6C784"
              strokeWidth={t.width}
              opacity={t.opacity}
            />
          ))}

          {/* Main horizon orbital rail */}
          <path d={baseArcD} fill="none" stroke="rgba(217, 179, 114, 0.34)" strokeWidth="2.2" />

          {/* Illuminated golden progress trail from 0 yrs up to selected decade */}
          {illuminatedArcD && (
            <path
              d={illuminatedArcD}
              fill="none"
              stroke={`url(#${ids.activeArcGrad})`}
              strokeWidth="3.0"
              strokeLinecap="round"
              filter={`url(#${ids.glow})`}
            />
          )}

          {/* Smoothly Rotating Brushed-Brass Vernier Sightline & Arrowhead anchored to the Inner Track (zero text piercing, zero mismatched pivot dot!) */}
          <g clipPath={`url(#${ids.needleClip})`} pointerEvents="none">
            <g className="ap-cha-needle" style={{ transform: `rotate(${selectedAngle}deg)` }}>
              {/* Short tapered radial sightline anchored cleanly below the inner track */}
              <polygon
                points={`${PIVOT_X},${PIVOT_Y - ARC_R + 24} ${PIVOT_X - 4.2},${PIVOT_Y - INNER_TRACK_R + 2} ${PIVOT_X},${PIVOT_Y - INNER_TRACK_R + 42} ${PIVOT_X + 4.2},${PIVOT_Y - INNER_TRACK_R + 2}`}
                fill={`url(#${ids.brassGrad})`}
                stroke="#2E1E09"
                strokeWidth="0.6"
                filter={`url(#${ids.glow})`}
              />
              {/* Crisp bright center ridge along the pointer needle */}
              <line
                x1={PIVOT_X}
                y1={PIVOT_Y - ARC_R + 25}
                x2={PIVOT_X}
                y2={PIVOT_Y - INNER_TRACK_R + 38}
                stroke="#FFF5D6"
                strokeWidth="0.85"
                opacity="0.85"
              />
              {/* Sculpted vernier index jewel riding directly on the inner track */}
              <circle
                cx={PIVOT_X}
                cy={PIVOT_Y - INNER_TRACK_R}
                r="4.2"
                fill="#0B1411"
                stroke="#FCE7B2"
                strokeWidth="1.25"
              />
              <circle
                cx={PIVOT_X}
                cy={PIVOT_Y - INNER_TRACK_R}
                r="1.5"
                fill="#FFF5D4"
              />
              {/* Short outer vernier tick needle pointing up to the graduated rim (stops cleanly before outer labels) */}
              <line
                x1={PIVOT_X}
                y1={PIVOT_Y - ARC_R - 25}
                x2={PIVOT_X}
                y2={PIVOT_Y - OUTER_TICK_R - 2}
                stroke="#FFF3CE"
                strokeWidth="1.7"
                strokeLinecap="round"
                filter={`url(#${ids.glow})`}
              />
            </g>
          </g>

          {/* Subtle clean horizon baseline closing the lower sextant frame */}
          <line
            x1="128"
            y1={VIEW_H - 12}
            x2={VIEW_W - 128}
            y2={VIEW_H - 12}
            stroke="rgba(217, 179, 114, 0.2)"
            strokeWidth="0.9"
          />

          {/* 8 Sculpted Obsidian-Gold Decade Medallions along the 120-deg Curve (decade labels cleanly OUTSIDE outer tick rim!) */}
          {cycles.map((cycle, idx) => {
            const angle = DECADE_ANGLES[idx] ?? 0;
            const pos = arcPoint(angle, ARC_R);
            const labelPos = arcPoint(angle, LABEL_R);
            const isSelected = idx === safeIndex;
            const isCurrentHere = idx === currentDecadeIdx;
            const r = isSelected ? 21.5 : 18;

            return (
              <g
                key={`${cycle.startAge}-${cycle.endAge}`}
                className="ap-cha-node"
                role="button"
                tabIndex={0}
                aria-label={`Ages ${cycle.startAge} to ${cycle.endAge}, Arcana ${cycle.arcana}, ${getArcana(cycle.arcana).title}`}
                aria-pressed={isSelected}
                onClick={() => onSelectIndex(idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                {/* Generous >= 44px touch target */}
                <circle cx={pos.x} cy={pos.y} r="28" fill="transparent" />

                <circle
                  className="ap-cha-focus"
                  cx={pos.x}
                  cy={pos.y}
                  r={r + 8}
                  fill="none"
                  stroke="#FCE7B2"
                  strokeWidth="1.6"
                  strokeDasharray="3 3"
                  opacity="0"
                />

                {/* Pulsing emerald-gold ring marking the user's current age decade */}
                {isCurrentHere && (
                  <circle
                    className="ap-cha-here-pulse"
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 6.5}
                    fill="none"
                    stroke="#5EE0B6"
                    strokeWidth="1.6"
                    filter={`url(#${ids.glow})`}
                  />
                )}

                {isSelected && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 5}
                    fill="none"
                    stroke="#F8E2A8"
                    strokeWidth="1.4"
                    filter={`url(#${ids.glow})`}
                  />
                )}

                {/* Outer brushed brass medallion bezel */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r + 2.6}
                  fill={`url(#${ids.brassGrad})`}
                  stroke="#2B1C08"
                  strokeWidth="0.9"
                />

                {/* Inner obsidian or selected gold enamel dome */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill={isSelected ? `url(#${ids.selDomeGrad})` : `url(#${ids.domeGrad})`}
                  stroke={isSelected ? '#FFF4D0' : '#D4AF72'}
                  strokeWidth={isSelected ? 1.4 : 1.0}
                />

                {/* Crisp Cinzel Arcana numeral */}
                <text
                  x={pos.x}
                  y={pos.y + 0.6}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#120C04' : '#F6E5BD'}
                  fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                  fontWeight="600"
                  fontSize={isSelected ? 16 : 14}
                  style={numeralStyle}
                >
                  {cycle.arcana}
                </text>

                {/* Decade age range label cleanly outside the graduated outer brass arch */}
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#F7E3B1' : '#B2A895'}
                  fontFamily="Source Sans 3, system-ui, sans-serif"
                  fontWeight={isSelected ? '600' : '500'}
                  fontSize="12"
                  style={numeralStyle}
                >
                  {`${cycle.startAge}–${cycle.endAge}`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Refined Dark-Velvet & Gold Decade Reading Spread */}
      <div
        style={{
          padding: 'clamp(1.15rem, 2.2vw, 1.6rem)',
          borderRadius: '10px',
          background: 'linear-gradient(180deg, rgba(16, 27, 23, 0.86) 0%, rgba(9, 16, 14, 0.92) 100%)',
          border: '1px solid rgba(217, 179, 114, 0.34)',
          boxShadow: '0 18px 42px -14px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 245, 214, 0.06)',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: '0.9rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.85rem',
            paddingBottom: '0.8rem',
            borderBottom: '1px solid rgba(217, 179, 114, 0.18)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span
              style={{
                width: '52px',
                height: '52px',
                flexShrink: 0,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #1F332C 0%, #09120F 100%)',
                border: '1px solid rgba(217, 179, 114, 0.5)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArcanaSigil number={activeCycle.arcana} size={32} tone="brass" decorative />
            </span>
            <div>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontStyle: 'italic',
                  fontFamily: 'Cormorant Garamond, Georgia, serif',
                  color: '#D9B372',
                  ...numeralStyle,
                }}
              >
                {`Ages ${activeCycle.startAge}–${activeCycle.endAge} Horizon Cycle`}
              </div>
              <h3
                style={{
                  margin: '0.1rem 0 0',
                  fontFamily: 'Cormorant Garamond, Georgia, serif',
                  fontSize: 'clamp(1.3rem, 2vw, 1.58rem)',
                  fontWeight: 600,
                  color: '#F7E9C8',
                  lineHeight: 1.15,
                }}
              >
                {`${activeArcana.roman} — ${activeArcana.title}`}
              </h3>
            </div>
          </div>

          {/* Transparent Origin Vertex Formula Badge */}
          <div
            style={{
              padding: '0.38rem 0.78rem',
              borderRadius: '999px',
              background: 'rgba(6, 12, 10, 0.8)',
              border: '1px solid rgba(217, 179, 114, 0.32)',
              fontSize: '0.82rem',
              color: '#EAD29B',
              ...numeralStyle,
            }}
          >
            {`${activeCycle.fromNode} (${fromNode.value}) + ${activeCycle.toNode} (${toNode.value}) \u2192 ${activeCycle.arcana}`}
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.6, color: '#ECE5D6' }}>
          {activeCycle.theme}
        </p>

        <p
          style={{
            margin: 0,
            fontSize: '0.9rem',
            lineHeight: 1.55,
            color: '#BEB6A6',
            fontStyle: 'italic',
          }}
        >
          {`Grounded practice: ${activeArcana.firstAction}`}
        </p>

        {onInspectVertex && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', paddingTop: '0.15rem' }}>
            <button
              type="button"
              onClick={() => onInspectVertex(activeCycle.fromNode)}
              style={{
                minHeight: '36px',
                padding: '0.3rem 0.72rem',
                borderRadius: '5px',
                background: 'rgba(10, 18, 15, 0.8)',
                border: '1px solid rgba(217, 179, 114, 0.32)',
                color: '#EAD29B',
                fontSize: '0.82rem',
                cursor: 'pointer',
                ...numeralStyle,
              }}
            >
              {`Inspect origin vertex ${activeCycle.fromNode} (${fromNode.value})`}
            </button>
            <button
              type="button"
              onClick={() => onInspectVertex(activeCycle.toNode)}
              style={{
                minHeight: '36px',
                padding: '0.3rem 0.72rem',
                borderRadius: '5px',
                background: 'rgba(10, 18, 15, 0.8)',
                border: '1px solid rgba(217, 179, 114, 0.32)',
                color: '#EAD29B',
                fontSize: '0.82rem',
                cursor: 'pointer',
                ...numeralStyle,
              }}
            >
              {`Inspect destination vertex ${activeCycle.toNode} (${toNode.value})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
