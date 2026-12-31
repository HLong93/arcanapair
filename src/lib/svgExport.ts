import type { MatrixChart, NodeId } from '../types/matrix';
import { ROMAN_NUMERALS } from './matrix';
import { getArcana } from '../data/arcana';
import { truncateGraphemes } from './text';
import { describeKarmicTail } from '../data/karmicTails';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import type { Forecast } from './forecast';

export type SvgExportTheme = 'obsidian' | 'parchment';

export interface StandaloneSvgOptions {
  displayName?: string;
  includeNameLabel?: boolean;
  includeDateLabel?: boolean;
}

export interface ForecastSvgOptions {
  displayName?: string;
  includeNameLabel?: boolean;
}

interface Coord {
  x: number;
  y: number;
  r: number;
  tier: 'center' | 'primary' | 'corner' | 'inner' | 'heart' | 'bridge' | 'ancestral_inner';
}

const SVG_W = 880;
const SVG_H = 1080;
const CX = 440;
const CY = 468;

const OUTER_R = 204;
const INNER_1_R = 156;
const INNER_2_R = 112;
const HEART_R = 62;
const SQ_OFF = OUTER_R * Math.SQRT1_2; // 144.25
const ANC_1_OFF = 160 * Math.SQRT1_2; // 113.14
const ANC_2_OFF = 122 * Math.SQRT1_2; // 86.27

const D2_Y = CY + INNER_2_R;
const C2_X = CX + INNER_2_R;

const SVG_COORDS: Partial<Record<NodeId, Coord>> = {
  E: { x: CX, y: CY, r: 26, tier: 'center' },
  A: { x: CX - OUTER_R, y: CY, r: 20.5, tier: 'primary' },
  B: { x: CX, y: CY - OUTER_R, r: 20.5, tier: 'primary' },
  C: { x: CX + OUTER_R, y: CY, r: 20.5, tier: 'primary' },
  D: { x: CX, y: CY + OUTER_R, r: 20.5, tier: 'primary' },

  F: { x: CX - SQ_OFF, y: CY - SQ_OFF, r: 16.5, tier: 'corner' },
  G: { x: CX + SQ_OFF, y: CY - SQ_OFF, r: 16.5, tier: 'corner' },
  H: { x: CX + SQ_OFF, y: CY + SQ_OFF, r: 16.5, tier: 'corner' },
  I: { x: CX - SQ_OFF, y: CY + SQ_OFF, r: 16.5, tier: 'corner' },

  // Rule v1.1 8 Ancestral Inner Nodes (F1..I2)
  F1: { x: CX - ANC_1_OFF, y: CY - ANC_1_OFF, r: 9.2, tier: 'ancestral_inner' },
  F2: { x: CX - ANC_2_OFF, y: CY - ANC_2_OFF, r: 9.2, tier: 'ancestral_inner' },
  G1: { x: CX + ANC_1_OFF, y: CY - ANC_1_OFF, r: 9.2, tier: 'ancestral_inner' },
  G2: { x: CX + ANC_2_OFF, y: CY - ANC_2_OFF, r: 9.2, tier: 'ancestral_inner' },
  H1: { x: CX + ANC_1_OFF, y: CY + ANC_1_OFF, r: 9.2, tier: 'ancestral_inner' },
  H2: { x: CX + ANC_2_OFF, y: CY + ANC_2_OFF, r: 9.2, tier: 'ancestral_inner' },
  I1: { x: CX - ANC_1_OFF, y: CY + ANC_1_OFF, r: 9.2, tier: 'ancestral_inner' },
  I2: { x: CX - ANC_2_OFF, y: CY + ANC_2_OFF, r: 9.2, tier: 'ancestral_inner' },

  A1: { x: CX - INNER_1_R, y: CY, r: 13.5, tier: 'inner' },
  B1: { x: CX, y: CY - INNER_1_R, r: 13.5, tier: 'inner' },
  C1: { x: CX + INNER_1_R, y: CY, r: 13.5, tier: 'inner' },
  D1: { x: CX, y: CY + INNER_1_R, r: 13.5, tier: 'inner' },

  A2: { x: CX - INNER_2_R, y: CY, r: 13.5, tier: 'inner' },
  B2: { x: CX, y: CY - INNER_2_R, r: 13.5, tier: 'inner' },
  C2: { x: C2_X, y: CY, r: 13.5, tier: 'inner' },
  D2: { x: CX, y: D2_Y, r: 13.5, tier: 'inner' },

  leftHeart: { x: CX - HEART_R, y: CY, r: 11.5, tier: 'heart' },
  topHeart: { x: CX, y: CY - HEART_R, r: 11.5, tier: 'heart' },

  L: { x: CX + INNER_2_R * 0.25, y: D2_Y - INNER_2_R * 0.25, r: 11.8, tier: 'bridge' },
  M: { x: CX + INNER_2_R * 0.5, y: D2_Y - INNER_2_R * 0.5, r: 13.2, tier: 'bridge' },
  K: { x: CX + INNER_2_R * 0.75, y: D2_Y - INNER_2_R * 0.75, r: 11.8, tier: 'bridge' },
};

const DRAW_ORDER: readonly NodeId[] = [
  'F1', 'F2', 'G1', 'G2', 'H1', 'H2', 'I1', 'I2',
  'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2',
  'leftHeart', 'topHeart',
  'L', 'M', 'K',
  'F', 'G', 'H', 'I',
  'A', 'B', 'C', 'D',
  'E',
];

const KARMIC_SET = new Set<NodeId>(['D', 'D1', 'D2']);
const BRIDGE_SET = new Set<NodeId>(['L', 'M', 'K']);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function resolveSafeSvgSubject(
  chart: MatrixChart,
  options?: StandaloneSvgOptions,
  fallback?: string
): string {
  const defaultTitle =
    fallback ?? (chart.kind === 'compatibility' ? 'Couples Matrix' : 'Destiny Matrix');
  if (!options?.includeNameLabel) return defaultTitle;
  const explicit = (options.displayName ?? '').trim();
  if (!explicit) return defaultTitle;
  const isRawDate =
    explicit === chart.birthDateSummary || ISO_DATE_RE.test(explicit);
  if (isRawDate && !options.includeDateLabel) return defaultTitle;
  const trimmed = truncateGraphemes(explicit, 42);
  return trimmed.toLowerCase() === 'preview plate' ? 'Preview Plate' : trimmed;
}

export function buildStandaloneMatrixSvg(
  chart: MatrixChart,
  theme: SvgExportTheme = 'obsidian',
  options?: StandaloneSvgOptions
): string {
  const isDark = theme === 'obsidian';
  const pal = isDark
    ? {
        bgTop: '#060B0A',
        bgMid: '#0D1915',
        bgBot: '#040807',
        chamberTop: '#162822',
        chamberBot: '#070E0C',
        frameOuter: '#D9B372',
        frameInner: 'rgba(217, 179, 114, 0.42)',
        rule: 'rgba(217, 179, 114, 0.24)',
        ink: '#F6F0E4',
        muted: '#BEB6A6',
        gold: '#EED49B',
        goldMid: '#C99E57',
        goldDeep: '#7D5B26',
        diamond: '#E2BE78',
        ancestral: '#A48C5E',
        axis: 'rgba(217, 179, 114, 0.34)',
        karmic: '#52C7A0',
        karmicCasing: '#11382C',
        bridge: '#EB8349',
        bridgeCasing: '#4F1E0E',
        medTop: '#24352E',
        medBot: '#08100D',
        medStroke: '#9A7D48',
        roman: '#D8B776',
        badgeBg: '#0B1612',
      }
    : {
        bgTop: '#FAF6EC',
        bgMid: '#F4ECE0',
        bgBot: '#EAE0CE',
        chamberTop: '#FFFDF8',
        chamberBot: '#EFE5D1',
        frameOuter: '#A67E3E',
        frameInner: '#C6B496',
        rule: '#D5C7AE',
        ink: '#1A1714',
        muted: '#574E44',
        gold: '#7A561E',
        goldMid: '#A67E3E',
        goldDeep: '#6B4C1D',
        diamond: '#1A1714',
        ancestral: '#63584A',
        axis: '#BCA98C',
        karmic: '#204A3F',
        karmicCasing: '#122E26',
        bridge: '#A83E1E',
        bridgeCasing: '#5A1F0E',
        medTop: '#FFFDF9',
        medBot: '#EFE5D1',
        medStroke: '#7A6B57',
        roman: '#6A5332',
        badgeBg: '#F9F4E8',
      };

  const c = SVG_COORDS;
  const isCompat = chart.kind === 'compatibility';
  const coreEntry = getArcana(chart.nodes.E.value);
  const compatEntry = isCompat ? COMPATIBILITY_DATA[chart.nodes.E.value] : null;
  const tailEntry = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );

  const subjectTitle = resolveSafeSvgSubject(chart, options);
  const subtitleLine =
    options?.includeDateLabel && chart.birthDateSummary
      ? `${chart.birthDateSummary} | Rule v1.1 (39 Nodes)`
      : isCompat
        ? 'Merged-Vertices Compatibility Plate | Rule v1.1 (39 Nodes)'
        : '22 Arcana Cultural Numerology | Rule v1.1 (39 Nodes)';

  const coreTitle = compatEntry
    ? `${coreEntry.roman} — ${compatEntry.unionTitle}`
    : `${coreEntry.roman} — ${coreEntry.title}`;

  // 72 horological degree ticks
  const ticksMarkup = Array.from({ length: 72 }, (_, idx) => {
    const deg = idx * 5;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isCard = deg % 90 === 0;
    const isOct = deg % 45 === 0;
    const rIn = isCard ? 228 : isOct ? 231.5 : 234.5;
    const rOut = 240;
    const x1 = fmt(CX + Math.cos(rad) * rIn);
    const y1 = fmt(CY + Math.sin(rad) * rIn);
    const x2 = fmt(CX + Math.cos(rad) * rOut);
    const y2 = fmt(CY + Math.sin(rad) * rOut);
    const sw = isCard ? '1.3' : isOct ? '0.95' : '0.55';
    const op = isCard ? '0.88' : isOct ? '0.62' : '0.34';
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${pal.goldMid}" stroke-width="${sw}" opacity="${op}" />`;
  }).join('\n      ');

  // 22 clockwise Roman numerals (XXII at 12 o'clock)
  const romanMarkup = Array.from({ length: 22 }, (_, idx) => {
    const num = idx === 0 ? 22 : idx;
    const deg = (idx * 360) / 22;
    const rad = ((deg - 90) * Math.PI) / 180;
    const x = fmt(CX + Math.cos(rad) * 255);
    const y = fmt(CY + Math.sin(rad) * 255);
    const sepRad = (((idx - 0.5) * 360) / 22 - 90) * (Math.PI / 180);
    const sx1 = fmt(CX + Math.cos(sepRad) * 242);
    const sy1 = fmt(CY + Math.sin(sepRad) * 242);
    const sx2 = fmt(CX + Math.cos(sepRad) * 268);
    const sy2 = fmt(CY + Math.sin(sepRad) * 268);
    return `<line x1="${sx1}" y1="${sy1}" x2="${sx2}" y2="${sy2}" stroke="${pal.frameInner}" stroke-width="0.7" />
      <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" transform="rotate(${fmt(deg)} ${x} ${y})" fill="${pal.roman}" font-family="Cinzel, Cormorant Garamond, Georgia, serif" font-size="10.5" font-weight="600">${ROMAN_NUMERALS[num]}</text>`;
  }).join('\n      ');

  // 30 rendered octagon vertex medallions (incl. 8 Rule v1.1 ancestral inner seed jewels)
  const nodesMarkup = DRAW_ORDER.map((nodeId) => {
    const coord = c[nodeId];
    const node = chart.nodes[nodeId];
    if (!coord || !node) return '';
    const isCenter = coord.tier === 'center';
    const isPrimary = coord.tier === 'primary' || isCenter;
    const isAncInner = coord.tier === 'ancestral_inner';
    const isKarmic = KARMIC_SET.has(nodeId);
    const isBridge = BRIDGE_SET.has(nodeId);

    const ringStroke = isKarmic && !isPrimary
      ? pal.karmic
      : isBridge
        ? pal.bridge
        : isPrimary
          ? pal.gold
          : pal.medStroke;

    const fontSize = isCenter
      ? '21'
      : isPrimary
        ? '15.5'
        : coord.tier === 'corner'
          ? '13'
          : isAncInner
            ? '9'
            : '11.2';

    const outerRim = isPrimary
      ? `<circle cx="${fmt(coord.x)}" cy="${fmt(coord.y)}" r="${fmt(coord.r + 3.4)}" fill="none" stroke="url(#ap-svg-brass)" stroke-width="1.15" opacity="0.86" />`
      : '';

    const groupOp = isAncInner ? ' opacity="0.88"' : '';
    return `<g${groupOp}>
        ${outerRim}
        <circle cx="${fmt(coord.x)}" cy="${fmt(coord.y)}" r="${fmt(coord.r)}" fill="url(#ap-svg-med)" stroke="${ringStroke}" stroke-width="${isPrimary ? '1.7' : isAncInner ? '1.0' : '1.25'}" />
        <text x="${fmt(coord.x)}" y="${fmt(coord.y + 0.6)}" text-anchor="middle" dominant-baseline="central" fill="${isPrimary && isDark ? '#FFF2CE' : pal.ink}" font-family="Cinzel, Cormorant Garamond, Georgia, serif" font-weight="600" font-size="${fontSize}">${node.value}</text>
      </g>`;
  }).join('\n      ');

  const notchedPath = (m: number, n: number) => {
    const l = m;
    const r = SVG_W - m;
    const t = m;
    const b = SVG_H - m;
    return `M ${l + n},${t} L ${r - n},${t} L ${r - n},${t + n} L ${r},${t + n} L ${r},${b - n} L ${r - n},${b - n} L ${r - n},${b} L ${l + n},${b} L ${l + n},${b - n} L ${l},${b - n} L ${l},${t + n} L ${l + n},${t + n} Z`;
  };

  const ancestralSummary = `Pat. ${chart.ancestralTriads.paternalSpiritual.join('-')} / ${chart.ancestralTriads.paternalMaterial.join('-')} | Mat. ${chart.ancestralTriads.maternalSpiritual.join('-')} / ${chart.ancestralTriads.maternalMaterial.join('-')}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" width="${SVG_W}" height="${SVG_H}" role="img" data-theme="${theme}" aria-label="${escapeXml(`ArcanaPair Matrix Vector Plate for ${subjectTitle}`)}">
  <title>${escapeXml(`ArcanaPair — ${subjectTitle}`)}</title>
  <defs>
    <linearGradient id="ap-svg-bg" x1="0%" y1="0%" x2="25%" y2="100%">
      <stop offset="0%" stop-color="${pal.bgTop}" />
      <stop offset="48%" stop-color="${pal.bgMid}" />
      <stop offset="100%" stop-color="${pal.bgBot}" />
    </linearGradient>
    <radialGradient id="ap-svg-chamber" cx="46%" cy="38%" r="64%">
      <stop offset="0%" stop-color="${pal.chamberTop}" />
      <stop offset="100%" stop-color="${pal.chamberBot}" />
    </radialGradient>
    <linearGradient id="ap-svg-brass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.gold}" />
      <stop offset="52%" stop-color="${pal.goldMid}" />
      <stop offset="100%" stop-color="${pal.goldDeep}" />
    </linearGradient>
    <radialGradient id="ap-svg-med" cx="34%" cy="28%" r="74%">
      <stop offset="0%" stop-color="${pal.medTop}" />
      <stop offset="100%" stop-color="${pal.medBot}" />
    </radialGradient>
  </defs>

  <!-- Archival Canvas Surface -->
  <rect x="0" y="0" width="${SVG_W}" height="${SVG_H}" fill="url(#ap-svg-bg)" />

  <!-- Architectural Double-Notched Brass Frame -->
  <path d="${notchedPath(28, 24)}" fill="none" stroke="url(#ap-svg-brass)" stroke-width="1.8" />
  <path d="${notchedPath(39, 18)}" fill="none" stroke="${pal.frameInner}" stroke-width="0.9" />

  <!-- Masthead -->
  <text x="${CX}" y="84" text-anchor="middle" fill="${pal.goldMid}" font-family="Cinzel, Georgia, serif" font-size="13" font-weight="600" letter-spacing="3.2">${isCompat ? 'COMPATIBILITY VECTOR PLATE' : 'DESTINY MATRIX VECTOR PLATE'}</text>
  <text x="${CX}" y="128" text-anchor="middle" fill="${pal.ink}" font-family="Cormorant Garamond, Georgia, serif" font-size="40" font-weight="600">${escapeXml(subjectTitle)}</text>
  <text x="${CX}" y="156" text-anchor="middle" fill="${pal.muted}" font-family="Source Sans 3, system-ui, sans-serif" font-size="14">${escapeXml(subtitleLine)}</text>

  <!-- 39-Node Horological Octagon Plate -->
  <g id="arcanapair-39-node-octagon">
    <circle cx="${CX}" cy="${CY}" r="270" fill="none" stroke="url(#ap-svg-brass)" stroke-width="1.5" />
    <circle cx="${CX}" cy="${CY}" r="241" fill="url(#ap-svg-chamber)" stroke="${pal.frameInner}" stroke-width="1.1" />
    <circle cx="${CX}" cy="${CY}" r="${OUTER_R}" fill="none" stroke="${pal.rule}" stroke-width="0.85" />
    <circle cx="${CX}" cy="${CY}" r="${INNER_2_R}" fill="none" stroke="${pal.rule}" stroke-width="0.75" stroke-dasharray="3 5" />

    <!-- 72 Degree Ticks & 22 Roman Numerals -->
    <g>
      ${ticksMarkup}
      ${romanMarkup}
    </g>

    <!-- Primary Orthogonal Axes & Ancestral Diagonals -->
    <line x1="${fmt(c.A!.x)}" y1="${fmt(c.A!.y)}" x2="${fmt(c.C!.x)}" y2="${fmt(c.C!.y)}" stroke="${pal.axis}" stroke-width="1.05" />
    <line x1="${fmt(c.B!.x)}" y1="${fmt(c.B!.y)}" x2="${fmt(c.D!.x)}" y2="${fmt(c.D!.y)}" stroke="${pal.axis}" stroke-width="1.05" />
    <line x1="${fmt(c.F!.x)}" y1="${fmt(c.F!.y)}" x2="${fmt(c.H!.x)}" y2="${fmt(c.H!.y)}" stroke="${pal.axis}" stroke-width="0.95" stroke-dasharray="4 4" />
    <line x1="${fmt(c.G!.x)}" y1="${fmt(c.G!.y)}" x2="${fmt(c.I!.x)}" y2="${fmt(c.I!.y)}" stroke="${pal.axis}" stroke-width="0.95" stroke-dasharray="4 4" />

    <!-- Ancestral Square (F-G-H-I) & Personal Diamond (A-B-C-D) -->
    <polygon points="${fmt(c.F!.x)},${fmt(c.F!.y)} ${fmt(c.G!.x)},${fmt(c.G!.y)} ${fmt(c.H!.x)},${fmt(c.H!.y)} ${fmt(c.I!.x)},${fmt(c.I!.y)}" fill="none" stroke="${pal.ancestral}" stroke-width="1.45" />
    <polygon points="${fmt(c.A!.x)},${fmt(c.A!.y)} ${fmt(c.B!.x)},${fmt(c.B!.y)} ${fmt(c.C!.x)},${fmt(c.C!.y)} ${fmt(c.D!.x)},${fmt(c.D!.y)}" fill="none" stroke="${pal.diamond}" stroke-width="2.15" />

    <!-- Talents Spire (B-B1-B2) -->
    <line x1="${fmt(c.B!.x)}" y1="${fmt(c.B!.y)}" x2="${fmt(c.B2!.x)}" y2="${fmt(c.B2!.y)}" stroke="url(#ap-svg-brass)" stroke-width="2.6" stroke-linecap="round" />

    <!-- Karmic Tail Channel (D2-D1-D) -->
    <line x1="${fmt(c.D2!.x)}" y1="${fmt(c.D2!.y)}" x2="${fmt(c.D!.x)}" y2="${fmt(c.D!.y)}" stroke="${pal.karmicCasing}" stroke-width="5.6" stroke-linecap="round" />
    <line x1="${fmt(c.D2!.x)}" y1="${fmt(c.D2!.y)}" x2="${fmt(c.D!.x)}" y2="${fmt(c.D!.y)}" stroke="${pal.karmic}" stroke-width="3.0" stroke-linecap="round" />

    <!-- Love & Money Bridge (D2-L-M-K-C2) -->
    <line x1="${fmt(c.D2!.x)}" y1="${fmt(c.D2!.y)}" x2="${fmt(c.C2!.x)}" y2="${fmt(c.C2!.y)}" stroke="${pal.bridgeCasing}" stroke-width="5.4" stroke-linecap="round" />
    <line x1="${fmt(c.D2!.x)}" y1="${fmt(c.D2!.y)}" x2="${fmt(c.C2!.x)}" y2="${fmt(c.C2!.y)}" stroke="${pal.bridge}" stroke-width="2.9" stroke-linecap="round" />

    <!-- Interactive / Archival Vertex Medallions (incl. Rule v1.1 F1..I2) -->
    <g>
      ${nodesMarkup}
    </g>
  </g>

  <!-- Core Energy & Karmic Tail Archival Badges -->
  <line x1="88" y1="774" x2="${SVG_W - 88}" y2="774" stroke="${pal.frameInner}" stroke-width="1" />

  <g>
    <!-- Core Energy Panel -->
    <rect x="88" y="794" width="336" height="92" rx="6" fill="${pal.badgeBg}" stroke="${pal.frameInner}" stroke-width="1" />
    <text x="110" y="820" fill="${pal.goldMid}" font-family="Cinzel, Georgia, serif" font-size="11" font-weight="600" letter-spacing="1.6">CORE ENERGY (E = ${chart.nodes.E.value})</text>
    <text x="110" y="850" fill="${pal.ink}" font-family="Cormorant Garamond, Georgia, serif" font-size="24" font-weight="600">${escapeXml(coreTitle)}</text>
    <text x="110" y="872" fill="${pal.muted}" font-family="Source Sans 3, system-ui, sans-serif" font-size="12.5">${escapeXml(coreEntry.keyword)}</text>

    <!-- Karmic Tail Badge -->
    <rect x="456" y="794" width="336" height="92" rx="6" fill="${pal.badgeBg}" stroke="${pal.karmic}" stroke-width="1" stroke-opacity="0.65" />
    <text x="478" y="820" fill="${pal.karmic}" font-family="Cinzel, Georgia, serif" font-size="11" font-weight="600" letter-spacing="1.6">KARMIC TAIL CODE</text>
    <text x="478" y="850" fill="${pal.ink}" font-family="Cinzel, Cormorant Garamond, Georgia, serif" font-size="24" font-weight="600">${escapeXml(`${chart.karmicTail.inner} — ${chart.karmicTail.middle} — ${chart.karmicTail.outer}`)}</text>
    <text x="478" y="872" fill="${pal.muted}" font-family="Source Sans 3, system-ui, sans-serif" font-size="12.5">${escapeXml(tailEntry.title)}</text>
  </g>

  <!-- Compact Rule v1.1 Horological Key Ledger -->
  <g font-family="Source Sans 3, system-ui, sans-serif" font-size="13.5">
    <text x="88" y="922" fill="${pal.muted}">Talents Triad: <tspan fill="${pal.ink}" font-weight="600">${chart.talents.join('-')}</tspan></text>
    <text x="${CX}" y="922" text-anchor="middle" fill="${pal.muted}">Love / Money Bridge: <tspan fill="${pal.bridge}" font-weight="600">${chart.nodes.L.value} / ${chart.nodes.M.value} / ${chart.nodes.K.value}</tspan></text>
    <text x="${SVG_W - 88}" y="922" text-anchor="end" fill="${pal.muted}">Purposes: <tspan fill="${pal.ink}" font-weight="600">${chart.nodes.personalPurpose.value} / ${chart.nodes.socialPurpose.value} / ${chart.nodes.spiritualPurpose.value}</tspan></text>

    <text x="${CX}" y="952" text-anchor="middle" fill="${pal.muted}" font-size="12.5">Ancestral Lineage (S = ${chart.nodes.S.value}): <tspan fill="${pal.gold}">${escapeXml(ancestralSummary)}</tspan></text>
  </g>

  <!-- Subtle Archival Colophon -->
  <line x1="160" y1="984" x2="${SVG_W - 160}" y2="984" stroke="${pal.rule}" stroke-width="1" />
  <text x="${CX}" y="1014" text-anchor="middle" fill="${pal.muted}" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="15">Cultural numerology &amp; self-reflection archive — rendered locally with zero server upload</text>
  <text x="${CX}" y="1038" text-anchor="middle" fill="${pal.gold}" font-family="Cinzel, Georgia, serif" font-size="12.5" font-weight="600" letter-spacing="2.2">ARCANAPAIR.COM</text>
</svg>
`;
}

export function downloadMatrixSvg(
  chart: MatrixChart,
  theme: SvgExportTheme = 'obsidian',
  options?: StandaloneSvgOptions
): void {
  const svgMarkup = buildStandaloneMatrixSvg(chart, theme, options);
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeLabel = resolveSafeSvgSubject(chart, options, 'matrix');
  const slug =
    safeLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'matrix';
  const link = document.createElement('a');
  link.href = url;
  link.download = `arcanapair-${chart.kind}-${theme}-${slug}-39node.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wrapSvgLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (lines.length < maxLines) lines.push(current);
  return lines;
}

const SHORT_MONTHS_SVG = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
] as const;

/**
 * Pure-XML 9:16 (1080 x 1920) 2027 Forecast Vector Share Card SVG.
 * Works with zero Canvas 2D dependency (ideal both as scalable vector export and canvas failure fallback).
 */
export function buildForecastShareSvg(
  reading: Forecast,
  theme: SvgExportTheme = 'obsidian',
  options?: ForecastSvgOptions
): string {
  const W = 1080;
  const H = 1920;
  const CX_F = 540;
  const DIAL_Y = 638;
  const isDark = theme === 'obsidian';
  const { card, months } = reading;
  const firstHalf = months[0];
  const secondHalf = months[6];

  const pal = isDark
    ? {
        bgTop: '#060C0A',
        bgMid: '#0B1613',
        bgBot: '#040807',
        chamberTop: '#162722',
        chamberBot: '#070E0C',
        gold: '#F7E3B1',
        goldMid: '#D4AF72',
        goldDeep: '#7D5B26',
        ink: '#F6F0E4',
        muted: '#BDB5A6',
        subtle: '#938C80',
        copper: '#EB8147',
        sage: '#4DC49D',
        rule: 'rgba(212, 175, 114, 0.24)',
        ruleStrong: 'rgba(212, 175, 114, 0.54)',
        cardFill: '#0D1814',
      }
    : {
        bgTop: '#F8F3E8',
        bgMid: '#F4ECE0',
        bgBot: '#EAE0CE',
        chamberTop: '#FFFDF8',
        chamberBot: '#EFE5D1',
        gold: '#7A561E',
        goldMid: '#A67E3E',
        goldDeep: '#6B4C1D',
        ink: '#181614',
        muted: '#514A43',
        subtle: '#706559',
        copper: '#A83E1E',
        sage: '#204A3F',
        rule: '#D6CBB8',
        ruleStrong: '#B2A289',
        cardFill: '#FCF9F2',
      };

  const subject =
    options?.includeNameLabel && options.displayName?.trim()
      ? truncateGraphemes(options.displayName.trim(), 38)
      : '2027 Personal Year';

  const notched = (m: number, n: number) => {
    const l = m;
    const r = W - m;
    const t = m;
    const b = H - m;
    return `M ${l + n},${t} L ${r - n},${t} L ${r - n},${t + n} L ${r},${t + n} L ${r},${b - n} L ${r - n},${b - n} L ${r - n},${b} L ${l + n},${b} L ${l + n},${b - n} L ${l},${b - n} L ${l},${t + n} L ${l + n},${t + n} Z`;
  };

  const monthRing = SHORT_MONTHS_SVG.map((label, idx) => {
    const deg = idx * 30 + 15;
    const rad = ((deg - 90) * Math.PI) / 180;
    const x = fmt(CX_F + Math.cos(rad) * 244);
    const y = fmt(DIAL_Y + Math.sin(rad) * 244);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" transform="rotate(${deg} ${x} ${y})" fill="${pal.gold}" font-family="Cinzel, Georgia, serif" font-size="13" font-weight="700">${label}</text>`;
  }).join('\n      ');

  const promptLines = wrapSvgLines(`\u201C${card.reflectionPrompt}\u201D`, 44, 4);
  const promptTspans = promptLines
    .map((line, i) => `<tspan x="${CX_F}" dy="${i === 0 ? '0' : '40'}">${escapeXml(line)}</tspan>`)
    .join('');

  const themeSentence = card.annualTheme.match(/^[^.!?]+[.!?]/)?.[0]?.trim() ?? card.annualTheme;
  const themeLines = wrapSvgLines(themeSentence, 58, 2);
  const themeTspans = themeLines
    .map((line, i) => `<tspan x="${CX_F}" dy="${i === 0 ? '0' : '32'}">${escapeXml(line)}</tspan>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" data-theme="${theme}" aria-label="${escapeXml(`ArcanaPair 2027 Personal Year Card — ${card.roman} ${card.title}`)}">
  <title>${escapeXml(`ArcanaPair 2027 Personal Year — ${card.roman} ${card.title}`)}</title>
  <defs>
    <linearGradient id="ap-fc-bg" x1="0%" y1="0%" x2="25%" y2="100%">
      <stop offset="0%" stop-color="${pal.bgTop}" />
      <stop offset="48%" stop-color="${pal.bgMid}" />
      <stop offset="100%" stop-color="${pal.bgBot}" />
    </linearGradient>
    <radialGradient id="ap-fc-chamber" cx="46%" cy="38%" r="64%">
      <stop offset="0%" stop-color="${pal.chamberTop}" />
      <stop offset="100%" stop-color="${pal.chamberBot}" />
    </radialGradient>
    <linearGradient id="ap-fc-brass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.gold}" />
      <stop offset="52%" stop-color="${pal.goldMid}" />
      <stop offset="100%" stop-color="${pal.goldDeep}" />
    </linearGradient>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ap-fc-bg)" />
  <path d="${notched(44, 34)}" fill="none" stroke="url(#ap-fc-brass)" stroke-width="2.2" />
  <path d="${notched(58, 26)}" fill="none" stroke="${pal.ruleStrong}" stroke-width="1.1" />

  <text x="${CX_F}" y="124" text-anchor="middle" fill="${pal.goldMid}" font-family="Cinzel, Georgia, serif" font-size="20" font-weight="600" letter-spacing="3.6">2027 PERSONAL YEAR CARD</text>
  <line x1="420" y1="148" x2="660" y2="148" stroke="${pal.goldMid}" stroke-width="1.4" />
  <text x="${CX_F}" y="216" text-anchor="middle" fill="${pal.ink}" font-family="Cormorant Garamond, Georgia, serif" font-size="70" font-weight="600">ArcanaPair</text>
  <text x="${CX_F}" y="264" text-anchor="middle" fill="${pal.gold}" font-family="Cormorant Garamond, Georgia, serif" font-size="36" font-weight="500">${escapeXml(subject)}</text>
  <text x="${CX_F}" y="298" text-anchor="middle" fill="${pal.muted}" font-family="Source Sans 3, system-ui, sans-serif" font-size="20">Universal Year XI (2 + 0 + 2 + 7 = 11) — Strength</text>

  <!-- 2027 Horological Almanac Dial & Flanking Half-Year Satellites -->
  <line x1="214" y1="${DIAL_Y}" x2="272" y2="${DIAL_Y}" stroke="${pal.ruleStrong}" stroke-width="1.3" stroke-dasharray="4 6" />
  <line x1="808" y1="${DIAL_Y}" x2="866" y2="${DIAL_Y}" stroke="${pal.ruleStrong}" stroke-width="1.3" stroke-dasharray="4 6" />

  <circle cx="${CX_F}" cy="${DIAL_Y}" r="264" fill="none" stroke="url(#ap-fc-brass)" stroke-width="2.4" />
  <circle cx="${CX_F}" cy="${DIAL_Y}" r="224" fill="url(#ap-fc-chamber)" stroke="${pal.ruleStrong}" stroke-width="1.4" />
  <circle cx="${CX_F}" cy="${DIAL_Y}" r="130" fill="${pal.cardFill}" stroke="url(#ap-fc-brass)" stroke-width="2" />
  <g>${monthRing}</g>
  <text x="${CX_F}" y="${DIAL_Y - 10}" text-anchor="middle" fill="${pal.goldMid}" font-family="Cinzel, Georgia, serif" font-size="18" letter-spacing="3">2027 ARCANA</text>
  <text x="${CX_F}" y="${DIAL_Y + 46}" text-anchor="middle" fill="${pal.gold}" font-family="Cinzel, Georgia, serif" font-size="78" font-weight="700">${escapeXml(card.roman)}</text>

  <!-- H1 & H2 Satellites -->
  <circle cx="166" cy="${DIAL_Y}" r="48" fill="${pal.cardFill}" stroke="${pal.copper}" stroke-width="2.2" />
  <text x="166" y="${DIAL_Y - 10}" text-anchor="middle" fill="${pal.copper}" font-family="Source Sans 3, system-ui, sans-serif" font-size="14" font-weight="600">H1</text>
  <text x="166" y="${DIAL_Y + 20}" text-anchor="middle" fill="${pal.ink}" font-family="Cinzel, Georgia, serif" font-size="25" font-weight="700">${escapeXml(firstHalf.roman)}</text>

  <circle cx="914" cy="${DIAL_Y}" r="48" fill="${pal.cardFill}" stroke="${pal.sage}" stroke-width="2.2" />
  <text x="914" y="${DIAL_Y - 10}" text-anchor="middle" fill="${pal.sage}" font-family="Source Sans 3, system-ui, sans-serif" font-size="14" font-weight="600">H2</text>
  <text x="914" y="${DIAL_Y + 20}" text-anchor="middle" fill="${pal.ink}" font-family="Cinzel, Georgia, serif" font-size="25" font-weight="700">${escapeXml(secondHalf.roman)}</text>

  <!-- Hero Title & Annual Theme -->
  <text x="${CX_F}" y="992" text-anchor="middle" fill="${pal.gold}" font-family="Cormorant Garamond, Georgia, serif" font-size="52" font-weight="600">${escapeXml(`${card.roman} — ${card.title}`)}</text>
  <text x="${CX_F}" y="1038" text-anchor="middle" fill="${pal.copper}" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="30">${escapeXml(card.keyword)}</text>
  <text x="${CX_F}" y="1114" text-anchor="middle" fill="${pal.muted}" font-family="Source Sans 3, system-ui, sans-serif" font-size="22">${themeTspans}</text>

  <!-- Twin Half-Year Plaques -->
  <rect x="102" y="1204" width="424" height="196" rx="10" fill="${pal.cardFill}" stroke="${pal.ruleStrong}" stroke-width="1.3" />
  <rect x="124" y="1205" width="380" height="3" fill="${pal.copper}" />
  <text x="130" y="1246" fill="${pal.copper}" font-family="Cinzel, Georgia, serif" font-size="17" font-weight="600" letter-spacing="1.8">JAN - JUN</text>
  <text x="498" y="1246" text-anchor="end" fill="${pal.gold}" font-family="Cinzel, Georgia, serif" font-size="22" font-weight="700">${escapeXml(firstHalf.roman)}</text>
  <text x="130" y="1300" fill="${pal.ink}" font-family="Cormorant Garamond, Georgia, serif" font-size="30" font-weight="600">${escapeXml(firstHalf.title)}</text>
  <text x="130" y="1338" fill="${pal.goldMid}" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="24">${escapeXml(firstHalf.keyword)}</text>
  <text x="130" y="1374" fill="${pal.subtle}" font-family="Source Sans 3, system-ui, sans-serif" font-size="17">First-half reflection lens</text>

  <rect x="554" y="1204" width="424" height="196" rx="10" fill="${pal.cardFill}" stroke="${pal.ruleStrong}" stroke-width="1.3" />
  <rect x="576" y="1205" width="380" height="3" fill="${pal.sage}" />
  <text x="582" y="1246" fill="${pal.sage}" font-family="Cinzel, Georgia, serif" font-size="17" font-weight="600" letter-spacing="1.8">JUL - DEC</text>
  <text x="950" y="1246" text-anchor="end" fill="${pal.gold}" font-family="Cinzel, Georgia, serif" font-size="22" font-weight="700">${escapeXml(secondHalf.roman)}</text>
  <text x="582" y="1300" fill="${pal.ink}" font-family="Cormorant Garamond, Georgia, serif" font-size="30" font-weight="600">${escapeXml(secondHalf.title)}</text>
  <text x="582" y="1338" fill="${pal.goldMid}" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="24">${escapeXml(secondHalf.keyword)}</text>
  <text x="582" y="1374" fill="${pal.subtle}" font-family="Source Sans 3, system-ui, sans-serif" font-size="17">Second-half reflection lens</text>

  <!-- 2027 Journal Anchor -->
  <rect x="102" y="1432" width="876" height="236" rx="12" fill="${pal.cardFill}" stroke="${pal.ruleStrong}" stroke-width="1.3" />
  <text x="${CX_F}" y="1474" text-anchor="middle" fill="${pal.goldMid}" font-family="Cinzel, Georgia, serif" font-size="17" font-weight="600" letter-spacing="2.8">2027 JOURNAL ANCHOR</text>
  <text x="${CX_F}" y="1534" text-anchor="middle" fill="${pal.ink}" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="31">${promptTspans}</text>

  <!-- Safe-Zone Archival Colophon -->
  <line x1="108" y1="1712" x2="972" y2="1712" stroke="${pal.ruleStrong}" stroke-width="1.2" />
  <text x="${CX_F}" y="1764" text-anchor="middle" fill="${pal.muted}" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="20.5">For reflection, not prediction — birthday and names excluded by default.</text>
  <text x="${CX_F}" y="1808" text-anchor="middle" fill="${pal.gold}" font-family="Source Sans 3, system-ui, sans-serif" font-size="21" font-weight="600" letter-spacing="1.8">ARCANAPAIR.COM/2027-FORECAST</text>
</svg>
`;
}

export function downloadForecastShareSvg(
  reading: Forecast,
  theme: SvgExportTheme = 'obsidian',
  options?: ForecastSvgOptions
): void {
  const svgMarkup = buildForecastShareSvg(reading, theme, options);
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `arcanapair-2027-forecast-${reading.card.roman.toLowerCase()}-${theme}-1080x1920.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
