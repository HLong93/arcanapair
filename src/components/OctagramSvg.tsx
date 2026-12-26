import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { ROMAN_NUMERALS } from '../lib/matrix';

export type OctagramZone = 'all' | 'core' | 'karmic' | 'love_money' | 'talents' | 'purposes';
export type PlateTheme = 'linen' | 'midnight';

export interface NodeCoord {
  x: number;
  y: number;
  radius: number;
  tier: 'primary' | 'corner' | 'inner' | 'heart' | 'bridge';
}

export const PLATE_SIZE = 640;
export const PLATE_CENTER = 320;
const OUTER_R = 197;
const INNER_1_R = 150;
const INNER_2_R = 108;
const HEART_R = 56;
const SQ_OFFSET = OUTER_R * Math.SQRT1_2; // 139.30

const D2_Y = PLATE_CENTER + INNER_2_R;
const C2_X = PLATE_CENTER + INNER_2_R;

export const OCTAGRAM_COORDS: Partial<Record<NodeId, NodeCoord>> = {
  // Primary personal diamond vertices + core center
  A: { x: PLATE_CENTER - OUTER_R, y: PLATE_CENTER, radius: 19.5, tier: 'primary' },
  B: { x: PLATE_CENTER, y: PLATE_CENTER - OUTER_R, radius: 19.5, tier: 'primary' },
  C: { x: PLATE_CENTER + OUTER_R, y: PLATE_CENTER, radius: 19.5, tier: 'primary' },
  D: { x: PLATE_CENTER, y: PLATE_CENTER + OUTER_R, radius: 19.5, tier: 'primary' },
  E: { x: PLATE_CENTER, y: PLATE_CENTER, radius: 24, tier: 'primary' },

  // Ancestral square corners
  F: { x: PLATE_CENTER - SQ_OFFSET, y: PLATE_CENTER - SQ_OFFSET, radius: 16.8, tier: 'corner' },
  G: { x: PLATE_CENTER + SQ_OFFSET, y: PLATE_CENTER - SQ_OFFSET, radius: 16.8, tier: 'corner' },
  H: { x: PLATE_CENTER + SQ_OFFSET, y: PLATE_CENTER + SQ_OFFSET, radius: 16.8, tier: 'corner' },
  I: { x: PLATE_CENTER - SQ_OFFSET, y: PLATE_CENTER + SQ_OFFSET, radius: 16.8, tier: 'corner' },

  // Inner axis ring 1
  A1: { x: PLATE_CENTER - INNER_1_R, y: PLATE_CENTER, radius: 14, tier: 'inner' },
  B1: { x: PLATE_CENTER, y: PLATE_CENTER - INNER_1_R, radius: 14, tier: 'inner' },
  C1: { x: PLATE_CENTER + INNER_1_R, y: PLATE_CENTER, radius: 14, tier: 'inner' },
  D1: { x: PLATE_CENTER, y: PLATE_CENTER + INNER_1_R, radius: 14, tier: 'inner' },

  // Inner axis ring 2
  A2: { x: PLATE_CENTER - INNER_2_R, y: PLATE_CENTER, radius: 14, tier: 'inner' },
  B2: { x: PLATE_CENTER, y: PLATE_CENTER - INNER_2_R, radius: 14, tier: 'inner' },
  C2: { x: C2_X, y: PLATE_CENTER, radius: 14, tier: 'inner' },
  D2: { x: PLATE_CENTER, y: D2_Y, radius: 14, tier: 'inner' },

  // Heart nodes
  leftHeart: { x: PLATE_CENTER - HEART_R, y: PLATE_CENTER, radius: 12.6, tier: 'heart' },
  topHeart: { x: PLATE_CENTER, y: PLATE_CENTER - HEART_R, radius: 12.6, tier: 'heart' },

  // Love & Money bridge diagonal: D2 -> L -> M -> K -> C2
  L: { x: PLATE_CENTER + INNER_2_R * 0.25, y: D2_Y - INNER_2_R * 0.25, radius: 12.2, tier: 'bridge' },
  M: { x: PLATE_CENTER + INNER_2_R * 0.5, y: D2_Y - INNER_2_R * 0.5, radius: 13.6, tier: 'bridge' },
  K: { x: PLATE_CENTER + INNER_2_R * 0.75, y: D2_Y - INNER_2_R * 0.75, radius: 12.2, tier: 'bridge' },
};

const RENDERED_NODE_IDS: NodeId[] = [
  'A', 'B', 'C', 'D', 'E',
  'F', 'G', 'H', 'I',
  'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2',
  'leftHeart', 'topHeart',
  'L', 'M', 'K',
];

const KARMIC_IDS = new Set<NodeId>(['D', 'D1', 'D2']);
const BRIDGE_IDS = new Set<NodeId>(['D2', 'L', 'M', 'K', 'C2']);
const TALENT_IDS = new Set<NodeId>(['B', 'B1', 'B2']);
const CORE_IDS = new Set<NodeId>(['E', 'A', 'B', 'C', 'D']);
const PURPOSE_IDS = new Set<NodeId>(['A', 'B', 'C', 'D', 'F', 'G', 'H', 'I']);

const COMPASS_TICKS = Array.from({ length: 72 }, (_, idx) => {
  const deg = idx * 5;
  const rad = ((deg - 90) * Math.PI) / 180;
  const isCardinal = deg % 90 === 0;
  const isOctant = deg % 45 === 0;
  const isMajor = deg % 15 === 0;
  const outer = 235;
  const inner = isCardinal ? 223.5 : isOctant ? 226.5 : isMajor ? 228.5 : 231;
  return {
    deg,
    x1: Number((PLATE_CENTER + Math.cos(rad) * inner).toFixed(2)),
    y1: Number((PLATE_CENTER + Math.sin(rad) * inner).toFixed(2)),
    x2: Number((PLATE_CENTER + Math.cos(rad) * outer).toFixed(2)),
    y2: Number((PLATE_CENTER + Math.sin(rad) * outer).toFixed(2)),
    strokeWidth: isCardinal ? 1.35 : isOctant ? 1.05 : isMajor ? 0.8 : 0.6,
    opacity: isCardinal ? 0.9 : isOctant ? 0.74 : isMajor ? 0.54 : 0.34,
  };
});

// 22 Major Arcana Roman numerals in symmetrical clockwise dial cells (XXII | I straddling 12 o'clock)
// All 22 numerals follow a seamless 360-degree radial-outward horological orientation (zero 180-deg flip seams)
const ROMAN_DIAL_ENTRIES = Array.from({ length: 22 }, (_, idx) => {
  const num = idx + 1;
  const deg = ((idx + 0.5) * 360) / 22;
  const rad = ((deg - 90) * Math.PI) / 180;
  const x = Number((PLATE_CENTER + Math.cos(rad) * 246.8).toFixed(2));
  const y = Number((PLATE_CENTER + Math.sin(rad) * 246.8).toFixed(2));

  const sepDeg = (idx * 360) / 22;
  const sepRad = ((sepDeg - 90) * Math.PI) / 180;
  const sepX1 = Number((PLATE_CENTER + Math.cos(sepRad) * 235).toFixed(2));
  const sepY1 = Number((PLATE_CENTER + Math.sin(sepRad) * 235).toFixed(2));
  const sepX2 = Number((PLATE_CENTER + Math.cos(sepRad) * 258).toFixed(2));
  const sepY2 = Number((PLATE_CENTER + Math.sin(sepRad) * 258).toFixed(2));

  return {
    num,
    roman: ROMAN_NUMERALS[num],
    x,
    y,
    sepX1,
    sepY1,
    sepX2,
    sepY2,
    rotation: Number(deg.toFixed(2)),
  };
});

// 16-ray engraved compass rose filigree behind center medallion E
const FILIGREE_RAYS = Array.from({ length: 16 }, (_, idx) => {
  const deg = idx * 22.5;
  const rad = ((deg - 90) * Math.PI) / 180;
  const isCardinal = deg % 90 === 0;
  const isOctant = deg % 45 === 0;
  const inner = 31;
  const outer = isCardinal ? 95 : isOctant ? 81 : 64;
  return {
    deg,
    x1: Number((PLATE_CENTER + Math.cos(rad) * inner).toFixed(2)),
    y1: Number((PLATE_CENTER + Math.sin(rad) * inner).toFixed(2)),
    x2: Number((PLATE_CENTER + Math.cos(rad) * outer).toFixed(2)),
    y2: Number((PLATE_CENTER + Math.sin(rad) * outer).toFixed(2)),
    width: isOctant ? 0.82 : 0.55,
  };
});

function getHighlightSet(targetId: NodeId | null, chart: MatrixChart): {
  nodes: Set<NodeId>;
  edges: Array<[NodeId, NodeId]>;
} {
  const nodes = new Set<NodeId>();
  const edges: Array<[NodeId, NodeId]> = [];
  if (!targetId) return { nodes, edges };

  const targetNode = chart.nodes[targetId];
  const coord = OCTAGRAM_COORDS[targetId];

  if (coord) {
    nodes.add(targetId);
    for (const parent of targetNode?.parents ?? []) {
      if (OCTAGRAM_COORDS[parent]) {
        nodes.add(parent);
        edges.push([parent, targetId]);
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

function isNodeInZone(nodeId: NodeId, zone: OctagramZone): boolean {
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
  }
}

export interface OctagramSvgProps {
  chart: MatrixChart;
  selectedNodeId?: NodeId | null;
  activeZone?: OctagramZone;
  plateTheme?: PlateTheme;
  onSelectNode?: (id: NodeId) => void;
  onHoverNode?: (id: NodeId | null) => void;
  interactive?: boolean;
  compact?: boolean;
  revealKey?: string | number;
  pairUnsealBurst?: boolean;
  className?: string;
}

export function OctagramSvg({
  chart,
  selectedNodeId = null,
  activeZone = 'all',
  plateTheme = 'linen',
  onSelectNode,
  onHoverNode,
  interactive = true,
  compact = false,
  revealKey,
  pairUnsealBurst = false,
  className,
}: OctagramSvgProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<NodeId | null>(null);
  const [revealPhase, setRevealPhase] = useState<0 | 1 | 2>(0);
  const [unsealActive, setUnsealActive] = useState<boolean>(false);
  const prevRevealKeyRef = useRef<string | number | undefined>(revealKey);
  const revealCountRef = useRef(0);

  const uid = useId().replace(/:/g, '');
  const c = OCTAGRAM_COORDS;
  const isCompat = chart.kind === 'compatibility';
  const isMidnight = plateTheme === 'midnight';
  const allowMotion = interactive && !compact;

  // Trigger smooth 520ms copperplate ink-etching reveal ONLY when revealKey changes after initial paint
  useEffect(() => {
    if (!allowMotion) {
      prevRevealKeyRef.current = revealKey;
      setRevealPhase(0);
      return;
    }
    if (revealKey === undefined || revealKey === prevRevealKeyRef.current) {
      prevRevealKeyRef.current = revealKey;
      return;
    }
    prevRevealKeyRef.current = revealKey;
    revealCountRef.current += 1;
    setRevealPhase(revealCountRef.current % 2 === 1 ? 1 : 2);

    const timer = window.setTimeout(() => {
      setRevealPhase(0);
    }, 760);

    return () => window.clearTimeout(timer);
  }, [revealKey, allowMotion]);

  // Trigger dignified 850ms Dual-Orbit Convergence when Partner B unseals their merged Pair Matrix
  useEffect(() => {
    if (!allowMotion || !pairUnsealBurst || !isCompat) {
      setUnsealActive(false);
      return;
    }
    setUnsealActive(true);
    const timer = window.setTimeout(() => {
      setUnsealActive(false);
    }, 940);
    return () => window.clearTimeout(timer);
  }, [pairUnsealBurst, isCompat, allowMotion]);

  const activeTraceId = hoveredNodeId ?? selectedNodeId;
  const highlight = getHighlightSet(activeTraceId, chart);
  const zoneActive = activeZone !== 'all';

  const ids = {
    bg: `ap-plate-bg-${uid}`,
    glowBg: `ap-plate-lantern-${uid}`,
    copper: `ap-copper-grad-${uid}`,
    brass: `ap-brass-grad-${uid}`,
    claspGrad: `ap-clasp-grad-${uid}`,
    sage: `ap-sage-grad-${uid}`,
    heartEnamel: `ap-heart-enamel-${uid}`,
    coinEnamel: `ap-coin-enamel-${uid}`,
    medallion: `ap-medallion-grad-${uid}`,
    medallionPrimary: `ap-medallion-pri-${uid}`,
    medallionShadow: `ap-medallion-shd-${uid}`,
    claspShadow: `ap-clasp-shd-${uid}`,
    pathGlow: `ap-path-glow-${uid}`,
  };

  const palette = isMidnight
    ? {
        bgInner: '#1C322B',
        bgMid: '#12211D',
        bgOuter: '#0A1311',
        borderOuter: '#9A743B',
        borderInner: '#D4AF72',
        claspHi: '#F6E2B8',
        claspMid: '#CFA766',
        claspLo: '#7D5C2B',
        claspEdge: '#4B3414',
        caption: '#B8B0A2',
        roman: '#DEC086',
        tick: '#C9A86B',
        ringOuter: '#A78449',
        ringInner: '#365148',
        axisLine: '#425E54',
        ancestral: '#8D9C94',
        diamond: '#D4AF72',
        filigree: '#D4AF72',
        copperA: '#F7B090',
        copperB: '#E2714B',
        copperC: '#A94121',
        copperCasing: '#542112',
        copperSolid: '#E2714B',
        brassA: '#F5E1B5',
        brassB: '#D4AF72',
        brassC: '#8E6932',
        brassSolid: '#D4AF72',
        sageA: '#8BE0C5',
        sageB: '#5DB399',
        sageC: '#2D6E5B',
        sageCasing: '#13362C',
        sageSolid: '#5DB399',
        medFillTop: '#1F342E',
        medFillBot: '#0E1916',
        medPriTop: '#274139',
        medPriBot: '#101E1A',
        medDimFill: '#101C19',
        medStrokeDefault: '#7B9087',
        medStrokePrimary: '#D4AF72',
        medStrokeCorner: '#98A8A0',
        medText: '#F5F0E6',
        selectedFill: '#D4AF72',
        selectedStroke: '#F5E1B5',
        selectedText: '#0C1412',
        parentFill: '#2A2318',
        parentStroke: '#E2714B',
        hoverFill: '#243A33',
        shadowColor: '#000000',
        shadowOpacity: 0.56,
      }
    : {
        bgInner: '#FCF9F3',
        bgMid: '#F6F0E4',
        bgOuter: '#EBE1CE',
        borderOuter: '#B2A289',
        borderInner: '#211D1A',
        claspHi: '#EAD09B',
        claspMid: '#B98E4B',
        claspLo: '#775626',
        claspEdge: '#4F3716',
        caption: '#514A43',
        roman: '#5C4A32',
        tick: '#645A4E',
        ringOuter: '#A79579',
        ringInner: '#D6CBB8',
        axisLine: '#B9AA92',
        ancestral: '#585148',
        diamond: '#181614',
        filigree: '#9B7740',
        copperA: '#DE7F58',
        copperB: '#A83E1E',
        copperC: '#6B2411',
        copperCasing: '#531E10',
        copperSolid: '#A83E1E',
        brassA: '#D5AE6B',
        brassB: '#9E7639',
        brassC: '#6B4C1D',
        brassSolid: '#8C6832',
        sageA: '#3B7866',
        sageB: '#204A3F',
        sageC: '#133129',
        sageCasing: '#112922',
        sageSolid: '#204A3F',
        medFillTop: '#FFFDF9',
        medFillBot: '#F2E9D8',
        medPriTop: '#FFFDF9',
        medPriBot: '#EFE5D1',
        medDimFill: '#F5EEE1',
        medStrokeDefault: '#665D53',
        medStrokePrimary: '#181614',
        medStrokeCorner: '#514A43',
        medText: '#181614',
        selectedFill: '#A83E1E',
        selectedStroke: '#6D2411',
        selectedText: '#FBF8F1',
        parentFill: '#F6E7DC',
        parentStroke: '#A83E1E',
        hoverFill: '#FBF4E7',
        shadowColor: '#181614',
        shadowOpacity: 0.14,
      };

  const cornerClaspTransforms: ReadonlyArray<string> = [
    'translate(0, 0)',
    'translate(640, 0) scale(-1, 1)',
    'translate(0, 640) scale(1, -1)',
    'translate(640, 640) scale(-1, -1)',
  ];

  // Zone opacity orchestration
  const baseGeomOpacity = zoneActive ? 0.25 : 1;
  const coreAxisOpacity = !zoneActive
    ? 0.92
    : activeZone === 'core' || activeZone === 'purposes'
      ? 1
      : 0.24;
  const diagAxisOpacity = !zoneActive
    ? 0.78
    : activeZone === 'purposes'
      ? 1
      : 0.22;
  const ancestralOpacity = !zoneActive
    ? 0.9
    : activeZone === 'purposes'
      ? 1
      : 0.24;
  const diamondOpacity = !zoneActive
    ? 1
    : activeZone === 'core' || activeZone === 'purposes'
      ? 1
      : 0.28;
  const karmicOpacity = !zoneActive
    ? 1
    : activeZone === 'karmic'
      ? 1
      : 0.24;
  const bridgeOpacity = !zoneActive
    ? 1
    : activeZone === 'love_money'
      ? 1
      : 0.24;
  const talentOpacity = !zoneActive
    ? 0.9
    : activeZone === 'talents'
      ? 1
      : 0.24;

  const handleEnter = (nodeId: NodeId) => {
    if (!interactive) return;
    setHoveredNodeId(nodeId);
    onHoverNode?.(nodeId);
  };

  const handleLeave = () => {
    if (!interactive) return;
    setHoveredNodeId(null);
    onHoverNode?.(null);
  };

  const handleKeyDown = (event: KeyboardEvent, nodeId: NodeId) => {
    if (!interactive || !onSelectNode) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(nodeId);
    }
  };

  const numeralStyle = {
    fontVariantNumeric: 'lining-nums tabular-nums',
    fontFeatureSettings: '"lnum" 1, "tnum" 1',
  } as const;

  const svgClasses = [
    'ap-plate-svg',
    allowMotion ? 'ap-plate-living' : 'ap-plate-static',
    revealPhase === 1 ? 'ap-plate-reveal-a' : revealPhase === 2 ? 'ap-plate-reveal-b' : '',
    unsealActive ? 'ap-plate-unseal-burst' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 640 640"
      className={svgClasses}
      data-plate-theme={plateTheme}
      role="img"
      aria-label={
        isCompat
          ? `Compatibility Destiny Matrix octagram plate for ${chart.label}. Shared center arcana ${chart.nodes.E.value}.`
          : `Destiny Matrix octagram plate for ${chart.label}. Core arcana ${chart.nodes.E.value}, karmic tail ${chart.karmicTail.key}.`
      }
    >
      <defs>
        <style>{`
          .ap-plate-layer {
            transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .ap-plate-node {
            transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1);
            outline: none;
          }
          .ap-plate-node[role="button"] {
            cursor: pointer;
          }
          .ap-plate-node:focus-visible .ap-node-focus-halo {
            opacity: 0.95;
          }
          .ap-plate-living .ap-lantern-glow {
            animation: apLanternBreath 10s ease-in-out infinite;
          }
          .ap-plate-living .ap-plate-flow-dash {
            stroke-dasharray: 5 7;
            animation: apPlateFlow 2.3s linear infinite;
          }

          /* Copperplate ink-etching reveal (alternating A/B keyframes avoid DOM remounts) */
          .ap-plate-reveal-a .ap-etch-diamond {
            stroke-dasharray: 100;
            animation: apEtchDrawA 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ap-plate-reveal-b .ap-etch-diamond {
            stroke-dasharray: 100;
            animation: apEtchDrawB 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ap-plate-reveal-a .ap-etch-ancestral {
            animation: apEtchDashA 520ms cubic-bezier(0.22, 1, 0.36, 1) 45ms both;
          }
          .ap-plate-reveal-b .ap-etch-ancestral {
            animation: apEtchDashB 520ms cubic-bezier(0.22, 1, 0.36, 1) 45ms both;
          }
          .ap-plate-reveal-a .ap-etch-channel {
            stroke-dasharray: 100;
            animation: apEtchDrawA 360ms cubic-bezier(0.22, 1, 0.36, 1) 210ms both;
          }
          .ap-plate-reveal-b .ap-etch-channel {
            stroke-dasharray: 100;
            animation: apEtchDrawB 360ms cubic-bezier(0.22, 1, 0.36, 1) 210ms both;
          }
          .ap-plate-reveal-a .ap-settle-cardinal {
            animation: apNodeSettleA 320ms cubic-bezier(0.22, 1, 0.36, 1) 110ms both;
          }
          .ap-plate-reveal-b .ap-settle-cardinal {
            animation: apNodeSettleB 320ms cubic-bezier(0.22, 1, 0.36, 1) 110ms both;
          }
          .ap-plate-reveal-a .ap-settle-center {
            animation: apNodeSettleA 340ms cubic-bezier(0.22, 1, 0.36, 1) 200ms both;
          }
          .ap-plate-reveal-b .ap-settle-center {
            animation: apNodeSettleB 340ms cubic-bezier(0.22, 1, 0.36, 1) 200ms both;
          }
          .ap-plate-reveal-a .ap-settle-pathway {
            animation: apNodeSettleA 320ms cubic-bezier(0.22, 1, 0.36, 1) 260ms both;
          }
          .ap-plate-reveal-b .ap-settle-pathway {
            animation: apNodeSettleB 320ms cubic-bezier(0.22, 1, 0.36, 1) 260ms both;
          }

          /* Partner B Dual-Orbit Convergence (850ms watchmaker lock-in) */
          .ap-plate-unseal-burst .ap-orbit-converge-neg {
            transform-origin: 320px 320px;
            animation: apOrbitConvergeNeg 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ap-plate-unseal-burst .ap-orbit-converge-pos {
            transform-origin: 320px 320px;
            animation: apOrbitConvergePos 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ap-plate-unseal-burst .ap-unseal-halo {
            transform-origin: 320px 320px;
            animation: apUnsealHalo 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }

          @keyframes apLanternBreath {
            0%, 100% { opacity: 0.86; }
            50% { opacity: 1; }
          }
          @keyframes apPlateFlow {
            from { stroke-dashoffset: 24; }
            to { stroke-dashoffset: 0; }
          }
          @keyframes apEtchDrawA {
            0% { stroke-dashoffset: 100; opacity: 0.28; }
            100% { stroke-dashoffset: 0; opacity: 1; }
          }
          @keyframes apEtchDrawB {
            0% { stroke-dashoffset: 100; opacity: 0.28; }
            100% { stroke-dashoffset: 0; opacity: 1; }
          }
          @keyframes apEtchDashA {
            0% { stroke-dashoffset: 34; opacity: 0.25; }
            100% { stroke-dashoffset: 0; opacity: 1; }
          }
          @keyframes apEtchDashB {
            0% { stroke-dashoffset: 34; opacity: 0.25; }
            100% { stroke-dashoffset: 0; opacity: 1; }
          }
          @keyframes apNodeSettleA {
            0% { opacity: 0.45; }
            100% { opacity: 1; }
          }
          @keyframes apNodeSettleB {
            0% { opacity: 0.45; }
            100% { opacity: 1; }
          }
          @keyframes apOrbitConvergeNeg {
            0% { transform: rotate(-18deg) scale(1.06); opacity: 0.22; }
            100% { transform: rotate(0deg) scale(1); opacity: 1; }
          }
          @keyframes apOrbitConvergePos {
            0% { transform: rotate(18deg) scale(1.06); opacity: 0.22; }
            100% { transform: rotate(0deg) scale(1); opacity: 1; }
          }
          @keyframes apUnsealHalo {
            0% { transform: scale(0.78); opacity: 0; }
            38% { transform: scale(1.16); opacity: 0.88; }
            100% { transform: scale(1.02); opacity: 0; }
          }

          @media (prefers-reduced-motion: reduce), print {
            .ap-plate-layer,
            .ap-plate-node {
              transition: none !important;
            }
            .ap-lantern-glow,
            .ap-plate-flow-dash,
            .ap-etch-diamond,
            .ap-etch-ancestral,
            .ap-etch-channel,
            .ap-settle-cardinal,
            .ap-settle-center,
            .ap-settle-pathway,
            .ap-orbit-converge-neg,
            .ap-orbit-converge-pos,
            .ap-unseal-halo {
              animation: none !important;
            }
            .ap-lantern-glow {
              opacity: 1 !important;
            }
            .ap-unseal-halo {
              opacity: 0 !important;
            }
          }
        `}</style>

        <radialGradient id={ids.bg} cx="50%" cy="46%" r="68%">
          <stop offset="0%" stopColor={palette.bgInner} />
          <stop offset="62%" stopColor={palette.bgMid} />
          <stop offset="100%" stopColor={palette.bgOuter} />
        </radialGradient>

        <radialGradient id={ids.glowBg} cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor={isMidnight ? '#E5C384' : '#C89B54'} stopOpacity={isMidnight ? 0.24 : 0.08} />
          <stop offset="34%" stopColor={isMidnight ? '#C49A52' : '#C89B54'} stopOpacity={isMidnight ? 0.11 : 0.035} />
          <stop offset="68%" stopColor={isMidnight ? '#1D372E' : '#C89B54'} stopOpacity={isMidnight ? 0.16 : 0.01} />
          <stop offset="100%" stopColor={isMidnight ? '#0A1311' : '#EBE1CE'} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={ids.copper} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.copperC} />
          <stop offset="48%" stopColor={palette.copperB} />
          <stop offset="100%" stopColor={palette.copperA} />
        </linearGradient>

        <linearGradient id={ids.brass} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.brassA} />
          <stop offset="52%" stopColor={palette.brassB} />
          <stop offset="100%" stopColor={palette.brassC} />
        </linearGradient>

        <linearGradient id={ids.claspGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.claspHi} />
          <stop offset="48%" stopColor={palette.claspMid} />
          <stop offset="100%" stopColor={palette.claspLo} />
        </linearGradient>

        <linearGradient id={ids.sage} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.sageA} />
          <stop offset="50%" stopColor={palette.sageB} />
          <stop offset="100%" stopColor={palette.sageC} />
        </linearGradient>

        <radialGradient id={ids.heartEnamel} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#E6835D" />
          <stop offset="55%" stopColor="#B24121" />
          <stop offset="100%" stopColor="#6D220F" />
        </radialGradient>

        <radialGradient id={ids.coinEnamel} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#3B7A67" />
          <stop offset="58%" stopColor="#1F4A3E" />
          <stop offset="100%" stopColor="#102922" />
        </radialGradient>

        <radialGradient id={ids.medallion} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={palette.medFillTop} />
          <stop offset="100%" stopColor={palette.medFillBot} />
        </radialGradient>

        <radialGradient id={ids.medallionPrimary} cx="35%" cy="28%" r="74%">
          <stop offset="0%" stopColor={palette.medPriTop} />
          <stop offset="100%" stopColor={palette.medPriBot} />
        </radialGradient>

        <filter id={ids.medallionShadow} x="-22%" y="-22%" width="144%" height="148%">
          <feDropShadow
            dx="0"
            dy={isMidnight ? 1.8 : 1.1}
            stdDeviation={isMidnight ? 2.1 : 1.1}
            floodColor={palette.shadowColor}
            floodOpacity={palette.shadowOpacity}
          />
        </filter>

        <filter id={ids.claspShadow} x="-15%" y="-15%" width="135%" height="135%">
          <feDropShadow dx="1.2" dy="1.6" stdDeviation="1.4" floodColor="#181209" floodOpacity={isMidnight ? 0.55 : 0.25} />
        </filter>

        <filter id={ids.pathGlow} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation={isMidnight ? 3.2 : 2.1} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Hand-pressed plate surface & warm living lantern vignette */}
      <rect x="0" y="0" width="640" height="640" fill={`url(#${ids.bg})`} />
      <circle cx="320" cy="320" r="275" fill={`url(#${ids.glowBg})`} className="ap-lantern-glow" />

      {/* Outer double-ruled engraving frame */}
      <rect x="13" y="13" width="614" height="614" fill="none" stroke={palette.borderOuter} strokeWidth="1.05" />
      <rect x="20" y="20" width="600" height="600" fill="none" stroke={palette.borderInner} strokeWidth="0.9" opacity={isMidnight ? 0.85 : 0.9} />

      {/* Four sculpted 3D cast antique-brass corner clasps */}
      {cornerClaspTransforms.map((tx, idx) => (
        <g key={idx} transform={tx} filter={`url(#${ids.claspShadow})`}>
          <path
            d="M 2,2 L 46,2 L 38,11 L 11,11 L 11,38 L 2,46 Z"
            fill={`url(#${ids.claspGrad})`}
            stroke={palette.claspEdge}
            strokeWidth="0.9"
            strokeLinejoin="miter"
          />
          <path
            d="M 11,11 L 30,11 L 11,30 Z"
            fill={`url(#${ids.claspGrad})`}
            stroke={palette.claspEdge}
            strokeWidth="0.7"
            opacity="0.9"
          />
          <path
            d="M 4.2,41 L 4.2,4.2 L 41,4.2"
            fill="none"
            stroke="#FFF4D8"
            strokeWidth="1.05"
            strokeOpacity="0.62"
          />
          <circle cx="15.5" cy="15.5" r="2.2" fill={palette.claspHi} stroke={palette.claspEdge} strokeWidth="0.7" />
        </g>
      ))}

      {/* Plate corner titles */}
      <text
        x="48"
        y="40"
        fill={palette.caption}
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="13.2"
      >
        {isCompat ? 'Pair matrix plate' : 'Personal matrix plate'}
      </text>
      <text
        x="592"
        y="40"
        textAnchor="end"
        fill={palette.caption}
        fontFamily="Source Sans 3, system-ui, sans-serif"
        fontSize="11.2"
        style={numeralStyle}
      >
        Rule v1.0
      </text>

      {/* Outer horological chapter ring, 22 radial dividers & 72-tick compass */}
      <g className="ap-plate-layer" opacity={zoneActive && activeZone !== 'purposes' ? 0.46 : 1}>
        {!compact && (
          <>
            <circle
              cx="320"
              cy="320"
              r="258"
              fill="none"
              stroke={`url(#${ids.brass})`}
              strokeWidth="1.2"
              opacity={isMidnight ? 0.85 : 0.78}
            />
            <circle
              cx="320"
              cy="320"
              r="255"
              fill="none"
              stroke={palette.ringOuter}
              strokeWidth="0.5"
              opacity="0.5"
            />
          </>
        )}
        <circle cx="320" cy="320" r="235" fill="none" stroke={`url(#${ids.brass})`} strokeWidth="1.05" opacity={isMidnight ? 0.8 : 0.72} />
        <circle cx="320" cy="320" r="226" fill="none" stroke={palette.ringInner} strokeWidth="0.75" />

        {/* 72 precision degree ticks */}
        {COMPASS_TICKS.map((t) => (
          <line
            key={t.deg}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={palette.tick}
            strokeWidth={t.strokeWidth}
            opacity={t.opacity}
          />
        ))}

        {/* 22 Roman numeral dial cells (I-XXII) with radial chapter-ring dividers */}
        {!compact &&
          ROMAN_DIAL_ENTRIES.map((item) => (
            <g key={item.num}>
              <line
                x1={item.sepX1}
                y1={item.sepY1}
                x2={item.sepX2}
                y2={item.sepY2}
                stroke={palette.ringOuter}
                strokeWidth="0.7"
                opacity={isMidnight ? 0.56 : 0.52}
              />
              <text
                x={item.x}
                y={item.y}
                textAnchor="middle"
                dominantBaseline="central"
                transform={`rotate(${item.rotation} ${item.x} ${item.y})`}
                fill={palette.roman}
                fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                fontWeight="600"
                fontSize="9.6"
                opacity={isMidnight ? 0.86 : 0.82}
              >
                {item.roman}
              </text>
            </g>
          ))}
      </g>

      {/* Engraved 16-ray astronomical compass filigree behind center medallion E */}
      <g
        className="ap-plate-layer"
        opacity={activeZone === 'core' ? (isMidnight ? 0.44 : 0.34) : baseGeomOpacity * (isMidnight ? 0.24 : 0.17)}
        stroke={palette.filigree}
        fill="none"
      >
        <circle cx="320" cy="320" r="65" strokeWidth="0.65" strokeDasharray="1.8 3.2" />
        <circle cx="320" cy="320" r="95" strokeWidth="0.6" />
        {FILIGREE_RAYS.map((ray) => (
          <line
            key={ray.deg}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            strokeWidth={ray.width}
          />
        ))}
      </g>

      {/* Partner B Unseal Burst warm golden center halo */}
      {unsealActive && isCompat && (
        <g className="ap-unseal-halo" fill="none" filter={`url(#${ids.pathGlow})`}>
          <circle cx="320" cy="320" r="56" stroke={`url(#${ids.brass})`} strokeWidth="2.4" />
          <circle cx="320" cy="320" r="80" stroke={`url(#${ids.copper})`} strokeWidth="1.2" strokeDasharray="3 4" />
        </g>
      )}

      {/* Compatibility mode crossed luminous dual-orbit ellipses around E */}
      {isCompat && (
        <g
          className="ap-plate-layer"
          fill="none"
          opacity={zoneActive && activeZone !== 'core' ? 0.3 : isMidnight ? 0.86 : 0.68}
          filter={isMidnight ? `url(#${ids.pathGlow})` : undefined}
        >
          <g className="ap-orbit-converge-neg">
            <g transform="rotate(-38 320 320)">
              <ellipse
                cx="320"
                cy="320"
                rx="102"
                ry="56"
                stroke={`url(#${ids.copper})`}
                strokeWidth={isMidnight ? 1.85 : 1.35}
              />
              <ellipse
                cx="320"
                cy="320"
                rx="96"
                ry="50"
                stroke={`url(#${ids.copper})`}
                strokeWidth="0.65"
                strokeDasharray="2.5 3.5"
                opacity="0.62"
              />
            </g>
          </g>
          <g className="ap-orbit-converge-pos">
            <g transform="rotate(38 320 320)">
              <ellipse
                cx="320"
                cy="320"
                rx="102"
                ry="56"
                stroke={`url(#${ids.sage})`}
                strokeWidth={isMidnight ? 1.85 : 1.35}
              />
              <ellipse
                cx="320"
                cy="320"
                rx="96"
                ry="50"
                stroke={`url(#${ids.sage})`}
                strokeWidth="0.65"
                strokeDasharray="2.5 3.5"
                opacity="0.62"
              />
            </g>
          </g>
        </g>
      )}

      {/* Inner harmonic ring joining A2-B2-C2-D2 */}
      <circle
        className="ap-plate-layer"
        cx="320"
        cy="320"
        r={INNER_2_R}
        fill="none"
        stroke={palette.ringInner}
        strokeWidth="0.8"
        strokeDasharray="2.2 4"
        opacity={baseGeomOpacity}
      />

      {/* Primary orthogonal cross (Sky B-D, Earth A-C) */}
      <g
        className="ap-plate-layer"
        opacity={coreAxisOpacity}
        stroke={activeZone === 'purposes' || activeZone === 'core' ? `url(#${ids.brass})` : palette.axisLine}
        strokeWidth={activeZone === 'purposes' || activeZone === 'core' ? 1.8 : 1}
        filter={activeZone === 'purposes' || activeZone === 'core' ? `url(#${ids.pathGlow})` : undefined}
      >
        <line x1={c.A!.x} y1={c.A!.y} x2={c.C!.x} y2={c.C!.y} />
        <line x1={c.B!.x} y1={c.B!.y} x2={c.D!.x} y2={c.D!.y} />
      </g>

      {/* Ancestral diagonals (Male F-H, Female G-I) */}
      <g
        className="ap-plate-layer"
        opacity={diagAxisOpacity}
        stroke={activeZone === 'purposes' ? `url(#${ids.brass})` : palette.axisLine}
        strokeWidth={activeZone === 'purposes' ? 1.65 : 0.95}
        strokeDasharray={activeZone === 'purposes' ? '6 3.5' : '3 4'}
        filter={activeZone === 'purposes' ? `url(#${ids.pathGlow})` : undefined}
      >
        <line x1={c.F!.x} y1={c.F!.y} x2={c.H!.x} y2={c.H!.y} />
        <line x1={c.G!.x} y1={c.G!.y} x2={c.I!.x} y2={c.I!.y} />
      </g>

      {/* Ancestral Square (F-G-H-I) */}
      <polygon
        className="ap-plate-layer ap-etch-ancestral"
        points={`${c.F!.x},${c.F!.y} ${c.G!.x},${c.G!.y} ${c.H!.x},${c.H!.y} ${c.I!.x},${c.I!.y}`}
        fill="none"
        stroke={activeZone === 'purposes' ? `url(#${ids.brass})` : palette.ancestral}
        strokeWidth={activeZone === 'purposes' ? 1.55 : 1.05}
        strokeDasharray="5 3.5"
        opacity={ancestralOpacity}
      />

      {/* Personal Diamond (A-B-C-D) with copperplate stroke-dashoffset reveal */}
      <g className="ap-plate-layer" opacity={diamondOpacity}>
        <polygon
          className="ap-etch-diamond"
          pathLength={100}
          points={`${c.A!.x},${c.A!.y} ${c.B!.x},${c.B!.y} ${c.C!.x},${c.C!.y} ${c.D!.x},${c.D!.y}`}
          fill="none"
          stroke={palette.diamond}
          strokeWidth={isMidnight ? 1.65 : 1.8}
        />
        <polygon
          className="ap-etch-diamond"
          pathLength={100}
          points={`${c.A!.x + 6},${c.A!.y} ${c.B!.x},${c.B!.y + 6} ${c.C!.x - 6},${c.C!.y} ${c.D!.x},${c.D!.y - 6}`}
          fill="none"
          stroke={`url(#${ids.brass})`}
          strokeWidth="0.7"
          opacity={isMidnight ? 0.62 : 0.5}
        />
      </g>

      {/* Core Energy halo when activeZone === 'core' */}
      {activeZone === 'core' && (
        <g fill="none" filter={`url(#${ids.pathGlow})`}>
          <circle cx="320" cy="320" r="38" stroke={`url(#${ids.brass})`} strokeWidth="1.6" opacity="0.9" />
          <circle cx="320" cy="320" r="46" stroke={`url(#${ids.copper})`} strokeWidth="0.95" strokeDasharray="2.5 3.5" opacity="0.76" />
        </g>
      )}

      {/* Talents Spire (B - B1 - B2) inlaid antique brass channel */}
      <g className="ap-plate-layer" opacity={talentOpacity}>
        <line
          x1={c.B!.x}
          y1={c.B!.y}
          x2={c.B2!.x}
          y2={c.B2!.y}
          stroke={palette.claspEdge}
          strokeWidth={activeZone === 'talents' ? 5.2 : 3.8}
          strokeLinecap="round"
          opacity="0.52"
        />
        <line
          className="ap-etch-channel"
          pathLength={100}
          x1={c.B!.x}
          y1={c.B!.y}
          x2={c.B2!.x}
          y2={c.B2!.y}
          stroke={`url(#${ids.brass})`}
          strokeWidth={activeZone === 'talents' ? 3.2 : 2.2}
          strokeLinecap="round"
          filter={activeZone === 'talents' ? `url(#${ids.pathGlow})` : undefined}
        />
        {activeZone === 'talents' && (
          <line
            x1={c.B!.x}
            y1={c.B!.y}
            x2={c.B2!.x}
            y2={c.B2!.y}
            stroke="#FFF4D8"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="ap-plate-flow-dash"
          />
        )}
      </g>

      {/* Karmic Tail Pathway (D2 - D1 - D) inlaid lacquered sage-enamel channel */}
      <g className="ap-plate-layer" opacity={karmicOpacity}>
        <line
          className="ap-etch-channel"
          pathLength={100}
          x1={c.D2!.x}
          y1={c.D2!.y}
          x2={c.D!.x}
          y2={c.D!.y}
          stroke={palette.sageCasing}
          strokeWidth={activeZone === 'karmic' ? 6.4 : 5}
          strokeLinecap="round"
          opacity="0.78"
        />
        <line
          className="ap-etch-channel"
          pathLength={100}
          x1={c.D2!.x}
          y1={c.D2!.y}
          x2={c.D!.x}
          y2={c.D!.y}
          stroke={`url(#${ids.sage})`}
          strokeWidth={activeZone === 'karmic' ? 3.8 : 3}
          strokeLinecap="round"
          filter={activeZone === 'karmic' || isMidnight ? `url(#${ids.pathGlow})` : undefined}
        />
        <line
          x1={c.D2!.x}
          y1={c.D2!.y}
          x2={c.D!.x}
          y2={c.D!.y}
          stroke={isMidnight ? '#A4EDD6' : '#7CB8A6'}
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.58"
        />
        {activeZone === 'karmic' && (
          <>
            <line
              x1={c.D2!.x}
              y1={c.D2!.y}
              x2={c.D!.x}
              y2={c.D!.y}
              stroke="#C9F7E9"
              strokeWidth="1.35"
              strokeLinecap="round"
              className="ap-plate-flow-dash"
            />
            <circle
              cx={c.D!.x}
              cy={c.D!.y}
              r={c.D!.radius + 8}
              fill="none"
              stroke={palette.sageSolid}
              strokeWidth="1.25"
              strokeDasharray="2.5 3"
              opacity="0.86"
            />
          </>
        )}
      </g>

      {/* Love & Money Bridge (D2 - L - M - K - C2) inlaid lacquered copper-enamel channel */}
      <g className="ap-plate-layer" opacity={bridgeOpacity}>
        <line
          className="ap-etch-channel"
          pathLength={100}
          x1={c.D2!.x}
          y1={c.D2!.y}
          x2={c.C2!.x}
          y2={c.C2!.y}
          stroke={palette.copperCasing}
          strokeWidth={activeZone === 'love_money' ? 6.2 : 4.8}
          strokeLinecap="round"
          opacity="0.78"
        />
        <line
          className="ap-etch-channel"
          pathLength={100}
          x1={c.D2!.x}
          y1={c.D2!.y}
          x2={c.C2!.x}
          y2={c.C2!.y}
          stroke={`url(#${ids.copper})`}
          strokeWidth={activeZone === 'love_money' ? 3.8 : 2.8}
          strokeLinecap="round"
          filter={activeZone === 'love_money' || isMidnight ? `url(#${ids.pathGlow})` : undefined}
        />
        <line
          x1={c.D2!.x}
          y1={c.D2!.y}
          x2={c.C2!.x}
          y2={c.C2!.y}
          stroke="#FCD7C2"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.55"
        />
        {activeZone === 'love_money' && (
          <line
            x1={c.D2!.x}
            y1={c.D2!.y}
            x2={c.C2!.x}
            y2={c.C2!.y}
            stroke="#FFE6D4"
            strokeWidth="1.35"
            strokeLinecap="round"
            className="ap-plate-flow-dash"
          />
        )}

        {/* Sculpted enamel & brass Heart (near L) and stacked Gold Coins (near K) medallions */}
        <g
          className="ap-settle-pathway"
          filter={activeZone === 'love_money' ? `url(#${ids.pathGlow})` : `url(#${ids.medallionShadow})`}
        >
          <g transform={`translate(${c.L!.x + 22}, ${c.L!.y + 22})`}>
            <circle cx="0" cy="0" r="10.2" fill={`url(#${ids.brass})`} stroke={palette.claspEdge} strokeWidth="0.65" />
            <circle cx="0" cy="0" r="8.1" fill={`url(#${ids.heartEnamel})`} />
            <path
              transform="scale(0.84)"
              fill="#F7DFB3"
              d="M0 3.7C-2.8 1.3 -5.1 -0.8 -5.1 -2.8C-5.1 -4.4 -3.8 -5.5 -2.2 -5.5C-1.2 -5.5 -0.4 -4.9 0 -4.1C0.4 -4.9 1.2 -5.5 2.2 -5.5C3.8 -5.5 5.1 -4.4 5.1 -2.8C5.1 -0.8 2.8 1.3 0 3.7Z"
            />
          </g>
          <g transform={`translate(${c.K!.x + 22}, ${c.K!.y + 22})`}>
            <circle cx="0" cy="0" r="10.2" fill={`url(#${ids.brass})`} stroke={palette.claspEdge} strokeWidth="0.65" />
            <circle cx="0" cy="0" r="8.2" fill={`url(#${ids.coinEnamel})`} />
            <path d="M -4.2,2.1 L -4.2,3.6 A 4.2,1.65 0 0,0 4.2,3.6 L 4.2,2.1 Z" fill="#C79647" stroke="#5A3C12" strokeWidth="0.45" />
            <ellipse cx="0" cy="2.1" rx="4.2" ry="1.65" fill="#F2D49B" stroke="#5A3C12" strokeWidth="0.45" />
            <path d="M -3.9,0.0 L -3.9,1.45 A 4.2,1.65 0 0,0 4.5,1.45 L 4.5,0.0 Z" fill="#D0A050" stroke="#5A3C12" strokeWidth="0.45" />
            <ellipse cx="0.3" cy="0.0" rx="4.2" ry="1.65" fill="#F6DCAA" stroke="#5A3C12" strokeWidth="0.45" />
            <path d="M -4.3,-2.3 L -4.3,-0.85 A 4.2,1.65 0 0,0 4.1,-0.85 L 4.1,-2.3 Z" fill="#D7A95A" stroke="#5A3C12" strokeWidth="0.45" />
            <ellipse cx="-0.1" cy="-2.3" rx="4.2" ry="1.65" fill="#FCE7BC" stroke="#5A3C12" strokeWidth="0.48" />
            <ellipse cx="-0.1" cy="-2.3" rx="2.3" ry="0.78" fill="none" stroke="#8C6226" strokeWidth="0.42" />
          </g>
        </g>
      </g>

      {/* Active hover / selection parent-dependency beams */}
      {highlight.edges.length > 0 && (
        <g filter={`url(#${ids.pathGlow})`}>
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
                  stroke={isMidnight ? `url(#${ids.brass})` : `url(#${ids.copper})`}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.94"
                />
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isMidnight ? '#FFF4D8' : '#FFE0CC'}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  className="ap-plate-flow-dash"
                  opacity="0.94"
                />
              </g>
            );
          })}
        </g>
      )}

      {/* Outer cardinal axis inscriptions (cleanly outside dial ring r = 258) */}
      <g
        fill={palette.caption}
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="13"
        textAnchor="middle"
      >
        <text x="320" y="40">
          {isCompat ? 'Month sum' : 'Month'}
        </text>
        <text x="320" y="603">
          {isCompat ? 'Foundation sum' : 'Foundation'}
        </text>
        <text x="40" y="324" transform="rotate(-90 40 324)">
          {isCompat ? 'Day sum' : 'Birth day'}
        </text>
        <text x="600" y="324" transform="rotate(90 600 324)">
          {isCompat ? 'Year sum' : 'Year'}
        </text>
      </g>

      {/* Quiet bottom plate legend */}
      {!compact && (
        <g fontFamily="Source Sans 3, system-ui, sans-serif" fontSize="10.5" fill={palette.caption}>
          <line x1="48" y1="601" x2="64" y2="601" stroke={palette.copperSolid} strokeWidth="2.2" />
          <text x="70" y="604.5">Love and money bridge</text>

          <line x1="510" y1="601" x2="526" y2="601" stroke={palette.sageSolid} strokeWidth="2.4" />
          <text x="532" y="604.5">Karmic tail</text>
        </g>
      )}

      {/* Interactive embossed node medallions */}
      {RENDERED_NODE_IDS.map((nodeId) => {
        const coord = c[nodeId];
        const node = chart.nodes[nodeId];
        if (!coord || !node) return null;

        const isSelected = selectedNodeId === nodeId;
        const isHovered = hoveredNodeId === nodeId;
        const isParentHighlighted = highlight.nodes.has(nodeId) && !isSelected && !isHovered;
        const isKarmic = KARMIC_IDS.has(nodeId);
        const isBridge = BRIDGE_IDS.has(nodeId) && nodeId !== 'D2' && nodeId !== 'C2';
        const isTalent = TALENT_IDS.has(nodeId);
        const isPrimary = coord.tier === 'primary';
        const isCorner = coord.tier === 'corner';

        const inZone = isNodeInZone(nodeId, activeZone);
        const isDimmed =
          zoneActive && !inZone && !isSelected && !isHovered && !isParentHighlighted;
        const rimOpacity = isDimmed ? (isMidnight ? 0.42 : 0.36) : 1;
        const textOpacity = isDimmed ? (isMidnight ? 0.48 : 0.42) : 1;

        const strokeColor = isSelected
          ? palette.selectedStroke
          : isHovered
            ? palette.brassSolid
            : isParentHighlighted
              ? palette.parentStroke
              : isKarmic && !isPrimary
                ? palette.sageSolid
                : isBridge
                  ? palette.copperSolid
                  : isTalent && activeZone === 'talents'
                    ? palette.brassSolid
                    : isPrimary
                      ? palette.medStrokePrimary
                      : isCorner
                        ? palette.medStrokeCorner
                        : palette.medStrokeDefault;

        const fillPaint = isSelected
          ? palette.selectedFill
          : isParentHighlighted
            ? palette.parentFill
            : isHovered
              ? palette.hoverFill
              : isDimmed
                ? palette.medDimFill
                : isPrimary
                  ? `url(#${ids.medallionPrimary})`
                  : `url(#${ids.medallion})`;

        const textColor = isSelected ? palette.selectedText : palette.medText;
        const fontSize = isPrimary
          ? nodeId === 'E'
            ? 19.5
            : 15.2
          : isCorner
            ? 13
            : 11.3;

        const showOuterBezel = isPrimary || isSelected || isHovered || isParentHighlighted;

        const settleClass =
          nodeId === 'E'
            ? 'ap-settle-center'
            : isPrimary || isCorner
              ? 'ap-settle-cardinal'
              : isBridge || isKarmic
                ? 'ap-settle-pathway'
                : '';

        return (
          <g
            key={nodeId}
            className="ap-plate-node"
            transform={`translate(${coord.x}, ${coord.y})`}
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-label={`${node.label}, arcana ${node.value}. Activate to inspect derivation.`}
            aria-pressed={interactive ? isSelected : undefined}
            onClick={interactive && onSelectNode ? () => onSelectNode(nodeId) : undefined}
            onKeyDown={interactive ? (e) => handleKeyDown(e, nodeId) : undefined}
            onMouseEnter={interactive ? () => handleEnter(nodeId) : undefined}
            onMouseLeave={interactive ? handleLeave : undefined}
            onFocus={interactive ? () => handleEnter(nodeId) : undefined}
            onBlur={interactive ? handleLeave : undefined}
          >
            {/* Generous invisible hit area for >= 44px touch target */}
            {interactive && <circle cx="0" cy="0" r={Math.max(22, coord.radius + 7)} fill="transparent" />}

            {/* Keyboard focus ring */}
            <circle
              className="ap-node-focus-halo"
              cx="0"
              cy="0"
              r={coord.radius + 7.2}
              fill="none"
              stroke={isMidnight ? '#EAD09C' : '#A83E1E'}
              strokeWidth="1.6"
              strokeDasharray="2.5 2.5"
              opacity="0"
            />

            {/* Always-opaque medallion backing fill so underlying axis/diamond lines NEVER bleed through */}
            <circle
              cx="0"
              cy="0"
              r={coord.radius}
              fill={fillPaint}
              stroke="none"
              filter={isDimmed ? undefined : `url(#${ids.medallionShadow})`}
            />

            {/* Staggered luminance settle applies only to engraved rim + numeral (fill stays 100% opaque) */}
            <g className={settleClass || undefined}>
              {showOuterBezel && (
                <circle
                  cx="0"
                  cy="0"
                  r={coord.radius + (isSelected || isHovered ? 4.8 : 3.6)}
                  fill="none"
                  stroke={
                    isSelected || isHovered
                      ? isMidnight
                        ? `url(#${ids.brass})`
                        : `url(#${ids.copper})`
                      : isParentHighlighted
                        ? palette.parentStroke
                        : `url(#${ids.brass})`
                  }
                  strokeWidth={isSelected || isHovered ? 1.45 : 0.95}
                  opacity={(isSelected || isHovered ? 0.96 : isParentHighlighted ? 0.78 : 0.76) * rimOpacity}
                />
              )}

              <circle
                cx="0"
                cy="0"
                r={coord.radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isPrimary || isSelected || isHovered ? 1.65 : 1.2}
                opacity={rimOpacity}
              />

              {isPrimary && !isSelected && (
                <circle
                  cx="0"
                  cy="0"
                  r={coord.radius - 2.6}
                  fill="none"
                  stroke={`url(#${ids.brass})`}
                  strokeWidth="0.65"
                  opacity={(isMidnight ? 0.56 : 0.48) * rimOpacity}
                />
              )}

              <text
                x="0"
                y="0.4"
                textAnchor="middle"
                dominantBaseline="central"
                fill={textColor}
                opacity={textOpacity}
                fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                fontWeight="600"
                fontSize={fontSize}
                style={numeralStyle}
              >
                {node.value}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
