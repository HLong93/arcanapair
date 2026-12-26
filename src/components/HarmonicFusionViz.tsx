import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import type { MatrixChart } from '../types/matrix';
import { ROMAN_NUMERALS, reduce22 } from '../lib/matrix';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';

export interface HarmonicFusionVizProps {
  partnerAChart: MatrixChart;
  partnerBChart: MatrixChart;
  compatChart: MatrixChart;
  onInspectCenter?: () => void;
  className?: string;
}

const LEFT_CX = 212;
const RIGHT_CX = 348;
const CY = 186;
const OUTER_RING_R = 132;
const INNER_RING_R = 104;
const MID_GLYPH_R = 118;

// 12 original crisp geometric astronomical / horological segment glyphs
function renderSegmentGlyph(index: number, color: string) {
  switch (index % 12) {
    case 0: // Solar circle & dot
      return (
        <g stroke={color} fill="none" strokeWidth="1.05">
          <circle cx="0" cy="0" r="4.6" />
          <circle cx="0" cy="0" r="1.1" fill={color} stroke="none" />
        </g>
      );
    case 1: // Crescent moon
      return (
        <path
          d="M 1.8,-4.5 A 4.8,4.8 0 1,0 1.8,4.5 A 3.4,3.4 0 1,1 1.8,-4.5 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.05"
        />
      );
    case 2: // Four-point north star
      return (
        <path
          d="M 0,-5.4 L 1.2,-1.2 L 5.4,0 L 1.2,1.2 L 0,5.4 L -1.2,1.2 L -5.4,0 L -1.2,-1.2 Z"
          fill="none"
          stroke={color}
          strokeWidth="0.95"
        />
      );
    case 3: // Ascending alchemy triangle
      return (
        <g stroke={color} fill="none" strokeWidth="1.05">
          <polygon points="0,-5 4.8,3.8 -4.8,3.8" />
          <line x1="-5" y1="-0.5" x2="5" y2="-0.5" />
        </g>
      );
    case 4: // Hourglass / infinity prism
      return (
        <path
          d="M -3.8,-4.6 L 3.8,-4.6 L -3.8,4.6 L 3.8,4.6 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.0"
        />
      );
    case 5: // Celestial trident
      return (
        <g stroke={color} fill="none" strokeWidth="1.05" strokeLinecap="round">
          <line x1="0" y1="-5" x2="0" y2="5" />
          <path d="M -4,-2.5 Q -4,1.2 0,1.2 Q 4,1.2 4,-2.5" />
          <line x1="-2.4" y1="3.4" x2="2.4" y2="3.4" />
        </g>
      );
    case 6: // Twin horizon waves
      return (
        <g stroke={color} fill="none" strokeWidth="1.05" strokeLinecap="round">
          <path d="M -5,-1.8 Q -2.5,-4.4 0,-1.8 T 5,-1.8" />
          <path d="M -5,2.2 Q -2.5,-0.4 0,2.2 T 5,2.2" />
        </g>
      );
    case 7: // Balance horizon arch
      return (
        <g stroke={color} fill="none" strokeWidth="1.05" strokeLinecap="round">
          <line x1="-5" y1="3.4" x2="5" y2="3.4" />
          <path d="M -4.2,0.8 A 4.2,4.2 0 0,1 4.2,0.8" />
          <line x1="-5" y1="0.8" x2="-3.4" y2="0.8" />
          <line x1="3.4" y1="0.8" x2="5" y2="0.8" />
        </g>
      );
    case 8: // Compass diamond
      return (
        <g stroke={color} fill="none" strokeWidth="1.0">
          <polygon points="0,-5 4.2,0 0,5 -4.2,0" />
          <line x1="0" y1="-5" x2="0" y2="5" />
        </g>
      );
    case 9: // Chalice arc
      return (
        <g stroke={color} fill="none" strokeWidth="1.05" strokeLinecap="round">
          <path d="M -4,-4.2 A 4,4.2 0 0,0 4,-4.2" />
          <line x1="0" y1="0" x2="0" y2="4.6" />
          <line x1="-3.2" y1="4.6" x2="3.2" y2="4.6" />
        </g>
      );
    case 10: // Orbital cross
      return (
        <g stroke={color} fill="none" strokeWidth="1.0">
          <circle cx="0" cy="-1.2" r="3.4" />
          <line x1="0" y1="2.2" x2="0" y2="5.4" />
          <line x1="-2.6" y1="3.9" x2="2.6" y2="3.9" />
        </g>
      );
    default: // Descending triangle
      return (
        <polygon
          points="0,5 4.8,-3.8 -4.8,-3.8"
          fill="none"
          stroke={color}
          strokeWidth="1.05"
        />
      );
  }
}

const SEGMENTS_12 = Array.from({ length: 12 }, (_, idx) => {
  const sepAngle = ((idx * 30 - 90) * Math.PI) / 180;
  const midAngle = (((idx + 0.5) * 30 - 90) * Math.PI) / 180;
  return {
    idx,
    sepCos: Math.cos(sepAngle),
    sepSin: Math.sin(sepAngle),
    midCos: Math.cos(midAngle),
    midSin: Math.sin(midAngle),
    midDeg: (idx + 0.5) * 30,
  };
});

export function HarmonicFusionViz({
  partnerAChart,
  partnerBChart,
  compatChart,
  onInspectCenter,
  className,
}: HarmonicFusionVizProps) {
  const uid = useId().replace(/:/g, '');

  const centerVal = compatChart.nodes.E.value;
  const centerRoman = ROMAN_NUMERALS[centerVal];
  const unionEntry = COMPATIBILITY_DATA[centerVal];
  const tailEntry = describeKarmicTail(
    compatChart.karmicTail.inner,
    compatChart.karmicTail.middle,
    compatChart.karmicTail.outer
  );

  const centerA = partnerAChart.nodes.E.value;
  const centerB = partnerBChart.nodes.E.value;
  const directSumValue = reduce22(centerA + centerB);

  const labelA = (partnerAChart.label || compatChart.partnerALabel || 'Partner A').slice(0, 16);
  const labelB = (partnerBChart.label || compatChart.partnerBLabel || 'Partner B').slice(0, 16);

  const ids = {
    copperRing: `ap-hf-copper-${uid}`,
    jadeRing: `ap-hf-jade-${uid}`,
    goldRing: `ap-hf-gold-${uid}`,
    sunburst: `ap-hf-sun-${uid}`,
    medallionDome: `ap-hf-dome-${uid}`,
    glowCopper: `ap-hf-gcop-${uid}`,
    glowJade: `ap-hf-gjad-${uid}`,
    glowGold: `ap-hf-ggld-${uid}`,
    clipLeft: `ap-hf-cl-${uid}`,
    clipRight: `ap-hf-cr-${uid}`,
  };

  const handleCenterKeyDown = (event: KeyboardEvent) => {
    if (!onInspectCenter) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onInspectCenter();
    }
  };

  const numeralStyle = {
    fontVariantNumeric: 'lining-nums tabular-nums',
    fontFeatureSettings: '"lnum" 1, "tnum" 1',
  } as const;

  const partnerAVertices = [
    { id: 'A', val: partnerAChart.nodes.A.value, x: LEFT_CX - OUTER_RING_R, y: CY },
    { id: 'B', val: partnerAChart.nodes.B.value, x: LEFT_CX, y: CY - OUTER_RING_R },
    { id: 'D', val: partnerAChart.nodes.D.value, x: LEFT_CX, y: CY + OUTER_RING_R },
  ];

  const partnerBVertices = [
    { id: 'C', val: partnerBChart.nodes.C.value, x: RIGHT_CX + OUTER_RING_R, y: CY },
    { id: 'B', val: partnerBChart.nodes.B.value, x: RIGHT_CX, y: CY - OUTER_RING_R },
    { id: 'D', val: partnerBChart.nodes.D.value, x: RIGHT_CX, y: CY + OUTER_RING_R },
  ];

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        gap: '1.15rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '580px', position: 'relative' }}>
        <svg
          viewBox="0 0 560 372"
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          role="img"
          aria-label={`Harmonic Pair Fusion between ${labelA} and ${labelB}. Shared Center Arcana ${centerVal} (${unionEntry.unionTitle}).`}
        >
          <defs>
            <style>{`
              .ap-hf-rosette-cw {
                transform-origin: 280px 186px;
                animation: apHfSpinCw 95s linear infinite;
              }
              .ap-hf-rosette-ccw {
                transform-origin: 280px 186px;
                animation: apHfSpinCcw 74s linear infinite;
              }
              .ap-hf-sun-pulse {
                transform-origin: 280px 186px;
                animation: apHfSunPulse 6.5s ease-in-out infinite;
              }
              .ap-hf-center-btn {
                cursor: pointer;
                outline: none;
              }
              .ap-hf-center-btn .ap-hf-center-halo {
                transition: opacity 220ms ease, transform 220ms ease;
                transform-origin: 280px 186px;
              }
              .ap-hf-center-btn:hover .ap-hf-center-halo,
              .ap-hf-center-btn:focus-visible .ap-hf-center-halo {
                opacity: 1;
                transform: scale(1.08);
              }
              @keyframes apHfSpinCw {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
              @keyframes apHfSpinCcw {
                from { transform: rotate(0deg); }
                to { transform: rotate(-360deg); }
              }
              @keyframes apHfSunPulse {
                0%, 100% { opacity: 0.78; transform: scale(0.96); }
                50% { opacity: 1; transform: scale(1.05); }
              }
              @media (prefers-reduced-motion: reduce) {
                .ap-hf-rosette-cw,
                .ap-hf-rosette-ccw,
                .ap-hf-sun-pulse {
                  animation: none !important;
                }
              }
            `}</style>

            <linearGradient id={ids.copperRing} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8C894" />
              <stop offset="45%" stopColor="#E58C54" />
              <stop offset="78%" stopColor="#D9B372" />
              <stop offset="100%" stopColor="#8E4E27" />
            </linearGradient>

            <linearGradient id={ids.jadeRing} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D7EFE7" />
              <stop offset="45%" stopColor="#72C4B0" />
              <stop offset="80%" stopColor="#89AFA5" />
              <stop offset="100%" stopColor="#2F6659" />
            </linearGradient>

            <linearGradient id={ids.goldRing} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF0C4" />
              <stop offset="50%" stopColor="#DFB66E" />
              <stop offset="100%" stopColor="#8E672C" />
            </linearGradient>

            <radialGradient id={ids.sunburst} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF9E5" stopOpacity="0.88" />
              <stop offset="26%" stopColor="#F2CE84" stopOpacity="0.48" />
              <stop offset="58%" stopColor="#D9A354" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#D9A354" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={ids.medallionDome} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#26312C" />
              <stop offset="64%" stopColor="#0E1512" />
              <stop offset="100%" stopColor="#050908" />
            </radialGradient>

            <filter id={ids.glowCopper} x="-24%" y="-24%" width="148%" height="148%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id={ids.glowJade} x="-24%" y="-24%" width="148%" height="148%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id={ids.glowGold} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="5.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Vesica Piscis nested clip paths */}
            <clipPath id={ids.clipLeft}>
              <circle cx={LEFT_CX} cy={CY} r={OUTER_RING_R - 2} />
            </clipPath>
            <clipPath id={ids.clipRight}>
              <circle cx={RIGHT_CX} cy={CY} r={OUTER_RING_R - 2} />
            </clipPath>
          </defs>

          {/* Soft ambient dual aura behind rings */}
          <circle cx={LEFT_CX} cy={CY} r={OUTER_RING_R + 26} fill="#E58C54" opacity="0.045" />
          <circle cx={RIGHT_CX} cy={CY} r={OUTER_RING_R + 26} fill="#72C4B0" opacity="0.045" />

          {/* LEFT RING: Partner A (Warm Burnished Copper-Gold) */}
          <g filter={`url(#${ids.glowCopper})`}>
            <circle
              cx={LEFT_CX}
              cy={CY}
              r={OUTER_RING_R}
              fill="rgba(16, 12, 9, 0.22)"
              stroke={`url(#${ids.copperRing})`}
              strokeWidth="2.1"
            />
            <circle
              cx={LEFT_CX}
              cy={CY}
              r={OUTER_RING_R - 4}
              fill="none"
              stroke="#E58C54"
              strokeWidth="0.6"
              opacity="0.52"
            />
            <circle
              cx={LEFT_CX}
              cy={CY}
              r={INNER_RING_R}
              fill="none"
              stroke={`url(#${ids.copperRing})`}
              strokeWidth="1.4"
              opacity="0.88"
            />
            <circle
              cx={LEFT_CX}
              cy={CY}
              r={INNER_RING_R - 5}
              fill="none"
              stroke="#D9B372"
              strokeWidth="0.55"
              strokeDasharray="2 4"
              opacity="0.45"
            />
          </g>

          {/* Partner A 12-segment dividers & astronomical glyphs */}
          <g opacity="0.74">
            {SEGMENTS_12.map((seg) => {
              const x1 = LEFT_CX + seg.sepCos * INNER_RING_R;
              const y1 = CY + seg.sepSin * INNER_RING_R;
              const x2 = LEFT_CX + seg.sepCos * OUTER_RING_R;
              const y2 = CY + seg.sepSin * OUTER_RING_R;
              const gx = LEFT_CX + seg.midCos * MID_GLYPH_R;
              const gy = CY + seg.midSin * MID_GLYPH_R;
              return (
                <g key={`a-${seg.idx}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#D99B62"
                    strokeWidth="0.7"
                    opacity="0.52"
                  />
                  <g transform={`translate(${gx.toFixed(1)}, ${gy.toFixed(1)}) rotate(${seg.midDeg.toFixed(1)})`}>
                    {renderSegmentGlyph(seg.idx, '#F0B680')}
                  </g>
                </g>
              );
            })}
          </g>

          {/* RIGHT RING: Partner B (Cool Moonlit Jade-Silver) */}
          <g filter={`url(#${ids.glowJade})`}>
            <circle
              cx={RIGHT_CX}
              cy={CY}
              r={OUTER_RING_R}
              fill="rgba(8, 17, 15, 0.22)"
              stroke={`url(#${ids.jadeRing})`}
              strokeWidth="2.1"
            />
            <circle
              cx={RIGHT_CX}
              cy={CY}
              r={OUTER_RING_R - 4}
              fill="none"
              stroke="#72C4B0"
              strokeWidth="0.6"
              opacity="0.52"
            />
            <circle
              cx={RIGHT_CX}
              cy={CY}
              r={INNER_RING_R}
              fill="none"
              stroke={`url(#${ids.jadeRing})`}
              strokeWidth="1.4"
              opacity="0.88"
            />
            <circle
              cx={RIGHT_CX}
              cy={CY}
              r={INNER_RING_R - 5}
              fill="none"
              stroke="#C4D9D2"
              strokeWidth="0.55"
              strokeDasharray="2 4"
              opacity="0.45"
            />
          </g>

          {/* Partner B 12-segment dividers & astronomical glyphs */}
          <g opacity="0.74">
            {SEGMENTS_12.map((seg) => {
              const x1 = RIGHT_CX + seg.sepCos * INNER_RING_R;
              const y1 = CY + seg.sepSin * INNER_RING_R;
              const x2 = RIGHT_CX + seg.sepCos * OUTER_RING_R;
              const y2 = CY + seg.sepSin * OUTER_RING_R;
              const gx = RIGHT_CX + seg.midCos * MID_GLYPH_R;
              const gy = CY + seg.midSin * MID_GLYPH_R;
              return (
                <g key={`b-${seg.idx}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#84C5B4"
                    strokeWidth="0.7"
                    opacity="0.52"
                  />
                  <g transform={`translate(${gx.toFixed(1)}, ${gy.toFixed(1)}) rotate(${seg.midDeg.toFixed(1)})`}>
                    {renderSegmentGlyph((seg.idx + 6) % 12, '#B6DDD3')}
                  </g>
                </g>
              );
            })}
          </g>

          {/* CENTER VESICA PISCIS GOLDEN INTERFERENCE MANDALA */}
          <g clipPath={`url(#${ids.clipLeft})`}>
            <g clipPath={`url(#${ids.clipRight})`}>
              {/* Soft warm gold interior fill inside intersection lens */}
              <rect x="200" y="50" width="160" height="272" fill="#E8BA6B" opacity="0.065" />

              {/* Clockwise interference orbital rosette */}
              <g className="ap-hf-rosette-cw" fill="none" stroke={`url(#${ids.goldRing})`}>
                {[0, 30, 60, 90, 120, 150].map((angle) => (
                  <ellipse
                    key={`cw-${angle}`}
                    cx="280"
                    cy={CY}
                    rx="74"
                    ry="34"
                    strokeWidth="0.82"
                    opacity="0.48"
                    transform={`rotate(${angle} 280 ${CY})`}
                  />
                ))}
              </g>

              {/* Counter-clockwise delicate harmonic inner weave */}
              <g className="ap-hf-rosette-ccw" fill="none" stroke="#F6E2B0">
                {[15, 45, 75, 105, 135, 165].map((angle) => (
                  <ellipse
                    key={`ccw-${angle}`}
                    cx="280"
                    cy={CY}
                    rx="54"
                    ry="24"
                    strokeWidth="0.65"
                    strokeDasharray="2 3"
                    opacity="0.42"
                    transform={`rotate(${angle} 280 ${CY})`}
                  />
                ))}
                <circle cx="280" cy={CY} r="58" strokeWidth="0.75" opacity="0.46" />
                <circle cx="280" cy={CY} r="42" strokeWidth="0.65" opacity="0.55" />
              </g>
            </g>
          </g>

          {/* Breathing warm golden sunburst radiance at intersection core */}
          <g className="ap-hf-sun-pulse" filter={`url(#${ids.glowGold})`}>
            <circle cx="280" cy={CY} r="64" fill={`url(#${ids.sunburst})`} />
            {/* 8 subtle golden star rays */}
            {[0, 45, 90, 135].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const len = deg % 90 === 0 ? 52 : 38;
              return (
                <line
                  key={`ray-${deg}`}
                  x1={280 - Math.cos(rad) * len}
                  y1={CY - Math.sin(rad) * len}
                  x2={280 + Math.cos(rad) * len}
                  y2={CY + Math.sin(rad) * len}
                  stroke="#FFF3CE"
                  strokeWidth={deg % 90 === 0 ? 0.95 : 0.65}
                  opacity="0.55"
                />
              );
            })}
          </g>

          {/* Vertex jewel markers around Partner A & Partner B outer rings */}
          {partnerAVertices.map((v) => (
            <g key={`pa-${v.id}`} transform={`translate(${v.x}, ${v.y})`}>
              <circle cx="0" cy="0" r="12.2" fill="#0B110F" stroke="#E58C54" strokeWidth="1.25" />
              <text
                x="0"
                y="0.5"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#F7D2A8"
                fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                fontWeight="600"
                fontSize="10.2"
                style={numeralStyle}
              >
                {v.val}
              </text>
            </g>
          ))}

          {partnerBVertices.map((v) => (
            <g key={`pb-${v.id}`} transform={`translate(${v.x}, ${v.y})`}>
              <circle cx="0" cy="0" r="12.2" fill="#091210" stroke="#72C4B0" strokeWidth="1.25" />
              <text
                x="0"
                y="0.5"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#D4EFE7"
                fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                fontWeight="600"
                fontSize="10.2"
                style={numeralStyle}
              >
                {v.val}
              </text>
            </g>
          ))}

          {/* Partner A & Partner B crescent labels */}
          <g textAnchor="middle">
            <text
              x={LEFT_CX - 50}
              y={CY - 9}
              fill="#F5D9B5"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontWeight="600"
              fontSize="14.2"
            >
              {labelA}
            </text>
            <text
              x={LEFT_CX - 50}
              y={CY + 11}
              fill="#D4A67A"
              fontFamily="Source Sans 3, system-ui, sans-serif"
              fontSize="10"
              style={numeralStyle}
            >
              {`${partnerAChart.nodes.A.value} / ${partnerAChart.nodes.B.value} / ${partnerAChart.nodes.C.value} / ${partnerAChart.nodes.D.value}`}
            </text>

            <text
              x={RIGHT_CX + 50}
              y={CY - 9}
              fill="#DDF2EB"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontWeight="600"
              fontSize="14.2"
            >
              {labelB}
            </text>
            <text
              x={RIGHT_CX + 50}
              y={CY + 11}
              fill="#99C8BA"
              fontFamily="Source Sans 3, system-ui, sans-serif"
              fontSize="10"
              style={numeralStyle}
            >
              {`${partnerBChart.nodes.A.value} / ${partnerBChart.nodes.B.value} / ${partnerBChart.nodes.C.value} / ${partnerBChart.nodes.D.value}`}
            </text>
          </g>

          {/* Interactive Shared Center Jewel Medallion (clickable -> FormulaDrawer on E) */}
          <g
            className={onInspectCenter ? 'ap-hf-center-btn' : undefined}
            role={onInspectCenter ? 'button' : undefined}
            tabIndex={onInspectCenter ? 0 : undefined}
            aria-label={`Inspect Shared Center Arcana ${centerVal}, ${unionEntry.unionTitle}.`}
            onClick={onInspectCenter}
            onKeyDown={handleCenterKeyDown}
          >
            {onInspectCenter && <circle cx="280" cy={CY} r="38" fill="transparent" />}
            <circle
              className="ap-hf-center-halo"
              cx="280"
              cy={CY}
              r="32.5"
              fill="none"
              stroke="#F7E2B0"
              strokeWidth="1.2"
              strokeDasharray="2.5 3.5"
              opacity="0.58"
            />
            <circle
              cx="280"
              cy={CY}
              r="27"
              fill={`url(#${ids.medallionDome})`}
              stroke={`url(#${ids.goldRing})`}
              strokeWidth="2.2"
            />
            <circle
              cx="280"
              cy={CY}
              r="23.2"
              fill="none"
              stroke="#F6E2B0"
              strokeWidth="0.65"
              opacity="0.55"
            />
            <text
              x="280"
              y={CY - 4.2}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#FAF0D2"
              fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
              fontWeight="600"
              fontSize="17.5"
              style={numeralStyle}
            >
              {centerVal}
            </text>
            <text
              x="280"
              y={CY + 13.8}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#D9B372"
              fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
              fontWeight="600"
              fontSize="7.6"
              letterSpacing="0.08em"
            >
              {centerRoman}
            </text>
          </g>

          {/* Caption beneath interlocking rings (matching concept art) */}
          <text
            x="280"
            y="354"
            textAnchor="middle"
            fill="#E7CE98"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="500"
            fontSize="20"
            letterSpacing="0.02em"
          >
            Harmonic Pair Fusion
          </text>
        </svg>
      </div>

      {/* Deterministic Rule v1.0 Resonance Readout Bar (100% mathematically grounded, zero invented percentages) */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.65rem',
        }}
      >
        <button
          type="button"
          onClick={onInspectCenter}
          disabled={!onInspectCenter}
          style={{
            textAlign: 'left',
            padding: '0.78rem 0.9rem',
            borderRadius: '6px',
            background: 'rgba(13, 22, 19, 0.72)',
            border: '1px solid rgba(217, 179, 114, 0.34)',
            color: '#F5EFE2',
            cursor: onInspectCenter ? 'pointer' : 'default',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.2rem',
            opacity: 1,
          }}
        >
          <span style={{ fontSize: '0.74rem', letterSpacing: '0.07em', textTransform: 'uppercase', color: '#B5A88F' }}>
            Shared Center
          </span>
          <span
            style={{
              fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
              fontSize: '1.06rem',
              fontWeight: 600,
              color: '#F4DFB0',
              ...numeralStyle,
            }}
          >
            {`${centerRoman} (${centerVal})`}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#C5BCAE' }}>
            {unionEntry.unionTitle}
          </span>
        </button>

        <div
          style={{
            padding: '0.78rem 0.9rem',
            borderRadius: '6px',
            background: 'rgba(13, 22, 19, 0.72)',
            border: '1px solid rgba(114, 196, 176, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.2rem',
          }}
        >
          <span style={{ fontSize: '0.74rem', letterSpacing: '0.07em', textTransform: 'uppercase', color: '#B5A88F' }}>
            Merged Karmic Tail
          </span>
          <span
            style={{
              fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
              fontSize: '1.06rem',
              fontWeight: 600,
              color: '#8CDAC4',
              ...numeralStyle,
            }}
          >
            {compatChart.karmicTail.key}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#C5BCAE' }}>
            {tailEntry.title}
          </span>
        </div>

        <div
          style={{
            padding: '0.78rem 0.9rem',
            borderRadius: '6px',
            background: 'rgba(13, 22, 19, 0.72)',
            border: '1px solid rgba(229, 140, 84, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.2rem',
          }}
        >
          <span style={{ fontSize: '0.74rem', letterSpacing: '0.07em', textTransform: 'uppercase', color: '#B5A88F' }}>
            Love &amp; Money Bridge
          </span>
          <span
            style={{
              fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
              fontSize: '1.06rem',
              fontWeight: 600,
              color: '#F2AE7E',
              ...numeralStyle,
            }}
          >
            {`${compatChart.nodes.L.value} / ${compatChart.nodes.M.value} / ${compatChart.nodes.K.value}`}
          </span>
          <span
            style={{
              fontSize: '0.79rem',
              color: '#C5BCAE',
              display: 'flex',
              flexWrap: 'wrap',
              columnGap: '0.45rem',
              rowGap: '0.1rem',
              ...numeralStyle,
            }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>{`Love ${compatChart.loveLine.join('-')}`}</span>
            <span style={{ whiteSpace: 'nowrap' }}>{`Money ${compatChart.moneyLine.join('-')}`}</span>
          </span>
        </div>

        <div
          style={{
            padding: '0.78rem 0.9rem',
            borderRadius: '6px',
            background: 'rgba(13, 22, 19, 0.72)',
            border: '1px solid rgba(217, 179, 114, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.2rem',
          }}
        >
          <span style={{ fontSize: '0.74rem', letterSpacing: '0.07em', textTransform: 'uppercase', color: '#B5A88F' }}>
            Direct-Sum Comparison
          </span>
          <span
            style={{
              fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
              fontSize: '1.06rem',
              fontWeight: 600,
              color: '#E7CE98',
              ...numeralStyle,
            }}
          >
            {`${centerA} + ${centerB} = ${directSumValue}`}
          </span>
          <span style={{ fontSize: '0.79rem', color: '#C5BCAE', ...numeralStyle }}>
            {directSumValue === centerVal ? (
              <>
                {'Matches '}
                <span style={{ whiteSpace: 'nowrap' }}>{`E = ${centerVal}`}</span>
                {' (Rule v1.0)'}
              </>
            ) : (
              <>
                {'Merged '}
                <span style={{ whiteSpace: 'nowrap' }}>{`E = ${centerVal}`}</span>
                {' (Rule v1.0)'}
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
