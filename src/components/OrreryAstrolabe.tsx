import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { ROMAN_NUMERALS } from '../lib/matrix';
import { getArcanaMeta } from '../data/arcanaMeta';
import '../styles/orrery.css';

export type OrreryZone =
  | 'all'
  | 'core'
  | 'karmic'
  | 'love_money'
  | 'talents'
  | 'purposes'
  | 'ancestral';
export type OrreryVariant = 'orrery' | 'linen';

export interface OrreryAstrolabeProps {
  chart: MatrixChart;
  selectedNodeId?: NodeId | null;
  activeZone?: OrreryZone;
  variant?: OrreryVariant;
  revealKey?: string | number;
  pairUnsealBurst?: boolean;
  onSelectNode?: (id: NodeId) => void;
  onHoverNode?: (id: NodeId | null) => void;
  className?: string;
}

interface OrreryNodeCoord {
  x: number;
  y: number;
  radius: number;
  tier: 'center' | 'primary' | 'corner' | 'inner' | 'heart' | 'bridge' | 'ancestral_inner';
}

const VIEW_SIZE = 680;
const CX = 340;
const CY = 340;

const OUTER_R = 196;
const INNER_1_R = 152;
const INNER_2_R = 109;
const HEART_R = 71;
const SQ_OFFSET = OUTER_R * Math.SQRT1_2; // 138.59

// Rule v1.1 Ancestral Inner Seed Jewels along the 4 ancestral diagonals (zero overlap with M at r=77.1 or corners at r=196)
const ANCESTRAL_1_OFF = 154 * Math.SQRT1_2; // 108.89 (radial r=154)
const ANCESTRAL_2_OFF = 118 * Math.SQRT1_2; // 83.44  (radial r=118)

const D2_Y = CY + INNER_2_R; // 449
const C2_X = CX + INNER_2_R; // 449

const ORRERY_COORDS: Partial<Record<NodeId, OrreryNodeCoord>> = {
  // Core & Primary Personal Diamond vertices (Rule v1.1: A left, B top, C right, D bottom, E center)
  E: { x: CX, y: CY, radius: 29, tier: 'center' },
  A: { x: CX - OUTER_R, y: CY, radius: 21.5, tier: 'primary' },
  B: { x: CX, y: CY - OUTER_R, radius: 21.5, tier: 'primary' },
  C: { x: CX + OUTER_R, y: CY, radius: 21.5, tier: 'primary' },
  D: { x: CX, y: CY + OUTER_R, radius: 21.5, tier: 'primary' },

  // Ancestral Square corners (F NW, G NE, H SE, I SW)
  F: { x: CX - SQ_OFFSET, y: CY - SQ_OFFSET, radius: 15.8, tier: 'corner' },
  G: { x: CX + SQ_OFFSET, y: CY - SQ_OFFSET, radius: 15.8, tier: 'corner' },
  H: { x: CX + SQ_OFFSET, y: CY + SQ_OFFSET, radius: 15.8, tier: 'corner' },
  I: { x: CX - SQ_OFFSET, y: CY + SQ_OFFSET, radius: 15.8, tier: 'corner' },

  // Rule v1.1 Ancestral Inner Seed Jewels (F1..I2, r = 8.4)
  F1: { x: CX - ANCESTRAL_1_OFF, y: CY - ANCESTRAL_1_OFF, radius: 8.4, tier: 'ancestral_inner' },
  F2: { x: CX - ANCESTRAL_2_OFF, y: CY - ANCESTRAL_2_OFF, radius: 8.4, tier: 'ancestral_inner' },
  G1: { x: CX + ANCESTRAL_1_OFF, y: CY - ANCESTRAL_1_OFF, radius: 8.4, tier: 'ancestral_inner' },
  G2: { x: CX + ANCESTRAL_2_OFF, y: CY - ANCESTRAL_2_OFF, radius: 8.4, tier: 'ancestral_inner' },
  H1: { x: CX + ANCESTRAL_1_OFF, y: CY + ANCESTRAL_1_OFF, radius: 8.4, tier: 'ancestral_inner' },
  H2: { x: CX + ANCESTRAL_2_OFF, y: CY + ANCESTRAL_2_OFF, radius: 8.4, tier: 'ancestral_inner' },
  I1: { x: CX - ANCESTRAL_1_OFF, y: CY + ANCESTRAL_1_OFF, radius: 8.4, tier: 'ancestral_inner' },
  I2: { x: CX - ANCESTRAL_2_OFF, y: CY + ANCESTRAL_2_OFF, radius: 8.4, tier: 'ancestral_inner' },

  // Inner Axis Ring 1
  A1: { x: CX - INNER_1_R, y: CY, radius: 12.2, tier: 'inner' },
  B1: { x: CX, y: CY - INNER_1_R, radius: 12.2, tier: 'inner' },
  C1: { x: CX + INNER_1_R, y: CY, radius: 12.2, tier: 'inner' },
  D1: { x: CX, y: CY + INNER_1_R, radius: 12.2, tier: 'inner' },

  // Inner Axis Ring 2
  A2: { x: CX - INNER_2_R, y: CY, radius: 12.2, tier: 'inner' },
  B2: { x: CX, y: CY - INNER_2_R, radius: 12.2, tier: 'inner' },
  C2: { x: C2_X, y: CY, radius: 12.2, tier: 'inner' },
  D2: { x: CX, y: D2_Y, radius: 12.2, tier: 'inner' },

  // Heart nodes
  leftHeart: { x: CX - HEART_R, y: CY, radius: 10.4, tier: 'heart' },
  topHeart: { x: CX, y: CY - HEART_R, radius: 10.4, tier: 'heart' },

  // Love & Money Bridge Diagonal: D2 -> L -> M -> K -> C2
  L: { x: CX + INNER_2_R * 0.25, y: D2_Y - INNER_2_R * 0.25, radius: 11.0, tier: 'bridge' },
  M: { x: CX + INNER_2_R * 0.5, y: D2_Y - INNER_2_R * 0.5, radius: 11.8, tier: 'bridge' },
  K: { x: CX + INNER_2_R * 0.75, y: D2_Y - INNER_2_R * 0.75, radius: 11.0, tier: 'bridge' },
};

const RENDERED_NODE_IDS: NodeId[] = [
  'F1', 'F2', 'G1', 'G2', 'H1', 'H2', 'I1', 'I2',
  'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2',
  'leftHeart', 'topHeart',
  'L', 'M', 'K',
  'F', 'G', 'H', 'I',
  'A', 'B', 'C', 'D',
  'E',
];

const KARMIC_IDS = new Set<NodeId>(['D', 'D1', 'D2']);
const BRIDGE_IDS = new Set<NodeId>(['D2', 'L', 'M', 'K', 'C2']);
const TALENT_IDS = new Set<NodeId>(['B', 'B1', 'B2']);
const CORE_IDS = new Set<NodeId>(['E', 'A', 'B', 'C', 'D']);
const PURPOSE_IDS = new Set<NodeId>(['A', 'B', 'C', 'D', 'F', 'G', 'H', 'I']);
const ANCESTRAL_ZONE_IDS = new Set<NodeId>([
  'F', 'G', 'H', 'I',
  'F1', 'F2', 'G1', 'G2', 'H1', 'H2', 'I1', 'I2',
  'S',
]);

function fmt(n: number): string {
  return Number(n.toFixed(1)).toString();
}

function circlePath(cx: number, cy: number, r: number): string {
  const rs = fmt(r);
  return `M${fmt(cx - r)},${fmt(cy)}a${rs},${rs} 0 1,0 ${fmt(r * 2)},0a${rs},${rs} 0 1,0 ${fmt(-r * 2)},0`;
}

function buildGearPath(
  cx: number,
  cy: number,
  teeth: number,
  rootR: number,
  tipR: number
): string {
  const step = (Math.PI * 2) / teeth;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.8;

    const p0x = fmt(cx + Math.cos(a0) * rootR);
    const p0y = fmt(cy + Math.sin(a0) * rootR);
    const p1x = fmt(cx + Math.cos(a1) * rootR);
    const p1y = fmt(cy + Math.sin(a1) * rootR);
    const p2x = fmt(cx + Math.cos(a2) * tipR);
    const p2y = fmt(cy + Math.sin(a2) * tipR);
    const p3x = fmt(cx + Math.cos(a3) * tipR);
    const p3y = fmt(cy + Math.sin(a3) * tipR);
    const p4x = fmt(cx + Math.cos(a4) * rootR);
    const p4y = fmt(cy + Math.sin(a4) * rootR);

    parts.push(`${i === 0 ? 'M' : 'L'}${p0x},${p0y}L${p1x},${p1y}L${p2x},${p2y}L${p3x},${p3y}L${p4x},${p4y}`);
  }
  parts.push('Z');
  return parts.join('');
}

const OUTER_GEAR_PATH = buildGearPath(CX, CY, 72, 248.5, 255.8);
const INNER_GEAR_PATH = buildGearPath(CX, CY, 40, 49.5, 55.6);

// Batched concentric brass bezel groove rings (6 circles -> 3 compact paths)
const BEZEL_GROOVE_LIGHT_PATH = [circlePath(CX, CY, 304.5), circlePath(CX, CY, 262.6)].join('');
const BEZEL_GROOVE_SUBTLE_PATH = [circlePath(CX, CY, 298), circlePath(CX, CY, 270)].join('');

// 22 Unique Clockwise Roman numerals (XXII crowned at 12 o'clock, I..XXI clockwise)
const ROMAN_BEZEL_ENTRIES = Array.from({ length: 22 }, (_, idx) => {
  const num = idx === 0 ? 22 : idx;
  const deg = (idx * 360) / 22;
  const rad = ((deg - 90) * Math.PI) / 180;
  const x = Number((CX + Math.cos(rad) * 284).toFixed(2));
  const y = Number((CY + Math.sin(rad) * 284).toFixed(2));

  const sepDeg = ((idx - 0.5) * 360) / 22;
  const sepRad = ((sepDeg - 90) * Math.PI) / 180;
  const sepX1 = Number((CX + Math.cos(sepRad) * 264).toFixed(2));
  const sepY1 = Number((CY + Math.sin(sepRad) * 264).toFixed(2));
  const sepX2 = Number((CX + Math.cos(sepRad) * 304).toFixed(2));
  const sepY2 = Number((CY + Math.sin(sepRad) * 304).toFixed(2));

  return {
    num,
    roman: ROMAN_NUMERALS[num],
    x,
    y,
    rotation: Number(deg.toFixed(2)),
    sepX1,
    sepY1,
    sepX2,
    sepY2,
  };
});

// Precomputed batched SVG paths for bezel separators (44 lines -> 2 paths)
const ROMAN_SEP_DARK_PATH = ROMAN_BEZEL_ENTRIES.map(
  (item) => `M${item.sepX1},${item.sepY1} L${item.sepX2},${item.sepY2}`
).join(' ');
const ROMAN_SEP_LIGHT_PATH = ROMAN_BEZEL_ENTRIES.map(
  (item) =>
    `M${(item.sepX1 + 0.6).toFixed(2)},${(item.sepY1 + 0.6).toFixed(2)} L${(item.sepX2 + 0.6).toFixed(2)},${(item.sepY2 + 0.6).toFixed(2)}`
).join(' ');

// 72 precision brass astronomical degree ticks batched into 4 paths (72 lines -> 4 paths)
const CHAMBER_TICK_PATHS = (() => {
  const cardinal: string[] = [];
  const octant: string[] = [];
  const major: string[] = [];
  const minor: string[] = [];
  for (let idx = 0; idx < 72; idx += 1) {
    const deg = idx * 5;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isCardinal = deg % 90 === 0;
    const isOctant = deg % 45 === 0;
    const isMajor = deg % 15 === 0;
    const outer = 242;
    const inner = isCardinal ? 232 : isOctant ? 234.5 : isMajor ? 236.5 : 238.5;
    const seg = `M${(CX + Math.cos(rad) * inner).toFixed(2)},${(CY + Math.sin(rad) * inner).toFixed(2)} L${(CX + Math.cos(rad) * outer).toFixed(2)},${(CY + Math.sin(rad) * outer).toFixed(2)}`;
    if (isCardinal) cardinal.push(seg);
    else if (isOctant) octant.push(seg);
    else if (isMajor) major.push(seg);
    else minor.push(seg);
  }
  return {
    cardinal: cardinal.join(' '),
    octant: octant.join(' '),
    major: major.join(' '),
    minor: minor.join(' '),
  };
})();

// 8-point sculpted two-tone faceted central compass rose needles batched into 3 paths
const COMPASS_PATHS = (() => {
  const light: string[] = [];
  const dark: string[] = [];
  const ridges: string[] = [];
  const needles: Array<{ isCardinal: boolean; lightPoly: string; darkPoly: string; ridgeX1: string; ridgeY1: string; ridgeX2: string; ridgeY2: string }> = [];
  for (let idx = 0; idx < 8; idx += 1) {
    const deg = idx * 45;
    const isCardinal = idx % 2 === 0;
    const tipR = isCardinal ? 86 : 63;
    const baseR = 32;
    const halfBaseAngle = isCardinal ? 0.24 : 0.19;
    const rad = ((deg - 90) * Math.PI) / 180;
    const tipX = CX + Math.cos(rad) * tipR;
    const tipY = CY + Math.sin(rad) * tipR;
    const baseX = CX + Math.cos(rad) * baseR;
    const baseY = CY + Math.sin(rad) * baseR;
    const sideR = isCardinal ? 41 : 38;
    const leftX = CX + Math.cos(rad - halfBaseAngle) * sideR;
    const leftY = CY + Math.sin(rad - halfBaseAngle) * sideR;
    const rightX = CX + Math.cos(rad + halfBaseAngle) * sideR;
    const rightY = CY + Math.sin(rad + halfBaseAngle) * sideR;
    needles.push({
      isCardinal,
      lightPoly: `M${tipX.toFixed(2)},${tipY.toFixed(2)} L${leftX.toFixed(2)},${leftY.toFixed(2)} L${baseX.toFixed(2)},${baseY.toFixed(2)} Z`,
      darkPoly: `M${tipX.toFixed(2)},${tipY.toFixed(2)} L${rightX.toFixed(2)},${rightY.toFixed(2)} L${baseX.toFixed(2)},${baseY.toFixed(2)} Z`,
      ridgeX1: baseX.toFixed(2),
      ridgeY1: baseY.toFixed(2),
      ridgeX2: tipX.toFixed(2),
      ridgeY2: tipY.toFixed(2),
    });
  }
  for (const n of needles.filter((x) => !x.isCardinal)) {
    light.push(n.lightPoly);
    dark.push(n.darkPoly);
  }
  for (const n of needles.filter((x) => x.isCardinal)) {
    light.push(n.lightPoly);
    dark.push(n.darkPoly);
    ridges.push(`M${n.ridgeX1},${n.ridgeY1} L${n.ridgeX2},${n.ridgeY2}`);
  }
  return { light: light.join(' '), dark: dark.join(' '), ridges: ridges.join(' ') };
})();

// 8 micro brass intersection pins batched into 3 SVG paths (32 SVG nodes -> 3 paths)
const OCTAGRAM_PIN_PATHS = (() => {
  const shadow: string[] = [];
  const gold: string[] = [];
  const spec: string[] = [];
  const pinR = OUTER_R / (Math.cos(Math.PI / 8) * Math.SQRT2);
  for (let idx = 0; idx < 8; idx += 1) {
    const deg = idx * 45 + 22.5;
    const rad = ((deg - 90) * Math.PI) / 180;
    const x = CX + Math.cos(rad) * pinR;
    const y = CY + Math.sin(rad) * pinR;
    shadow.push(circlePath(x, y, 3.2));
    gold.push(circlePath(x, y, 2.4));
    spec.push(circlePath(x - 0.6, y - 0.6, 0.75));
  }
  return { shadow: shadow.join(''), gold: gold.join(''), spec: spec.join('') };
})();

function getBezelOuterRadius(coord: OrreryNodeCoord): number {
  if (coord.tier === 'center') return coord.radius + 6.2;
  if (coord.tier === 'primary') return coord.radius + 3.8;
  if (coord.tier === 'corner') return coord.radius + 3.0;
  if (coord.tier === 'ancestral_inner') return coord.radius + 1.7;
  return coord.radius + 2.2;
}

// Precomputed batched static paths for all 30 medallion shadows, brass bezels & specular crescents.
// Cuts ~115 SVG nodes from initial render while preserving identical jewel-bezel appearance.
const PRIMARY_NODE_IDS = new Set<NodeId>(['A', 'B', 'C', 'D', 'E']);

function buildMedallionBatchPaths(
  activeZone: OrreryZone,
  selectedNodeId: NodeId | null,
  hoveredNodeId: NodeId | null,
  highlightNodes: Set<NodeId>
) {
  const shadows: string[] = [];
  const activeBezels: string[] = [];
  const dimmedBezels: string[] = [];
  const primaryInnerRings: string[] = [];
  const primaryCrescents: string[] = [];
  const innerCrescents: string[] = [];
  const zoneActive = activeZone !== 'all';

  for (const nodeId of RENDERED_NODE_IDS) {
    const coord = ORRERY_COORDS[nodeId];
    if (!coord) continue;
    const isPrimary = PRIMARY_NODE_IDS.has(nodeId);
    const isSelected = selectedNodeId === nodeId;
    const isHovered = hoveredNodeId === nodeId;
    const isParent = highlightNodes.has(nodeId) && !isSelected && !isHovered;
    const isDimmed = zoneActive && !isNodeInZone(nodeId, activeZone) && !isSelected && !isHovered && !isParent;
    const bezelR = getBezelOuterRadius(coord);

    if (!isDimmed) {
      shadows.push(circlePath(coord.x, coord.y + 2.2, bezelR + 0.8));
    }
    if (isDimmed) {
      dimmedBezels.push(circlePath(coord.x, coord.y, bezelR));
    } else {
      activeBezels.push(circlePath(coord.x, coord.y, bezelR));
    }
    if (!isSelected && !isDimmed) {
      const r = coord.radius;
      const arc = `M${fmt(coord.x - r * 0.66)},${fmt(coord.y - r * 0.42)}A${fmt(r * 0.82)},${fmt(r * 0.82)} 0 0,1 ${fmt(coord.x + r * 0.44)},${fmt(coord.y - r * 0.66)}`;
      if (isPrimary) {
        primaryCrescents.push(arc);
        primaryInnerRings.push(circlePath(coord.x, coord.y, r - 3.2));
      } else {
        innerCrescents.push(arc);
      }
    }
  }

  return {
    shadows: shadows.join(''),
    activeBezels: activeBezels.join(''),
    dimmedBezels: dimmedBezels.join(''),
    primaryInnerRings: primaryInnerRings.join(''),
    primaryCrescents: primaryCrescents.join(''),
    innerCrescents: innerCrescents.join(''),
  };
}

function getHighlightSet(targetId: NodeId | null, chart: MatrixChart): {
  nodes: Set<NodeId>;
  edges: Array<[NodeId, NodeId]>;
} {
  const nodes = new Set<NodeId>();
  const edges: Array<[NodeId, NodeId]> = [];
  if (!targetId) return { nodes, edges };

  const targetNode = chart.nodes[targetId];
  const coord = ORRERY_COORDS[targetId];

  if (coord) {
    nodes.add(targetId);
    for (const parent of targetNode?.parents ?? []) {
      if (ORRERY_COORDS[parent]) {
        nodes.add(parent);
        edges.push([parent, targetId]);
      } else if (parent === 'S') {
        nodes.add('E');
        edges.push(['E', targetId]);
      }
    }
    return { nodes, edges };
  }

  switch (targetId) {
    case 'sky':
      nodes.add('B');
      nodes.add('D');
      edges.push(['B', 'D']);
      break;
    case 'earth':
      nodes.add('A');
      nodes.add('C');
      edges.push(['A', 'C']);
      break;
    case 'personalPurpose':
      (['A', 'B', 'C', 'D'] as NodeId[]).forEach((n) => nodes.add(n));
      edges.push(['B', 'D'], ['A', 'C']);
      break;
    case 'maleLine':
      nodes.add('F');
      nodes.add('H');
      edges.push(['F', 'H']);
      break;
    case 'femaleLine':
      nodes.add('G');
      nodes.add('I');
      edges.push(['G', 'I']);
      break;
    case 'socialPurpose':
    case 'S':
      (['F', 'G', 'H', 'I'] as NodeId[]).forEach((n) => nodes.add(n));
      edges.push(['F', 'H'], ['G', 'I']);
      break;
    case 'spiritualPurpose':
    case 'planetaryPurpose':
      (['A', 'B', 'C', 'D', 'E'] as NodeId[]).forEach((n) => nodes.add(n));
      edges.push(['A', 'C'], ['B', 'D']);
      break;
    default:
      break;
  }

  return { nodes, edges };
}

function isNodeInZone(nodeId: NodeId, zone: OrreryZone): boolean {
  if (zone === 'all') return true;
  switch (zone) {
    case 'core':
      return CORE_IDS.has(nodeId);
    case 'karmic':
      return KARMIC_IDS.has(nodeId);
    case 'love_money':
      return BRIDGE_IDS.has(nodeId);
    case 'talents':
      return TALENT_IDS.has(nodeId);
    case 'purposes':
      return PURPOSE_IDS.has(nodeId);
    case 'ancestral':
      return ANCESTRAL_ZONE_IDS.has(nodeId);
  }
}

function getZoneCameraTransform(zone: OrreryZone): string {
  switch (zone) {
    case 'core':
      return 'translate(0px, 0px) scale(1.045)';
    case 'karmic':
      return 'translate(0px, -9px) scale(1.035)';
    case 'talents':
      return 'translate(0px, 9px) scale(1.035)';
    case 'love_money':
      return 'translate(-7px, -7px) scale(1.035)';
    case 'purposes':
      return 'translate(0px, 0px) scale(1.025)';
    case 'ancestral':
      return 'translate(0px, 0px) scale(1.035)';
    case 'all':
    default:
      return 'translate(0px, 0px) scale(1)';
  }
}

function formatCompactProof(formula: string): string {
  return formula
    .replace(/^reduce22\([^)]+\)\s*=\s*/i, '')
    .replace(/^[A-Za-z0-9_+\s]+\s*=\s*(?=\d)/, '')
    .replace(/→/g, '->')
    .trim();
}

export function OrreryAstrolabe({
  chart,
  selectedNodeId = null,
  activeZone = 'all',
  variant = 'orrery',
  revealKey,
  pairUnsealBurst = false,
  onSelectNode,
  onHoverNode,
  className,
}: OrreryAstrolabeProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<NodeId | null>(null);
  const [revealPhase, setRevealPhase] = useState<0 | 1 | 2>(0);
  const [spinLock, setSpinLock] = useState<{ outer: number; inner: number }>({ outer: 0, inner: 0 });
  const [unsealActive, setUnsealActive] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [ambientReady, setAmbientReady] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const prevRevealKeyRef = useRef<string | number | undefined>(revealKey);
  const revealCountRef = useRef<number>(0);

  // rAF-damped watchmaker inertia physics (0 React re-renders during pointermove!)
  const physicsRef = useRef({
    curRx: 0,
    curRy: 0,
    curPx: 0,
    curPy: 0,
    curSheenX: 32,
    curSheenY: 22,
    curSheenOp: 0.42,
    targetRx: 0,
    targetRy: 0,
    targetPx: 0,
    targetPy: 0,
    targetSheenX: 32,
    targetSheenY: 22,
    targetSheenOp: 0.42,
    rafId: 0,
  });

  const uid = useId().replace(/:/g, '');
  const c = ORRERY_COORDS;
  const isCompat = chart.kind === 'compatibility';
  const isLinen = variant === 'linen';
  const zoneActive = activeZone !== 'all';

  useEffect(() => {
    const physics = physicsRef.current;
    return () => {
      if (physics.rafId) {
        window.cancelAnimationFrame(physics.rafId);
        physics.rafId = 0;
      }
    };
  }, []);

  const schedulePhysics = () => {
    const p = physicsRef.current;
    if (p.rafId || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      return;
    }

    const step = () => {
      const el = stageRef.current;
      if (!el) {
        p.rafId = 0;
        return;
      }

      const ease = 0.14;
      p.curRx += (p.targetRx - p.curRx) * ease;
      p.curRy += (p.targetRy - p.curRy) * ease;
      p.curPx += (p.targetPx - p.curPx) * ease;
      p.curPy += (p.targetPy - p.curPy) * ease;
      p.curSheenX += (p.targetSheenX - p.curSheenX) * ease;
      p.curSheenY += (p.targetSheenY - p.curSheenY) * ease;
      p.curSheenOp += (p.targetSheenOp - p.curSheenOp) * ease;

      el.style.setProperty('--orrery-rx', `${p.curRx.toFixed(3)}deg`);
      el.style.setProperty('--orrery-ry', `${p.curRy.toFixed(3)}deg`);
      el.style.setProperty('--orrery-px', p.curPx.toFixed(4));
      el.style.setProperty('--orrery-py', p.curPy.toFixed(4));
      el.style.setProperty('--orrery-sheen-x', `${p.curSheenX.toFixed(1)}%`);
      el.style.setProperty('--orrery-sheen-y', `${p.curSheenY.toFixed(1)}%`);
      el.style.setProperty('--orrery-sheen-opacity', p.curSheenOp.toFixed(3));

      const settled =
        Math.abs(p.targetRx - p.curRx) < 0.008 &&
        Math.abs(p.targetRy - p.curRy) < 0.008 &&
        Math.abs(p.targetPx - p.curPx) < 0.002 &&
        Math.abs(p.targetPy - p.curPy) < 0.002 &&
        Math.abs(p.targetSheenX - p.curSheenX) < 0.08 &&
        Math.abs(p.targetSheenY - p.curSheenY) < 0.08 &&
        Math.abs(p.targetSheenOp - p.curSheenOp) < 0.005;

      if (settled) {
        p.curRx = p.targetRx;
        p.curRy = p.targetRy;
        p.curPx = p.targetPx;
        p.curPy = p.targetPy;
        p.curSheenX = p.targetSheenX;
        p.curSheenY = p.targetSheenY;
        p.curSheenOp = p.targetSheenOp;
        el.style.setProperty('--orrery-rx', `${p.curRx.toFixed(3)}deg`);
        el.style.setProperty('--orrery-ry', `${p.curRy.toFixed(3)}deg`);
        el.style.setProperty('--orrery-px', p.curPx.toFixed(4));
        el.style.setProperty('--orrery-py', p.curPy.toFixed(4));
        el.style.setProperty('--orrery-sheen-x', `${p.curSheenX.toFixed(1)}%`);
        el.style.setProperty('--orrery-sheen-y', `${p.curSheenY.toFixed(1)}%`);
        el.style.setProperty('--orrery-sheen-opacity', p.curSheenOp.toFixed(3));
        p.rafId = 0;
        return;
      }

      p.rafId = window.requestAnimationFrame(step);
    };

    p.rafId = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) {
      setAmbientReady(false);
      return;
    }
    const fineDesktop = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches ?? false;
    if (!fineDesktop) {
      setAmbientReady(false);
      return;
    }
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setAmbientReady(true);
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(activate, { timeout: 600 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(activate, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);

  // Watchmaker Gear Acceleration Spin-Lock (+75deg outer, -90deg inner) + ink-etch reveal on revealKey change
  useEffect(() => {
    if (reducedMotion || revealKey === undefined || revealKey === prevRevealKeyRef.current) {
      prevRevealKeyRef.current = revealKey;
      setRevealPhase(0);
      return;
    }
    prevRevealKeyRef.current = revealKey;
    revealCountRef.current += 1;
    setRevealPhase(revealCountRef.current % 2 === 1 ? 1 : 2);
    setSpinLock((prev) => ({
      outer: prev.outer + 75,
      inner: prev.inner - 90,
    }));
    const timer = window.setTimeout(() => setRevealPhase(0), 960);
    return () => window.clearTimeout(timer);
  }, [revealKey, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !pairUnsealBurst || !isCompat) {
      setUnsealActive(false);
      return;
    }
    setUnsealActive(true);
    const timer = window.setTimeout(() => setUnsealActive(false), 980);
    return () => window.clearTimeout(timer);
  }, [pairUnsealBurst, isCompat, reducedMotion]);

  const activeTraceId = hoveredNodeId ?? selectedNodeId;
  const highlight = useMemo(() => getHighlightSet(activeTraceId, chart), [activeTraceId, chart]);

  const ids = {
    bezelBrass: `ap-or-bzl-${uid}`,
    bezelRim: `ap-or-rim-${uid}`,
    bezelSheen: `ap-or-shn-${uid}`,
    gearGold: `ap-or-gear-${uid}`,
    chamberBg: `ap-or-chm-${uid}`,
    chamberVignette: `ap-or-vig-${uid}`,
    chamberClip: `ap-or-clp-${uid}`,
    compassLit: `ap-or-clit-${uid}`,
    compassShade: `ap-or-cshd-${uid}`,
    medDome: `ap-or-mdom-${uid}`,
    medDomePrimary: `ap-or-mpri-${uid}`,
    medDomeSelected: `ap-or-msel-${uid}`,
    medBezel: `ap-or-mbzl-${uid}`,
    copperArc: `ap-or-cop-${uid}`,
    emeraldArc: `ap-or-emr-${uid}`,
    emeraldAura: `ap-or-eaura-${uid}`,
    copperAura: `ap-or-caura-${uid}`,
    dropShadow: `ap-or-shd-${uid}`,
    medShadow: `ap-or-mshd-${uid}`,
    glowSoft: `ap-or-glw-${uid}`,
    glowBloom: `ap-or-blm-${uid}`,
    romanBevel: `ap-or-rbv-${uid}`,
    copperFlowPath: `ap-or-cflow-${uid}`,
    karmicFlowPath: `ap-or-kflow-${uid}`,
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === 'touch') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    const p = physicsRef.current;
    p.targetRx = -ny * 4.3;
    p.targetRy = nx * 4.3;
    p.targetPx = nx;
    p.targetPy = ny;
    p.targetSheenX = 50 + nx * 36;
    p.targetSheenY = 50 + ny * 36;
    p.targetSheenOp = 0.85;
    schedulePhysics();
  };

  const handlePointerLeave = () => {
    const p = physicsRef.current;
    p.targetRx = 0;
    p.targetRy = 0;
    p.targetPx = 0;
    p.targetPy = 0;
    p.targetSheenX = 32;
    p.targetSheenY = 22;
    p.targetSheenOp = 0.42;
    schedulePhysics();
  };

  const handleNodeEnter = (nodeId: NodeId) => {
    setHoveredNodeId(nodeId);
    onHoverNode?.(nodeId);
  };

  const handleNodeLeave = () => {
    setHoveredNodeId(null);
    onHoverNode?.(null);
  };

  const handleKeyDown = (event: KeyboardEvent, nodeId: NodeId) => {
    if (!onSelectNode) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(nodeId);
    }
  };

  const hoveredNode = hoveredNodeId ? chart.nodes[hoveredNodeId] : null;
  const hoveredCoord = hoveredNodeId ? c[hoveredNodeId] : null;
  const hoveredArcana = hoveredNode ? getArcanaMeta(hoveredNode.value) : null;
  const proofOnTop = Boolean(hoveredCoord && hoveredCoord.y > CY + 40);

  const medallionBatches = useMemo(
    () => buildMedallionBatchPaths(activeZone, selectedNodeId, hoveredNodeId, highlight.nodes),
    [activeZone, selectedNodeId, hoveredNodeId, highlight.nodes]
  );

  const ancestralSpotlight =
    activeZone === 'ancestral' ||
    (activeTraceId !== null && ANCESTRAL_ZONE_IDS.has(activeTraceId));

  const baseGeomOpacity = zoneActive ? 0.24 : 1;
  const axisOpacity = !zoneActive ? 0.85 : activeZone === 'core' || activeZone === 'purposes' ? 1 : 0.22;
  const ancestralOpacity = !zoneActive
    ? 0.9
    : activeZone === 'purposes' || activeZone === 'ancestral'
      ? 1
      : 0.24;
  const diamondOpacity = !zoneActive ? 1 : activeZone === 'core' || activeZone === 'purposes' ? 1 : 0.28;
  const karmicOpacity = !zoneActive ? 1 : activeZone === 'karmic' ? 1 : 0.24;
  const bridgeOpacity = !zoneActive ? 1 : activeZone === 'love_money' ? 1 : 0.24;
  const talentOpacity = !zoneActive ? 0.92 : activeZone === 'talents' ? 1 : 0.24;

  const cameraTransform = reducedMotion ? 'none' : getZoneCameraTransform(activeZone);

  const copperSweepD = `M ${c.B!.x + 12},${c.B!.y + 36} Q ${CX + 126},${CY - 36} ${c.C2!.x + 10},${c.C2!.y + 5} Q ${CX + 86},${CY + 80} ${c.D2!.x + 10},${c.D2!.y + 6}`;
  const karmicAxisD = `M ${c.D2!.x},${c.D2!.y} L ${c.D!.x},${c.D!.y}`;

  const svgClasses = [
    'ap-orrery-svg',
    reducedMotion || !ambientReady ? 'ap-orrery-static' : 'ap-orrery-living',
    revealPhase === 1 ? 'ap-orrery-reveal-a' : revealPhase === 2 ? 'ap-orrery-reveal-b' : '',
    unsealActive ? 'ap-orrery-unseal' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={stageRef}
      className={['ap-orrery-stage', className ?? ''].filter(Boolean).join(' ')}
      data-orrery-variant={variant}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* 3D Tilt Specular Horological Body — ZERO square card box, rAF CSS vars */}
      <div className="ap-orrery-tilt-body">
        <svg
          viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
          className={svgClasses}
          role="img"
          aria-label={
            isCompat
              ? `Celestial Orrery compatibility astrolabe for ${chart.label}. Shared center arcana ${chart.nodes.E.value}.`
              : `Celestial Orrery astrolabe for ${chart.label}. Core arcana ${chart.nodes.E.value}, karmic tail ${chart.karmicTail.key}.`
          }
        >
          <defs>
            {/* 3D Antique Brushed Brass Bezel Gradient */}
            <linearGradient
              id={ids.bezelBrass}
              x1="12%"
              y1="6%"
              x2="88%"
              y2="94%"
            >
              <stop offset="0%" stopColor={isLinen ? '#CFAF70' : '#B18845'} />
              <stop offset="18%" stopColor={isLinen ? '#EED7A7' : '#ECD090'} />
              <stop offset="35%" stopColor={isLinen ? '#FAF0D6' : '#F8E6B6'} />
              <stop offset="54%" stopColor={isLinen ? '#D0A965' : '#D4AA60'} />
              <stop offset="74%" stopColor={isLinen ? '#B08A4B' : '#9B7536'} />
              <stop offset="90%" stopColor={isLinen ? '#C7A05E' : '#BE944F'} />
              <stop offset="100%" stopColor={isLinen ? '#967239' : '#8F6A2F'} />
            </linearGradient>

            {/* Outer Chamfer Metallic Rim Light */}
            <linearGradient
              id={ids.bezelRim}
              x1="8%"
              y1="8%"
              x2="92%"
              y2="92%"
            >
              <stop offset="0%" stopColor="#FFF6D8" />
              <stop offset="30%" stopColor="#E6C37D" />
              <stop offset="68%" stopColor="#9A7234" />
              <stop offset="100%" stopColor="#5C4018" />
            </linearGradient>

            {/* Ambient Metallic Specular Sheen */}
            <radialGradient
              id={ids.bezelSheen}
              cx="32%"
              cy="22%"
              r="52%"
            >
              <stop offset="0%" stopColor="#FFF7DC" stopOpacity={isLinen ? '0.22' : '0.32'} />
              <stop offset="42%" stopColor="#F1D08A" stopOpacity={isLinen ? '0.08' : '0.1'} />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Machined Watchmaker Brass Gear Gradient */}
            <linearGradient id={ids.gearGold} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2D79B" />
              <stop offset="38%" stopColor="#B88B44" />
              <stop offset="70%" stopColor="#7B5822" />
              <stop offset="100%" stopColor="#D1A65E" />
            </linearGradient>

            {/* Recessed Obsidian Astronomical Chamber (or Illuminated Linen Plate) */}
            <radialGradient id={ids.chamberBg} cx="46%" cy="38%" r="62%">
              {isLinen ? (
                <>
                  <stop offset="0%" stopColor="#FFFDF8" />
                  <stop offset="58%" stopColor="#F5EDE0" />
                  <stop offset="100%" stopColor="#E4D6BE" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#1B2C26" />
                  <stop offset="46%" stopColor="#0E1916" />
                  <stop offset="82%" stopColor="#070E0C" />
                  <stop offset="100%" stopColor="#040807" />
                </>
              )}
            </radialGradient>

            {/* Inset Cast Shadow under Thick Brass Bezel */}
            <radialGradient id={ids.chamberVignette} cx="50%" cy="50%" r="50%">
              <stop offset="72%" stopColor="#000000" stopOpacity="0" />
              <stop offset="92%" stopColor="#000000" stopOpacity={isLinen ? '0.14' : '0.52'} />
              <stop offset="100%" stopColor="#000000" stopOpacity={isLinen ? '0.28' : '0.84'} />
            </radialGradient>

            <clipPath id={ids.chamberClip}>
              <circle cx={CX} cy={CY} r="244" />
            </clipPath>

            {/* Reusable flow paths for circulating molten-gold & jade energy beads */}
            <path id={ids.copperFlowPath} d={copperSweepD} fill="none" />
            <path id={ids.karmicFlowPath} d={karmicAxisD} fill="none" />

            {/* Sculpted 8-Point Compass Rose Facet Gradients */}
            <linearGradient id={ids.compassLit} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF4D0" />
              <stop offset="55%" stopColor="#DFB66A" />
              <stop offset="100%" stopColor="#A67A34" />
            </linearGradient>
            <linearGradient id={ids.compassShade} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8C6529" />
              <stop offset="65%" stopColor="#523814" />
              <stop offset="100%" stopColor="#2C1C08" />
            </linearGradient>

            {/* 3D Sculpted Jewel Obsidian-Enamel Medallion Domes (100% opaque!) */}
            <radialGradient id={ids.medDome} cx="34%" cy="28%" r="74%">
              {isLinen ? (
                <>
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="65%" stopColor="#F3EADB" />
                  <stop offset="100%" stopColor="#E1D2B8" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#26332E" />
                  <stop offset="52%" stopColor="#121C19" />
                  <stop offset="100%" stopColor="#060B09" />
                </>
              )}
            </radialGradient>

            <radialGradient id={ids.medDomePrimary} cx="32%" cy="26%" r="76%">
              {isLinen ? (
                <>
                  <stop offset="0%" stopColor="#FFFDF8" />
                  <stop offset="60%" stopColor="#EFE4CF" />
                  <stop offset="100%" stopColor="#D7C39F" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#2E3D36" />
                  <stop offset="48%" stopColor="#131F1B" />
                  <stop offset="86%" stopColor="#070D0B" />
                  <stop offset="100%" stopColor="#040807" />
                </>
              )}
            </radialGradient>

            <radialGradient id={ids.medDomeSelected} cx="34%" cy="26%" r="76%">
              <stop offset="0%" stopColor="#FCECC0" />
              <stop offset="52%" stopColor="#D9AD5D" />
              <stop offset="100%" stopColor="#8C6223" />
            </radialGradient>

            <linearGradient id={ids.medBezel} x1="12%" y1="10%" x2="88%" y2="90%">
              <stop offset="0%" stopColor="#FFF2CB" />
              <stop offset="35%" stopColor="#D8AE62" />
              <stop offset="72%" stopColor="#8A6326" />
              <stop offset="100%" stopColor="#462F10" />
            </linearGradient>

            {/* Incandescent Oxidized-Copper Love & Money Filament */}
            <linearGradient id={ids.copperArc} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B8431E" />
              <stop offset="38%" stopColor="#ED8347" />
              <stop offset="72%" stopColor="#FFD28E" />
              <stop offset="100%" stopColor="#F59B5E" />
            </linearGradient>

            <radialGradient id={ids.copperAura} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFAE6B" stopOpacity="0.46" />
              <stop offset="48%" stopColor="#E36E38" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#E36E38" stopOpacity="0" />
            </radialGradient>

            {/* Emerald-Jade Karmic Tail Aura */}
            <linearGradient id={ids.emeraldArc} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9CF5D8" />
              <stop offset="45%" stopColor="#46BD98" />
              <stop offset="100%" stopColor="#1A6950" />
            </linearGradient>

            <radialGradient id={ids.emeraldAura} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#56E8B8" stopOpacity={isLinen ? '0.2' : '0.42'} />
              <stop offset="45%" stopColor="#269A76" stopOpacity={isLinen ? '0.09' : '0.2'} />
              <stop offset="100%" stopColor="#0E4232" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={ids.dropShadow} cx="50%" cy="50%" r="50%">
              <stop offset="82%" stopColor="#000000" stopOpacity={isLinen ? '0.28' : '0.58'} />
              <stop offset="93%" stopColor="#000000" stopOpacity={isLinen ? '0.12' : '0.26'} />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* ==============================================================
              1. OUTER 3D-BEVELED BRUSHED-GOLD BEZEL WITH LIVE SPECULAR SWEEP
             ============================================================== */}
          <circle cx={CX} cy={CY + 14} r="328" fill={`url(#${ids.dropShadow})`} pointerEvents="none" />
          <circle cx={CX} cy={CY} r="313" fill="#2A1B08" />
          <circle cx={CX} cy={CY} r="311" fill={`url(#${ids.bezelRim})`} />
          <circle cx={CX} cy={CY} r="306" fill={`url(#${ids.bezelBrass})`} />
          <path d={BEZEL_GROOVE_LIGHT_PATH} fill="none" stroke="#FFF4D0" strokeWidth="0.8" opacity="0.52" pointerEvents="none" />
          <path d={BEZEL_GROOVE_SUBTLE_PATH} fill="none" stroke="#4F3614" strokeWidth="0.55" opacity="0.23" pointerEvents="none" />
          <circle cx={CX} cy={CY} r="264" fill="none" stroke="#36230B" strokeWidth="1.5" opacity="0.72" pointerEvents="none" />

          {/* 22 Unique Clockwise Engraved Roman Numerals */}
          <g pointerEvents="none">
            <path d={ROMAN_SEP_DARK_PATH} fill="none" stroke="#3B260D" strokeWidth="1.1" opacity="0.62" />
            <path d={ROMAN_SEP_LIGHT_PATH} fill="none" stroke="#FCEEC4" strokeWidth="0.5" opacity="0.34" />
            {ROMAN_BEZEL_ENTRIES.map((item) => (
              <text
                key={item.num}
                x={item.x}
                y={item.y}
                className="ap-orrery-roman"
                transform={`rotate(${item.rotation} ${item.x} ${item.y})`}
              >
                {item.roman}
              </text>
            ))}
          </g>

          <circle cx={CX} cy={CY} r="259" fill="#171109" stroke="#7E5B26" strokeWidth="1.1" />
          <circle cx={CX} cy={CY} r="311" fill={`url(#${ids.bezelSheen})`} pointerEvents="none" />

          {/* ==============================================================
              2. 96-TOOTH OUTER WATCHMAKER GEAR (160s CW + 950ms SPIN-LOCK)
             ============================================================== */}
          <g
            className="ap-gear-spinlock"
            style={{ transform: reducedMotion ? undefined : `rotate(${spinLock.outer}deg)` }}
            pointerEvents="none"
          >
            <g className="ap-gear-outer">
              <path
                d={OUTER_GEAR_PATH}
                fill={`url(#${ids.gearGold})`}
                stroke="#3B270D"
                strokeWidth="0.85"
              />
              <circle
                cx={CX}
                cy={CY}
                r="247"
                fill="none"
                stroke="#FCEAC0"
                strokeWidth="0.7"
                opacity="0.46"
              />
            </g>
          </g>

          {/* ==============================================================
              3. RECESSED ASTRONOMICAL CHAMBER (3-PLANE OPTICAL PARALLAX)
             ============================================================== */}
          <circle cx={CX} cy={CY} r="244" fill={`url(#${ids.chamberBg})`} />

          <g clipPath={`url(#${ids.chamberClip})`}>
            <g className="ap-orrery-camera" style={{ transform: cameraTransform }}>
              {/* -------- DEPTH PLANE 1 (DEEP BACKGROUND: -2.5px rAF CSS var parallax) -------- */}
              <g className="ap-orrery-plane-deep">
                <g className="ap-orrery-layer" opacity={zoneActive && activeZone !== 'purposes' && activeZone !== 'ancestral' ? 0.35 : 0.85}>
                  <circle
                    cx={CX}
                    cy={CY}
                    r="241"
                    fill="none"
                    stroke={isLinen ? '#9E7840' : '#A98344'}
                    strokeWidth="1.0"
                    opacity="0.65"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r="231"
                    fill="none"
                    stroke={isLinen ? '#C4B193' : '#3C544B'}
                    strokeWidth="0.65"
                    opacity="0.75"
                  />
                  <path d={CHAMBER_TICK_PATHS.minor} fill="none" stroke={isLinen ? '#7A6343' : '#C9A462'} strokeWidth="0.55" opacity="0.3" />
                  <path d={CHAMBER_TICK_PATHS.major} fill="none" stroke={isLinen ? '#7A6343' : '#C9A462'} strokeWidth="0.8" opacity="0.5" />
                  <path d={CHAMBER_TICK_PATHS.octant} fill="none" stroke={isLinen ? '#7A6343' : '#C9A462'} strokeWidth="1.05" opacity="0.72" />
                  <path d={CHAMBER_TICK_PATHS.cardinal} fill="none" stroke={isLinen ? '#7A6343' : '#C9A462'} strokeWidth="1.4" opacity="0.92" />
                  <circle
                    cx={CX}
                    cy={CY}
                    r={OUTER_R}
                    fill="none"
                    stroke={isLinen ? '#B89E74' : '#8C6E3C'}
                    strokeWidth="0.85"
                    opacity="0.48"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r={INNER_1_R}
                    fill="none"
                    stroke={isLinen ? '#C7B596' : '#58492C'}
                    strokeWidth="0.65"
                    strokeDasharray="2 5"
                    opacity="0.52"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r={INNER_2_R}
                    fill="none"
                    stroke={isLinen ? '#BA9E72' : '#7D6438'}
                    strokeWidth="0.75"
                    strokeDasharray="2.5 4"
                    opacity="0.58"
                  />
                </g>

                {/* Ancestral diagonal sightlines + brushed-gold lineage filigree when spotlighted */}
                <g
                  className="ap-orrery-layer"
                  opacity={
                    ancestralSpotlight
                      ? 1
                      : zoneActive && activeZone !== 'purposes'
                        ? 0.2
                        : 0.72
                  }
                >
                  <line
                    x1={c.F!.x}
                    y1={c.F!.y}
                    x2={c.H!.x}
                    y2={c.H!.y}
                    stroke={
                      ancestralSpotlight || activeZone === 'purposes'
                        ? `url(#${ids.medBezel})`
                        : isLinen
                          ? '#A69376'
                          : '#655739'
                    }
                    strokeWidth={ancestralSpotlight ? 2.4 : activeZone === 'purposes' ? 1.7 : 0.95}
                    strokeDasharray={ancestralSpotlight ? undefined : '4 4'}
                  />
                  <line
                    x1={c.G!.x}
                    y1={c.G!.y}
                    x2={c.I!.x}
                    y2={c.I!.y}
                    stroke={
                      ancestralSpotlight || activeZone === 'purposes'
                        ? `url(#${ids.medBezel})`
                        : isLinen
                          ? '#A69376'
                          : '#655739'
                    }
                    strokeWidth={ancestralSpotlight ? 2.4 : activeZone === 'purposes' ? 1.7 : 0.95}
                    strokeDasharray={ancestralSpotlight ? undefined : '4 4'}
                  />
                  {ancestralSpotlight && (
                    <>
                      <line
                        x1={c.F!.x}
                        y1={c.F!.y}
                        x2={c.H!.x}
                        y2={c.H!.y}
                        stroke="#FFF4D2"
                        strokeWidth="1.05"
                        className="ap-energy-flow"
                        opacity="0.9"
                      />
                      <line
                        x1={c.G!.x}
                        y1={c.G!.y}
                        x2={c.I!.x}
                        y2={c.I!.y}
                        stroke="#FFF4D2"
                        strokeWidth="1.05"
                        className="ap-energy-flow"
                        opacity="0.9"
                      />
                    </>
                  )}
                </g>

                {/* Emerald-Jade Karmic Foundation Aura */}
                <g
                  className="ap-orrery-layer ap-karmic-glow-breath"
                  opacity={karmicOpacity}
                  pointerEvents="none"
                >
                  <ellipse
                    cx={CX}
                    cy={CY + 160}
                    rx="112"
                    ry="64"
                    fill={`url(#${ids.emeraldAura})`}
                  />
                  <path
                    d={`M ${CX - 112},${CY + 140} A 178,178 0 0,0 ${CX + 112},${CY + 140}`}
                    fill="none"
                    stroke={isLinen ? '#2E7D65' : '#4EE0AF'}
                    strokeWidth="6.4"
                    strokeLinecap="round"
                    opacity={isLinen ? '0.1' : '0.18'}
                  />
                  <path
                    d={`M ${CX - 112},${CY + 140} A 178,178 0 0,0 ${CX + 112},${CY + 140}`}
                    fill="none"
                    stroke={isLinen ? '#2E7D65' : '#4EE0AF'}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    opacity={isLinen ? '0.32' : '0.58'}
                  />
                </g>

                {/* Incandescent Copper Aura around Love & Money Channel */}
                <g
                  className="ap-orrery-layer ap-ember-pulse"
                  opacity={bridgeOpacity}
                  pointerEvents="none"
                >
                  <circle cx={c.M!.x} cy={c.M!.y} r="84" fill={`url(#${ids.copperAura})`} />
                  <path
                    d={copperSweepD}
                    fill="none"
                    stroke={`url(#${ids.copperArc})`}
                    strokeWidth="5.8"
                    strokeLinecap="round"
                    opacity={isLinen ? '0.09' : '0.2'}
                  />
                  <path
                    d={copperSweepD}
                    fill="none"
                    stroke={`url(#${ids.copperArc})`}
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    opacity={isLinen ? '0.28' : '0.78'}
                  />
                </g>
              </g>

              {/* -------- DEPTH PLANE 2 (MID MECHANISM: 0px anchor) -------- */}
              <g>
                {/* Twin Interlocking Compatibility Orbits */}
                {isCompat && (
                  <g
                    className="ap-orrery-layer"
                    fill="none"
                    opacity={zoneActive && activeZone !== 'core' ? 0.28 : 0.92}
                  >
                    <g className="ap-orbit-a">
                      <g transform={`rotate(-36 ${CX} ${CY})`}>
                        <ellipse cx={CX} cy={CY} rx="124" ry="64" stroke={`url(#${ids.copperArc})`} strokeWidth="2.1" />
                        <ellipse cx={CX} cy={CY} rx="117" ry="57" stroke="#FFD9A3" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.62" />
                      </g>
                    </g>
                    <g className="ap-orbit-b">
                      <g transform={`rotate(36 ${CX} ${CY})`}>
                        <ellipse cx={CX} cy={CY} rx="124" ry="64" stroke={`url(#${ids.emeraldArc})`} strokeWidth="2.1" />
                        <ellipse cx={CX} cy={CY} rx="117" ry="57" stroke="#C6F7E8" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.62" />
                      </g>
                    </g>
                  </g>
                )}

                {unsealActive && isCompat && (
                  <g className="ap-unseal-ring" fill="none">
                    <circle cx={CX} cy={CY} r="70" stroke="#F8E2A8" strokeWidth="5.4" opacity="0.22" />
                    <circle cx={CX} cy={CY} r="70" stroke="#F8E2A8" strokeWidth="2.8" />
                    <circle cx={CX} cy={CY} r="98" stroke="#F09458" strokeWidth="1.4" strokeDasharray="4 5" />
                  </g>
                )}

                {/* Primary Orthogonal Sightlines */}
                <g
                  className="ap-orrery-layer"
                  opacity={axisOpacity}
                  stroke={
                    activeZone === 'core' || activeZone === 'purposes'
                      ? `url(#${ids.medBezel})`
                      : isLinen
                        ? '#9A8566'
                        : '#75623E'
                  }
                  strokeWidth={activeZone === 'core' || activeZone === 'purposes' ? 1.9 : 1.05}
                >
                  <line x1={c.A!.x} y1={c.A!.y} x2={c.C!.x} y2={c.C!.y} />
                  <line x1={c.B!.x} y1={c.B!.y} x2={c.D!.x} y2={c.D!.y} />
                </g>

                {/* Ancestral Square (F-G-H-I) */}
                <g className="ap-orrery-layer" opacity={ancestralOpacity}>
                  <polygon
                    className="ap-etch-line"
                    pathLength={100}
                    points={`${c.F!.x},${c.F!.y} ${c.G!.x},${c.G!.y} ${c.H!.x},${c.H!.y} ${c.I!.x},${c.I!.y}`}
                    fill="none"
                    stroke={isLinen ? '#5C4A33' : `url(#${ids.medBezel})`}
                    strokeWidth={activeZone === 'purposes' ? 2.4 : 1.75}
                    opacity={isLinen ? 0.85 : 0.88}
                  />
                  <polygon
                    points={`${c.F!.x + 4},${c.F!.y + 4} ${c.G!.x - 4},${c.G!.y + 4} ${c.H!.x - 4},${c.H!.y - 4} ${c.I!.x + 4},${c.I!.y - 4}`}
                    fill="none"
                    stroke={isLinen ? '#B08D54' : '#F3DC9F'}
                    strokeWidth="0.6"
                    opacity="0.44"
                  />
                </g>

                {/* Personal Diamond (A-B-C-D) */}
                <g className="ap-orrery-layer" opacity={diamondOpacity}>
                  <polygon
                    points={`${c.A!.x},${c.A!.y} ${c.B!.x},${c.B!.y} ${c.C!.x},${c.C!.y} ${c.D!.x},${c.D!.y}`}
                    fill="none"
                    stroke="#1C1206"
                    strokeWidth="4.4"
                    opacity={isLinen ? 0.12 : 0.72}
                  />
                  <polygon
                    className="ap-etch-line"
                    pathLength={100}
                    points={`${c.A!.x},${c.A!.y} ${c.B!.x},${c.B!.y} ${c.C!.x},${c.C!.y} ${c.D!.x},${c.D!.y}`}
                    fill="none"
                    stroke={isLinen ? '#1E1A16' : `url(#${ids.medBezel})`}
                    strokeWidth="2.3"
                  />
                  <polygon
                    points={`${c.A!.x + 6},${c.A!.y} ${c.B!.x},${c.B!.y + 6} ${c.C!.x - 6},${c.C!.y} ${c.D!.x},${c.D!.y - 6}`}
                    fill="none"
                    stroke={isLinen ? '#9C763B' : '#F7E3AC'}
                    strokeWidth="0.7"
                    opacity="0.52"
                  />
                </g>

                {/* 8 Micro Gold Brass Rivet Pins (batched into 3 paths) */}
                <g className="ap-orrery-layer" opacity={baseGeomOpacity} pointerEvents="none">
                  <path d={OCTAGRAM_PIN_PATHS.shadow} fill="#2A1C0A" />
                  <path d={OCTAGRAM_PIN_PATHS.gold} fill={`url(#${ids.medBezel})`} />
                  <path d={OCTAGRAM_PIN_PATHS.spec} fill="#FFF6D8" opacity="0.85" />
                </g>

                {/* Talents Spire */}
                <g className="ap-orrery-layer" opacity={talentOpacity}>
                  <line
                    x1={c.B!.x}
                    y1={c.B!.y}
                    x2={c.B2!.x}
                    y2={c.B2!.y}
                    stroke="#36240B"
                    strokeWidth={activeZone === 'talents' ? 6.4 : 4.4}
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                  <line
                    className="ap-etch-line"
                    pathLength={100}
                    x1={c.B!.x}
                    y1={c.B!.y}
                    x2={c.B2!.x}
                    y2={c.B2!.y}
                    stroke={`url(#${ids.medBezel})`}
                    strokeWidth={activeZone === 'talents' ? 3.4 : 2.3}
                    strokeLinecap="round"
                  />
                  {activeZone === 'talents' && (
                    <line
                      x1={c.B!.x}
                      y1={c.B!.y}
                      x2={c.B2!.x}
                      y2={c.B2!.y}
                      stroke="#FFF7DA"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      className="ap-energy-flow"
                    />
                  )}
                </g>

                {/* Karmic Tail Channel + Flowing Jade Energy Beads */}
                <g className="ap-orrery-layer" opacity={karmicOpacity}>
                  <line
                    x1={c.D2!.x}
                    y1={c.D2!.y}
                    x2={c.D!.x}
                    y2={c.D!.y}
                    stroke="#0C2E23"
                    strokeWidth={activeZone === 'karmic' ? 7.4 : 5.6}
                    strokeLinecap="round"
                    opacity="0.82"
                  />
                  <line
                    className="ap-etch-line"
                    pathLength={100}
                    x1={c.D2!.x}
                    y1={c.D2!.y}
                    x2={c.D!.x}
                    y2={c.D!.y}
                    stroke={`url(#${ids.emeraldArc})`}
                    strokeWidth={activeZone === 'karmic' ? 4.2 : 3.2}
                    strokeLinecap="round"
                  />
                  <line
                    x1={c.D2!.x}
                    y1={c.D2!.y}
                    x2={c.D!.x}
                    y2={c.D!.y}
                    stroke="#C9FCEB"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    className={activeZone === 'karmic' ? 'ap-energy-flow' : undefined}
                    opacity={activeZone === 'karmic' ? 0.95 : 0.62}
                  />
                  {/* Circulating luminous jade energy beads along Karmic axis (desktop idle only) */}
                  {ambientReady && !reducedMotion && (
                    <g pointerEvents="none">
                      <circle r="4.6" fill="#7BF0C9" opacity="0.24">
                        <animateMotion dur="4.2s" repeatCount="indefinite" begin="0s">
                          <mpath href={`#${ids.karmicFlowPath}`} />
                        </animateMotion>
                      </circle>
                      <circle r="2.7" fill="#CFFFEF">
                        <animateMotion dur="4.2s" repeatCount="indefinite" begin="0s">
                          <mpath href={`#${ids.karmicFlowPath}`} />
                        </animateMotion>
                      </circle>
                      <circle r="2.1" fill="#7BF0C9" opacity="0.85">
                        <animateMotion dur="4.2s" repeatCount="indefinite" begin="-2.1s">
                          <mpath href={`#${ids.karmicFlowPath}`} />
                        </animateMotion>
                      </circle>
                    </g>
                  )}
                </g>

                {/* Love & Money Incandescent Copper Channel + Flowing Molten-Gold Beads */}
                <g className="ap-orrery-layer" opacity={bridgeOpacity}>
                  <line
                    x1={c.D2!.x}
                    y1={c.D2!.y}
                    x2={c.C2!.x}
                    y2={c.C2!.y}
                    stroke="#4B1B0C"
                    strokeWidth={activeZone === 'love_money' ? 7.6 : 5.6}
                    strokeLinecap="round"
                    opacity="0.82"
                  />
                  <line
                    className="ap-etch-line"
                    pathLength={100}
                    x1={c.D2!.x}
                    y1={c.D2!.y}
                    x2={c.C2!.x}
                    y2={c.C2!.y}
                    stroke={`url(#${ids.copperArc})`}
                    strokeWidth={activeZone === 'love_money' ? 4.2 : 3.1}
                    strokeLinecap="round"
                  />
                  <line
                    x1={c.D2!.x}
                    y1={c.D2!.y}
                    x2={c.C2!.x}
                    y2={c.C2!.y}
                    stroke="#FFE9C2"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    className="ap-energy-flow"
                    opacity={activeZone === 'love_money' ? 0.96 : 0.72}
                  />

                  {/* Flowing molten-gold energy beads circulating along copper curve (desktop idle only) */}
                  {ambientReady && !reducedMotion ? (
                    <g pointerEvents="none">
                      <circle r="5.0" fill="#FFC478" opacity="0.22">
                        <animateMotion dur="5.6s" repeatCount="indefinite" begin="0s">
                          <mpath href={`#${ids.copperFlowPath}`} />
                        </animateMotion>
                      </circle>
                      <circle r="3.0" fill="#FFF3D2">
                        <animateMotion dur="5.6s" repeatCount="indefinite" begin="0s">
                          <mpath href={`#${ids.copperFlowPath}`} />
                        </animateMotion>
                      </circle>
                      <circle r="2.3" fill="#FFC478" opacity="0.9">
                        <animateMotion dur="5.6s" repeatCount="indefinite" begin="-1.85s">
                          <mpath href={`#${ids.copperFlowPath}`} />
                        </animateMotion>
                      </circle>
                      <circle r="2.1" fill="#F59B5E" opacity="0.82">
                        <animateMotion dur="5.6s" repeatCount="indefinite" begin="-3.7s">
                          <mpath href={`#${ids.copperFlowPath}`} />
                        </animateMotion>
                      </circle>
                    </g>
                  ) : (
                    <g pointerEvents="none">
                      <circle cx={(c.D2!.x + c.L!.x) / 2} cy={(c.D2!.y + c.L!.y) / 2} r="4.2" fill="#FFE6B5" opacity="0.24" />
                      <circle cx={(c.D2!.x + c.L!.x) / 2} cy={(c.D2!.y + c.L!.y) / 2} r="2.2" fill="#FFE6B5" />
                      <circle cx={(c.L!.x + c.M!.x) / 2} cy={(c.L!.y + c.M!.y) / 2} r="4.6" fill="#FFCA80" opacity="0.24" />
                      <circle cx={(c.L!.x + c.M!.x) / 2} cy={(c.L!.y + c.M!.y) / 2} r="2.5" fill="#FFCA80" />
                    </g>
                  )}

                  {/* Fine-Line Engraved Metallic Horological Love (near L) & Stewardship Coin (near K) Medallions */}
                  <g transform={`translate(${c.L!.x + 19}, ${c.L!.y + 19})`} pointerEvents="none">
                    <circle cx="0" cy="0" r="9.4" fill={`url(#${ids.medDome})`} stroke="#E89D68" strokeWidth="1.05" />
                    <path
                      transform="scale(0.82)"
                      fill="none"
                      stroke="#FAD2A8"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                      d="M0 3.9C-2.7 1.4 -4.9 -0.7 -4.9 -2.7C-4.9 -4.2 -3.6 -5.3 -2.1 -5.3C-1.1 -5.3 -0.4 -4.7 0 -3.9C0.4 -4.7 1.1 -5.3 2.1 -5.3C3.6 -5.3 4.9 -4.2 4.9 -2.7C4.9 -0.7 2.7 1.4 0 3.9Z"
                    />
                  </g>
                  <g transform={`translate(${c.K!.x + 19}, ${c.K!.y + 19})`} pointerEvents="none">
                    <circle cx="0" cy="0" r="9.4" fill={`url(#${ids.medDome})`} stroke="#8AD0BA" strokeWidth="1.05" />
                    <path
                      d="M0,-4.8A4.8,4.8 0 1,0 0,4.8A4.8,4.8 0 1,0 0,-4.8M0,-3.3L2.8,0L0,3.3L-2.8,0ZM-5.2,0L-3.4,0M3.4,0L5.2,0"
                      fill="none"
                      stroke="#F4DB9F"
                      strokeWidth="0.9"
                    />
                  </g>
                </g>

                {/* 56-Tooth Counter-Rotating Inner Escapement Gear (-110s CCW + 950ms SPIN-LOCK) */}
                <g
                  className="ap-orrery-layer"
                  opacity={zoneActive && activeZone !== 'core' ? 0.42 : 1}
                  pointerEvents="none"
                >
                  <circle
                    cx={CX}
                    cy={CY}
                    r="58"
                    fill={isLinen ? 'rgba(225, 210, 182, 0.45)' : 'rgba(4, 8, 7, 0.72)'}
                    stroke={isLinen ? '#B08F58' : '#574220'}
                    strokeWidth="0.8"
                  />
                  <g
                    className="ap-gear-spinlock"
                    style={{ transform: reducedMotion ? undefined : `rotate(${spinLock.inner}deg)` }}
                  >
                    <g className="ap-gear-inner">
                      <path
                        d={INNER_GEAR_PATH}
                        fill={`url(#${ids.gearGold})`}
                        stroke="#38240B"
                        strokeWidth="0.7"
                      />
                      <circle cx={CX} cy={CY} r="45.5" fill={isLinen ? '#F5EDE0' : '#08100E'} stroke="#8C662A" strokeWidth="1.2" />
                      <circle cx={CX} cy={CY} r="43" fill="none" stroke="#F6E1AC" strokeWidth="0.55" opacity="0.48" />
                    </g>
                  </g>
                </g>

                {/* Active Hover / Selection Glowing Golden Parent Genealogy Beams */}
                {highlight.edges.length > 0 && (
                  <g pointerEvents="none">
                    {highlight.edges.map(([fromId, toId], idx) => {
                      const from = c[fromId];
                      const to = c[toId];
                      if (!from || !to) return null;
                      return (
                        <g key={`${fromId}-${toId}-${idx}`}>
                          <line
                            x1={from.x}
                            y1={from.y}
                            x2={to.x}
                            y2={to.y}
                            stroke="#F6DC9D"
                            strokeWidth="3.6"
                            strokeLinecap="round"
                            opacity="0.9"
                          />
                          <line
                            x1={from.x}
                            y1={from.y}
                            x2={to.x}
                            y2={to.y}
                            stroke="#FFF9E6"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            className="ap-energy-flow"
                            opacity="0.96"
                          />
                        </g>
                      );
                    })}
                  </g>
                )}
              </g>

              {/* -------- DEPTH PLANE 3 (FOREGROUND JEWELS & COMPASS STAR: +4.5px rAF CSS var parallax) -------- */}
              <g className="ap-orrery-plane-fg">
                {/* Sculpted Two-Tone Faceted 8-Point Gilded Compass Rose */}
                <g
                  className="ap-orrery-layer"
                  opacity={zoneActive && activeZone !== 'core' ? 0.48 : 1}
                  pointerEvents="none"
                >
                  <path d={COMPASS_PATHS.light} fill={`url(#${ids.compassLit})`} stroke="#3B260D" strokeWidth="0.48" />
                  <path d={COMPASS_PATHS.dark} fill={`url(#${ids.compassShade})`} stroke="#2B1B08" strokeWidth="0.48" />
                  <path d={COMPASS_PATHS.ridges} fill="none" stroke="#FFF5D4" strokeWidth="0.6" opacity="0.7" />
                </g>

                {/* Batched Medallion Drop Shadows & Outer Brass Bezels (60 circles -> 3 paths) */}
                {medallionBatches.shadows && (
                  <path
                    d={medallionBatches.shadows}
                    fill={isLinen ? 'rgba(40, 28, 12, 0.16)' : 'rgba(0, 0, 0, 0.48)'}
                    pointerEvents="none"
                  />
                )}
                {medallionBatches.dimmedBezels && (
                  <path
                    d={medallionBatches.dimmedBezels}
                    fill={isLinen ? '#DFD2BC' : '#0E1513'}
                    stroke="#2D1D09"
                    strokeWidth="0.85"
                    pointerEvents="none"
                  />
                )}
                {medallionBatches.activeBezels && (
                  <path
                    d={medallionBatches.activeBezels}
                    fill={`url(#${ids.medBezel})`}
                    stroke="#2D1D09"
                    strokeWidth="0.95"
                    pointerEvents="none"
                  />
                )}

                {/* 3D Jewel-Like Obsidian-Enamel Medallions (30 Interactive Vertices incl. 8 Rule v1.1 Ancestral Inner Seed Jewels) */}
                {RENDERED_NODE_IDS.map((nodeId) => {
                  const coord = c[nodeId];
                  const node = chart.nodes[nodeId];
                  if (!coord || !node) return null;

                  const isCenter = coord.tier === 'center';
                  const isPrimary = coord.tier === 'primary' || isCenter;
                  const isCorner = coord.tier === 'corner';
                  const isAncestralInner = coord.tier === 'ancestral_inner';
                  const isSelected = selectedNodeId === nodeId;
                  const isHovered = hoveredNodeId === nodeId;
                  const isParent = highlight.nodes.has(nodeId) && !isSelected && !isHovered;
                  const isKarmic = KARMIC_IDS.has(nodeId);
                  const isBridge = BRIDGE_IDS.has(nodeId) && nodeId !== 'D2' && nodeId !== 'C2';

                  const inZone = isNodeInZone(nodeId, activeZone);
                  const isDimmed = zoneActive && !inZone && !isSelected && !isHovered && !isParent;

                  const ancestralGroupOpacity = isAncestralInner
                    ? isSelected || isHovered || isParent || ancestralSpotlight
                      ? 1
                      : isDimmed
                        ? 0.28
                        : 0.72
                    : 1;

                  const textOpacity = isDimmed ? 0.42 : 1;
                  const bezelOuterR = getBezelOuterRadius(coord);
                  const domeFill = isSelected
                    ? `url(#${ids.medDomeSelected})`
                    : isPrimary
                      ? `url(#${ids.medDomePrimary})`
                      : `url(#${ids.medDome})`;

                  const ringStroke = isSelected
                    ? '#FFF2C6'
                    : isHovered
                      ? '#FCE9B8'
                      : isParent
                        ? '#F29A63'
                        : isAncestralInner && ancestralSpotlight
                          ? '#F6DFAA'
                          : isKarmic && !isPrimary
                            ? '#67D4B0'
                            : isBridge
                              ? '#F0945A'
                              : `url(#${ids.medBezel})`;

                  const numFill = isSelected
                    ? '#120C04'
                    : isLinen
                      ? '#181410'
                      : isCenter
                        ? '#FFF3CE'
                        : isPrimary
                          ? '#F8E5B8'
                          : isAncestralInner && ancestralSpotlight
                            ? '#FFF1C8'
                            : '#EAD4A0';

                  const fontSize = isCenter
                    ? 25
                    : isPrimary
                      ? 18.5
                      : isCorner
                        ? 13.5
                        : isAncestralInner
                          ? 8.8
                          : 11.4;

                  const hitRadius = isAncestralInner ? 15.5 : Math.max(22, bezelOuterR + 6);

                  return (
                    <g
                      key={nodeId}
                      className={isAncestralInner ? 'ap-orrery-ancestral-node' : 'ap-orrery-node'}
                      transform={`translate(${coord.x}, ${coord.y})`}
                      opacity={ancestralGroupOpacity}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.label}, arcana ${node.value}. Activate to inspect derivation.`}
                      aria-pressed={isSelected}
                      onClick={() => onSelectNode?.(nodeId)}
                      onKeyDown={(e) => handleKeyDown(e, nodeId)}
                      onMouseEnter={() => handleNodeEnter(nodeId)}
                      onMouseLeave={handleNodeLeave}
                      onFocus={() => handleNodeEnter(nodeId)}
                      onBlur={handleNodeLeave}
                    >
                      <circle cx="0" cy="0" r={hitRadius} fill="transparent" />

                      {(isSelected || isHovered || isParent || (isAncestralInner && ancestralSpotlight)) && (
                        <circle
                          cx="0"
                          cy="0"
                          r={bezelOuterR + (isAncestralInner ? 3.2 : 4.5)}
                          fill="none"
                          stroke={isParent ? '#F29A63' : '#F8E1A6'}
                          strokeWidth={isSelected || isHovered ? 2.2 : isAncestralInner ? 1.15 : 1.4}
                          opacity={isAncestralInner && !isSelected && !isHovered ? '0.68' : '0.92'}
                        />
                      )}

                      <circle
                        className="ap-orrery-med-dome"
                        cx="0"
                        cy="0"
                        r={coord.radius}
                        fill={domeFill}
                        stroke={ringStroke}
                        strokeWidth={isPrimary || isSelected || isHovered ? 1.45 : 1.0}
                      />

                      <text
                        x="0"
                        y="0.5"
                        fill={numFill}
                        opacity={textOpacity === 1 ? undefined : textOpacity}
                        className="ap-orrery-num"
                        fontSize={fontSize}
                      >
                        {node.value}
                      </text>
                    </g>
                  );
                })}

                {/* Batched Medallion Specular Crescents & Primary Hairline Rings (35 elements -> 3 paths) */}
                {medallionBatches.primaryInnerRings && (
                  <path
                    d={medallionBatches.primaryInnerRings}
                    fill="none"
                    stroke={`url(#${ids.medBezel})`}
                    strokeWidth="0.65"
                    opacity="0.62"
                    pointerEvents="none"
                  />
                )}
                {medallionBatches.primaryCrescents && (
                  <path
                    d={medallionBatches.primaryCrescents}
                    fill="none"
                    stroke={isLinen ? '#FFFFFF' : '#FFF3D2'}
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity={isLinen ? '0.68' : '0.32'}
                    pointerEvents="none"
                  />
                )}
                {medallionBatches.innerCrescents && (
                  <path
                    d={medallionBatches.innerCrescents}
                    fill="none"
                    stroke={isLinen ? '#FFFFFF' : '#FFF3D2'}
                    strokeWidth="0.75"
                    strokeLinecap="round"
                    opacity={isLinen ? '0.68' : '0.32'}
                    pointerEvents="none"
                  />
                )}
              </g>
            </g>
          </g>

          <circle
            cx={CX}
            cy={CY}
            r="244"
            fill={`url(#${ids.chamberVignette})`}
            pointerEvents="none"
          />
          <circle
            cx={CX}
            cy={CY}
            r="244"
            fill="none"
            stroke="#593E18"
            strokeWidth="1.2"
            pointerEvents="none"
          />
        </svg>
        <div className="ap-orrery-bezel-specular" aria-hidden="true" />
      </div>

      {/* Hover Floating Smoked-Obsidian & Brushed-Gold Arithmetic Proof Pill (positioned cleanly outside bezel!) */}
      {hoveredNode && hoveredArcana && (
        <div
          role="status"
          aria-live="polite"
          className={proofOnTop ? 'ap-orrery-proof-pill is-top' : 'ap-orrery-proof-pill is-bottom'}
        >
          <span
            style={{
              fontFamily: 'Cinzel, Cormorant Garamond, Georgia, serif',
              fontWeight: 600,
              color: '#F6DFAB',
              letterSpacing: '0.03em',
            }}
          >
            {`${hoveredArcana.roman} ${hoveredArcana.title}`}
          </span>
          <span style={{ color: 'rgba(217, 179, 114, 0.45)' }}>|</span>
          <span
            className="ap-orrery-num"
            style={{
              color: '#D5CCB9',
              fontFamily: 'Source Sans 3, system-ui, sans-serif',
            }}
          >
            {formatCompactProof(hoveredNode.formula)}
          </span>
        </div>
      )}
    </div>
  );
}
