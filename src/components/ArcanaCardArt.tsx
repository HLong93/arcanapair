import { memo, useId } from 'react';
import type { ReactNode } from 'react';
import { getArcana } from '../data/arcana';
import type { ArcanaNumber } from '../types/matrix';

export type FoilFinish = 'obsidian-gold' | 'ivory-gold' | 'copper-espresso' | 'emerald-gold';

export interface ArcanaCardArtProps {
  number: ArcanaNumber;
  finish?: FoilFinish;
  /** Optional title override (e.g. Pair Union title "The Clear Accord" or "Shadow Gate"). */
  titleOverride?: string;
  /** Optional Roman numeral override. Defaults to continental Arcana numeral. */
  romanOverride?: string;
  /** 'top' matches the Hero monograph card; 'bottom' matches the 3-card fanned spread. */
  bannerPosition?: 'top' | 'bottom';
  className?: string;
}

interface FinishPalette {
  bgTop: string;
  bgMid: string;
  bgBot: string;
  foilA: string;
  foilB: string;
  foilBright: string;
  foilDeep: string;
  hairline: string;
  accentFill: string;
  textFill: string;
  bannerFill: string;
  bannerStroke: string;
  hasMetallicRim: boolean;
  outerRimColor: string;
  glowColor: string;
}

const FINISH_PALETTES: Record<FoilFinish, FinishPalette> = {
  'obsidian-gold': {
    bgTop: '#212320',
    bgMid: '#161816',
    bgBot: '#0E100F',
    foilA: '#B88F4C',
    foilB: '#EAD19A',
    foilBright: '#FBF0CB',
    foilDeep: '#8E6930',
    hairline: '#D4B072',
    accentFill: '#F2DDA8',
    textFill: '#F3DFB0',
    bannerFill: 'rgba(14, 16, 15, 0.72)',
    bannerStroke: '#D8B474',
    hasMetallicRim: false,
    outerRimColor: 'rgba(229, 198, 136, 0.36)',
    glowColor: '#F3DC9F',
  },
  'ivory-gold': {
    bgTop: '#EFE7D4',
    bgMid: '#E6D9BF',
    bgBot: '#D8C7A8',
    foilA: '#6E4E1B',
    foilB: '#956D2C',
    foilBright: '#B88D40',
    foilDeep: '#523810',
    hairline: '#835E24',
    accentFill: '#74511B',
    textFill: '#4C330D',
    bannerFill: 'rgba(232, 220, 195, 0.9)',
    bannerStroke: '#8C6627',
    hasMetallicRim: true,
    outerRimColor: '#B58940',
    glowColor: '#C39A4F',
  },
  'copper-espresso': {
    bgTop: '#3E2B21',
    bgMid: '#2D1E17',
    bgBot: '#1E130E',
    foilA: '#AC764B',
    foilB: '#E4B88A',
    foilBright: '#F5D5B2',
    foilDeep: '#845633',
    hairline: '#CC986B',
    accentFill: '#EAC198',
    textFill: '#F1CAA3',
    bannerFill: 'rgba(30, 19, 14, 0.72)',
    bannerStroke: '#D39F72',
    hasMetallicRim: false,
    outerRimColor: 'rgba(222, 174, 128, 0.36)',
    glowColor: '#E8BC8E',
  },
  'emerald-gold': {
    bgTop: '#243F36',
    bgMid: '#1A2F28',
    bgBot: '#11201B',
    foilA: '#B09255',
    foilB: '#E7CF94',
    foilBright: '#F6E7BD',
    foilDeep: '#846936',
    hairline: '#CDB378',
    accentFill: '#EED8A2',
    textFill: '#F2E1B4',
    bannerFill: 'rgba(17, 32, 27, 0.72)',
    bannerStroke: '#D4BA7E',
    hasMetallicRim: false,
    outerRimColor: 'rgba(224, 199, 142, 0.36)',
    glowColor: '#EBD49B',
  },
};

const DEG = Math.PI / 180;

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg - 90) * DEG;
  return [Number((cx + r * Math.cos(rad)).toFixed(2)), Number((cy + r * Math.sin(rad)).toFixed(2))];
}

function starPath(cx: number, cy: number, outerR: number, innerR: number, points = 4): string {
  const cmds: string[] = [];
  const total = points * 2;
  for (let i = 0; i < total; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const deg = (i * 360) / total;
    const [x, y] = polar(cx, cy, r, deg);
    cmds.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  cmds.push('Z');
  return cmds.join(' ');
}

function radialRays(
  cx: number,
  cy: number,
  rStart: number,
  rEnd: number,
  count: number,
  offsetDeg = 0,
  alternatingEnd?: number
): string {
  const parts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const deg = offsetDeg + (i * 360) / count;
    const end = alternatingEnd !== undefined && i % 2 === 1 ? alternatingEnd : rEnd;
    const [x1, y1] = polar(cx, cy, rStart, deg);
    const [x2, y2] = polar(cx, cy, end, deg);
    parts.push(`M${x1},${y1} L${x2},${y2}`);
  }
  return parts.join(' ');
}

/** Delicate corner sunburst fan matching the gilded engraving frame in the V3 benchmarks. */
function CornerSunburst({
  x,
  y,
  startDeg,
  endDeg,
  radius = 30,
  rays = 7,
  stroke,
}: {
  x: number;
  y: number;
  startDeg: number;
  endDeg: number;
  radius?: number;
  rays?: number;
  stroke: string;
}) {
  const lines: string[] = [];
  for (let i = 0; i < rays; i += 1) {
    const t = rays === 1 ? 0.5 : i / (rays - 1);
    const deg = startDeg + t * (endDeg - startDeg);
    const r = i % 2 === 0 ? radius : radius * 0.72;
    const [x2, y2] = polar(x, y, r, deg);
    lines.push(`M${x},${y} L${x2},${y2}`);
  }
  return <path d={lines.join(' ')} stroke={stroke} strokeWidth="0.58" strokeOpacity="0.52" fill="none" />;
}

/** Fine stippled constellation field layered gently behind each illustration. */
function ConstellationStipple({
  seed,
  color,
  sparkles,
}: {
  seed: number;
  color: string;
  sparkles: ReadonlyArray<[number, number, number]>;
}) {
  const dots: Array<[number, number, number]> = [];
  for (let i = 0; i < 20; i += 1) {
    const a = ((seed * 37 + i * 53) % 360) * DEG;
    const radius = 58 + ((seed * 19 + i * 29) % 44);
    const x = Number((130 + Math.cos(a) * radius * 0.86).toFixed(1));
    const y = Number((180 + Math.sin(a) * radius * 1.06).toFixed(1));
    const r = i % 3 === 0 ? 1.15 : 0.72;
    if (x > 34 && x < 226 && y > 64 && y < 296) {
      dots.push([x, y, r]);
    }
  }

  return (
    <g fill={color} stroke="none">
      {dots.map(([x, y, r], idx) => (
        <circle key={idx} cx={x} cy={y} r={r} opacity={idx % 2 === 0 ? 0.58 : 0.34} />
      ))}
      {sparkles.map(([x, y, s], idx) => (
        <path key={`s-${idx}`} d={starPath(x, y, s, s * 0.28, 4)} opacity="0.82" />
      ))}
    </g>
  );
}

interface PlateRenderCtx {
  foil: string;
  hairline: string;
  accent: string;
  softGlow: string;
}

function renderArcanaPlate(num: number, ctx: PlateRenderCtx): ReactNode {
  const { foil, hairline, accent } = ctx;

  switch (num) {
    /* I — THE MAGICIAN: ceremonial wand piercing infinity & celestial astrolabe over altar */
    case 1:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={1}
            color={accent}
            sparkles={[
              [58, 92, 4.8],
              [202, 92, 4.8],
              [54, 244, 3.6],
              [206, 244, 3.6],
            ]}
          />
          {/* Background celestial burst & astrolabe */}
          <path d={radialRays(130, 174, 18, 86, 24, 7.5, 62)} stroke={hairline} strokeWidth="0.45" opacity="0.34" />
          <circle cx="130" cy="174" r="68" stroke={hairline} strokeWidth="0.65" opacity="0.52" />
          <circle cx="130" cy="174" r="56" stroke={hairline} strokeWidth="0.55" strokeDasharray="2 3" opacity="0.55" />
          <ellipse cx="130" cy="174" rx="68" ry="26" transform="rotate(-28 130 174)" stroke={foil} strokeWidth="0.85" opacity="0.72" />
          <ellipse cx="130" cy="174" rx="68" ry="26" transform="rotate(28 130 174)" stroke={foil} strokeWidth="0.85" opacity="0.72" />

          {/* Interlocking lemniscate infinity ribbon */}
          <path
            d="M 130,136 C 148,116 176,116 176,136 C 176,156 148,156 130,136 C 112,116 84,116 84,136 C 84,156 112,156 130,136 Z"
            stroke={foil}
            strokeWidth="1.55"
          />
          <path
            d="M 130,136 C 144,122 169,122 169,136 C 169,150 144,150 130,136 C 116,122 91,122 91,136 C 91,150 116,150 130,136 Z"
            stroke={hairline}
            strokeWidth="0.65"
            opacity="0.7"
          />

          {/* Ceremonial faceted wand piercing vertically */}
          <line x1="130" y1="78" x2="130" y2="254" stroke={foil} strokeWidth="2.1" />
          <line x1="127.6" y1="96" x2="127.6" y2="236" stroke={hairline} strokeWidth="0.55" opacity="0.7" />
          <line x1="132.4" y1="96" x2="132.4" y2="236" stroke={hairline} strokeWidth="0.55" opacity="0.7" />
          <polygon points="130,68 137,82 130,94 123,82" stroke={foil} strokeWidth="1.35" />
          <polygon points="130,262 135,250 130,242 125,250" stroke={foil} strokeWidth="1.2" />
          <path d={starPath(130, 174, 15, 4.6, 8)} stroke={foil} strokeWidth="1.05" fill={accent} fillOpacity="0.16" />
          <circle cx="130" cy="174" r="3.4" fill={accent} />

          {/* Four small elemental emblems hovering around astrolabe */}
          {/* Cup (left), Blade (right), Pentacle diamond (lower left), Laurel rod (lower right) */}
          <path d="M 74,170 C 74,180 86,180 86,170 Z M 80,178 L 80,188 M 75,188 L 85,188" stroke={foil} strokeWidth="1.05" />
          <path d="M 180,164 L 180,188 M 175,182 L 185,182 M 178,168 L 180,164 L 182,168" stroke={foil} strokeWidth="1.05" />
          <polygon points="94,218 100,224 94,230 88,224" stroke={foil} strokeWidth="1.05" />
          <circle cx="94" cy="224" r="1.4" fill={accent} />
          <path d="M 162,229 L 170,217 M 164,221 C 168,219 170,222 167,225" stroke={foil} strokeWidth="1.05" />

          {/* Stepped classical altar plinth */}
          <rect x="78" y="264" width="104" height="7" stroke={foil} strokeWidth="1.1" />
          <rect x="68" y="271" width="124" height="8" stroke={foil} strokeWidth="1.2" />
          <line x1="88" y1="264" x2="88" y2="271" stroke={hairline} strokeWidth="0.65" />
          <line x1="172" y1="264" x2="172" y2="271" stroke={hairline} strokeWidth="0.65" />
        </g>
      );

    /* II — THE HIGH PRIESTESS: fluted twin temple pillars framing veiled crescent moon & veil drape */
    case 2:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={2}
            color={accent}
            sparkles={[
              [130, 82, 5.2],
              [82, 114, 3.6],
              [178, 114, 3.6],
              [130, 268, 4],
            ]}
          />
          <circle cx="130" cy="176" r="72" stroke={hairline} strokeWidth="0.55" opacity="0.38" />
          <circle cx="130" cy="176" r="50" stroke={hairline} strokeWidth="0.55" strokeDasharray="2 3" opacity="0.52" />

          {/* Grand veil drape suspended between the two pillars */}
          <path d="M 80,104 Q 130,126 180,104" stroke={foil} strokeWidth="1.25" />
          <path d="M 80,112 Q 130,136 180,112" stroke={hairline} strokeWidth="0.7" opacity="0.7" />
          <path d="M 82,112 L 82,254 M 178,112 L 178,254" stroke={hairline} strokeWidth="0.55" opacity="0.45" />
          <path d="M 96,118 Q 100,182 94,252 M 164,118 Q 160,182 166,252" stroke={hairline} strokeWidth="0.55" opacity="0.45" />

          {/* Left fluted temple pillar */}
          <rect x="54" y="96" width="26" height="8" stroke={foil} strokeWidth="1.2" />
          <rect x="58" y="104" width="18" height="156" stroke={foil} strokeWidth="1.25" />
          <line x1="63" y1="106" x2="63" y2="258" stroke={hairline} strokeWidth="0.6" opacity="0.68" />
          <line x1="67" y1="106" x2="67" y2="258" stroke={hairline} strokeWidth="0.6" opacity="0.68" />
          <line x1="71" y1="106" x2="71" y2="258" stroke={hairline} strokeWidth="0.6" opacity="0.68" />
          <rect x="52" y="260" width="30" height="8" stroke={foil} strokeWidth="1.2" />
          <rect x="48" y="268" width="38" height="7" stroke={foil} strokeWidth="1.25" />

          {/* Right fluted temple pillar */}
          <rect x="180" y="96" width="26" height="8" stroke={foil} strokeWidth="1.2" />
          <rect x="184" y="104" width="18" height="156" stroke={foil} strokeWidth="1.25" />
          <line x1="189" y1="106" x2="189" y2="258" stroke={hairline} strokeWidth="0.6" opacity="0.68" />
          <line x1="193" y1="106" x2="193" y2="258" stroke={hairline} strokeWidth="0.6" opacity="0.68" />
          <line x1="197" y1="106" x2="197" y2="258" stroke={hairline} strokeWidth="0.6" opacity="0.68" />
          <rect x="178" y="260" width="30" height="8" stroke={foil} strokeWidth="1.2" />
          <rect x="174" y="268" width="38" height="7" stroke={foil} strokeWidth="1.25" />

          {/* Triple Lunar Diadem at top center */}
          <circle cx="130" cy="100" r="8.5" stroke={foil} strokeWidth="1.25" />
          <path d="M 116,92 A 9,9 0 0,0 116,108" stroke={foil} strokeWidth="1.15" />
          <path d="M 144,92 A 9,9 0 0,1 144,108" stroke={foil} strokeWidth="1.15" />

          {/* Central veiled crescent moon cradling radiant orb */}
          <path
            d="M 146,144 C 122,144 106,159 106,176 C 106,193 122,208 146,208 C 129,202 121,190 121,176 C 121,162 129,150 146,144 Z"
            stroke={foil}
            strokeWidth="1.5"
            fill={accent}
            fillOpacity="0.12"
          />
          <circle cx="138" cy="176" r="13" stroke={foil} strokeWidth="1.1" />
          <path d={starPath(138, 176, 9, 2.8, 8)} stroke={foil} strokeWidth="0.85" fill={accent} fillOpacity="0.2" />

          {/* Calm crescent tidal ripples beneath */}
          <path d="M 96,232 Q 130,248 164,232" stroke={foil} strokeWidth="1.1" />
          <path d="M 104,244 Q 130,256 156,244" stroke={hairline} strokeWidth="0.8" opacity="0.72" />
          <line x1="86" y1="275" x2="174" y2="275" stroke={foil} strokeWidth="1.1" />
        </g>
      );

    /* III — THE EMPRESS: botanical crown arch with Venusian compass star & blooming laurel tendrils */
    case 3:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={3}
            color={accent}
            sparkles={[
              [130, 82, 5.2],
              [62, 118, 3.8],
              [198, 118, 3.8],
              [70, 248, 3.5],
              [190, 248, 3.5],
            ]}
          />
          {/* Radiant botanical aura */}
          <path d={radialRays(130, 166, 26, 86, 20, 9, 64)} stroke={hairline} strokeWidth="0.45" opacity="0.34" />

          {/* Pointed botanical crown archway */}
          <path d="M 60,264 L 60,152 A 70,70 0 0,1 200,152 L 200,264" stroke={foil} strokeWidth="1.35" />
          <path d="M 68,264 L 68,154 A 62,62 0 0,1 192,154 L 192,264" stroke={hairline} strokeWidth="0.75" opacity="0.68" />

          {/* Twelve-star celestial crown arc */}
          {[-68, -54, -40, -26, -13, 0, 13, 26, 40, 54, 68].map((deg, idx) => {
            const [sx, sy] = polar(130, 152, 79, deg);
            return (
              <path
                key={idx}
                d={starPath(sx, sy, idx === 5 ? 5.5 : 3.4, idx === 5 ? 1.8 : 1.1, 4)}
                fill={accent}
                opacity={idx === 5 ? 0.95 : 0.72}
              />
            );
          })}

          {/* Symmetrical laurel leaf garlands hugging the inner arch */}
          {[142, 168, 194, 220, 244].map((y, idx) => {
            const spread = 56 - idx * 1.5;
            return (
              <g key={y} stroke={foil} strokeWidth="0.95">
                <path d={`M ${130 - spread},${y} C ${130 - spread - 12},${y - 8} ${130 - spread - 10},${y - 18} ${130 - spread + 2},${y - 14} C ${130 - spread + 6},${y - 8} ${130 - spread + 4},${y - 2} ${130 - spread},${y} Z`} />
                <path d={`M ${130 + spread},${y} C ${130 + spread + 12},${y - 8} ${130 + spread + 10},${y - 18} ${130 + spread - 2},${y - 14} C ${130 + spread - 6},${y - 8} ${130 + spread - 4},${y - 2} ${130 + spread},${y} Z`} />
              </g>
            );
          })}

          {/* Central Venusian compass-star medallion */}
          <circle cx="130" cy="158" r="32" stroke={foil} strokeWidth="1.5" />
          <circle cx="130" cy="158" r="24" stroke={hairline} strokeWidth="0.75" opacity="0.72" />
          <path d={starPath(130, 158, 22, 7.2, 8)} stroke={foil} strokeWidth="1.15" fill={accent} fillOpacity="0.14" />
          <circle cx="130" cy="158" r="4.2" fill={accent} />

          {/* Venusian stem & cross with blooming petals */}
          <line x1="130" y1="190" x2="130" y2="256" stroke={foil} strokeWidth="1.65" />
          <line x1="106" y1="220" x2="154" y2="220" stroke={foil} strokeWidth="1.5" />
          <path d="M 130,220 C 118,208 102,212 106,220 C 102,228 118,232 130,220 Z" stroke={hairline} strokeWidth="0.8" />
          <path d="M 130,220 C 142,208 158,212 154,220 C 158,228 142,232 130,220 Z" stroke={hairline} strokeWidth="0.8" />

          {/* Stepped garden plinth */}
          <line x1="52" y1="264" x2="208" y2="264" stroke={foil} strokeWidth="1.35" />
          <line x1="64" y1="272" x2="196" y2="272" stroke={hairline} strokeWidth="0.9" />
        </g>
      );

    /* IV — THE EMPEROR: Hero Concept Art Showpiece! 4-column classical temple + radiant 8-point compass */
    case 4:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={4}
            color={accent}
            sparkles={[
              [62, 102, 4.4],
              [198, 102, 4.4],
              [52, 206, 3.6],
              [208, 206, 3.6],
            ]}
          />
          {/* Grand architectural drafting lines & celestial orbitals behind the temple */}
          <path d={radialRays(130, 186, 22, 92, 24, 7.5, 74)} stroke={hairline} strokeWidth="0.45" opacity="0.34" />
          <circle cx="130" cy="186" r="76" stroke={hairline} strokeWidth="0.7" opacity="0.54" />
          <circle cx="130" cy="186" r="64" stroke={hairline} strokeWidth="0.55" opacity="0.42" />
          <circle cx="130" cy="186" r="50" stroke={hairline} strokeWidth="0.55" strokeDasharray="2 3" opacity="0.55" />
          <line x1="44" y1="186" x2="216" y2="186" stroke={hairline} strokeWidth="0.55" opacity="0.45" />
          <line x1="130" y1="74" x2="130" y2="282" stroke={hairline} strokeWidth="0.55" opacity="0.45" />
          <line x1="66" y1="122" x2="194" y2="250" stroke={hairline} strokeWidth="0.5" opacity="0.36" />
          <line x1="194" y1="122" x2="66" y2="250" stroke={hairline} strokeWidth="0.5" opacity="0.36" />

          {/* Pediment crown spire finial */}
          <line x1="130" y1="78" x2="130" y2="96" stroke={foil} strokeWidth="1.25" />
          <line x1="124" y1="84" x2="136" y2="84" stroke={foil} strokeWidth="1.1" />
          <circle cx="130" cy="91" r="2.2" fill={accent} />

          {/* Classical Triangular Temple Pediment */}
          <polygon points="130,96 202,134 58,134" stroke={foil} strokeWidth="1.45" />
          <polygon points="130,104 188,130 72,130" stroke={hairline} strokeWidth="0.8" opacity="0.8" />
          {/* Pediment tympanum keystone emblem */}
          <circle cx="130" cy="119" r="7.5" stroke={foil} strokeWidth="0.95" />
          <path d={starPath(130, 119, 5.5, 2, 4)} fill={accent} opacity="0.82" />

          {/* Architrave entablature */}
          <rect x="64" y="134" width="132" height="8" stroke={foil} strokeWidth="1.25" />
          <rect x="68" y="142" width="124" height="5" stroke={hairline} strokeWidth="0.85" />

          {/* Four Fluted Classical Columns */}
          {[76, 104, 156, 184].map((cx) => (
            <g key={cx}>
              <rect x={cx - 8} y="147" width="16" height="4.5" stroke={foil} strokeWidth="1.05" />
              <rect x={cx - 6} y="151.5" width="12" height="90.5" stroke={foil} strokeWidth="1.15" />
              <line x1={cx - 2.4} y1="153" x2={cx - 2.4} y2="240" stroke={hairline} strokeWidth="0.55" opacity="0.65" />
              <line x1={cx + 2.4} y1="153" x2={cx + 2.4} y2="240" stroke={hairline} strokeWidth="0.55" opacity="0.65" />
              <rect x={cx - 8} y="242" width="16" height="5" stroke={foil} strokeWidth="1.05" />
            </g>
          ))}

          {/* Three-tier stepped stylobate base */}
          <rect x="62" y="247" width="136" height="6" stroke={foil} strokeWidth="1.2" />
          <rect x="55" y="253" width="150" height="6.5" stroke={foil} strokeWidth="1.25" />
          <rect x="48" y="259.5" width="164" height="7.5" stroke={foil} strokeWidth="1.35" />

          {/* Radiant Central 8-Point Navigational Compass Star & Keystone */}
          <circle cx="130" cy="186" r="24" stroke={foil} strokeWidth="1.25" fill="none" />
          <circle cx="130" cy="186" r="17" stroke={hairline} strokeWidth="0.7" opacity="0.78" />
          <path d={starPath(130, 186, 30, 8.5, 4)} stroke={foil} strokeWidth="1.3" fill={accent} fillOpacity="0.14" />
          <path d={starPath(130, 186, 20, 5.5, 4)} transform="rotate(45 130 186)" stroke={foil} strokeWidth="1.05" />
          <circle cx="130" cy="186" r="4.2" fill={accent} />
        </g>
      );

    /* V — THE HIEROPHANT: triple gothic arch framing crossed antique keys & radiant scroll */
    case 5:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={5}
            color={accent}
            sparkles={[
              [130, 74, 4.8],
              [62, 114, 3.6],
              [198, 114, 3.6],
            ]}
          />
          {/* Triple Gothic Cathedral Arch */}
          <path d="M 56,268 L 56,144 Q 56,96 130,74 Q 204,96 204,144 L 204,268" stroke={foil} strokeWidth="1.4" />
          <path d="M 65,268 L 65,148 Q 65,106 130,86 Q 195,106 195,148 L 195,268" stroke={hairline} strokeWidth="0.8" />
          {/* Twin side lancet arches */}
          <path d="M 65,268 L 65,180 Q 65,156 86,144 Q 106,156 106,180 L 106,268" stroke={hairline} strokeWidth="0.75" opacity="0.6" />
          <path d="M 154,268 L 154,180 Q 154,156 174,144 Q 195,156 195,180 L 195,268" stroke={hairline} strokeWidth="0.75" opacity="0.6" />

          {/* Rose window tracery at gothic apex */}
          <circle cx="130" cy="116" r="18" stroke={foil} strokeWidth="1.1" />
          <path d={starPath(130, 116, 14, 5, 8)} stroke={hairline} strokeWidth="0.75" />
          <circle cx="130" cy="116" r="3" fill={accent} />

          {/* Crossed Antique Keys */}
          <g transform="rotate(-38 130 186)">
            <circle cx="130" cy="144" r="11" stroke={foil} strokeWidth="1.45" />
            <circle cx="130" cy="144" r="5" stroke={hairline} strokeWidth="0.85" />
            <line x1="130" y1="155" x2="130" y2="232" stroke={foil} strokeWidth="1.75" />
            <path d="M 130,214 L 143,214 L 143,221 L 136,221 L 136,227 L 144,227 L 144,232 L 130,232" stroke={foil} strokeWidth="1.25" />
          </g>
          <g transform="rotate(38 130 186)">
            <circle cx="130" cy="144" r="11" stroke={foil} strokeWidth="1.45" />
            <circle cx="130" cy="144" r="5" stroke={hairline} strokeWidth="0.85" />
            <line x1="130" y1="155" x2="130" y2="232" stroke={foil} strokeWidth="1.75" />
            <path d="M 130,214 L 117,214 L 117,221 L 124,221 L 124,227 L 116,227 L 116,232 L 130,232" stroke={foil} strokeWidth="1.25" />
          </g>
          <circle cx="130" cy="186" r="6" stroke={foil} strokeWidth="1.2" fill={accent} fillOpacity="0.16" />

          {/* Radiant Illuminated Scroll at base */}
          <path d="M 88,242 L 172,242 C 178,242 178,256 172,256 L 88,256 C 82,256 82,242 88,242 Z" stroke={foil} strokeWidth="1.2" />
          <circle cx="88" cy="249" r="4" stroke={foil} strokeWidth="0.95" />
          <circle cx="172" cy="249" r="4" stroke={foil} strokeWidth="0.95" />
          <line x1="100" y1="247" x2="160" y2="247" stroke={hairline} strokeWidth="0.7" />
          <line x1="104" y1="251.5" x2="156" y2="251.5" stroke={hairline} strokeWidth="0.7" />
          <line x1="48" y1="268" x2="212" y2="268" stroke={foil} strokeWidth="1.35" />
        </g>
      );

    /* VI — THE LOVERS: two intersecting celestial vesica-piscis orbits united under a radiant zenith star */
    case 6:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={6}
            color={accent}
            sparkles={[
              [56, 120, 3.8],
              [204, 120, 3.8],
              [62, 248, 3.6],
              [198, 248, 3.6],
            ]}
          />
          {/* Zenith radiant 8-point uniting star */}
          <path d={radialRays(130, 100, 14, 54, 16, 0, 38)} stroke={hairline} strokeWidth="0.5" opacity="0.44" />
          <path d={starPath(130, 100, 17, 5, 8)} stroke={foil} strokeWidth="1.25" fill={accent} fillOpacity="0.16" />
          <circle cx="130" cy="100" r="3.4" fill={accent} />

          {/* Left celestial orbit */}
          <circle cx="102" cy="192" r="54" stroke={foil} strokeWidth="1.4" />
          <circle cx="102" cy="192" r="46" stroke={hairline} strokeWidth="0.7" strokeDasharray="2 3" opacity="0.65" />
          <circle cx="90" cy="192" r="8" stroke={foil} strokeWidth="1.05" />
          <circle cx="90" cy="192" r="2.2" fill={accent} />

          {/* Right celestial orbit */}
          <circle cx="158" cy="192" r="54" stroke={foil} strokeWidth="1.4" />
          <circle cx="158" cy="192" r="46" stroke={hairline} strokeWidth="0.7" strokeDasharray="2 3" opacity="0.65" />
          <circle cx="170" cy="192" r="8" stroke={foil} strokeWidth="1.05" />
          <circle cx="170" cy="192" r="2.2" fill={accent} />

          {/* Central Vesica Piscis harmonic almond glow */}
          <path
            d="M 130,145.6 A 54,54 0 0,1 130,238.4 A 54,54 0 0,1 130,145.6 Z"
            stroke={foil}
            strokeWidth="1.4"
            fill={accent}
            fillOpacity="0.09"
          />
          <path d={starPath(130, 192, 18, 5.2, 4)} stroke={foil} strokeWidth="1.15" fill={accent} fillOpacity="0.18" />
          <circle cx="130" cy="192" r="3.5" fill={accent} />

          {/* Descending union ray & courtyard threshold */}
          <line x1="130" y1="118" x2="130" y2="262" stroke={hairline} strokeWidth="0.65" opacity="0.55" />
          <path d="M 74,264 Q 130,252 186,264" stroke={foil} strokeWidth="1.15" />
          <line x1="60" y1="271" x2="200" y2="271" stroke={hairline} strokeWidth="0.85" />
        </g>
      );

    /* VII — THE CHARIOT: triumphal archway & spoked solar chariot wheel with twin opposing crescents */
    case 7:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={7}
            color={accent}
            sparkles={[
              [130, 86, 5],
              [92, 100, 3.2],
              [168, 100, 3.2],
            ]}
          />
          {/* Triumphal Roman Archway */}
          <rect x="52" y="96" width="156" height="12" stroke={foil} strokeWidth="1.35" />
          <line x1="56" y1="102" x2="204" y2="102" stroke={hairline} strokeWidth="0.65" />
          <rect x="58" y="108" width="20" height="156" stroke={foil} strokeWidth="1.25" />
          <rect x="182" y="108" width="20" height="156" stroke={foil} strokeWidth="1.25" />
          {/* Starry arch canopy */}
          <path d="M 78,162 A 52,52 0 0,1 182,162" stroke={foil} strokeWidth="1.3" />
          <path d="M 84,162 A 46,46 0 0,1 176,162" stroke={hairline} strokeWidth="0.65" strokeDasharray="2 3" />

          {/* Twin opposing lunar crescents mounted on the archway piers */}
          <path
            d="M 73,139 C 63,140 60,146 60,150 C 60,154 63,160 73,161 C 67,158 65,154 65,150 C 65,146 67,142 73,139 Z"
            stroke={foil}
            strokeWidth="1.1"
            fill={accent}
            fillOpacity="0.18"
          />
          <path
            d="M 187,139 C 197,140 200,146 200,150 C 200,154 197,160 187,161 C 193,158 195,154 195,150 C 195,146 193,142 187,139 Z"
            stroke={foil}
            strokeWidth="1.1"
            fill={accent}
            fillOpacity="0.18"
          />

          {/* Winged heraldic emblem above wheel */}
          <path d="M 96,154 Q 112,144 130,152 Q 148,144 164,154 Q 148,164 130,158 Q 112,164 96,154 Z" stroke={foil} strokeWidth="1.1" />
          <circle cx="130" cy="155" r="4" fill={accent} />

          {/* Grand 8-spoked solar chariot wheel */}
          <circle cx="130" cy="212" r="42" stroke={foil} strokeWidth="1.75" />
          <circle cx="130" cy="212" r="35" stroke={foil} strokeWidth="1.05" />
          <circle cx="130" cy="212" r="10" stroke={foil} strokeWidth="1.3" />
          <path d={radialRays(130, 212, 10, 35, 8, 0)} stroke={foil} strokeWidth="1.2" />
          <path d={radialRays(130, 212, 10, 35, 8, 22.5)} stroke={hairline} strokeWidth="0.6" opacity="0.65" />
          <circle cx="130" cy="212" r="3.5" fill={accent} />

          {/* Road horizon perspective & stepped base */}
          <line x1="48" y1="264" x2="212" y2="264" stroke={foil} strokeWidth="1.4" />
          <line x1="88" y1="264" x2="66" y2="276" stroke={hairline} strokeWidth="0.75" />
          <line x1="172" y1="264" x2="194" y2="276" stroke={hairline} strokeWidth="0.75" />
          <line x1="130" y1="254" x2="130" y2="276" stroke={hairline} strokeWidth="0.75" />
        </g>
      );

    /* VIII — JUSTICE: 3-Card Spread Center Showpiece! Symmetrical antique scales + moon-and-sun spire */
    case 8:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={8}
            color={accent}
            sparkles={[
              [64, 114, 4.4],
              [196, 114, 4.4],
              [60, 232, 3.8],
              [200, 232, 3.8],
              [130, 82, 4.8],
            ]}
          />
          {/* Concentric celestial equilibrium orbits matching benchmark spread center card */}
          <circle cx="130" cy="180" r="76" stroke={hairline} strokeWidth="0.6" opacity="0.46" />
          <circle cx="130" cy="180" r="60" stroke={hairline} strokeWidth="0.55" strokeDasharray="2 3.5" opacity="0.52" />
          <path d={radialRays(130, 180, 30, 74, 16, 11.25, 58)} stroke={hairline} strokeWidth="0.45" opacity="0.28" />

          {/* Top Celestial Crescent Moon Spire */}
          <path
            d="M 116,91 C 118,110 142,110 144,91 C 138,102 122,102 116,91 Z"
            stroke={foil}
            strokeWidth="1.3"
            fill={accent}
            fillOpacity="0.18"
          />
          <circle cx="130" cy="91" r="4.2" stroke={foil} strokeWidth="0.95" />

          {/* Tall Central Spire Pillar */}
          <line x1="130" y1="108" x2="130" y2="236" stroke={foil} strokeWidth="2.0" />
          <polygon points="130,116 135,126 130,136 125,126" stroke={foil} strokeWidth="1.15" fill={accent} fillOpacity="0.15" />

          {/* Ornate Scrolled Balance Crossbeam */}
          <path
            d="M 70,144 Q 98,132 130,140 Q 162,132 190,144"
            stroke={foil}
            strokeWidth="1.7"
          />
          <path
            d="M 76,146 Q 102,138 130,145 Q 158,138 184,146"
            stroke={hairline}
            strokeWidth="0.7"
          />
          <circle cx="70" cy="144" r="3" fill={accent} />
          <circle cx="190" cy="144" r="3" fill={accent} />

          {/* Left Scale Pan & Chains */}
          <line x1="70" y1="147" x2="54" y2="196" stroke={foil} strokeWidth="0.95" />
          <line x1="70" y1="147" x2="70" y2="196" stroke={hairline} strokeWidth="0.65" opacity="0.75" />
          <line x1="70" y1="147" x2="86" y2="196" stroke={foil} strokeWidth="0.95" />
          <path d="M 50,196 L 90,196 C 88,210 52,210 50,196 Z" stroke={foil} strokeWidth="1.4" fill={accent} fillOpacity="0.12" />
          <line x1="56" y1="201" x2="84" y2="201" stroke={hairline} strokeWidth="0.65" />

          {/* Right Scale Pan & Chains */}
          <line x1="190" y1="147" x2="174" y2="196" stroke={foil} strokeWidth="0.95" />
          <line x1="190" y1="147" x2="190" y2="196" stroke={hairline} strokeWidth="0.65" opacity="0.75" />
          <line x1="190" y1="147" x2="206" y2="196" stroke={foil} strokeWidth="0.95" />
          <path d="M 170,196 L 210,196 C 208,210 172,210 170,196 Z" stroke={foil} strokeWidth="1.4" fill={accent} fillOpacity="0.12" />
          <line x1="176" y1="201" x2="204" y2="201" stroke={hairline} strokeWidth="0.65" />

          {/* Pedestal Base & Lower Solar/Eclipse Medallion */}
          <path d="M 110,236 L 150,236 L 158,244 L 102,244 Z" stroke={foil} strokeWidth="1.25" />
          <circle cx="130" cy="264" r="14" stroke={foil} strokeWidth="1.35" />
          <path d="M 130,250 A 14,14 0 0,1 130,278 A 8,14 0 0,0 130,250 Z" fill={accent} fillOpacity="0.22" stroke={hairline} strokeWidth="0.75" />
        </g>
      );

    /* IX — THE HERMIT: vaulted arch housing a glowing 6-ray octagonal lantern radiating fine light rays */
    case 9:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={9}
            color={accent}
            sparkles={[
              [68, 108, 3.8],
              [192, 108, 3.8],
              [62, 232, 3.4],
              [198, 232, 3.4],
            ]}
          />
          {/* Vaulted stone sanctuary arch */}
          <path d="M 56,268 L 56,144 A 74,74 0 0,1 204,144 L 204,268" stroke={foil} strokeWidth="1.4" />
          <path d="M 66,268 L 66,148 A 64,64 0 0,1 194,148 L 194,268" stroke={hairline} strokeWidth="0.8" opacity="0.72" />

          {/* Fine radiating lantern light rays */}
          <path d={radialRays(130, 174, 24, 92, 24, 0, 72)} stroke={hairline} strokeWidth="0.52" opacity="0.46" />

          {/* Suspension chain from vault apex */}
          <line x1="130" y1="84" x2="130" y2="122" stroke={foil} strokeWidth="1.25" />
          <circle cx="130" cy="126" r="5" stroke={foil} strokeWidth="1.15" />

          {/* Octagonal Antique Glass Lantern */}
          <path d="M 110,142 L 130,130 L 150,142 Z" stroke={foil} strokeWidth="1.35" />
          <rect x="106" y="142" width="48" height="6" stroke={foil} strokeWidth="1.2" />
          <polygon points="108,148 152,148 146,204 114,204" stroke={foil} strokeWidth="1.45" />
          <line x1="120" y1="148" x2="122" y2="204" stroke={hairline} strokeWidth="0.75" />
          <line x1="140" y1="148" x2="138" y2="204" stroke={hairline} strokeWidth="0.75" />
          <rect x="110" y="204" width="40" height="6" stroke={foil} strokeWidth="1.2" />
          <path d="M 118,210 L 130,222 L 142,210" stroke={foil} strokeWidth="1.2" />

          {/* Luminous 6-ray star core inside lantern */}
          <path d={starPath(130, 175, 16, 4.8, 6)} stroke={foil} strokeWidth="1.2" fill={accent} fillOpacity="0.22" />
          <circle cx="130" cy="175" r="3.6" fill={accent} />

          {/* Quiet mountain summit horizon below */}
          <path d="M 56,268 L 96,242 L 116,254 L 136,238 L 164,256 L 204,268 Z" stroke={foil} strokeWidth="1.15" />
          <line x1="48" y1="268" x2="212" y2="268" stroke={foil} strokeWidth="1.35" />
        </g>
      );

    /* X — WHEEL OF FORTUNE: intricate 8-spoke horological astrolabe wheel with corner celestial compass marks */
    case 10:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple seed={10} color={accent} sparkles={[]} />
          {/* Four Corner Celestial Compass Medallions */}
          {[
            [60, 96],
            [200, 96],
            [60, 264],
            [200, 264],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="13" stroke={hairline} strokeWidth="0.85" opacity="0.78" />
              <path d={starPath(cx, cy, 9, 2.8, 4)} stroke={foil} strokeWidth="0.95" fill={accent} fillOpacity="0.16" />
            </g>
          ))}

          {/* Outer Bezel Rings & 32 Precision Watchmaker Ticks */}
          <circle cx="130" cy="180" r="76" stroke={foil} strokeWidth="1.6" />
          <circle cx="130" cy="180" r="68" stroke={foil} strokeWidth="1.1" />
          <circle cx="130" cy="180" r="56" stroke={foil} strokeWidth="1.25" />
          <path d={radialRays(130, 180, 68, 76, 32, 0)} stroke={hairline} strokeWidth="0.7" opacity="0.72" />
          <path d={radialRays(130, 180, 56, 68, 8, 22.5)} stroke={foil} strokeWidth="0.95" />

          {/* Alternating Straight & Wavy Baroque Spokes */}
          <path d={radialRays(130, 180, 18, 56, 8, 0)} stroke={foil} strokeWidth="1.35" />
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => {
            const [x1, y1] = polar(130, 180, 18, deg);
            const [xm, ym] = polar(130, 180, 37, deg + 5);
            const [x2, y2] = polar(130, 180, 56, deg);
            return <path key={deg} d={`M${x1},${y1} Q${xm},${ym} ${x2},${y2}`} stroke={hairline} strokeWidth="0.85" />;
          })}

          {/* Cardinal diamond finials outside wheel */}
          {[0, 90, 180, 270].map((deg) => {
            const [dx, dy] = polar(130, 180, 84, deg);
            return <path key={deg} d={starPath(dx, dy, 6.5, 2.2, 4)} stroke={foil} strokeWidth="1" fill={accent} fillOpacity="0.2" />;
          })}

          {/* Central Horological Hub */}
          <circle cx="130" cy="180" r="18" stroke={foil} strokeWidth="1.4" />
          <circle cx="130" cy="180" r="11" stroke={hairline} strokeWidth="0.75" />
          <path d={starPath(130, 180, 10, 3.2, 8)} fill={accent} fillOpacity="0.3" stroke={foil} strokeWidth="0.85" />
          <circle cx="130" cy="180" r="2.8" fill={accent} />
        </g>
      );

    /* XI — STRENGTH: 3-Card Spread Right Showpiece! Ornate pedestal chalice + rising sacred flame & radiance */
    case 11:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={11}
            color={accent}
            sparkles={[
              [130, 82, 5.2],
              [62, 128, 4],
              [198, 128, 4],
              [66, 232, 3.4],
              [194, 232, 3.4],
            ]}
          />
          {/* Wide radiant sunburst rays emanating from flame & chalice */}
          <path d={radialRays(130, 146, 30, 92, 24, 0, 70)} stroke={hairline} strokeWidth="0.55" opacity="0.46" />
          <circle cx="130" cy="176" r="72" stroke={hairline} strokeWidth="0.6" opacity="0.4" />

          {/* Sculptural Rising Sacred Flame */}
          <path
            d="M 130,96 C 144,116 154,132 146,154 C 142,163 136,168 130,170 C 124,168 118,163 114,154 C 106,132 118,118 130,96 Z"
            stroke={foil}
            strokeWidth="1.55"
            fill={accent}
            fillOpacity="0.14"
          />
          <path
            d="M 130,114 C 138,128 142,140 137,154 C 135,159 132,162 130,164 C 128,162 125,159 123,154 C 118,140 123,128 130,114 Z"
            stroke={foil}
            strokeWidth="1.05"
          />
          <path
            d="M 110,152 C 101,142 103,128 111,122 M 150,152 C 159,142 157,128 149,122"
            stroke={hairline}
            strokeWidth="0.9"
          />

          {/* Ornate Pedestal Chalice Bowl */}
          <ellipse cx="130" cy="174" rx="34" ry="8" stroke={foil} strokeWidth="1.35" />
          <path d="M 96,174 C 96,204 110,218 130,220 C 150,218 164,204 164,174" stroke={foil} strokeWidth="1.55" />
          <path d="M 103,180 C 106,200 116,211 130,213 C 144,211 154,200 157,180" stroke={hairline} strokeWidth="0.7" opacity="0.72" />
          {/* Decorative chalice band */}
          <path d="M 101,188 Q 130,196 159,188" stroke={foil} strokeWidth="0.95" />
          <circle cx="130" cy="199" r="3" fill={accent} />

          {/* Sculpted Stem & Stepped Pedestal Base */}
          <path d="M 122,220 L 126,232 L 118,240 L 126,246 L 120,256 L 140,256 L 134,246 L 142,240 L 134,232 L 138,220" stroke={foil} strokeWidth="1.3" />
          <ellipse cx="130" cy="260" rx="32" ry="6" stroke={foil} strokeWidth="1.35" />
          <path d="M 94,264 Q 130,273 166,264" stroke={foil} strokeWidth="1.3" />
        </g>
      );

    /* XII — THE HANGED ONE: inverted geometric prism suspended from classical crossbar with luminous halo below */
    case 12:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={12}
            color={accent}
            sparkles={[
              [62, 118, 3.8],
              [198, 118, 3.8],
              [70, 250, 3.6],
              [190, 250, 3.6],
            ]}
          />
          {/* Classical T-lintel gallows frame with botanical buds */}
          <rect x="54" y="92" width="152" height="9" stroke={foil} strokeWidth="1.35" />
          <rect x="64" y="101" width="10" height="166" stroke={foil} strokeWidth="1.15" />
          <rect x="186" y="101" width="10" height="166" stroke={foil} strokeWidth="1.15" />
          <path d="M 74,116 L 90,101 M 186,116 L 170,101" stroke={hairline} strokeWidth="0.95" />

          {/* Suspension cord */}
          <line x1="130" y1="101" x2="130" y2="134" stroke={foil} strokeWidth="1.35" />
          <circle cx="130" cy="134" r="4" stroke={foil} strokeWidth="1.05" />

          {/* Suspended Inverted Faceted Geometric Prism */}
          <polygon points="94,154 166,154 130,224" stroke={foil} strokeWidth="1.55" />
          <polygon points="108,154 152,154 130,224" stroke={hairline} strokeWidth="0.85" />
          <polygon points="94,154 130,134 166,154 130,174" stroke={foil} strokeWidth="1.2" />
          <line x1="130" y1="134" x2="130" y2="224" stroke={hairline} strokeWidth="0.75" opacity="0.75" />

          {/* Luminous Inverted Halo Below Apex */}
          <path d={radialRays(130, 236, 16, 46, 20, 9, 34)} stroke={hairline} strokeWidth="0.55" opacity="0.56" />
          <circle cx="130" cy="236" r="24" stroke={foil} strokeWidth="1.25" />
          <circle cx="130" cy="236" r="16" stroke={hairline} strokeWidth="0.75" strokeDasharray="2 3" />
          <path d={starPath(130, 236, 12, 3.6, 8)} stroke={foil} strokeWidth="0.95" fill={accent} fillOpacity="0.22" />
          <circle cx="130" cy="236" r="3" fill={accent} />

          <line x1="54" y1="267" x2="206" y2="267" stroke={foil} strokeWidth="1.3" />
        </g>
      );

    /* XIII — TRANSFORMATION: solar eclipse behind arched horizon gate with ascending phoenix arc */
    case 13:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={13}
            color={accent}
            sparkles={[
              [62, 102, 4.2],
              [198, 102, 4.2],
              [130, 82, 4.6],
            ]}
          />
          {/* Arched Horizon Portal */}
          <path d="M 56,266 L 56,156 A 74,74 0 0,1 204,156 L 204,266" stroke={foil} strokeWidth="1.4" />
          <path d="M 66,266 L 66,158 A 64,64 0 0,1 194,158 L 194,266" stroke={hairline} strokeWidth="0.75" opacity="0.7" />

          {/* Solar Eclipse & Corona behind horizon */}
          <path d={radialRays(130, 174, 28, 74, 24, 7.5, 58)} stroke={hairline} strokeWidth="0.5" opacity="0.44" />
          <circle cx="130" cy="174" r="28" stroke={foil} strokeWidth="1.5" />
          <path
            d="M 130,146 C 146,146 158,158 158,174 C 158,190 146,202 130,202 C 140,196 146,186 146,174 C 146,162 140,152 130,146 Z"
            fill={accent}
            fillOpacity="0.28"
            stroke={foil}
            strokeWidth="1"
          />

          {/* Ascending Geometric Phoenix Wing Arc */}
          <path d="M 76,162 Q 102,126 130,148 Q 158,126 184,162" stroke={foil} strokeWidth="1.45" />
          <path d="M 84,170 Q 106,142 130,158 Q 154,142 176,170" stroke={hairline} strokeWidth="0.85" />
          <path d="M 130,118 L 136,136 L 130,148 L 124,136 Z" stroke={foil} strokeWidth="1.15" fill={accent} fillOpacity="0.16" />

          {/* Twin Distant Pillars & Still Horizon Water */}
          <rect x="78" y="210" width="12" height="34" stroke={foil} strokeWidth="1.05" />
          <rect x="170" y="210" width="12" height="34" stroke={foil} strokeWidth="1.05" />
          <line x1="56" y1="244" x2="204" y2="244" stroke={foil} strokeWidth="1.25" />
          <line x1="88" y1="252" x2="172" y2="252" stroke={hairline} strokeWidth="0.8" />
          <line x1="106" y1="259" x2="154" y2="259" stroke={hairline} strokeWidth="0.7" />
          <line x1="48" y1="266" x2="212" y2="266" stroke={foil} strokeWidth="1.35" />
        </g>
      );

    /* XIV — TEMPERANCE: two tilted amphora vessels pouring an infinite glowing harmonic sine ribbon */
    case 14:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={14}
            color={accent}
            sparkles={[
              [130, 92, 4.6],
              [62, 232, 3.6],
              [198, 128, 3.6],
            ]}
          />
          <circle cx="130" cy="178" r="70" stroke={hairline} strokeWidth="0.6" opacity="0.45" />
          <circle cx="130" cy="178" r="52" stroke={hairline} strokeWidth="0.55" strokeDasharray="2 3" opacity="0.52" />

          {/* Upper-left tilted amphora */}
          <g transform="translate(82 128) rotate(34)">
            <path d="M -8,-22 L 8,-22 L 6,-12 C 15,-4 15,14 6,24 L -6,24 C -15,14 -15,-4 -6,-12 Z" stroke={foil} strokeWidth="1.35" />
            <path d="M -8,-10 C -17,-8 -17,6 -10,10 M 8,-10 C 17,-8 17,6 10,10" stroke={hairline} strokeWidth="0.9" />
            <line x1="-10" y1="4" x2="10" y2="4" stroke={hairline} strokeWidth="0.7" />
          </g>

          {/* Lower-right tilted amphora */}
          <g transform="translate(178 224) rotate(-34)">
            <path d="M -8,-22 L 8,-22 L 6,-12 C 15,-4 15,14 6,24 L -6,24 C -15,14 -15,-4 -6,-12 Z" stroke={foil} strokeWidth="1.35" />
            <path d="M -8,-10 C -17,-8 -17,6 -10,10 M 8,-10 C 17,-8 17,6 10,10" stroke={hairline} strokeWidth="0.9" />
            <line x1="-10" y1="4" x2="10" y2="4" stroke={hairline} strokeWidth="0.7" />
          </g>

          {/* Harmonic Double-Strand Pouring Sine Ribbon */}
          <path
            d="M 98,144 C 134,136 112,178 130,178 C 148,178 126,220 162,210"
            stroke={foil}
            strokeWidth="1.75"
          />
          <path
            d="M 94,150 C 122,158 104,186 130,182 C 156,178 138,204 166,204"
            stroke={hairline}
            strokeWidth="0.95"
          />

          {/* Central Alchemical Synthesis Triangle & Sun Star */}
          <polygon points="130,152 152,190 108,190" stroke={foil} strokeWidth="1.2" />
          <path d={starPath(130, 177, 13, 3.8, 8)} stroke={foil} strokeWidth="0.95" fill={accent} fillOpacity="0.2" />
          <circle cx="130" cy="177" r="3" fill={accent} />

          {/* Calm Rippling Basin */}
          <ellipse cx="130" cy="256" rx="54" ry="8" stroke={foil} strokeWidth="1.15" />
          <ellipse cx="130" cy="256" rx="34" ry="4.5" stroke={hairline} strokeWidth="0.7" />
        </g>
      );

    /* XV — THE DEVIL: 3-Card Spread Left Showpiece! Ornate wrought-iron arched portal gate + labyrinth rings */
    case 15:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={15}
            color={accent}
            sparkles={[
              [62, 92, 3.8],
              [198, 92, 3.8],
              [54, 180, 3.2],
              [206, 180, 3.2],
            ]}
          />
          {/* Outer Ornate Arch Portal Molding */}
          <path d="M 60,264 L 60,146 A 70,70 0 0,1 200,146 L 200,264" stroke={foil} strokeWidth="1.5" />
          <path d="M 68,264 L 68,148 A 62,62 0 0,1 192,148 L 192,264" stroke={foil} strokeWidth="1.05" />
          <path d="M 76,264 L 76,150 A 54,54 0 0,1 184,150 L 184,264" stroke={hairline} strokeWidth="0.75" />

          {/* Arched tympanum radial ironwork spokes */}
          <path d={radialRays(130, 150, 54, 62, 16, 0)} stroke={hairline} strokeWidth="0.65" opacity="0.68" />

          {/* Wrought-iron vertical gate bars */}
          {[94, 112, 130, 148, 166].map((x) => (
            <line key={x} x1={x} y1="112" x2={x} y2="262" stroke={hairline} strokeWidth="0.72" opacity="0.68" />
          ))}
          <line x1="76" y1="150" x2="184" y2="150" stroke={foil} strokeWidth="1.15" />
          <line x1="76" y1="224" x2="184" y2="224" stroke={foil} strokeWidth="1.1" />

          {/* Interlocking Labyrinth & Astrolabe Rings Inside Portal */}
          <circle cx="130" cy="150" r="36" stroke={foil} strokeWidth="1.35" />
          <circle cx="130" cy="150" r="26" stroke={hairline} strokeWidth="0.85" />
          <circle cx="130" cy="192" r="34" stroke={foil} strokeWidth="1.3" />
          <circle cx="130" cy="192" r="22" stroke={hairline} strokeWidth="0.75" strokeDasharray="2 3" />

          {/* Geometric Scrollwork inside lower gate panels */}
          <path d="M 82,232 C 92,226 102,246 92,256 M 178,232 C 168,226 158,246 168,256" stroke={foil} strokeWidth="0.95" />

          {/* Central Luminous Lucid Spark Keystone */}
          <polygon points="130,158 140,171 130,184 120,171" stroke={foil} strokeWidth="1.3" fill={accent} fillOpacity="0.16" />
          <path d={starPath(130, 171, 11, 3.2, 8)} stroke={foil} strokeWidth="0.95" fill={accent} fillOpacity="0.26" />
          <circle cx="130" cy="171" r="2.6" fill={accent} />

          {/* Stepped Threshold */}
          <rect x="52" y="264" width="156" height="6" stroke={foil} strokeWidth="1.25" />
          <rect x="46" y="270" width="168" height="6" stroke={foil} strokeWidth="1.3" />
        </g>
      );

    /* XVI — THE TOWER: tall classical lighthouse spire cleft by a gilded celestial lightning geometric bolt */
    case 16:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={16}
            color={accent}
            sparkles={[
              [62, 108, 4.4],
              [194, 152, 4],
              [66, 212, 3.4],
            ]}
          />
          {/* Shockwave concentric arcs at impact crown */}
          <circle cx="136" cy="116" r="46" stroke={hairline} strokeWidth="0.6" strokeDasharray="3 4" opacity="0.54" />
          <circle cx="136" cy="116" r="28" stroke={hairline} strokeWidth="0.65" opacity="0.62" />

          {/* Tall Fluted Lighthouse Spire */}
          <polygon points="104,254 112,126 148,126 156,254" stroke={foil} strokeWidth="1.45" />
          <line x1="120" y1="128" x2="116" y2="252" stroke={hairline} strokeWidth="0.65" opacity="0.66" />
          <line x1="130" y1="128" x2="130" y2="252" stroke={hairline} strokeWidth="0.65" opacity="0.66" />
          <line x1="140" y1="128" x2="144" y2="252" stroke={hairline} strokeWidth="0.65" opacity="0.66" />
          {/* Masonry horizontal courses */}
          <line x1="110" y1="164" x2="150" y2="164" stroke={hairline} strokeWidth="0.7" />
          <line x1="108" y1="202" x2="152" y2="202" stroke={hairline} strokeWidth="0.7" />
          {/* Arched tower portal & upper lancet window */}
          <path d="M 122,254 L 122,232 A 8,8 0 0,1 138,232 L 138,254" stroke={foil} strokeWidth="1.1" />
          <path d="M 125,188 L 125,176 A 5,5 0 0,1 135,176 L 135,188 Z" stroke={foil} strokeWidth="1.05" />

          {/* Tilted Crenellated Crown Being Lifted */}
          <g transform="translate(124 106) rotate(-14)">
            <path d="M -22,12 L -22,-2 L -14,-2 L -14,5 L -6,5 L -6,-5 L 6,-5 L 6,5 L 14,5 L 14,-2 L 22,-2 L 22,12 Z" stroke={foil} strokeWidth="1.3" />
          </g>

          {/* Gilded Geometric Celestial Lightning Bolt */}
          <path
            d="M 196,76 L 148,112 L 166,118 L 116,158 L 134,158 L 96,192"
            stroke={foil}
            strokeWidth="2.1"
          />
          <path d={starPath(146, 118, 12, 3.4, 8)} fill={accent} fillOpacity="0.28" stroke={foil} strokeWidth="0.95" />

          {/* Stepped Bedrock Foundation */}
          <path d="M 58,268 L 86,254 L 174,254 L 202,268 Z" stroke={foil} strokeWidth="1.35" />
          <line x1="48" y1="268" x2="212" y2="268" stroke={foil} strokeWidth="1.35" />
        </g>
      );

    /* XVII — THE STAR: grand 8-point navigational north star surrounded by 7 satellite stars over ripple arcs */
    case 17:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple seed={17} color={accent} sparkles={[]} />
          {/* Grand Navigation Radiance */}
          <path d={radialRays(130, 148, 22, 84, 24, 7.5, 62)} stroke={hairline} strokeWidth="0.48" opacity="0.38" />
          <circle cx="130" cy="148" r="62" stroke={hairline} strokeWidth="0.6" strokeDasharray="2 4" opacity="0.52" />

          {/* Monumental 8-Point North Star */}
          <path d={starPath(130, 148, 46, 10, 4)} stroke={foil} strokeWidth="1.5" fill={accent} fillOpacity="0.14" />
          <path d={starPath(130, 148, 32, 7.5, 4)} transform="rotate(45 130 148)" stroke={foil} strokeWidth="1.2" />
          <circle cx="130" cy="148" r="6" stroke={foil} strokeWidth="1.15" />
          <circle cx="130" cy="148" r="2.8" fill={accent} />

          {/* 7 Balanced Satellite Stars in Celestial Arc */}
          {[
            [72, 106, 9],
            [188, 106, 9],
            [58, 152, 7.5],
            [202, 152, 7.5],
            [82, 198, 8],
            [178, 198, 8],
            [130, 84, 8.5],
          ].map(([sx, sy, sz], idx) => (
            <g key={idx}>
              <path d={starPath(sx, sy, sz, sz * 0.28, 4)} stroke={foil} strokeWidth="1" fill={accent} fillOpacity="0.18" />
              <circle cx={sx} cy={sy} r="1.4" fill={accent} />
            </g>
          ))}

          {/* Starlight pouring down to concentric water ripples */}
          <line x1="130" y1="194" x2="130" y2="236" stroke={hairline} strokeWidth="0.7" strokeDasharray="2 3" />
          <ellipse cx="130" cy="246" rx="68" ry="12" stroke={foil} strokeWidth="1.3" />
          <ellipse cx="130" cy="246" rx="46" ry="7.5" stroke={foil} strokeWidth="1" />
          <ellipse cx="130" cy="246" rx="22" ry="3.6" stroke={hairline} strokeWidth="0.8" />
          <path d="M 62,266 Q 130,276 198,266" stroke={hairline} strokeWidth="0.9" />
        </g>
      );

    /* XVIII — THE MOON: twin watchtowers flanking a luminous lunar reflection path across calm geometric waves */
    case 18:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={18}
            color={accent}
            sparkles={[
              [70, 96, 4.2],
              [190, 96, 4.2],
              [130, 78, 4],
            ]}
          />
          {/* Grand Arch & Radiant Full + Crescent Moon */}
          <path d={radialRays(130, 128, 28, 66, 20, 0, 50)} stroke={hairline} strokeWidth="0.48" opacity="0.38" />
          <circle cx="130" cy="128" r="28" stroke={foil} strokeWidth="1.45" />
          <path
            d="M 136,101 C 115,103 102,114 102,128 C 102,142 115,153 136,155 C 122,149 116,139 116,128 C 116,117 122,107 136,101 Z"
            fill={accent}
            fillOpacity="0.22"
            stroke={foil}
            strokeWidth="1.05"
          />

          {/* Twin Symmetrical Crenellated Watchtowers */}
          <g stroke={foil} strokeWidth="1.25">
            <path d="M 56,244 L 60,164 L 86,164 L 90,244 Z" />
            <path d="M 56,164 L 56,154 L 64,154 L 64,160 L 70,160 L 70,154 L 76,154 L 76,160 L 82,160 L 82,154 L 90,154 L 90,164" />
            <rect x="70" y="182" width="6" height="14" stroke={hairline} strokeWidth="0.8" />

            <path d="M 170,244 L 174,164 L 200,164 L 204,244 Z" />
            <path d="M 170,164 L 170,154 L 178,154 L 178,160 L 184,160 L 184,154 L 190,154 L 190,160 L 196,160 L 196,154 L 204,154 L 204,164" />
            <rect x="184" y="182" width="6" height="14" stroke={hairline} strokeWidth="0.8" />
          </g>

          {/* Narrowing Lunar Reflection Path */}
          <path d="M 122,174 L 92,268 M 138,174 L 168,268" stroke={foil} strokeWidth="1.15" />
          <line x1="120" y1="186" x2="140" y2="186" stroke={accent} strokeWidth="0.9" opacity="0.8" />
          <line x1="115" y1="202" x2="145" y2="202" stroke={accent} strokeWidth="0.9" opacity="0.78" />
          <line x1="109" y1="218" x2="151" y2="218" stroke={accent} strokeWidth="0.9" opacity="0.72" />
          <line x1="103" y1="234" x2="157" y2="234" stroke={accent} strokeWidth="0.9" opacity="0.68" />

          {/* Calm Geometric Tidal Waves */}
          <path d="M 50,248 Q 70,240 90,248 T 130,248 T 170,248 T 210,248" stroke={foil} strokeWidth="1.2" />
          <path d="M 50,260 Q 70,252 90,260 T 130,260 T 170,260 T 210,260" stroke={hairline} strokeWidth="0.95" />
          <path d="M 58,270 Q 94,264 130,270 T 202,270" stroke={hairline} strokeWidth="0.75" />
        </g>
      );

    /* XIX — THE SUN: grand 16-ray baroque solar sunburst mandala with concentric architectural rings */
    case 19:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={19}
            color={accent}
            sparkles={[
              [62, 92, 4.4],
              [198, 92, 4.4],
            ]}
          />
          {/* Concentric Architectural Solar Rings */}
          <circle cx="130" cy="158" r="76" stroke={hairline} strokeWidth="0.65" opacity="0.52" />
          <circle cx="130" cy="158" r="64" stroke={hairline} strokeWidth="0.55" strokeDasharray="2 3" opacity="0.58" />

          {/* 8 Straight Pointed Rays + 8 Wavy Baroque Flame Rays */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const [x1, y1] = polar(130, 158, 30, deg - 6);
            const [xt, yt] = polar(130, 158, 74, deg);
            const [x2, y2] = polar(130, 158, 30, deg + 6);
            return (
              <path
                key={`s-${deg}`}
                d={`M${x1},${y1} L${xt},${yt} L${x2},${y2}`}
                stroke={foil}
                strokeWidth="1.25"
                fill={accent}
                fillOpacity="0.1"
              />
            );
          })}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => {
            const [x0, y0] = polar(130, 158, 30, deg);
            const [xm1, ym1] = polar(130, 158, 46, deg - 5);
            const [xm2, ym2] = polar(130, 158, 60, deg + 5);
            const [xt, yt] = polar(130, 158, 70, deg);
            return (
              <path
                key={`w-${deg}`}
                d={`M${x0},${y0} Q${xm1},${ym1} ${xm2},${ym2} L${xt},${yt}`}
                stroke={foil}
                strokeWidth="1.15"
              />
            );
          })}

          {/* Central Radiant Solar Core */}
          <circle cx="130" cy="158" r="30" stroke={foil} strokeWidth="1.6" />
          <circle cx="130" cy="158" r="22" stroke={hairline} strokeWidth="0.85" />
          <path d={starPath(130, 158, 17, 6, 8)} stroke={foil} strokeWidth="1.05" fill={accent} fillOpacity="0.22" />
          <circle cx="130" cy="158" r="4.5" fill={accent} />

          {/* Classical Courtyard Balustrade Wall */}
          <rect x="54" y="244" width="152" height="6" stroke={foil} strokeWidth="1.25" />
          <rect x="54" y="264" width="152" height="6" stroke={foil} strokeWidth="1.3" />
          {[68, 88, 108, 130, 152, 172, 192].map((x) => (
            <line key={x} x1={x} y1="250" x2={x} y2="264" stroke={hairline} strokeWidth="1.05" />
          ))}
        </g>
      );

    /* XX — JUDGEMENT: resonant geometric sound waves ascending through three vaulted celestial rings */
    case 20:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={20}
            color={accent}
            sparkles={[
              [62, 104, 4.2],
              [198, 104, 4.2],
              [130, 74, 4.8],
            ]}
          />
          {/* Three Vaulted Celestial Rings */}
          <circle cx="130" cy="134" r="36" stroke={foil} strokeWidth="1.25" />
          <circle cx="130" cy="166" r="52" stroke={foil} strokeWidth="1.15" opacity="0.85" />
          <circle cx="130" cy="198" r="68" stroke={hairline} strokeWidth="0.85" strokeDasharray="2.5 3.5" opacity="0.72" />

          {/* Antique Brass Resonance Bell / Trumpet at Zenith */}
          <path d="M 125,84 L 135,84 L 133,108 L 146,124 L 114,124 L 127,108 Z" stroke={foil} strokeWidth="1.35" fill={accent} fillOpacity="0.14" />
          <circle cx="130" cy="127" r="3.2" fill={accent} />

          {/* Expanding Resonant Geometric Sound Waves */}
          {[142, 158, 176, 196, 218].map((y, idx) => {
            const halfW = 18 + idx * 12;
            const curve = 14 + idx * 4;
            return (
              <path
                key={y}
                d={`M ${130 - halfW},${y} Q 130,${y + curve} ${130 + halfW},${y}`}
                stroke={idx % 2 === 0 ? foil : hairline}
                strokeWidth={idx % 2 === 0 ? 1.3 : 0.85}
              />
            );
          })}

          {/* Central Vertical Acoustic Axis & Horizon Awakening Gate */}
          <line x1="130" y1="130" x2="130" y2="256" stroke={hairline} strokeWidth="0.75" opacity="0.6" />
          <path d="M 96,266 L 96,242 A 34,24 0 0,1 164,242 L 164,266" stroke={foil} strokeWidth="1.3" />
          <path d={starPath(130, 246, 11, 3.4, 4)} stroke={foil} strokeWidth="1.05" fill={accent} fillOpacity="0.2" />
          <line x1="50" y1="266" x2="210" y2="266" stroke={foil} strokeWidth="1.35" />
        </g>
      );

    /* XXI — THE WORLD: grand botanical laurel oval framing a central octagram & four cardinal star corners */
    case 21:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple seed={21} color={accent} sparkles={[]} />
          {/* Four Cardinal Corner Star Medallions */}
          {[
            [62, 96],
            [198, 96],
            [62, 264],
            [198, 264],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="14" stroke={foil} strokeWidth="1" />
              <path d={starPath(cx, cy, 10, 3, 4)} stroke={foil} strokeWidth="0.9" fill={accent} fillOpacity="0.16" />
            </g>
          ))}

          {/* Grand Botanical Laurel Oval Wreath */}
          <ellipse cx="130" cy="180" rx="56" ry="80" stroke={foil} strokeWidth="1.45" />
          <ellipse cx="130" cy="180" rx="48" ry="72" stroke={hairline} strokeWidth="0.75" />
          {/* Symmetrical laurel leaves stepping around the oval */}
          {Array.from({ length: 16 }, (_, i) => {
            const deg = i * 22.5;
            const rad = (deg - 90) * DEG;
            const lx = 130 + Math.cos(rad) * 52;
            const ly = 180 + Math.sin(rad) * 76;
            return (
              <ellipse
                key={i}
                cx={Number(lx.toFixed(1))}
                cy={Number(ly.toFixed(1))}
                rx="3.2"
                ry="6.4"
                transform={`rotate(${deg} ${lx.toFixed(1)} ${ly.toFixed(1)})`}
                stroke={foil}
                strokeWidth="0.85"
                fill={accent}
                fillOpacity="0.1"
              />
            );
          })}
          {/* Top & Bottom Baroque Ribbon Ties */}
          <path d="M 116,100 Q 130,90 144,100 Q 130,108 116,100 Z" stroke={foil} strokeWidth="1.15" />
          <path d="M 116,260 Q 130,270 144,260 Q 130,252 116,260 Z" stroke={foil} strokeWidth="1.15" />

          {/* Central Octagram & Meridian Globe */}
          <circle cx="130" cy="180" r="34" stroke={foil} strokeWidth="1.2" />
          <ellipse cx="130" cy="180" rx="16" ry="34" stroke={hairline} strokeWidth="0.7" />
          <ellipse cx="130" cy="180" rx="34" ry="13" stroke={hairline} strokeWidth="0.7" />
          <polygon points="130,148 162,180 130,212 98,180" stroke={foil} strokeWidth="1.25" />
          <rect x="107.4" y="157.4" width="45.2" height="45.2" stroke={foil} strokeWidth="1.15" />
          <path d={starPath(130, 180, 14, 4.2, 8)} stroke={foil} strokeWidth="0.95" fill={accent} fillOpacity="0.24" />
          <circle cx="130" cy="180" r="3" fill={accent} />
        </g>
      );

    /* XXII — THE FOOL: open compass horizon arch framing a luminous zero-ring & soaring swallow arc */
    case 22:
    default:
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ConstellationStipple
            seed={22}
            color={accent}
            sparkles={[
              [68, 108, 4.4],
              [192, 108, 4.4],
              [166, 210, 3.6],
            ]}
          />
          {/* Open Compass Horizon Arch */}
          <path d="M 58,266 L 58,154 A 72,72 0 0,1 202,154 L 202,266" stroke={foil} strokeWidth="1.35" />
          <path d="M 66,266 L 66,156 A 64,64 0 0,1 194,156 L 194,266" stroke={hairline} strokeWidth="0.68" strokeDasharray="2.5 3.5" />

          {/* Luminous Zero-Ring (Solar Halo of Open Potential) */}
          <path d={radialRays(130, 148, 34, 72, 20, 9, 54)} stroke={hairline} strokeWidth="0.48" opacity="0.4" />
          <circle cx="130" cy="148" r="32" stroke={foil} strokeWidth="1.8" />
          <circle cx="130" cy="148" r="24" stroke={hairline} strokeWidth="0.8" />
          <path d={starPath(130, 104, 8, 2.5, 4)} fill={accent} fillOpacity="0.7" />

          {/* Soaring Swallow Flight Arc across the Open Sky */}
          <path d="M 64,202 Q 112,180 156,144 Q 178,126 196,120" stroke={hairline} strokeWidth="0.85" strokeDasharray="3 3" />
          <path
            d="M 118,154 Q 134,136 154,142 Q 138,148 134,160 Q 129,151 118,154 Z"
            stroke={foil}
            strokeWidth="1.3"
            fill={accent}
            fillOpacity="0.2"
          />
          <path d="M 134,150 Q 120,132 106,136" stroke={foil} strokeWidth="1.15" />

          {/* Delicate Four-Petal Rose Compass at Lower Right */}
          <circle cx="164" cy="218" r="9" stroke={foil} strokeWidth="0.95" />
          <path d={starPath(164, 218, 7, 2.5, 4)} stroke={foil} strokeWidth="0.85" />

          {/* Alpine Cliff Contour & Open Horizon */}
          <path d="M 58,266 L 58,224 L 94,226 L 112,240 L 106,266" stroke={foil} strokeWidth="1.35" />
          <path d="M 118,256 Q 156,246 202,256" stroke={hairline} strokeWidth="0.85" />
          <line x1="50" y1="266" x2="210" y2="266" stroke={foil} strokeWidth="1.35" />
        </g>
      );
  }
}

export const ArcanaCardArt = memo(function ArcanaCardArt({
  number,
  finish = 'obsidian-gold',
  titleOverride,
  romanOverride,
  bannerPosition = 'top',
  className,
}: ArcanaCardArtProps) {
  const uid = useId().replace(/:/g, '');
  const entry = getArcana(number);
  const palette = FINISH_PALETTES[finish];

  const roman = romanOverride ?? entry.roman;
  const rawTitle = titleOverride?.trim() || entry.title;
  const bannerText =
    bannerPosition === 'top'
      ? `${roman} — ${rawTitle.toUpperCase()}`
      : `${roman} — ${rawTitle}`;

  const bannerFontSize =
    bannerText.length > 24 ? 8.3 : bannerText.length > 20 ? 9.1 : bannerText.length > 16 ? 9.9 : 10.6;

  const bgGradId = `ap-card-bg-${uid}`;
  const foilGradId = `ap-card-foil-${uid}`;
  const rimGradId = `ap-card-rim-${uid}`;
  const radialGlowId = `ap-card-glow-${uid}`;

  const artOffsetY = bannerPosition === 'top' ? 9 : -9;

  return (
    <svg
      viewBox="0 0 260 360"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${roman} ${rawTitle} gilded tarot engraving`}
      style={{ display: 'block', userSelect: 'none' }}
    >
      <defs>
        {/* Matte archival card stock depth gradient */}
        <linearGradient id={bgGradId} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor={palette.bgTop} />
          <stop offset="52%" stopColor={palette.bgMid} />
          <stop offset="100%" stopColor={palette.bgBot} />
        </linearGradient>

        {/* Diagonal 24k stamped metallic gold / antique copper foil stroke gradient */}
        <linearGradient id={foilGradId} x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stopColor={palette.foilA} />
          <stop offset="28%" stopColor={palette.foilB} />
          <stop offset="48%" stopColor={palette.foilBright} />
          <stop offset="72%" stopColor={palette.foilA} />
          <stop offset="100%" stopColor={palette.foilDeep} />
        </linearGradient>

        {/* Brushed antique-brass outer metallic frame bevel (used on aged parchment ivory-gold edition) */}
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9C7230" />
          <stop offset="24%" stopColor="#E5C88B" />
          <stop offset="52%" stopColor="#B98D46" />
          <stop offset="78%" stopColor="#D3B16E" />
          <stop offset="100%" stopColor="#7C5922" />
        </linearGradient>

        {/* Soft luminous center aura behind engraving */}
        <radialGradient id={radialGlowId} cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor={palette.glowColor} stopOpacity={finish === 'ivory-gold' ? '0.11' : '0.12'} />
          <stop offset="60%" stopColor={palette.glowColor} stopOpacity="0.03" />
          <stop offset="100%" stopColor={palette.glowColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Card Body & Optional Brushed-Gold Outer Bevel */}
      {palette.hasMetallicRim ? (
        <>
          <rect x="0.5" y="0.5" width="259" height="359" rx="12" fill={`url(#${rimGradId})`} />
          <rect
            x="9.5"
            y="9.5"
            width="241"
            height="341"
            rx="7"
            fill={`url(#${bgGradId})`}
            stroke={palette.foilDeep}
            strokeOpacity="0.32"
            strokeWidth="0.7"
          />
        </>
      ) : (
        <rect
          x="0.5"
          y="0.5"
          width="259"
          height="359"
          rx="12"
          fill={`url(#${bgGradId})`}
          stroke={palette.outerRimColor}
          strokeWidth="1"
        />
      )}

      {/* Subtle centered studio warmth glow */}
      <rect x="14" y="14" width="232" height="332" rx="6" fill={`url(#${radialGlowId})`} />

      {/* Outer Double-Ruled Gilded Filigree Frame */}
      <g fill="none" stroke={`url(#${foilGradId})`}>
        <rect x="13" y="13" width="234" height="334" rx="5" strokeWidth="1.05" />
        <rect x="17.5" y="17.5" width="225" height="325" rx="3" strokeWidth="0.58" strokeOpacity="0.78" />

        {/* Stepped Baroque Corner Filigree Scrolls */}
        {/* Top-left */}
        <path d="M 18,34 C 24,34 26,28 26,24 C 30,24 34,24 36,18" strokeWidth="0.8" />
        {/* Top-right */}
        <path d="M 242,34 C 236,34 234,28 234,24 C 230,24 226,24 224,18" strokeWidth="0.8" />
        {/* Bottom-left */}
        <path d="M 18,326 C 24,326 26,332 26,336 C 30,336 34,336 36,342" strokeWidth="0.8" />
        {/* Bottom-right */}
        <path d="M 242,326 C 236,326 234,332 234,336 C 230,336 226,336 224,342" strokeWidth="0.8" />
      </g>

      {/* Mid-Left & Mid-Right Celestial Diamond Stars on Border */}
      <g fill={palette.accentFill}>
        <path d={starPath(15.2, 180, 4.4, 1.5, 4)} />
        <path d={starPath(244.8, 180, 4.4, 1.5, 4)} />
      </g>

      {/* Radiant Corner Sunburst Fans Inside Art Chamber */}
      {bannerPosition === 'top' ? (
        <>
          <CornerSunburst x={22} y={53} startDeg={95} endDeg={175} radius={34} rays={7} stroke={palette.hairline} />
          <CornerSunburst x={238} y={53} startDeg={185} endDeg={265} radius={34} rays={7} stroke={palette.hairline} />
          <CornerSunburst x={22} y={338} startDeg={5} endDeg={85} radius={34} rays={7} stroke={palette.hairline} />
          <CornerSunburst x={238} y={338} startDeg={275} endDeg={355} radius={34} rays={7} stroke={palette.hairline} />
        </>
      ) : (
        <>
          <CornerSunburst x={22} y={22} startDeg={95} endDeg={175} radius={30} rays={7} stroke={palette.hairline} />
          <CornerSunburst x={238} y={22} startDeg={185} endDeg={265} radius={30} rays={7} stroke={palette.hairline} />
          <CornerSunburst x={22} y={307} startDeg={5} endDeg={85} radius={30} rays={7} stroke={palette.hairline} />
          <CornerSunburst x={238} y={307} startDeg={275} endDeg={355} radius={30} rays={7} stroke={palette.hairline} />
        </>
      )}

      {/* Top vs Bottom Title Banner Plaque & Counter-Crest */}
      {bannerPosition === 'top' ? (
        <>
          {/* Top Engraved Banner Plaque (Hero Concept Art Style: IV — THE EMPEROR) */}
          <rect
            x="22"
            y="22"
            width="216"
            height="26"
            rx="2"
            fill={palette.bannerFill}
            stroke={`url(#${foilGradId})`}
            strokeWidth="0.9"
          />
          <line x1="25" y1="25" x2="235" y2="25" stroke={palette.hairline} strokeWidth="0.4" strokeOpacity="0.55" />
          <line x1="25" y1="45" x2="235" y2="45" stroke={palette.hairline} strokeWidth="0.4" strokeOpacity="0.55" />
          <text
            x="130"
            y="35.6"
            textAnchor="middle"
            dominantBaseline="central"
            fill={palette.textFill}
            fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
            fontWeight="600"
            fontSize={bannerFontSize}
            letterSpacing="1.35"
          >
            {bannerText}
          </text>

          {/* Subtle Celestial Finial Beneath Top Banner */}
          <g fill="none" stroke={palette.hairline} strokeWidth="0.7" opacity="0.76">
            <line x1="86" y1="56" x2="118" y2="56" />
            <line x1="142" y1="56" x2="174" y2="56" />
            <path d={starPath(130, 56, 4.6, 1.5, 4)} fill={palette.accentFill} stroke="none" />
          </g>

          {/* Bottom Centered Compass Medallion Seal */}
          <g fill="none" stroke={`url(#${foilGradId})`}>
            <circle cx="130" cy="322" r="13" strokeWidth="0.9" />
            <circle cx="130" cy="322" r="9.5" strokeWidth="0.48" strokeOpacity="0.7" />
            <path d={starPath(130, 322, 8.2, 2.3, 8)} strokeWidth="0.72" fill={palette.accentFill} fillOpacity="0.22" />
          </g>
        </>
      ) : (
        <>
          {/* Top Celestial Crest (3-Card Spread Style) */}
          <g fill="none" stroke={`url(#${foilGradId})`}>
            <path d="M 88,28 Q 108,20 122,28 M 172,28 Q 152,20 138,28" strokeWidth="0.85" />
            <path d={starPath(130, 27, 5.6, 1.8, 4)} fill={palette.accentFill} stroke="none" />
          </g>

          {/* Bottom Engraved Title Banner Plaque (3-Card Spread Style: XV — Shadow Gate / VIII — Balance) */}
          <rect
            x="22"
            y="312"
            width="216"
            height="26"
            rx="2"
            fill={palette.bannerFill}
            stroke={`url(#${foilGradId})`}
            strokeWidth="0.9"
          />
          <line x1="25" y1="315" x2="235" y2="315" stroke={palette.hairline} strokeWidth="0.4" strokeOpacity="0.55" />
          <line x1="25" y1="335" x2="235" y2="335" stroke={palette.hairline} strokeWidth="0.4" strokeOpacity="0.55" />
          <text
            x="130"
            y="325.6"
            textAnchor="middle"
            dominantBaseline="central"
            fill={palette.textFill}
            fontFamily="Cormorant Garamond, Cinzel, Georgia, serif"
            fontWeight="600"
            fontSize={bannerFontSize + 1.4}
            letterSpacing="0.7"
          >
            {bannerText}
          </text>
        </>
      )}

      {/* Unique Multi-Layered Architectural & Astronomical Centerpiece Plate (1..22) */}
      <g transform={`translate(0, ${artOffsetY})`}>
        {renderArcanaPlate(number, {
          foil: `url(#${foilGradId})`,
          hairline: palette.hairline,
          accent: palette.accentFill,
          softGlow: palette.glowColor,
        })}
      </g>
    </svg>
  );
});
