import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AgeTimelinePoint, MatrixChart, NodeId } from '../types/matrix';
import { findActiveAgePoint } from '../lib/matrix';
import { getArcana } from '../data/arcana';
import { ArcanaSigil } from './ArcanaSigils';
import '../styles/interactive-acts.css';

export interface CelestialHorizonArcProps {
  chart: MatrixChart;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  currentAge?: number | null;
  exactAge?: number | null;
  selectedPointIndex?: number;
  onSelectPointIndex?: (pointIdx: number) => void;
  onInspectVertex?: (nodeId: NodeId) => void;
  className?: string;
}

const VIEW_W = 780;
const VIEW_H = 304;
const PIVOT_X = 390;
const PIVOT_Y = 432;
const ARC_R = 326;
const OUTER_TICK_R = 362;
const LABEL_R = 385;
const INNER_TRACK_R = 294;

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

function ageToAngle(age: number): number {
  const clamped = Math.max(0, Math.min(80, age));
  return -60 + (clamped / 80) * 120;
}

function formatAgeNumber(age: number): string {
  if (Number.isInteger(age)) return String(age);
  const s = age.toFixed(2).replace(/0$/, '');
  return s;
}

function formatReadableFormula(formula: string): string {
  return formula.replace(/→/g, '->');
}

// 8 decade medallion center angles spanning -52.5 deg (Age 5) to +52.5 deg (Age 75)
const DECADE_MID_ANGLES = [-52.5, -37.5, -22.5, -7.5, 7.5, 22.5, 37.5, 52.5] as const;

// 65 Cartier Vernier ticks across 0..80 in exact 1.25-year increments (-60 deg to +60 deg)
const VERNIER_TICKS_65 = Array.from({ length: 65 }, (_, i) => {
  const age = i * 1.25;
  const deg = ageToAngle(age);
  const isCorner = i % 8 === 0; // 0, 10, 20, ..., 80
  const isMid5 = !isCorner && i % 4 === 0; // 5, 15, 25, ..., 75
  const isQuarter = !isCorner && !isMid5 && i % 2 === 0; // 2.5, 7.5, ...
  const length = isCorner ? 16 : isMid5 ? 11.5 : isQuarter ? 8 : 5.2;
  const p1 = arcPoint(deg, OUTER_TICK_R - length);
  const p2 = arcPoint(deg, OUTER_TICK_R);
  const labelPos = isCorner ? arcPoint(deg, LABEL_R) : null;
  return {
    i,
    age,
    deg,
    isCorner,
    isMid5,
    isQuarter,
    x1: p1.x,
    y1: p1.y,
    x2: p2.x,
    y2: p2.y,
    width: isCorner ? 1.65 : isMid5 ? 1.15 : isQuarter ? 0.8 : 0.55,
    opacity: isCorner ? 0.94 : isMid5 ? 0.72 : isQuarter ? 0.48 : 0.3,
    labelPos,
  };
});

export function CelestialHorizonArc({
  chart,
  selectedIndex,
  onSelectIndex,
  currentAge = null,
  exactAge = null,
  selectedPointIndex,
  onSelectPointIndex,
  onInspectVertex,
  className,
}: CelestialHorizonArcProps) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const cycles = chart.ageCycles;
  const timeline: readonly AgeTimelinePoint[] = chart.ageTimeline;
  const has64 = timeline.length === 64;

  const resolvedAge =
    typeof exactAge === 'number' && Number.isFinite(exactAge) && exactAge >= 0
      ? exactAge
      : typeof currentAge === 'number' && Number.isFinite(currentAge) && currentAge >= 0
        ? currentAge
        : null;

  const activeAgePoint =
    resolvedAge !== null && has64 ? findActiveAgePoint(timeline, resolvedAge) : null;
  const wrappedExactAge = resolvedAge !== null ? resolvedAge % 80 : null;
  const isSecondOctave = resolvedAge !== null && resolvedAge >= 80;
  const currentDecadeIdx =
    wrappedExactAge !== null ? Math.min(7, Math.floor(wrappedExactAge / 10)) : null;

  const computeDefaultPointForDecade = useCallback(
    (decadeIdx: number): number => {
      const safeDec = Math.max(0, Math.min(7, decadeIdx));
      if (activeAgePoint && activeAgePoint.decadeIndex === safeDec) {
        return activeAgePoint.index;
      }
      return safeDec * 8 + 4; // 5-year midpoint matching ageCycles[decadeIdx].arcana
    },
    [activeAgePoint]
  );

  const [internalPointIdx, setInternalPointIdx] = useState<number>(() =>
    computeDefaultPointForDecade(selectedIndex)
  );

  // Sync internal 64-point cursor whenever parent explicitly switches decade
  useEffect(() => {
    if (selectedPointIndex !== undefined) return;
    const safeDec = Math.max(0, Math.min(7, selectedIndex));
    setInternalPointIdx((prev) =>
      Math.floor(prev / 8) === safeDec ? prev : computeDefaultPointForDecade(safeDec)
    );
  }, [selectedIndex, selectedPointIndex, computeDefaultPointForDecade]);

  // Snap to exact age point when resolvedAge first updates or shifts significantly
  const prevAgeBucketRef = useRef<number | null>(activeAgePoint?.index ?? null);
  useEffect(() => {
    const nextIdx = activeAgePoint?.index ?? null;
    if (nextIdx !== null && nextIdx !== prevAgeBucketRef.current) {
      prevAgeBucketRef.current = nextIdx;
      if (selectedPointIndex === undefined) {
        setInternalPointIdx(nextIdx);
      }
    }
  }, [activeAgePoint, selectedPointIndex]);

  const safePointIdx = has64
    ? Math.max(
        0,
        Math.min(63, selectedPointIndex !== undefined ? selectedPointIndex : internalPointIdx)
      )
    : Math.max(0, Math.min(cycles.length - 1, selectedIndex));

  const activePoint: AgeTimelinePoint | null = has64 ? timeline[safePointIdx] : null;
  const activeDecadeIdx = activePoint
    ? activePoint.decadeIndex
    : Math.max(0, Math.min(cycles.length - 1, selectedIndex));
  const activeCycle = cycles[activeDecadeIdx];
  const displayArcanaNum = activePoint ? activePoint.arcana : activeCycle.arcana;
  const activeArcana = getArcana(displayArcanaNum);

  const fromNodeId = activePoint ? activePoint.fromNode : activeCycle.fromNode;
  const toNodeId = activePoint ? activePoint.toNode : activeCycle.toNode;
  const fromNode = chart.nodes[fromNodeId];
  const toNode = chart.nodes[toNodeId];

  const selectPoint = useCallback(
    (nextPointIdx: number) => {
      if (!has64) {
        const clampedDec = Math.max(0, Math.min(cycles.length - 1, nextPointIdx));
        onSelectIndex(clampedDec);
        return;
      }
      const clamped = Math.max(0, Math.min(63, nextPointIdx));
      if (selectedPointIndex === undefined) {
        setInternalPointIdx(clamped);
      }
      onSelectPointIndex?.(clamped);
      const nextDecade = Math.floor(clamped / 8);
      if (nextDecade !== selectedIndex) {
        onSelectIndex(nextDecade);
      }
    },
    [has64, cycles.length, selectedPointIndex, onSelectPointIndex, selectedIndex, onSelectIndex]
  );

  const selectDecade = useCallback(
    (decadeIdx: number) => {
      const safeDec = Math.max(0, Math.min(7, decadeIdx));
      const targetPoint = computeDefaultPointForDecade(safeDec);
      if (selectedPointIndex === undefined) {
        setInternalPointIdx(targetPoint);
      }
      onSelectPointIndex?.(targetPoint);
      onSelectIndex(safeDec);
    },
    [computeDefaultPointForDecade, selectedPointIndex, onSelectPointIndex, onSelectIndex]
  );

  const pointerEventToPointIndex = useCallback((clientX: number, clientY: number): number | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const sx = ((clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_H;
    const dx = sx - PIVOT_X;
    const dy = PIVOT_Y - sy;
    if (dy <= 10) return null;
    const angleDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
    const clampedDeg = Math.max(-60, Math.min(60, angleDeg));
    const idx = Math.min(63, Math.max(0, Math.floor(((clampedDeg + 60) / 120) * 64)));
    return idx;
  }, []);

  const handleScrubPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!has64) return;
    // Let direct clicks on decade medallion buttons handle themselves cleanly
    if ((e.target as Element)?.closest?.('.ap-cha-node')) return;
    const idx = pointerEventToPointIndex(e.clientX, e.clientY);
    if (idx === null) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    selectPoint(idx);
  };

  const handleScrubPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current || !has64) return;
    const idx = pointerEventToPointIndex(e.clientX, e.clientY);
    if (idx !== null && idx !== safePointIdx) {
      selectPoint(idx);
    }
  };

  const handleScrubPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleKeyNavigation = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectPoint(safePointIdx + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectPoint(safePointIdx - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectPoint(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectPoint(has64 ? 63 : cycles.length - 1);
    }
  };

  const handleDecadeKeyDown = (event: KeyboardEvent, decadeIdx: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectDecade(decadeIdx);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectPoint(safePointIdx + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectPoint(safePointIdx - 1);
    }
  };

  const selectedAngle = activePoint
    ? ageToAngle(activePoint.startAge + 0.625)
    : DECADE_MID_ANGLES[activeDecadeIdx] ?? 0;

  const exactAgeAngle = wrappedExactAge !== null ? ageToAngle(wrappedExactAge) : null;
  const exactAgeJewelPos = exactAgeAngle !== null ? arcPoint(exactAgeAngle, OUTER_TICK_R - 18) : null;

  const ids = {
    brassGrad: `ap-cha-brs-${uid}`,
    activeArcGrad: `ap-cha-act-${uid}`,
    domeGrad: `ap-cha-dom-${uid}`,
    selDomeGrad: `ap-cha-sdom-${uid}`,
    glow: `ap-cha-glw-${uid}`,
    needleClip: `ap-cha-clp-${uid}`,
  };

  const numeralStyle = {
    fontVariantNumeric: 'lining-nums tabular-nums',
    fontFeatureSettings: '"lnum" 1, "tnum" 1',
  } as const;

  const baseArcD = describeArcPath(-60, 60, ARC_R);
  const outerRimD = describeArcPath(-61, 61, OUTER_TICK_R);
  const innerRimD = describeArcPath(-58, 58, INNER_TRACK_R);
  const illuminatedArcD =
    selectedAngle > -59.5 ? describeArcPath(-60, selectedAngle, ARC_R) : '';

  const activeDecadeSubpoints = has64
    ? timeline.slice(activeDecadeIdx * 8, activeDecadeIdx * 8 + 8)
    : [];

  const formattedExactAge =
    resolvedAge !== null
      ? Number.isInteger(resolvedAge)
        ? String(resolvedAge)
        : resolvedAge.toFixed(1)
      : null;

  return (
    <div className={['ap-cha-root', className ?? ''].filter(Boolean).join(' ')}>
      {/* Luminous emerald-gold "You are here — Age X.Y" indicator pill */}
      {resolvedAge !== null && activeAgePoint && formattedExactAge && (
        <div className="ap-cha-top-bar">
          <button
            type="button"
            className={
              safePointIdx === activeAgePoint.index
                ? 'ap-cha-here-btn is-active'
                : 'ap-cha-here-btn'
            }
            onClick={() => selectPoint(activeAgePoint.index)}
          >
            <span className="ap-cha-here-dot" aria-hidden="true" />
            <span>
              {isSecondOctave
                ? `You are here — Age ${formattedExactAge} (2nd Octave | Ages ${formatAgeNumber(activeAgePoint.startAge)}–${formatAgeNumber(activeAgePoint.endAge)})`
                : `You are here — Age ${formattedExactAge} (Window ${formatAgeNumber(activeAgePoint.startAge)}–${formatAgeNumber(activeAgePoint.endAge)} | Arcana ${activeAgePoint.arcana})`}
            </span>
          </button>
        </div>
      )}

      {/* Sweeping 120-Degree 64-Point Cartier Vernier Horizon Dial */}
      <div className="ap-cha-dial-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className={isDragging ? 'ap-cha-svg ap-cha-scrub-zone is-dragging' : 'ap-cha-svg ap-cha-scrub-zone'}
          role="slider"
          tabIndex={0}
          aria-label="0 to 80 year 64-point precision Celestial Horizon Vernier"
          aria-valuemin={0}
          aria-valuemax={has64 ? 63 : cycles.length - 1}
          aria-valuenow={safePointIdx}
          aria-valuetext={
            activePoint
              ? `Ages ${formatAgeNumber(activePoint.startAge)} to ${formatAgeNumber(activePoint.endAge)}, Arcana ${activePoint.arcana} ${activeArcana.title}`
              : `Ages ${activeCycle.startAge} to ${activeCycle.endAge}, Arcana ${activeCycle.arcana}`
          }
          onKeyDown={handleKeyNavigation}
          onPointerDown={handleScrubPointerDown}
          onPointerMove={handleScrubPointerMove}
          onPointerUp={handleScrubPointerUp}
          onPointerCancel={handleScrubPointerUp}
        >
          <defs>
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

          {/* Outer graduated Cartier Vernier brass arch & 64 precision 1.25-yr ticks */}
          <path d={outerRimD} fill="none" stroke={`url(#${ids.brassGrad})`} strokeWidth="1.25" opacity="0.72" />
          <path d={innerRimD} fill="none" stroke="rgba(217, 179, 114, 0.24)" strokeWidth="0.85" strokeDasharray="3 5" />

          {VERNIER_TICKS_65.map((t) => {
            const isSelectedTick = activePoint && t.i === activePoint.index;
            return (
              <g key={t.i}>
                <line
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={isSelectedTick ? '#FFF4D0' : t.isCorner ? '#F6E0A8' : '#E6C784'}
                  strokeWidth={isSelectedTick ? 2.2 : t.width}
                  opacity={isSelectedTick ? 1 : t.opacity}
                />
                {t.labelPos && (
                  <text
                    x={t.labelPos.x}
                    y={t.labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={
                      activePoint &&
                      (t.age === activeCycle.startAge || t.age === activeCycle.endAge)
                        ? '#F8E6B8'
                        : '#AFA694'
                    }
                    fontFamily="Source Sans 3, system-ui, sans-serif"
                    fontWeight={t.age % 20 === 0 ? '600' : '500'}
                    fontSize="11.5"
                    style={numeralStyle}
                  >
                    {String(t.age)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Main horizon orbital rail */}
          <path d={baseArcD} fill="none" stroke="rgba(217, 179, 114, 0.34)" strokeWidth="2.2" />

          {/* Illuminated golden progress trail from Age 0 up to active 1.25-yr cursor */}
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

          {/* Luminous Emerald-Gold "You are here" jewel anchored at EXACT decimal degree */}
          {exactAgeJewelPos && exactAgeAngle !== null && (
            <g pointerEvents="none">
              <circle
                className="ap-cha-here-pulse"
                cx={exactAgeJewelPos.x}
                cy={exactAgeJewelPos.y}
                r="8.5"
                fill="rgba(94, 224, 182, 0.24)"
                stroke="#5EE0B6"
                strokeWidth="1.25"
                filter={`url(#${ids.glow})`}
              />
              <circle
                cx={exactAgeJewelPos.x}
                cy={exactAgeJewelPos.y}
                r="3.8"
                fill="#A8FFE1"
                stroke="#0B1914"
                strokeWidth="0.9"
              />
            </g>
          )}

          {/* Rotating Brushed-Brass Vernier Sightline & Arrowhead tracking all 64 precision points */}
          <g clipPath={`url(#${ids.needleClip})`} pointerEvents="none">
            <g className="ap-cha-needle" style={{ transform: `rotate(${selectedAngle}deg)` }}>
              <polygon
                points={`${PIVOT_X},${PIVOT_Y - ARC_R + 24} ${PIVOT_X - 4.2},${PIVOT_Y - INNER_TRACK_R + 2} ${PIVOT_X},${PIVOT_Y - INNER_TRACK_R + 42} ${PIVOT_X + 4.2},${PIVOT_Y - INNER_TRACK_R + 2}`}
                fill={`url(#${ids.brassGrad})`}
                stroke="#2E1E09"
                strokeWidth="0.6"
                filter={`url(#${ids.glow})`}
              />
              <line
                x1={PIVOT_X}
                y1={PIVOT_Y - ARC_R + 25}
                x2={PIVOT_X}
                y2={PIVOT_Y - INNER_TRACK_R + 38}
                stroke="#FFF5D6"
                strokeWidth="0.85"
                opacity="0.85"
              />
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
              <line
                x1={PIVOT_X}
                y1={PIVOT_Y - ARC_R - 23}
                x2={PIVOT_X}
                y2={PIVOT_Y - OUTER_TICK_R - 3}
                stroke="#FFF3CE"
                strokeWidth="1.75"
                strokeLinecap="round"
                filter={`url(#${ids.glow})`}
              />
            </g>
          </g>

          {/* Subtle closing horizon hairline */}
          <line
            x1="128"
            y1={VIEW_H - 12}
            x2={VIEW_W - 128}
            y2={VIEW_H - 12}
            stroke="rgba(217, 179, 114, 0.22)"
            strokeWidth="0.9"
          />

          {/* 8 Sculpted Obsidian-Gold Decade Medallions centered cleanly inside each 10-yr sector */}
          {cycles.map((cycle, idx) => {
            const angle = DECADE_MID_ANGLES[idx] ?? 0;
            const pos = arcPoint(angle, ARC_R);
            const isSelectedDecade = idx === activeDecadeIdx;
            const isCurrentHere = idx === currentDecadeIdx;
            const r = isSelectedDecade ? 20.5 : 17;

            return (
              <g
                key={`${cycle.startAge}-${cycle.endAge}`}
                className="ap-cha-node"
                role="button"
                tabIndex={0}
                aria-label={`Ages ${cycle.startAge} to ${cycle.endAge}, Decade Midpoint Arcana ${cycle.arcana}, ${getArcana(cycle.arcana).title}`}
                aria-pressed={isSelectedDecade}
                onClick={() => selectDecade(idx)}
                onKeyDown={(e) => handleDecadeKeyDown(e, idx)}
              >
                <circle cx={pos.x} cy={pos.y} r="26" fill="transparent" />

                <circle
                  className="ap-cha-focus"
                  cx={pos.x}
                  cy={pos.y}
                  r={r + 7.5}
                  fill="none"
                  stroke="#FCE7B2"
                  strokeWidth="1.6"
                  strokeDasharray="3 3"
                  opacity="0"
                />

                {isCurrentHere && (
                  <circle
                    className="ap-cha-here-pulse"
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 6}
                    fill="none"
                    stroke="#5EE0B6"
                    strokeWidth="1.5"
                    filter={`url(#${ids.glow})`}
                  />
                )}

                {isSelectedDecade && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 4.5}
                    fill="none"
                    stroke="#F8E2A8"
                    strokeWidth="1.35"
                    filter={`url(#${ids.glow})`}
                  />
                )}

                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r + 2.4}
                  fill={`url(#${ids.brassGrad})`}
                  stroke="#2B1C08"
                  strokeWidth="0.9"
                />

                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill={isSelectedDecade ? `url(#${ids.selDomeGrad})` : `url(#${ids.domeGrad})`}
                  stroke={isSelectedDecade ? '#FFF4D0' : '#D4AF72'}
                  strokeWidth={isSelectedDecade ? 1.4 : 1.0}
                />

                <text
                  x={pos.x}
                  y={pos.y + 0.6}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelectedDecade ? '#120C04' : '#F6E5BD'}
                  fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                  fontWeight="600"
                  fontSize={isSelectedDecade ? 15.2 : 13.4}
                  style={numeralStyle}
                >
                  {cycle.arcana}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Precision 1.25-Year Vernier Stepper Bar */}
      {has64 && (
        <div className="ap-cha-vernier-controls">
          <div className="ap-cha-step-group">
            <button
              type="button"
              className="ap-cha-step-btn"
              disabled={safePointIdx <= 0}
              onClick={() => selectPoint(safePointIdx - 1)}
              aria-label="Previous 1.25-year milestone"
            >
              <ChevronLeft size={15} strokeWidth={1.8} />
              <span>-1.25 yr</span>
            </button>
            <button
              type="button"
              className="ap-cha-step-btn"
              disabled={safePointIdx >= 63}
              onClick={() => selectPoint(safePointIdx + 1)}
              aria-label="Next 1.25-year milestone"
            >
              <span>+1.25 yr</span>
              <ChevronRight size={15} strokeWidth={1.8} />
            </button>
          </div>
          <span className="ap-cha-scrub-hint">
            Drag along the arc or use Left / Right arrows across all 64 precision windows
          </span>
        </div>
      )}

      {/* De-Boxified Warm Hairline & Radial Obsidian Reading Pedestal */}
      <div className="ap-cha-readout">
        <div className="ap-cha-readout-head">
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
              <ArcanaSigil number={displayArcanaNum} size={32} tone="brass" decorative />
            </span>
            <div>
              <div
                style={{
                  fontSize: '0.84rem',
                  fontStyle: 'italic',
                  fontFamily: 'Cormorant Garamond, Georgia, serif',
                  color: '#D9B372',
                  ...numeralStyle,
                }}
              >
                {activePoint
                  ? `Ages ${formatAgeNumber(activePoint.startAge)}–${formatAgeNumber(activePoint.endAge)} Precision Window | Decade ${activeCycle.startAge}–${activeCycle.endAge}`
                  : `Ages ${activeCycle.startAge}–${activeCycle.endAge} Horizon Cycle`}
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

          {/* Transparent Exact Parent Formula Readout */}
          <div className="ap-cha-formula-pill">
            {activePoint
              ? formatReadableFormula(activePoint.formula)
              : `${activeCycle.fromNode} (${fromNode.value}) + ${activeCycle.toNode} (${toNode.value}) -> ${activeCycle.arcana}`}
          </div>
        </div>

        {/* Clickable 8-step 1.25-year precision strip for the active decade */}
        {activeDecadeSubpoints.length === 8 && (
          <div
            className="ap-cha-subpoint-strip"
            role="tablist"
            aria-label={`Eight 1.25-year intervals inside ages ${activeCycle.startAge} to ${activeCycle.endAge}`}
          >
            {activeDecadeSubpoints.map((pt) => {
              const isSelectedPt = pt.index === safePointIdx;
              const isHerePt = activeAgePoint?.index === pt.index;
              return (
                <button
                  key={pt.index}
                  type="button"
                  role="tab"
                  aria-selected={isSelectedPt}
                  className={[
                    'ap-cha-subpoint-chip',
                    isSelectedPt ? 'is-active' : '',
                    isHerePt ? 'is-here' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => selectPoint(pt.index)}
                >
                  <span>{formatAgeNumber(pt.startAge)}</span>
                  <span aria-hidden="true" style={{ opacity: 0.45 }}>|</span>
                  <strong style={{ color: isSelectedPt ? '#FFF3CE' : '#E6C682' }}>
                    {pt.arcana}
                  </strong>
                </button>
              );
            })}
          </div>
        )}

        <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.6, color: '#ECE5D6' }}>
          {activeCycle.theme} {activeArcana.annualTheme}
        </p>

        <p
          style={{
            margin: 0,
            fontSize: '0.9rem',
            lineHeight: 1.55,
            color: '#C7BEA9',
            fontStyle: 'italic',
          }}
        >
          {`7-Day Micro-Practice: ${activeArcana.weeklyMicroPractice}`}
        </p>

        {onInspectVertex && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', paddingTop: '0.15rem' }}>
            <button
              type="button"
              className="ap-cha-vertex-btn"
              onClick={() => onInspectVertex(fromNodeId)}
            >
              {`Inspect origin vertex ${fromNodeId} (${fromNode.value})`}
            </button>
            <button
              type="button"
              className="ap-cha-vertex-btn"
              onClick={() => onInspectVertex(toNodeId)}
            >
              {`Inspect destination vertex ${toNodeId} (${toNode.value})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
