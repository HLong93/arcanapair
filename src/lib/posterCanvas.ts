import type { MatrixChart, NodeId } from '../types/matrix';
import { OCTAGRAM_COORDS, PLATE_CENTER } from '../components/OctagramSvg';
import { drawArcanaSigilOnCanvas } from '../components/ArcanaSigils';
import { getArcana } from '../data/arcana';
import { truncateGraphemes } from './text';
import { describeKarmicTail } from '../data/karmicTails';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { ROMAN_NUMERALS } from './matrix';

export type PosterEdition = 'midnight' | 'linen' | 'crimson';

export interface PosterOptions {
  chart: MatrixChart;
  displayName?: string;
  includeDateLabel?: boolean;
  edition?: PosterEdition;
}

export interface QuoteCardOptions {
  prompt: string;
  sourceLabel: string;
  pairTitle: string;
  footnote?: string;
}

const POSTER_W = 1080;
const POSTER_H = 1920;
const CARD_W = 1080;
const CARD_H = 1500;
const QUOTE_W = 1080;
const QUOTE_H = 1350;

interface PosterTheme {
  edition: PosterEdition;
  isDark: boolean;
  bgTop: string;
  bgMid: string;
  bgBot: string;
  plateTop: string;
  plateBot: string;
  ink: string;
  muted: string;
  subtle: string;
  brassHi: string;
  brassMid: string;
  brassLo: string;
  bezelDark: string;
  bezelInk: string;
  copperHi: string;
  copperMid: string;
  copperLo: string;
  copperCasing: string;
  sageHi: string;
  sageMid: string;
  sageCasing: string;
  accentOrnament: string;
  rule: string;
  ruleStrong: string;
  medallionTop: string;
  medallionBot: string;
  medallionStroke: string;
  medallionPrimary: string;
  diamond: string;
  ancestral: string;
  sigilPrimary: string;
  sigilHairline: string;
  sigilAccent: string;
  dotColor: string;
  lanternRgba: [number, number, number];
  meridianRgba: string;
}

const THEMES: Record<PosterEdition, PosterTheme> = {
  midnight: {
    edition: 'midnight',
    isDark: true,
    bgTop: '#060C0A',
    bgMid: '#0B1613',
    bgBot: '#040807',
    plateTop: '#162722',
    plateBot: '#070E0C',
    ink: '#F6F0E4',
    muted: '#BDB5A6',
    subtle: '#938C80',
    brassHi: '#F7E3B1',
    brassMid: '#D4AF72',
    brassLo: '#7D5B26',
    bezelDark: '#3A260D',
    bezelInk: '#241606',
    copperHi: '#FFD08E',
    copperMid: '#EB8147',
    copperLo: '#A94121',
    copperCasing: '#521E0E',
    sageHi: '#98F5D7',
    sageMid: '#4DC49D',
    sageCasing: '#11362B',
    accentOrnament: '#E2714B',
    rule: 'rgba(212, 175, 114, 0.24)',
    ruleStrong: 'rgba(212, 175, 114, 0.54)',
    medallionTop: '#26352F',
    medallionBot: '#080F0D',
    medallionStroke: '#8F7749',
    medallionPrimary: '#E8C988',
    diamond: '#DFBA75',
    ancestral: '#9A8861',
    sigilPrimary: '#F0D59E',
    sigilHairline: '#8F7648',
    sigilAccent: '#EB8147',
    dotColor: 'rgba(212, 175, 114, 0.48)',
    lanternRgba: [228, 190, 122],
    meridianRgba: 'rgba(217, 184, 122, 0.14)',
  },
  linen: {
    edition: 'linen',
    isDark: false,
    bgTop: '#F8F3E8',
    bgMid: '#F4ECE0',
    bgBot: '#EAE0CE',
    plateTop: '#FCF9F2',
    plateBot: '#EFE5D1',
    ink: '#181614',
    muted: '#514A43',
    subtle: '#706559',
    brassHi: '#E8CC95',
    brassMid: '#A67E3E',
    brassLo: '#6B4C1D',
    bezelDark: '#4F3716',
    bezelInk: '#2B1D0C',
    copperHi: '#DE7F58',
    copperMid: '#A83E1E',
    copperLo: '#6B2411',
    copperCasing: '#531E10',
    sageHi: '#3B7866',
    sageMid: '#204A3F',
    sageCasing: '#112922',
    accentOrnament: '#A83E1E',
    rule: '#D6CBB8',
    ruleStrong: '#B2A289',
    medallionTop: '#FFFDF9',
    medallionBot: '#EFE5D2',
    medallionStroke: '#665D53',
    medallionPrimary: '#181614',
    diamond: '#181614',
    ancestral: '#585148',
    sigilPrimary: '#9B7538',
    sigilHairline: '#B89A68',
    sigilAccent: '#A83E1E',
    dotColor: '#A9997F',
    lanternRgba: [255, 250, 238],
    meridianRgba: 'rgba(155, 122, 68, 0.13)',
  },
  crimson: {
    edition: 'crimson',
    isDark: true,
    bgTop: '#160A0D',
    bgMid: '#100709',
    bgBot: '#080405',
    plateTop: '#241014',
    plateBot: '#0E0608',
    ink: '#F8EFE3',
    muted: '#C8B6AD',
    subtle: '#9F8C84',
    brassHi: '#FBE6B7',
    brassMid: '#D8AE68',
    brassLo: '#855D25',
    bezelDark: '#3E250B',
    bezelInk: '#251406',
    copperHi: '#FF9B85',
    copperMid: '#D6483B',
    copperLo: '#8F211B',
    copperCasing: '#4E110E',
    sageHi: '#E8C988',
    sageMid: '#C78A52',
    sageCasing: '#4E2C12',
    accentOrnament: '#C8342B',
    rule: 'rgba(216, 174, 104, 0.24)',
    ruleStrong: 'rgba(214, 72, 59, 0.52)',
    medallionTop: '#33171C',
    medallionBot: '#120709',
    medallionStroke: '#9E7647',
    medallionPrimary: '#F0CE8C',
    diamond: '#E5BF78',
    ancestral: '#B06A5E',
    sigilPrimary: '#F5DBA4',
    sigilHairline: '#9D423A',
    sigilAccent: '#E05245',
    dotColor: 'rgba(216, 174, 104, 0.45)',
    lanternRgba: [224, 146, 98],
    meridianRgba: 'rgba(216, 174, 104, 0.14)',
  },
};

const NODE_DRAW_LIST: NodeId[] = [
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

function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  tracking: number
): void {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * tracking;
  let cursor = cx - totalWidth / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
}

function drawTrackedLeftText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number
): number {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  let cursor = x;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
  return cursor - tracking;
}

/**
 * Draws the volumetric angled top-down lantern shaft & whisper-thin constellation meridian arcs
 * (silky clean dark space with zero dust lint specks).
 */
function drawAtmosphericBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  focalY: number,
  theme: PosterTheme
): void {
  const bgGrad = ctx.createLinearGradient(0, 0, w * 0.25, h);
  bgGrad.addColorStop(0, theme.bgTop);
  bgGrad.addColorStop(0.45, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const [lr, lg, lb] = theme.lanternRgba;

  if (theme.isDark) {
    // Softly feathered volumetric top-down golden lantern shaft (rotated radial gradients — zero hard polygon edges!)
    ctx.save();
    const drawFeatheredPosterBeam = (
      offsetX: number,
      angleRad: number,
      rx: number,
      ry: number,
      peakAlpha: number
    ) => {
      ctx.save();
      ctx.translate(w * 0.48 + offsetX, ry * 0.44 - 30);
      ctx.rotate(angleRad);
      ctx.scale(1, ry / Math.max(1, rx));
      const g = ctx.createRadialGradient(0, -rx * 0.28, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(${lr}, ${lg}, ${lb}, ${peakAlpha})`);
      g.addColorStop(0.3, `rgba(${lr}, ${lg}, ${lb}, ${peakAlpha * 0.54})`);
      g.addColorStop(0.62, `rgba(${lr}, ${lg}, ${lb}, ${peakAlpha * 0.18})`);
      g.addColorStop(0.86, `rgba(${lr}, ${lg}, ${lb}, ${peakAlpha * 0.04})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const beamHeight = focalY + 380;
    drawFeatheredPosterBeam(0, -0.1, 410, beamHeight, 0.165);
    drawFeatheredPosterBeam(-75, -0.16, 210, beamHeight * 0.92, 0.085);
    drawFeatheredPosterBeam(52, -0.04, 230, beamHeight * 0.96, 0.095);

    // Soft radial golden gallery pool centered behind the astrolabe
    const poolGrad = ctx.createRadialGradient(w / 2, focalY, 24, w / 2, focalY, 640);
    poolGrad.addColorStop(0, `rgba(${lr}, ${lg}, ${lb}, 0.22)`);
    poolGrad.addColorStop(0.42, `rgba(${lr}, ${lg}, ${lb}, 0.08)`);
    poolGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = poolGrad;
    ctx.fillRect(0, 0, w, h);

    // Whisper-thin sweeping celestial meridian arcs (zero dust lint!)
    ctx.strokeStyle = theme.meridianRgba;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(w / 2, focalY, 448, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(w * 0.24, focalY - 120, 560, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.78, focalY + 140, 520, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle horizontal celestial equator hairline
    const eqGrad = ctx.createLinearGradient(80, focalY, w - 80, focalY);
    eqGrad.addColorStop(0, 'rgba(217, 184, 122, 0)');
    eqGrad.addColorStop(0.2, theme.meridianRgba);
    eqGrad.addColorStop(0.8, theme.meridianRgba);
    eqGrad.addColorStop(1, 'rgba(217, 184, 122, 0)');
    ctx.strokeStyle = eqGrad;
    ctx.beginPath();
    ctx.moveTo(80, focalY);
    ctx.lineTo(w - 80, focalY);
    ctx.stroke();

    // Crimson edition subtle deep burgundy corner velvet wash
    if (theme.edition === 'crimson') {
      const crimsonWash = ctx.createRadialGradient(w / 2, h * 0.78, 40, w / 2, h * 0.78, 720);
      crimsonWash.addColorStop(0, 'rgba(168, 36, 32, 0.14)');
      crimsonWash.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = crimsonWash;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  } else {
    // Museum handmade cotton rag spotlight + fine tactile rag fibers on Archival Linen
    const spotGrad = ctx.createRadialGradient(w / 2, focalY, 36, w / 2, focalY, 860);
    spotGrad.addColorStop(0, 'rgba(255, 252, 245, 0.58)');
    spotGrad.addColorStop(0.65, 'rgba(246, 240, 228, 0.12)');
    spotGrad.addColorStop(1, 'rgba(176, 157, 127, 0.18)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    for (let i = 0; i < 2400; i += 1) {
      const x = (i * 73 + (i % 19) * 31) % w;
      const y = (i * 197 + (i % 29) * 17) % h;
      ctx.fillStyle = i % 4 === 0 ? '#FFFFFF' : '#2E251C';
      ctx.globalAlpha = i % 4 === 0 ? 0.045 : 0.016;
      ctx.fillRect(x, y, 2, 1.5);
    }
    ctx.restore();
  }
}

/**
 * Draws the architectural double-notched brass monograph frame (with crimson lacquer inlay on Edition III).
 */
function drawNotchedMonographFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: PosterTheme
): void {
  const m = 44;
  const m2 = 58;
  const n = 34;

  const frameGrad = ctx.createLinearGradient(m, m, w - m, h - m);
  frameGrad.addColorStop(0, theme.brassHi);
  frameGrad.addColorStop(0.5, theme.brassMid);
  frameGrad.addColorStop(1, theme.brassLo);

  const drawNotchedPath = (inset: number, notch: number) => {
    const l = inset;
    const r = w - inset;
    const t = inset;
    const b = h - inset;
    ctx.beginPath();
    ctx.moveTo(l + notch, t);
    ctx.lineTo(r - notch, t);
    ctx.lineTo(r - notch, t + notch);
    ctx.lineTo(r, t + notch);
    ctx.lineTo(r, b - notch);
    ctx.lineTo(r - notch, b - notch);
    ctx.lineTo(r - notch, b);
    ctx.lineTo(l + notch, b);
    ctx.lineTo(l + notch, b - notch);
    ctx.lineTo(l, b - notch);
    ctx.lineTo(l, t + notch);
    ctx.lineTo(l + notch, t + notch);
    ctx.closePath();
  };

  ctx.save();
  if (theme.edition === 'crimson') {
    // Rich lacquered crimson border ribbon sandwiched between gold hairlines
    ctx.strokeStyle = 'rgba(176, 40, 34, 0.42)';
    ctx.lineWidth = 10;
    drawNotchedPath(m + 7, n - 4);
    ctx.stroke();
  }

  ctx.strokeStyle = theme.isDark ? frameGrad : theme.brassMid;
  ctx.lineWidth = 2.2;
  drawNotchedPath(m, n);
  ctx.stroke();

  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.15;
  drawNotchedPath(m2, n - 8);
  ctx.stroke();

  const corners: Array<[number, number]> = [
    [m + 6, m + 6],
    [w - m - 24, m + 6],
    [m + 6, h - m - 24],
    [w - m - 24, h - m - 24],
  ];
  ctx.strokeStyle = theme.isDark ? theme.brassHi : theme.brassMid;
  ctx.lineWidth = 1.4;
  for (const [cx, cy] of corners) {
    ctx.strokeRect(cx, cy, 18, 18);
    ctx.fillStyle = theme.accentOrnament;
    ctx.beginPath();
    ctx.arc(cx + 9, cy + 9, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOrnamentRule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfWidth: number,
  theme: PosterTheme
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(cx - halfWidth, y, cx + halfWidth, y);
  grad.addColorStop(0, 'rgba(212, 175, 114, 0)');
  grad.addColorStop(0.22, theme.brassMid);
  grad.addColorStop(0.5, theme.brassHi);
  grad.addColorStop(0.78, theme.brassMid);
  grad.addColorStop(1, 'rgba(212, 175, 114, 0)');

  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx - 10, y);
  ctx.moveTo(cx + 10, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  ctx.fillStyle = theme.accentOrnament;
  ctx.beginPath();
  ctx.moveTo(cx, y - 4.5);
  ctx.lineTo(cx + 4.5, y);
  ctx.lineTo(cx, y + 4.5);
  ctx.lineTo(cx - 4.5, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function traceGearOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  teeth: number,
  rootR: number,
  tipR: number
): void {
  const step = (Math.PI * 2) / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.8;

    const p0x = cx + Math.cos(a0) * rootR;
    const p0y = cy + Math.sin(a0) * rootR;
    if (i === 0) ctx.moveTo(p0x, p0y);
    else ctx.lineTo(p0x, p0y);

    ctx.lineTo(cx + Math.cos(a1) * rootR, cy + Math.sin(a1) * rootR);
    ctx.lineTo(cx + Math.cos(a2) * tipR, cy + Math.sin(a2) * tipR);
    ctx.lineTo(cx + Math.cos(a3) * tipR, cy + Math.sin(a3) * tipR);
    ctx.lineTo(cx + Math.cos(a4) * rootR, cy + Math.sin(a4) * rootR);
  }
  ctx.closePath();
}

/**
 * Draws the V3 3D-lit Horological Brushed-Brass & Obsidian Astrolabe directly onto Canvas 2D.
 */
function drawHorologicalAstrolabe(
  ctx: CanvasRenderingContext2D,
  chart: MatrixChart,
  cx: number,
  cy: number,
  diameter: number,
  theme: PosterTheme
): void {
  const scale = diameter / 564; // outer bezel diameter = 2 * 282 = 564
  const c = OCTAGRAM_COORDS;
  const isDark = theme.isDark;

  ctx.save();
  ctx.translate(cx - PLATE_CENTER * scale, cy - PLATE_CENTER * scale);
  ctx.scale(scale, scale);

  // Outer physical drop shadow + warm lantern aura
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.82)' : 'rgba(24, 18, 10, 0.22)';
  ctx.shadowBlur = isDark ? 26 : 14;
  ctx.shadowOffsetY = isDark ? 12 : 6;
  ctx.fillStyle = theme.bezelDark;
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 282, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Outer thick 3D beveled brushed-gold bezel ring (lifted antique floor for 360-deg numeral contrast)
  const bezelGrad = ctx.createLinearGradient(
    PLATE_CENTER - 250,
    PLATE_CENTER - 260,
    PLATE_CENTER + 250,
    PLATE_CENTER + 260
  );
  bezelGrad.addColorStop(0, isDark ? '#B38B47' : theme.brassMid);
  bezelGrad.addColorStop(0.24, theme.brassHi);
  bezelGrad.addColorStop(0.52, isDark ? '#D6AC62' : theme.brassMid);
  bezelGrad.addColorStop(0.78, isDark ? '#9E7738' : theme.brassMid);
  bezelGrad.addColorStop(1, isDark ? '#936D31' : theme.brassLo);

  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 280, 0, Math.PI * 2);
  ctx.fill();

  // Outer bezel highlight chamfer
  ctx.strokeStyle = '#FFF5D4';
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 278.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 22 radial dividers + 22 unique clockwise engraved Roman numerals (XXII at 12 o'clock)
  ctx.font = '700 11.6px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let idx = 0; idx < 22; idx += 1) {
    const num = idx === 0 ? 22 : idx;
    const deg = (idx * 360) / 22;
    const rad = ((deg - 90) * Math.PI) / 180;
    const rx = PLATE_CENTER + Math.cos(rad) * 260;
    const ry = PLATE_CENTER + Math.sin(rad) * 260;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = 'rgba(255, 246, 218, 0.58)';
    ctx.fillText(ROMAN_NUMERALS[num], 0, 0.85);
    ctx.fillStyle = '#1D1105';
    ctx.fillText(ROMAN_NUMERALS[num], 0, 0);
    ctx.restore();

    const sepRad = (((idx - 0.5) * 360) / 22 - 90) * (Math.PI / 180);
    ctx.strokeStyle = 'rgba(42, 26, 8, 0.58)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PLATE_CENTER + Math.cos(sepRad) * 242, PLATE_CENTER + Math.sin(sepRad) * 242);
    ctx.lineTo(PLATE_CENTER + Math.cos(sepRad) * 278, PLATE_CENTER + Math.sin(sepRad) * 278);
    ctx.stroke();
  }

  // Dark inner chamfer well around outer watchmaker gear
  ctx.fillStyle = isDark ? '#0B0A08' : '#3C2D1A';
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 240, 0, Math.PI * 2);
  ctx.fill();

  // 96-tooth precision outer watchmaker gear ring
  ctx.save();
  traceGearOnCanvas(ctx, PLATE_CENTER, PLATE_CENTER, 96, 231, 237.5);
  ctx.fillStyle = bezelGrad;
  ctx.fill();
  ctx.strokeStyle = theme.bezelDark;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();

  // Recessed astronomical chamber disc
  const chamberGrad = ctx.createRadialGradient(
    PLATE_CENTER - 14,
    PLATE_CENTER - 18,
    18,
    PLATE_CENTER,
    PLATE_CENTER,
    228
  );
  chamberGrad.addColorStop(0, theme.plateTop);
  chamberGrad.addColorStop(1, theme.plateBot);
  ctx.fillStyle = chamberGrad;
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 228, 0, Math.PI * 2);
  ctx.fill();

  // 72 precision degree ticks lining chamber wall
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isCardinal = deg % 90 === 0;
    const isOctant = deg % 45 === 0;
    const inner = isCardinal ? 218 : isOctant ? 221 : 223.5;
    ctx.strokeStyle = isOctant ? theme.brassMid : theme.ruleStrong;
    ctx.globalAlpha = isCardinal ? 0.88 : isOctant ? 0.65 : 0.35;
    ctx.lineWidth = isCardinal ? 1.3 : 0.7;
    ctx.beginPath();
    ctx.moveTo(PLATE_CENTER + Math.cos(rad) * inner, PLATE_CENTER + Math.sin(rad) * inner);
    ctx.lineTo(PLATE_CENTER + Math.cos(rad) * 227, PLATE_CENTER + Math.sin(rad) * 227);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Emerald-jade Karmic aura (bottom) & copper Love-Money glow (bottom-right) on dark editions
  if (isDark) {
    const kAura = ctx.createRadialGradient(
      PLATE_CENTER,
      PLATE_CENTER + 165,
      10,
      PLATE_CENTER,
      PLATE_CENTER + 165,
      105
    );
    kAura.addColorStop(0, theme.edition === 'crimson' ? 'rgba(216, 152, 86, 0.28)' : 'rgba(72, 224, 174, 0.3)');
    kAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = kAura;
    ctx.beginPath();
    ctx.arc(PLATE_CENTER, PLATE_CENTER + 165, 105, 0, Math.PI * 2);
    ctx.fill();

    const cAura = ctx.createRadialGradient(c.M!.x, c.M!.y, 8, c.M!.x, c.M!.y, 84);
    cAura.addColorStop(0, 'rgba(244, 134, 78, 0.28)');
    cAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cAura;
    ctx.beginPath();
    ctx.arc(c.M!.x, c.M!.y, 84, 0, Math.PI * 2);
    ctx.fill();
  }

  // Compatibility luminous twin interlocking orbits
  if (chart.kind === 'compatibility') {
    const drawOrbit = (angleDeg: number, color: string, glow: string) => {
      ctx.save();
      ctx.translate(PLATE_CENTER, PLATE_CENTER);
      ctx.rotate((angleDeg * Math.PI) / 180);
      if (isDark) {
        ctx.shadowColor = glow;
        ctx.shadowBlur = 14;
      }
      ctx.strokeStyle = color;
      ctx.globalAlpha = isDark ? 0.92 : 0.72;
      ctx.lineWidth = isDark ? 2.1 : 1.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, 106, 56, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.setLineDash([2.5, 3.5]);
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(0, 0, 99, 50, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    drawOrbit(-38, theme.copperMid, theme.copperHi);
    drawOrbit(38, theme.sageMid, theme.sageHi);
  }

  // Inner harmonic ring & axes
  ctx.save();
  ctx.setLineDash([2.2, 4]);
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(c.A!.x, c.A!.y);
  ctx.lineTo(c.C!.x, c.C!.y);
  ctx.moveTo(c.B!.x, c.B!.y);
  ctx.lineTo(c.D!.x, c.D!.y);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(c.F!.x, c.F!.y);
  ctx.lineTo(c.H!.x, c.H!.y);
  ctx.moveTo(c.G!.x, c.G!.y);
  ctx.lineTo(c.I!.x, c.I!.y);
  ctx.stroke();
  ctx.restore();

  // Ancestral square & Personal diamond
  ctx.save();
  ctx.strokeStyle = theme.ancestral;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(c.F!.x, c.F!.y);
  ctx.lineTo(c.G!.x, c.G!.y);
  ctx.lineTo(c.H!.x, c.H!.y);
  ctx.lineTo(c.I!.x, c.I!.y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = theme.diamond;
  ctx.lineWidth = 2.05;
  ctx.beginPath();
  ctx.moveTo(c.A!.x, c.A!.y);
  ctx.lineTo(c.B!.x, c.B!.y);
  ctx.lineTo(c.C!.x, c.C!.y);
  ctx.lineTo(c.D!.x, c.D!.y);
  ctx.closePath();
  ctx.stroke();

  // 56-tooth inner brass escapement gear & 8-point faceted compass rose around E
  ctx.save();
  traceGearOnCanvas(ctx, PLATE_CENTER, PLATE_CENTER, 56, 40.5, 45.5);
  ctx.fillStyle = bezelGrad;
  ctx.fill();
  ctx.strokeStyle = theme.bezelDark;
  ctx.lineWidth = 0.65;
  ctx.stroke();

  ctx.fillStyle = theme.plateBot;
  ctx.beginPath();
  ctx.arc(PLATE_CENTER, PLATE_CENTER, 37.5, 0, Math.PI * 2);
  ctx.fill();

  // 8-point faceted two-tone compass rose needles
  for (let idx = 0; idx < 8; idx += 1) {
    const isCardinal = idx % 2 === 0;
    const rad = ((idx * 45 - 90) * Math.PI) / 180;
    const tipR = isCardinal ? 70 : 53;
    const sideR = 33;
    const spread = isCardinal ? 0.24 : 0.19;

    const tx = PLATE_CENTER + Math.cos(rad) * tipR;
    const ty = PLATE_CENTER + Math.sin(rad) * tipR;
    const lx = PLATE_CENTER + Math.cos(rad - spread) * sideR;
    const ly = PLATE_CENTER + Math.sin(rad - spread) * sideR;
    const rx = PLATE_CENTER + Math.cos(rad + spread) * sideR;
    const ry = PLATE_CENTER + Math.sin(rad + spread) * sideR;

    ctx.beginPath();
    ctx.moveTo(PLATE_CENTER, PLATE_CENTER);
    ctx.lineTo(lx, ly);
    ctx.lineTo(tx, ty);
    ctx.closePath();
    ctx.fillStyle = theme.brassHi;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(PLATE_CENTER, PLATE_CENTER);
    ctx.lineTo(rx, ry);
    ctx.lineTo(tx, ty);
    ctx.closePath();
    ctx.fillStyle = theme.brassLo;
    ctx.fill();
  }
  ctx.restore();

  // Talents inlaid brass spire
  ctx.strokeStyle = theme.brassMid;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(c.B!.x, c.B!.y);
  ctx.lineTo(c.B2!.x, c.B2!.y);
  ctx.stroke();

  // Karmic tail inlaid emerald-sage channel
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.sageCasing;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(c.D2!.x, c.D2!.y);
  ctx.lineTo(c.D!.x, c.D!.y);
  ctx.stroke();

  if (isDark) {
    ctx.shadowColor = theme.sageHi;
    ctx.shadowBlur = 10;
  }
  ctx.strokeStyle = theme.sageMid;
  ctx.lineWidth = 3.1;
  ctx.beginPath();
  ctx.moveTo(c.D2!.x, c.D2!.y);
  ctx.lineTo(c.D!.x, c.D!.y);
  ctx.stroke();
  ctx.restore();

  // Love & Money inlaid incandescent copper channel
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.copperCasing;
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(c.D2!.x, c.D2!.y);
  ctx.lineTo(c.C2!.x, c.C2!.y);
  ctx.stroke();

  const bridgeGrad = ctx.createLinearGradient(c.D2!.x, c.D2!.y, c.C2!.x, c.C2!.y);
  bridgeGrad.addColorStop(0, theme.copperLo);
  bridgeGrad.addColorStop(0.5, theme.copperMid);
  bridgeGrad.addColorStop(1, theme.copperHi);
  if (isDark) {
    ctx.shadowColor = theme.copperHi;
    ctx.shadowBlur = 12;
  }
  ctx.strokeStyle = bridgeGrad;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(c.D2!.x, c.D2!.y);
  ctx.lineTo(c.C2!.x, c.C2!.y);
  ctx.stroke();
  ctx.restore();

  // Fine-line engraved metallic Love (near L) and Stewardship Coin (near K) horological medallions
  ctx.save();
  ctx.save();
  ctx.translate(c.L!.x + 20, c.L!.y + 20);
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
  ctx.fillStyle = theme.medallionBot;
  ctx.fill();
  ctx.strokeStyle = theme.copperHi;
  ctx.lineWidth = 1.05;
  ctx.stroke();
  if (typeof Path2D !== 'undefined') {
    ctx.scale(0.78, 0.78);
    ctx.strokeStyle = '#FAD2A8';
    ctx.lineWidth = 1.35;
    ctx.stroke(
      new Path2D(
        'M0 3.7C-2.8 1.3 -5.1 -0.8 -5.1 -2.8C-5.1 -4.4 -3.8 -5.5 -2.2 -5.5C-1.2 -5.5 -0.4 -4.9 0 -4.1C0.4 -4.9 1.2 -5.5 2.2 -5.5C3.8 -5.5 5.1 -4.4 5.1 -2.8C5.1 -0.8 2.8 1.3 0 3.7Z'
      )
    );
  }
  ctx.restore();

  ctx.save();
  ctx.translate(c.K!.x + 20, c.K!.y + 20);
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
  ctx.fillStyle = theme.medallionBot;
  ctx.fill();
  ctx.strokeStyle = theme.sageHi;
  ctx.lineWidth = 1.05;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 4.7, 0, Math.PI * 2);
  ctx.strokeStyle = theme.brassHi;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -3.2);
  ctx.lineTo(2.7, 0);
  ctx.lineTo(0, 3.2);
  ctx.lineTo(-2.7, 0);
  ctx.closePath();
  ctx.strokeStyle = '#FCE7BC';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // 3D Sculpted Jewel Obsidian-Enamel Medallions with Cinzel lining numerals
  for (const id of NODE_DRAW_LIST) {
    const coord = c[id];
    const node = chart.nodes[id];
    if (!coord || !node) continue;

    const isPrimary = coord.tier === 'primary';
    const isCenter = id === 'E';
    const isAncInner = coord.tier === 'ancestral_inner';
    const isKarmic = KARMIC_SET.has(id);
    const isBridge = BRIDGE_SET.has(id);
    const r = isCenter ? coord.radius + 2 : isAncInner ? 7.8 : coord.radius;
    const bezelR = r + (isCenter ? 4.8 : isPrimary ? 3.6 : isAncInner ? 1.4 : 2.1);

    ctx.save();
    if (isAncInner) {
      ctx.globalAlpha = 0.82;
    }
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.72)' : 'rgba(24, 22, 20, 0.16)';
    ctx.shadowBlur = isDark ? (isAncInner ? 3 : 6) : 3;
    ctx.shadowOffsetY = isDark ? (isAncInner ? 1.4 : 2.4) : 1.2;

    // Outer sculpted gold bezel
    ctx.beginPath();
    ctx.arc(coord.x, coord.y, bezelR, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? bezelGrad : theme.brassMid;
    ctx.fill();
    ctx.restore();

    ctx.save();
    if (isAncInner) {
      ctx.globalAlpha = 0.86;
    }
    // Inner convex jewel dome
    const medGrad = ctx.createRadialGradient(
      coord.x - r * 0.28,
      coord.y - r * 0.3,
      1,
      coord.x,
      coord.y,
      r
    );
    medGrad.addColorStop(0, theme.medallionTop);
    medGrad.addColorStop(1, theme.medallionBot);

    ctx.beginPath();
    ctx.arc(coord.x, coord.y, r, 0, Math.PI * 2);
    ctx.fillStyle = medGrad;
    ctx.fill();

    ctx.strokeStyle =
      isKarmic && !isPrimary
        ? theme.sageMid
        : isBridge
          ? theme.copperMid
          : isPrimary
            ? theme.medallionPrimary
            : theme.medallionStroke;
    ctx.lineWidth = isPrimary ? 1.55 : isAncInner ? 0.85 : 1.1;
    ctx.stroke();

    const fontSize = isCenter
      ? 21.5
      : isPrimary
        ? 15.8
        : coord.tier === 'corner'
          ? 13
          : isAncInner
            ? 8.4
            : 11.2;
    ctx.fillStyle = isDark ? (isPrimary ? '#FFF1CA' : theme.ink) : theme.ink;
    ctx.font = `600 ${fontSize}px "Cinzel", "Source Sans 3", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(node.value), coord.x, coord.y + 0.5);
    ctx.restore();
  }

  ctx.restore();
}

function wrapAllLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let line = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function resolvePrivacySafeSubject(
  chart: MatrixChart,
  displayName: string | undefined,
  includeDateLabel: boolean,
  fallback: string,
  maxLen = 42
): string {
  const explicit = (displayName ?? '').trim();
  if (explicit) {
    const trimmed = truncateGraphemes(explicit, maxLen);
    return trimmed.toLowerCase() === 'preview plate' ? 'Preview Plate' : trimmed;
  }
  const chartLabel = (chart.label ?? '').trim();
  const isRawDate =
    Boolean(chartLabel) &&
    (chartLabel === chart.birthDateSummary || ISO_DATE_RE.test(chartLabel));
  const candidate = !chartLabel || (isRawDate && !includeDateLabel) ? fallback : chartLabel;
  const trimmed = truncateGraphemes(candidate, maxLen);
  return trimmed.toLowerCase() === 'preview plate' ? 'Preview Plate' : trimmed;
}

/**
 * Fits 1 to 2 complete sentences cleanly within maxLines, ALWAYS ending on real sentence punctuation
 * (zero awkward mid-sentence "..." ellipsis on collector prints, preserving closing quotation marks).
 */
function fitCompleteSentences(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const sentences = cleaned.match(/[^.!?]+[.!?]+[\u201D"']*/g)?.map((s) => s.trim()) ?? [cleaned];
  let bestLines: string[] | null = null;
  let accumulated = '';

  for (const sentence of sentences) {
    const candidate = accumulated ? `${accumulated} ${sentence}` : sentence;
    const lines = wrapAllLines(ctx, candidate, maxWidth);
    if (lines.length <= maxLines) {
      accumulated = candidate;
      bestLines = lines;
    } else {
      break;
    }
  }

  if (bestLines) return bestLines;

  const firstOnly = wrapAllLines(ctx, sentences[0], maxWidth);
  return firstOnly.slice(0, maxLines + 1);
}

export async function renderPosterDataUrl(options: PosterOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const {
    chart,
    displayName,
    includeDateLabel = false,
    edition = 'midnight',
  } = options;
  const theme = THEMES[edition] ?? THEMES.midnight;
  const isCompat = chart.kind === 'compatibility';

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize Canvas 2D context.');
  }

  drawAtmosphericBackdrop(ctx, POSTER_W, POSTER_H, 704, theme);
  drawNotchedMonographFrame(ctx, POSTER_W, POSTER_H, theme);

  // Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.isDark ? theme.brassMid : theme.muted;
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  drawTrackedCenteredText(
    ctx,
    isCompat ? 'COMPATIBILITY MONOGRAPH' : 'PERSONAL ARCANA PLATE',
    POSTER_W / 2,
    126,
    3.6
  );

  drawOrnamentRule(ctx, POSTER_W / 2, 152, 92, theme);

  ctx.fillStyle = theme.ink;
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('ArcanaPair', POSTER_W / 2, 222);

  // Subject heading (respect privacy: no raw birth date unless explicitly toggled on)
  const heading = resolvePrivacySafeSubject(
    chart,
    displayName,
    includeDateLabel,
    isCompat ? 'Shared Matrix' : 'Destiny Matrix',
    42
  );
  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
  ctx.font = '500 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(heading, POSTER_W / 2, 274);

  ctx.fillStyle = theme.muted;
  ctx.font = '400 21px "Source Sans 3", system-ui, sans-serif';
  if (includeDateLabel && chart.birthDateSummary) {
    ctx.fillText(chart.birthDateSummary, POSTER_W / 2, 310);
  } else {
    ctx.fillText(
      isCompat ? 'Merged-Vertices Rule v1.1' : '22 Arcana Cultural Numerology — Rule v1.1',
      POSTER_W / 2,
      310
    );
  }

  // Open circular V3 Horological Astrolabe centerpiece
  drawHorologicalAstrolabe(ctx, chart, POSTER_W / 2, 704, 720, theme);

  // Centered Engraved Brass Sigil Medallion above Core Archetype Title
  const coreEntry = getArcana(chart.nodes.E.value);
  const tailEntry = describeKarmicTail(chart.karmicTail.inner, chart.karmicTail.middle, chart.karmicTail.outer);
  const compatEntry = isCompat ? COMPATIBILITY_DATA[chart.nodes.E.value] : null;

  const sigilCy = 1138;
  ctx.save();
  ctx.beginPath();
  ctx.arc(POSTER_W / 2, sigilCy, 46, 0, Math.PI * 2);
  ctx.fillStyle = theme.plateTop;
  ctx.fill();
  ctx.strokeStyle = theme.brassMid;
  ctx.lineWidth = 1.65;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(POSTER_W / 2, sigilCy, 40.5, 0, Math.PI * 2);
  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();

  drawArcanaSigilOnCanvas(ctx, coreEntry.number, POSTER_W / 2, sigilCy, 60, {
    primary: theme.sigilPrimary,
    hairline: theme.sigilHairline,
    accent: theme.sigilAccent,
  });

  // Centered Archetype Display Title
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
  const archetypeTitle = compatEntry
    ? `${coreEntry.roman} — ${compatEntry.unionTitle}`
    : `${coreEntry.roman} — ${coreEntry.title}`;
  let titleSize = 46;
  ctx.font = `600 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  while (titleSize > 32 && ctx.measureText(archetypeTitle).width > 840) {
    titleSize -= 2;
    ctx.font = `600 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.fillText(archetypeTitle, POSTER_W / 2, 1236);

  // Centered complete-sentence editorial reflection (zero mid-sentence "..." ellipsis)
  ctx.fillStyle = theme.muted;
  ctx.font = '400 22px "Source Sans 3", system-ui, sans-serif';
  const summaryText = compatEntry ? compatEntry.gift : coreEntry.essence;
  const summaryLines = fitCompleteSentences(ctx, summaryText, 820, 2);
  let sumY = summaryLines.length === 1 ? 1286 : 1274;
  for (const line of summaryLines) {
    ctx.fillText(line, POSTER_W / 2, sumY);
    sumY += 30;
  }

  // Ruled Horological Ledger Enclosure
  const leftCol = 110;
  const rightCol = POSTER_W - 110;

  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(leftCol, 1344);
  ctx.lineTo(rightCol, 1344);
  ctx.stroke();

  const ledgerRows: Array<{ label: string; detail: string; value: string; accent?: string }> = [
    {
      label: 'KARMIC TAIL',
      detail: tailEntry.title,
      value: chart.karmicTail.key,
      accent: theme.sageMid,
    },
    {
      label: 'TALENTS TRIAD',
      detail: `${getArcana(chart.talents[0]).title} at month vertex`,
      value: chart.talents.join('-'),
      accent: theme.isDark ? theme.brassHi : theme.ink,
    },
    {
      label: 'LOVE AND MONEY BRIDGE',
      detail: `Love ${chart.loveLine.join('-')}   |   Money ${chart.moneyLine.join('-')}`,
      value: `${chart.nodes.L.value} / ${chart.nodes.M.value} / ${chart.nodes.K.value}`,
      accent: theme.copperMid,
    },
    {
      label: 'PURPOSES',
      detail: 'Personal, Social, Spiritual',
      value: `${chart.nodes.personalPurpose.value} / ${chart.nodes.socialPurpose.value} / ${chart.nodes.spiritualPurpose.value}`,
      accent: theme.isDark ? theme.brassHi : theme.ink,
    },
  ];

  let rowY = 1388;
  ledgerRows.forEach((row, idx) => {
    ctx.fillStyle = theme.ink;
    ctx.font = '600 20.5px "Source Sans 3", system-ui, sans-serif';
    const labelEnd = drawTrackedLeftText(ctx, row.label, leftCol, rowY, 1.5);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.accent ?? theme.ink;
    ctx.font = '600 26px "Source Sans 3", system-ui, sans-serif';
    const valueWidth = ctx.measureText(row.value).width;
    ctx.fillText(row.value, rightCol, rowY + 1);

    // Precision geometric dot leaders
    const dotStep = 14;
    const dotStart = Math.ceil((labelEnd + 20) / dotStep) * dotStep;
    const dotEnd = rightCol - valueWidth - 22;
    if (dotEnd >= dotStart + dotStep) {
      ctx.save();
      ctx.fillStyle = theme.dotColor;
      for (let dx = dotStart; dx <= dotEnd; dx += dotStep) {
        ctx.beginPath();
        ctx.arc(dx, rowY - 6.5, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.muted;
    ctx.font = '400 19.5px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText(row.detail, leftCol, rowY + 28);

    if (idx < ledgerRows.length - 1) {
      ctx.strokeStyle = theme.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftCol, rowY + 46);
      ctx.lineTo(rightCol, rowY + 46);
      ctx.stroke();
    }
    rowY += 84;
  });

  // Closing ledger brass hairline (leaving >= 84px clean breathing margin above colophon)
  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(leftCol, 1696);
  ctx.lineTo(rightCol, 1696);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.muted;
  ctx.font = 'italic 21px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    'Cultural numerology and self-reflection print — no birth dates stored.',
    POSTER_W / 2,
    1780
  );

  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
  ctx.font = '600 22px "Source Sans 3", system-ui, sans-serif';
  drawTrackedCenteredText(ctx, 'arcanapair.com', POSTER_W / 2, 1822, 1.8);

  return canvas.toDataURL('image/png');
}

/**
 * Renders a portrait Collector Foil Tarot Keepsake Card (1080 x 1500) in any of the 3 editions.
 */
export async function renderFoilCardDataUrl(options: PosterOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const {
    chart,
    displayName,
    includeDateLabel = false,
    edition = 'midnight',
  } = options;
  const theme = THEMES[edition] ?? THEMES.midnight;
  const isCompat = chart.kind === 'compatibility';
  const coreEntry = getArcana(chart.nodes.E.value);
  const compatEntry = isCompat ? COMPATIBILITY_DATA[chart.nodes.E.value] : null;

  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize Canvas 2D context.');
  }

  drawAtmosphericBackdrop(ctx, CARD_W, CARD_H, 640, theme);
  drawNotchedMonographFrame(ctx, CARD_W, CARD_H, theme);

  // Diagonal hot-foil sheen wash across the card
  if (theme.isDark) {
    const sheen = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    sheen.addColorStop(0, 'rgba(255, 240, 200, 0.04)');
    sheen.addColorStop(0.45, 'rgba(245, 212, 144, 0.09)');
    sheen.addColorStop(0.58, 'rgba(255, 248, 224, 0.03)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(58, 58, CARD_W - 116, CARD_H - 116);
  }

  // Top banner title matching the Hero Foil Card aesthetic
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
  const bannerLabel = compatEntry
    ? `${coreEntry.roman} — ${compatEntry.unionTitle.toUpperCase()}`
    : `${coreEntry.roman} — ${coreEntry.title.toUpperCase()}`;
  let bannerSize = 36;
  ctx.font = `600 ${bannerSize}px "Cinzel", Georgia, serif`;
  while (bannerSize > 24 && ctx.measureText(bannerLabel).width > 820) {
    bannerSize -= 2;
    ctx.font = `600 ${bannerSize}px "Cinzel", Georgia, serif`;
  }
  ctx.fillText(bannerLabel, CARD_W / 2, 160);

  drawOrnamentRule(ctx, CARD_W / 2, 194, 240, theme);

  // Large architectural gilded sanctuary frame & radiant burst surrounding the Arcana Sigil
  const artCx = CARD_W / 2;
  const artCy = 610;

  ctx.save();
  // Fine sunburst rays behind emblem
  ctx.strokeStyle = theme.brassMid;
  for (let i = 0; i < 32; i += 1) {
    const a = (i * Math.PI * 2) / 32;
    const outerR = i % 4 === 0 ? 310 : i % 2 === 0 ? 260 : 215;
    ctx.globalAlpha = i % 4 === 0 ? 0.34 : 0.16;
    ctx.lineWidth = i % 4 === 0 ? 1.4 : 0.8;
    ctx.beginPath();
    ctx.moveTo(artCx + Math.cos(a) * 108, artCy + Math.sin(a) * 108);
    ctx.lineTo(artCx + Math.cos(a) * outerR, artCy + Math.sin(a) * outerR);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Concentric engraved astrolabe rings around centerpiece sigil
  ctx.strokeStyle = theme.brassMid;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(artCx, artCy, 250, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(artCx, artCy, 272, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Central sculpted sanctuary medallion with fine hot-stamped foil filigree rings & faceted compass rays
  const medGrad = ctx.createRadialGradient(artCx - 24, artCy - 30, 12, artCx, artCy, 192);
  medGrad.addColorStop(0, theme.plateTop);
  medGrad.addColorStop(1, theme.plateBot);
  ctx.fillStyle = medGrad;
  ctx.beginPath();
  ctx.arc(artCx, artCy, 186, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = theme.brassHi;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = theme.brassMid;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(artCx, artCy, 174, 0, Math.PI * 2);
  ctx.stroke();

  // Delicate octagonal foil lattice & inner compass framing the centerpiece sigil
  ctx.save();
  ctx.strokeStyle = theme.brassMid;
  ctx.globalAlpha = 0.44;
  ctx.lineWidth = 1.0;
  for (let rot = 0; rot < 2; rot += 1) {
    ctx.save();
    ctx.translate(artCx, artCy);
    ctx.rotate((rot * Math.PI) / 4);
    ctx.strokeRect(-112, -112, 224, 224);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(artCx, artCy, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Refined delicate hot-stamped center sigil proportion (avoids chunky scaled strokes)
  drawArcanaSigilOnCanvas(ctx, coreEntry.number, artCx, artCy, 142, {
    primary: theme.sigilPrimary,
    hairline: theme.sigilHairline,
    accent: theme.sigilAccent,
  });

  // Four miniature outer matrix vertex pills around the sanctuary ring (A Left, B Top, C Right, D Bottom)
  const cardVertices: Array<{ x: number; y: number; val: number }> = [
    { x: artCx - 250, y: artCy, val: chart.nodes.A.value },
    { x: artCx, y: artCy - 250, val: chart.nodes.B.value },
    { x: artCx + 250, y: artCy, val: chart.nodes.C.value },
    { x: artCx, y: artCy + 250, val: chart.nodes.D.value },
  ];
  for (const v of cardVertices) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(v.x, v.y, 28, 0, Math.PI * 2);
    ctx.fillStyle = theme.medallionBot;
    ctx.fill();
    ctx.strokeStyle = theme.brassMid;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
    ctx.font = '600 22px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(v.val), v.x, v.y + 1);
    ctx.restore();
  }

  // Subject Name & Optional Birth Date (consistent privacy-safe normalization with 9:16 posters)
  const subject = resolvePrivacySafeSubject(
    chart,
    displayName,
    includeDateLabel,
    isCompat ? 'Shared Matrix' : 'Destiny Matrix',
    42
  );
  ctx.fillStyle = theme.ink;
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(subject, CARD_W / 2, 978);

  ctx.fillStyle = theme.brassMid;
  ctx.font = '500 22px "Source Sans 3", system-ui, sans-serif';
  const metaLine =
    includeDateLabel && chart.birthDateSummary
      ? `${chart.birthDateSummary}   |   Karmic Tail ${chart.karmicTail.key}`
      : `Karmic Tail ${chart.karmicTail.key}   |   Love & Money ${chart.nodes.L.value}-${chart.nodes.M.value}-${chart.nodes.K.value}`;
  ctx.fillText(metaLine, CARD_W / 2, 1022);

  drawOrnamentRule(ctx, CARD_W / 2, 1060, 160, theme);

  // Poetic complete-sentence essence
  ctx.fillStyle = theme.muted;
  ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
  const cardQuote = compatEntry ? compatEntry.gift : coreEntry.essence;
  const quoteLines = fitCompleteSentences(ctx, cardQuote, 780, 3);
  let qY = 1120;
  for (const line of quoteLines) {
    ctx.fillText(line, CARD_W / 2, qY);
    qY += 38;
  }

  // Generous >= 84px margin above footer colophon
  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(140, 1282);
  ctx.lineTo(CARD_W - 140, 1282);
  ctx.stroke();

  ctx.fillStyle = theme.muted;
  ctx.font = 'italic 20px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Collector Foil Keepsake — 22 Arcana Rule v1.1', CARD_W / 2, 1368);

  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
  ctx.font = '600 22px "Source Sans 3", system-ui, sans-serif';
  drawTrackedCenteredText(ctx, 'arcanapair.com', CARD_W / 2, 1408, 1.8);

  return canvas.toDataURL('image/png');
}

/**
 * Renders a collector 4:5 (1080 x 1350) heirloom ivory-cotton & hot-stamped gold
 * Couple Reflection Quote Card PNG for CoupleConversationDeck sharing.
 */
export async function renderQuoteCardDataUrl(options: QuoteCardOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { prompt, sourceLabel, pairTitle, footnote } = options;
  const theme = THEMES.linen;

  const canvas = document.createElement('canvas');
  canvas.width = QUOTE_W;
  canvas.height = QUOTE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize Canvas 2D context.');
  }

  // Warm handmade cotton-rag parchment background with delicate rag texture
  drawAtmosphericBackdrop(ctx, QUOTE_W, QUOTE_H, QUOTE_H * 0.48, theme);

  // Subtle inner gilded paper mat warmth
  const matGrad = ctx.createRadialGradient(
    QUOTE_W / 2,
    QUOTE_H * 0.45,
    40,
    QUOTE_W / 2,
    QUOTE_H * 0.45,
    620
  );
  matGrad.addColorStop(0, 'rgba(255, 253, 247, 0.56)');
  matGrad.addColorStop(1, 'rgba(222, 206, 178, 0.14)');
  ctx.fillStyle = matGrad;
  ctx.fillRect(58, 58, QUOTE_W - 116, QUOTE_H - 116);

  // Architectural double-notched hot-stamped antique brass border
  drawNotchedMonographFrame(ctx, QUOTE_W, QUOTE_H, theme);

  // Delicate inner gilded corner filigree arcs & celestial stars
  ctx.save();
  ctx.strokeStyle = theme.brassMid;
  ctx.lineWidth = 1.25;
  const drawFiligreeCorner = (x: number, y: number, sx: number, sy: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.quadraticCurveTo(0, 0, 56, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, 42);
    ctx.quadraticCurveTo(14, 14, 42, 14);
    ctx.stroke();
    ctx.fillStyle = theme.brassMid;
    ctx.beginPath();
    ctx.arc(24, 24, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawFiligreeCorner(86, 86, 1, 1);
  drawFiligreeCorner(QUOTE_W - 86, 86, -1, 1);
  drawFiligreeCorner(86, QUOTE_H - 86, 1, -1);
  drawFiligreeCorner(QUOTE_W - 86, QUOTE_H - 86, -1, -1);
  ctx.restore();

  // Top quiet archival masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.brassLo;
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  drawTrackedCenteredText(ctx, 'COUPLE REFLECTION DECK', QUOTE_W / 2, 152, 3.8);

  drawOrnamentRule(ctx, QUOTE_W / 2, 186, 120, theme);

  const safePair = truncateGraphemes(pairTitle || 'Shared Matrix', 44);
  ctx.fillStyle = theme.ink;
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(safePair, QUOTE_W / 2, 248);

  // Source badge hairline pill
  const safeSource = truncateGraphemes(sourceLabel || 'Rule v1.1 Reflection', 54);
  ctx.font = '500 21px "Source Sans 3", system-ui, sans-serif';
  const badgeW = Math.min(720, Math.max(260, ctx.measureText(safeSource).width + 64));
  const badgeX = (QUOTE_W - badgeW) / 2;
  const badgeY = 278;

  const badgeH = 44;
  const badgeR = badgeH / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 252, 244, 0.78)';
  ctx.strokeStyle = theme.brassMid;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(badgeX + badgeR, badgeY);
  ctx.lineTo(badgeX + badgeW - badgeR, badgeY);
  ctx.arc(badgeX + badgeW - badgeR, badgeY + badgeR, badgeR, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(badgeX + badgeR, badgeY + badgeH);
  ctx.arc(badgeX + badgeR, badgeY + badgeR, badgeR, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = theme.brassLo;
  ctx.font = '600 20px "Source Sans 3", system-ui, sans-serif';
  ctx.fillText(safeSource, QUOTE_W / 2, badgeY + 29);

  // Delicate engraved open-quotation star mark above the quote
  ctx.save();
  ctx.fillStyle = theme.brassMid;
  ctx.font = 'italic 76px "Cormorant Garamond", Georgia, serif';
  ctx.globalAlpha = 0.55;
  ctx.fillText('\u201C', QUOTE_W / 2, 444);
  ctx.restore();

  // Main poetic conversation prompt (auto-calibrated editorial size, zero clipping)
  const cleanPrompt = prompt.trim();
  let quoteSize = 62;
  ctx.font = `italic 600 ${quoteSize}px "Cormorant Garamond", Georgia, serif`;
  let promptLines = wrapAllLines(ctx, cleanPrompt, 760);
  while (promptLines.length > 5 && quoteSize > 42) {
    quoteSize -= 4;
    ctx.font = `italic 600 ${quoteSize}px "Cormorant Garamond", Georgia, serif`;
    promptLines = wrapAllLines(ctx, cleanPrompt, 760);
  }

  const lineHeight = Math.round(quoteSize * 1.28);
  const blockH = promptLines.length * lineHeight;
  let quoteY = Math.round(646 - blockH / 2 + quoteSize * 0.72);
  ctx.fillStyle = theme.ink;
  for (const line of promptLines) {
    ctx.fillText(line, QUOTE_W / 2, quoteY);
    quoteY += lineHeight;
  }

  // Ornamental divider & optional complete-sentence editorial footnote
  const ruleY = Math.max(888, quoteY + 34);
  drawOrnamentRule(ctx, QUOTE_W / 2, ruleY, 150, theme);

  if (footnote && footnote.trim()) {
    ctx.fillStyle = theme.muted;
    ctx.font = '400 24px "Source Sans 3", system-ui, sans-serif';
    const noteLines = fitCompleteSentences(ctx, footnote.trim(), 740, 2);
    let ny = ruleY + 56;
    for (const line of noteLines) {
      ctx.fillText(line, QUOTE_W / 2, ny);
      ny += 34;
    }
  }

  // Generous >= 84px clean breathing margin above colophon
  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(150, 1118);
  ctx.lineTo(QUOTE_W - 150, 1118);
  ctx.stroke();

  ctx.fillStyle = theme.muted;
  ctx.font = 'italic 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Cultural numerology conversation keepsake — Rule v1.1', QUOTE_W / 2, 1204);

  ctx.fillStyle = theme.ink;
  ctx.font = '600 23px "Source Sans 3", system-ui, sans-serif';
  drawTrackedCenteredText(ctx, 'arcanapair.com', QUOTE_W / 2, 1246, 1.8);

  return canvas.toDataURL('image/png');
}

export interface KarmicTailCardOptions {
  displayName?: string;
  includeDateLabel?: boolean;
  edition?: PosterEdition;
}

/**
 * Renders a striking 1080 x 1350 obsidian-and-gold Karmic Tail Code Card PNG
 * showcasing the giant serif triple (e.g. 15 — 8 — 11), original ArcanaPair title,
 * shadow insight, weekly micro-step, and reflection anchor.
 */
export async function renderKarmicTailCard(
  chart: MatrixChart,
  width = 1080,
  height = 1350,
  options?: KarmicTailCardOptions
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const edition = options?.edition ?? 'midnight';
  const theme = THEMES[edition] ?? THEMES.midnight;
  const tail = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize Canvas 2D context.');
  }

  const scaleX = width / 1080;
  const scaleY = height / 1350;
  ctx.save();
  ctx.scale(scaleX, scaleY);

  const W = 1080;
  const H = 1350;

  drawAtmosphericBackdrop(ctx, W, H, 450, theme);

  // Subtle emerald-gold sanctuary glow behind the Karmic Tail triple
  if (theme.isDark) {
    const karmicGlow = ctx.createRadialGradient(W / 2, 415, 24, W / 2, 415, 420);
    karmicGlow.addColorStop(0, 'rgba(82, 199, 160, 0.16)');
    karmicGlow.addColorStop(0.55, 'rgba(217, 179, 114, 0.08)');
    karmicGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = karmicGlow;
    ctx.fillRect(58, 58, W - 116, H - 116);
  }

  drawNotchedMonographFrame(ctx, W, H, theme);

  // Top Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.isDark ? theme.brassMid : theme.muted;
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  drawTrackedCenteredText(ctx, 'KARMIC TAIL CODE CARD', W / 2, 132, 4.0);

  drawOrnamentRule(ctx, W / 2, 164, 150, theme);

  const subject = resolvePrivacySafeSubject(
    chart,
    options?.displayName,
    Boolean(options?.includeDateLabel),
    chart.kind === 'compatibility' ? 'Shared Matrix' : 'Destiny Matrix',
    40
  );
  ctx.fillStyle = theme.muted;
  ctx.font = '500 24px "Source Sans 3", system-ui, sans-serif';
  const subjectMeta =
    options?.includeDateLabel && chart.birthDateSummary
      ? `${subject}  |  ${chart.birthDateSummary}`
      : `${subject}  |  Rule v1.1`;
  ctx.fillText(subjectMeta, W / 2, 212);

  // Ornamental circular compass halo framing the Giant Serif Karmic Triple
  ctx.save();
  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(W / 2, 392, 164, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([3, 6]);
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.arc(W / 2, 392, 184, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Giant Serif Karmic Triple (e.g. 15 — 8 — 11)
  const tripleText = `${chart.karmicTail.inner} \u2014 ${chart.karmicTail.middle} \u2014 ${chart.karmicTail.outer}`;
  const goldGrad = ctx.createLinearGradient(W / 2 - 280, 320, W / 2 + 280, 440);
  goldGrad.addColorStop(0, theme.isDark ? '#E8C57B' : theme.brassLo);
  goldGrad.addColorStop(0.5, theme.isDark ? '#FFF2CA' : theme.ink);
  goldGrad.addColorStop(1, theme.isDark ? '#CFA254' : theme.brassLo);

  ctx.save();
  if (theme.isDark) {
    ctx.shadowColor = 'rgba(242, 206, 132, 0.32)';
    ctx.shadowBlur = 24;
  }
  ctx.fillStyle = goldGrad;
  ctx.font = '600 124px "Cinzel", "Cormorant Garamond", Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(tripleText, W / 2, 394);
  ctx.restore();

  // Arcana subtitle labels for the 3 nodes (D2 | D1 | D)
  ctx.textBaseline = 'alphabetic';
  const aInner = getArcana(chart.karmicTail.inner);
  const aMid = getArcana(chart.karmicTail.middle);
  const aOuter = getArcana(chart.karmicTail.outer);
  ctx.fillStyle = theme.sageHi;
  ctx.font = '500 20px "Source Sans 3", system-ui, sans-serif';
  ctx.fillText(
    `${aInner.roman} ${aInner.title}  |  ${aMid.roman} ${aMid.title}  |  ${aOuter.roman} ${aOuter.title}`,
    W / 2,
    494
  );

  // Original ArcanaPair Karmic Tail Title
  ctx.fillStyle = theme.ink;
  let titleFont = 52;
  ctx.font = `600 ${titleFont}px "Cormorant Garamond", Georgia, serif`;
  while (titleFont > 34 && ctx.measureText(tail.title).width > 820) {
    titleFont -= 2;
    ctx.font = `600 ${titleFont}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.fillText(tail.title, W / 2, 578);

  drawOrnamentRule(ctx, W / 2, 616, 180, theme);

  // Shadow Insight Block
  const colX = 128;
  const colW = W - 256;

  ctx.textAlign = 'left';
  ctx.fillStyle = theme.isDark ? theme.copperHi : theme.copperMid;
  ctx.font = '600 18px "Cinzel", Georgia, serif';
  drawTrackedLeftText(ctx, 'SHADOW HABIT TO NOTICE', colX, 676, 2.2);

  ctx.fillStyle = theme.ink;
  ctx.font = '400 24px "Source Sans 3", system-ui, sans-serif';
  const shadowLines = fitCompleteSentences(ctx, tail.shadowLoop, colW, 3);
  let yCursor = 716;
  for (const line of shadowLines) {
    ctx.fillText(line, colX, yCursor);
    yCursor += 34;
  }

  // Hairline divider
  const stepBoxY = Math.max(844, yCursor + 22);
  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(colX, stepBoxY);
  ctx.lineTo(W - colX, stepBoxY);
  ctx.stroke();

  // One Step This Week Block
  ctx.fillStyle = theme.isDark ? theme.sageHi : theme.sageMid;
  ctx.font = '600 18px "Cinzel", Georgia, serif';
  drawTrackedLeftText(ctx, 'ONE STEP THIS WEEK', colX, stepBoxY + 42, 2.2);

  ctx.fillStyle = theme.ink;
  ctx.font = '400 24px "Source Sans 3", system-ui, sans-serif';
  const weeklyLines = fitCompleteSentences(ctx, tail.weeklyStep, colW, 3);
  let wY = stepBoxY + 82;
  for (const line of weeklyLines) {
    ctx.fillText(line, colX, wY);
    wY += 34;
  }

  // Closing Affirmation & Colophon
  const affY = Math.min(1126, Math.max(wY + 34, 1052));
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.brassLo;
  ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
  const affLines = fitCompleteSentences(ctx, `\u201C${tail.affirmation}\u201D`, 800, 2);
  let aY = affY;
  for (const line of affLines) {
    ctx.fillText(line, W / 2, aY);
    aY += 34;
  }

  ctx.strokeStyle = theme.ruleStrong;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(150, 1184);
  ctx.lineTo(W - 150, 1184);
  ctx.stroke();

  ctx.fillStyle = theme.muted;
  ctx.font = 'italic 21px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Cultural numerology self-reflection keepsake — zero birth dates stored.', W / 2, 1236);

  ctx.fillStyle = theme.isDark ? theme.brassHi : theme.ink;
  ctx.font = '600 22px "Source Sans 3", system-ui, sans-serif';
  drawTrackedCenteredText(ctx, 'arcanapair.com', W / 2, 1276, 1.8);

  ctx.restore();
  return canvas.toDataURL('image/png');
}

export async function downloadKarmicTailCard(
  chart: MatrixChart,
  options?: KarmicTailCardOptions
): Promise<void> {
  const dataUrl = await renderKarmicTailCard(chart, 1080, 1350, options);
  const safeLabel = resolvePrivacySafeSubject(
    chart,
    options?.displayName,
    Boolean(options?.includeDateLabel),
    'matrix',
    32
  );
  const slug =
    safeLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'matrix';
  triggerPosterDownload(
    dataUrl,
    `arcanapair-karmic-tail-${chart.karmicTail.key}-${slug}-1080x1350.png`
  );
}

export function triggerPosterDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
