import type { ArcanaNumber } from '../types/matrix';
import { getArcana } from '../data/arcana';

export type ArcanaSigilTone = 'ink' | 'copper' | 'brass' | 'sage' | 'ivory';

export interface ArcanaSigilProps {
  number: ArcanaNumber;
  size?: number;
  className?: string;
  tone?: ArcanaSigilTone;
  decorative?: boolean;
}

type StrokeRole = 'primary' | 'hairline' | 'accent';

type SigilPrimitive =
  | { kind: 'path'; d: string; role?: StrokeRole; dash?: string }
  | { kind: 'circle'; cx: number; cy: number; r: number; role?: StrokeRole; dash?: string }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; role?: StrokeRole; dash?: string }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; role?: StrokeRole; dash?: string }
  | { kind: 'polygon'; points: string; role?: StrokeRole; dash?: string }
  | { kind: 'dot'; cx: number; cy: number; r?: number; role?: 'primary' | 'accent' };

export interface SigilPalette {
  primary: string;
  hairline: string;
  accent: string;
}

const TONE_PALETTES: Record<ArcanaSigilTone, SigilPalette> = {
  ink: {
    primary: '#191716',
    hairline: '#6E6459',
    accent: '#9E472A',
  },
  copper: {
    primary: '#A84829',
    hairline: '#C57B59',
    accent: '#D2A86A',
  },
  brass: {
    primary: '#C9A163',
    hairline: '#9A7C4A',
    accent: '#EAD2A2',
  },
  sage: {
    primary: '#244A3F',
    hairline: '#587A6F',
    accent: '#B57B4C',
  },
  ivory: {
    primary: '#F3ECE0',
    hairline: '#B6ACA0',
    accent: '#D5A96A',
  },
};

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [
    Number((cx + Math.cos(rad) * r).toFixed(2)),
    Number((cy + Math.sin(rad) * r).toFixed(2)),
  ];
}

function buildStarRays(
  cx: number,
  cy: number,
  count: number,
  innerR: number,
  outerPrimary: number,
  outerSecondary: number,
  startDeg = 0
): SigilPrimitive[] {
  const items: SigilPrimitive[] = [];
  for (let i = 0; i < count; i += 1) {
    const deg = startDeg + (360 / count) * i;
    const isEven = i % 2 === 0;
    const [x1, y1] = polar(cx, cy, innerR, deg);
    const [x2, y2] = polar(cx, cy, isEven ? outerPrimary : outerSecondary, deg);
    items.push({
      kind: 'line',
      x1,
      y1,
      x2,
      y2,
      role: isEven ? 'primary' : 'hairline',
    });
  }
  return items;
}

function buildMiniStar(cx: number, cy: number, r = 2.6, role: StrokeRole = 'accent'): SigilPrimitive[] {
  return [
    { kind: 'line', x1: cx - r, y1: cy, x2: cx + r, y2: cy, role },
    { kind: 'line', x1: cx, y1: cy - r, x2: cx, y2: cy + r, role },
  ];
}

function buildSpokes(cx: number, cy: number, innerR: number, outerR: number, count: number): SigilPrimitive[] {
  const items: SigilPrimitive[] = [];
  for (let i = 0; i < count; i += 1) {
    const deg = (360 / count) * i;
    const [x1, y1] = polar(cx, cy, innerR, deg);
    const [x2, y2] = polar(cx, cy, outerR, deg);
    items.push({
      kind: 'line',
      x1,
      y1,
      x2,
      y2,
      role: i % 2 === 0 ? 'primary' : 'hairline',
    });
  }
  return items;
}

function buildWorldLaurelTicks(): SigilPrimitive[] {
  const items: SigilPrimitive[] = [];
  const angles = [-65, -45, -25, 0, 25, 45, 65];
  for (const deg of angles) {
    const rad = (deg * Math.PI) / 180;
    const lx = 32 - Math.cos(rad) * 14.5;
    const ly = 32 + Math.sin(rad) * 22;
    const rx = 32 + Math.cos(rad) * 14.5;
    const ry = 32 + Math.sin(rad) * 22;
    items.push(
      {
        kind: 'line',
        x1: Number(lx.toFixed(2)),
        y1: Number(ly.toFixed(2)),
        x2: Number((lx - 2.6).toFixed(2)),
        y2: Number((ly - 2.2).toFixed(2)),
        role: 'hairline',
      },
      {
        kind: 'line',
        x1: Number(rx.toFixed(2)),
        y1: Number(ry.toFixed(2)),
        x2: Number((rx + 2.6).toFixed(2)),
        y2: Number((ry - 2.2).toFixed(2)),
        role: 'hairline',
      }
    );
  }
  return items;
}

const SIGIL_SPECS: Record<number, SigilPrimitive[]> = {
  // 1 - The Magician: vertical wand piercing infinity diamond
  1: [
    { kind: 'circle', cx: 32, cy: 32, r: 24.5, role: 'hairline', dash: '1.5 3' },
    { kind: 'polygon', points: '32,12 46.5,32 32,52 17.5,32', role: 'primary' },
    { kind: 'polygon', points: '32,18 41,32 32,46 23,32', role: 'hairline' },
    {
      kind: 'path',
      d: 'M 12.5,32 C 12.5,24.5 23,24.5 32,32 C 41,39.5 51.5,39.5 51.5,32 C 51.5,24.5 41,24.5 32,32 C 23,39.5 12.5,39.5 12.5,32',
      role: 'accent',
    },
    { kind: 'line', x1: 32, y1: 6.5, x2: 32, y2: 57.5, role: 'primary' },
    { kind: 'polygon', points: '32,6.5 34.4,10 32,12.5 29.6,10', role: 'primary' },
    { kind: 'line', x1: 28.5, y1: 54.5, x2: 35.5, y2: 54.5, role: 'primary' },
    { kind: 'dot', cx: 32, cy: 32, r: 1.5, role: 'primary' },
    { kind: 'dot', cx: 12.5, cy: 32, r: 1.2, role: 'accent' },
    { kind: 'dot', cx: 51.5, cy: 32, r: 1.2, role: 'accent' },
  ],

  // 2 - The High Priestess: twin pillars + crescent veil
  2: [
    { kind: 'line', x1: 11, y1: 13.5, x2: 22, y2: 13.5, role: 'primary' },
    { kind: 'line', x1: 42, y1: 13.5, x2: 53, y2: 13.5, role: 'primary' },
    { kind: 'path', d: 'M 13.5,13.5 L 13.5,50.5 M 19.5,13.5 L 19.5,50.5', role: 'primary' },
    { kind: 'path', d: 'M 44.5,13.5 L 44.5,50.5 M 50.5,13.5 L 50.5,50.5', role: 'primary' },
    { kind: 'line', x1: 16.5, y1: 15.5, x2: 16.5, y2: 48.5, role: 'hairline' },
    { kind: 'line', x1: 47.5, y1: 15.5, x2: 47.5, y2: 48.5, role: 'hairline' },
    { kind: 'line', x1: 10.5, y1: 50.5, x2: 22.5, y2: 50.5, role: 'primary' },
    { kind: 'line', x1: 41.5, y1: 50.5, x2: 53.5, y2: 50.5, role: 'primary' },
    { kind: 'line', x1: 9.5, y1: 54.5, x2: 54.5, y2: 54.5, role: 'hairline' },
    { kind: 'path', d: 'M 19.5,18 Q 32,26.5 44.5,18', role: 'hairline' },
    { kind: 'path', d: 'M 19.5,22.5 Q 32,31 44.5,22.5', role: 'hairline' },
    { kind: 'path', d: 'M 24.5,12.5 A 8,8 0 0,0 39.5,12.5 A 6.6,6.6 0 0,1 24.5,12.5 Z', role: 'accent' },
    { kind: 'circle', cx: 32, cy: 36, r: 6.5, role: 'primary' },
    { kind: 'circle', cx: 32, cy: 36, r: 10.2, role: 'hairline', dash: '1.5 2.5' },
    { kind: 'dot', cx: 32, cy: 36, r: 1.4, role: 'accent' },
    { kind: 'dot', cx: 16.5, cy: 9.5, r: 1.2, role: 'primary' },
    { kind: 'dot', cx: 47.5, cy: 9.5, r: 1.2, role: 'primary' },
  ],

  // 3 - The Empress: botanical star blossom + Venusian arch
  3: [
    { kind: 'path', d: 'M 13.5,51 L 13.5,29 A 18.5,18.5 0 0,1 50.5,29 L 50.5,51', role: 'primary' },
    { kind: 'path', d: 'M 17.5,51 L 17.5,29 A 14.5,14.5 0 0,1 46.5,29 L 46.5,51', role: 'hairline' },
    { kind: 'line', x1: 11, y1: 51, x2: 53, y2: 51, role: 'hairline' },
    // 4-petal cardinal botanical blossom
    { kind: 'path', d: 'M 32,16 C 35.5,21 35.5,24 32,28 C 28.5,24 28.5,21 32,16 Z', role: 'primary' },
    { kind: 'path', d: 'M 32,40 C 35.5,35 35.5,32 32,28 C 28.5,32 28.5,35 32,40 Z', role: 'primary' },
    { kind: 'path', d: 'M 20,28 C 25,24.5 28,24.5 32,28 C 28,31.5 25,31.5 20,28 Z', role: 'primary' },
    { kind: 'path', d: 'M 44,28 C 39,24.5 36,24.5 32,28 C 36,31.5 39,31.5 44,28 Z', role: 'primary' },
    // Diagonal fine blossom rays
    { kind: 'line', x1: 24.5, y1: 20.5, x2: 39.5, y2: 35.5, role: 'hairline' },
    { kind: 'line', x1: 39.5, y1: 20.5, x2: 24.5, y2: 35.5, role: 'hairline' },
    // Venusian stem & crossbar
    { kind: 'line', x1: 32, y1: 40, x2: 32, y2: 56.5, role: 'accent' },
    { kind: 'line', x1: 25.5, y1: 46.5, x2: 38.5, y2: 46.5, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 28, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 6.5, r: 1.3, role: 'accent' },
    { kind: 'dot', cx: 22.5, cy: 9.2, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 41.5, cy: 9.2, r: 1.1, role: 'primary' },
  ],

  // 4 - The Emperor: architectural keystone square + crown axis
  4: [
    { kind: 'polygon', points: '15,19 49,19 49,53 15,53', role: 'primary' },
    { kind: 'polygon', points: '19.5,23.5 44.5,23.5 44.5,48.5 19.5,48.5', role: 'hairline' },
    { kind: 'polygon', points: '26.5,12.5 37.5,12.5 35.2,23.5 28.8,23.5', role: 'accent' },
    { kind: 'path', d: 'M 20,19 L 22.5,11 L 27.5,15.5 L 32,7.5 L 36.5,15.5 L 41.5,11 L 44,19', role: 'primary' },
    { kind: 'line', x1: 32, y1: 7.5, x2: 32, y2: 57, role: 'primary' },
    { kind: 'line', x1: 10.5, y1: 36, x2: 53.5, y2: 36, role: 'hairline' },
    { kind: 'polygon', points: '32,28 40,36 32,44 24,36', role: 'primary' },
    { kind: 'dot', cx: 32, cy: 36, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 15, cy: 19, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 49, cy: 19, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 15, cy: 53, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 49, cy: 53, r: 1.1, role: 'primary' },
  ],

  // 5 - The Hierophant: crossed keys + triple arch
  5: [
    { kind: 'path', d: 'M 11,36 A 21,21 0 0,1 53,36', role: 'hairline' },
    { kind: 'path', d: 'M 16,36 A 16,16 0 0,1 48,36', role: 'primary' },
    { kind: 'path', d: 'M 21,36 A 11,11 0 0,1 43,36', role: 'hairline' },
    // Triple bar vertical staff
    { kind: 'line', x1: 32, y1: 9.5, x2: 32, y2: 55.5, role: 'hairline' },
    { kind: 'line', x1: 28.5, y1: 14, x2: 35.5, y2: 14, role: 'accent' },
    { kind: 'line', x1: 26.5, y1: 18, x2: 37.5, y2: 18, role: 'accent' },
    { kind: 'line', x1: 24.5, y1: 22, x2: 39.5, y2: 22, role: 'accent' },
    // Crossed keys
    { kind: 'line', x1: 20.5, y1: 48.5, x2: 43.5, y2: 25.5, role: 'primary' },
    { kind: 'path', d: 'M 40,29 L 43,32 L 45.5,29.5 L 42.5,26.5', role: 'primary' },
    { kind: 'circle', cx: 17.5, cy: 51.5, r: 4.1, role: 'primary' },
    { kind: 'line', x1: 43.5, y1: 48.5, x2: 20.5, y2: 25.5, role: 'primary' },
    { kind: 'path', d: 'M 24,29 L 21,32 L 18.5,29.5 L 21.5,26.5', role: 'primary' },
    { kind: 'circle', cx: 46.5, cy: 51.5, r: 4.1, role: 'primary' },
    { kind: 'dot', cx: 32, cy: 37, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 9.5, r: 1.2, role: 'primary' },
  ],

  // 6 - The Lovers: interlocking vesica piscis + radiant spark
  6: [
    { kind: 'circle', cx: 23.5, cy: 35.5, r: 15.5, role: 'primary' },
    { kind: 'circle', cx: 40.5, cy: 35.5, r: 15.5, role: 'primary' },
    { kind: 'circle', cx: 23.5, cy: 35.5, r: 11.2, role: 'hairline' },
    { kind: 'circle', cx: 40.5, cy: 35.5, r: 11.2, role: 'hairline' },
    { kind: 'line', x1: 32, y1: 21.8, x2: 32, y2: 49.2, role: 'hairline' },
    { kind: 'line', x1: 9.5, y1: 35.5, x2: 54.5, y2: 35.5, role: 'hairline' },
    // Radiant union spark above intersection
    { kind: 'line', x1: 32, y1: 6.5, x2: 32, y2: 19.5, role: 'accent' },
    { kind: 'line', x1: 25.5, y1: 13, x2: 38.5, y2: 13, role: 'accent' },
    { kind: 'line', x1: 27.8, y1: 8.8, x2: 36.2, y2: 17.2, role: 'hairline' },
    { kind: 'line', x1: 36.2, y1: 8.8, x2: 27.8, y2: 17.2, role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 13, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 23.5, cy: 35.5, r: 1.3, role: 'primary' },
    { kind: 'dot', cx: 40.5, cy: 35.5, r: 1.3, role: 'primary' },
    { kind: 'dot', cx: 32, cy: 35.5, r: 1.3, role: 'accent' },
  ],

  // 7 - The Chariot: concentric wheel + directional spear
  7: [
    { kind: 'circle', cx: 32, cy: 37, r: 16.5, role: 'primary' },
    { kind: 'circle', cx: 32, cy: 37, r: 12.2, role: 'hairline' },
    { kind: 'circle', cx: 32, cy: 37, r: 4.2, role: 'primary' },
    ...buildSpokes(32, 37, 4.2, 16.5, 8),
    { kind: 'line', x1: 32, y1: 6.5, x2: 32, y2: 57.5, role: 'primary' },
    { kind: 'polygon', points: '32,6.5 38,16.5 32,13.5 26,16.5', role: 'accent' },
    // Swept aerodynamic chariot wings
    { kind: 'path', d: 'M 9.5,24.5 L 18.5,20.5 L 22,25', role: 'primary' },
    { kind: 'path', d: 'M 54.5,24.5 L 45.5,20.5 L 42,25', role: 'primary' },
    { kind: 'path', d: 'M 11.5,29.5 L 18.5,26.5', role: 'hairline' },
    { kind: 'path', d: 'M 52.5,29.5 L 45.5,26.5', role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 37, r: 1.4, role: 'accent' },
  ],

  // 8 - Justice: suspended precision balance beam
  8: [
    { kind: 'circle', cx: 32, cy: 32, r: 24.5, role: 'hairline', dash: '1.5 3.5' },
    { kind: 'circle', cx: 32, cy: 10.5, r: 2.6, role: 'primary' },
    { kind: 'line', x1: 32, y1: 13.1, x2: 32, y2: 54.5, role: 'primary' },
    { kind: 'line', x1: 21.5, y1: 54.5, x2: 42.5, y2: 54.5, role: 'primary' },
    { kind: 'line', x1: 25.5, y1: 51.2, x2: 38.5, y2: 51.2, role: 'hairline' },
    // Balance beam + fulcrum diamond
    { kind: 'line', x1: 11, y1: 20.5, x2: 53, y2: 20.5, role: 'primary' },
    { kind: 'polygon', points: '32,17 35.5,20.5 32,24 28.5,20.5', role: 'accent' },
    // Left pan
    { kind: 'line', x1: 15, y1: 20.5, x2: 10.2, y2: 36.5, role: 'hairline' },
    { kind: 'line', x1: 15, y1: 20.5, x2: 19.8, y2: 36.5, role: 'hairline' },
    { kind: 'path', d: 'M 8.5,36.5 L 21.5,36.5 Q 15,43 8.5,36.5 Z', role: 'primary' },
    // Right pan
    { kind: 'line', x1: 49, y1: 20.5, x2: 44.2, y2: 36.5, role: 'hairline' },
    { kind: 'line', x1: 49, y1: 20.5, x2: 53.8, y2: 36.5, role: 'hairline' },
    { kind: 'path', d: 'M 42.5,36.5 L 55.5,36.5 Q 49,43 42.5,36.5 Z', role: 'primary' },
    { kind: 'dot', cx: 15, cy: 20.5, r: 1.3, role: 'accent' },
    { kind: 'dot', cx: 49, cy: 20.5, r: 1.3, role: 'accent' },
  ],

  // 9 - The Hermit: octagonal lantern + six-ray star
  9: [
    { kind: 'circle', cx: 32, cy: 9.5, r: 2.8, role: 'primary' },
    { kind: 'polygon', points: '22,18 32,12.3 42,18', role: 'primary' },
    { kind: 'polygon', points: '22,18 42,18 47,25.5 47,42.5 42,50 22,50 17,42.5 17,25.5', role: 'primary' },
    { kind: 'line', x1: 25.5, y1: 18, x2: 25.5, y2: 50, role: 'hairline' },
    { kind: 'line', x1: 38.5, y1: 18, x2: 38.5, y2: 50, role: 'hairline' },
    { kind: 'polygon', points: '24.5,50 39.5,50 32,56', role: 'primary' },
    // Six-ray star of wisdom inside
    { kind: 'line', x1: 32, y1: 24, x2: 32, y2: 44, role: 'accent' },
    { kind: 'line', x1: 23.3, y1: 29, x2: 40.7, y2: 39, role: 'accent' },
    { kind: 'line', x1: 40.7, y1: 29, x2: 23.3, y2: 39, role: 'accent' },
    { kind: 'circle', cx: 32, cy: 34, r: 4.5, role: 'hairline' },
    // Subtle lantern rays
    { kind: 'line', x1: 9.5, y1: 34, x2: 13.5, y2: 34, role: 'hairline' },
    { kind: 'line', x1: 50.5, y1: 34, x2: 54.5, y2: 34, role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 34, r: 1.5, role: 'accent' },
  ],

  // 10 - Wheel of Fortune: 8-spoke astrolabe wheel
  10: [
    { kind: 'circle', cx: 32, cy: 32, r: 23.5, role: 'primary' },
    { kind: 'circle', cx: 32, cy: 32, r: 19.5, role: 'hairline' },
    { kind: 'circle', cx: 32, cy: 32, r: 13.2, role: 'hairline' },
    { kind: 'circle', cx: 32, cy: 32, r: 5.2, role: 'primary' },
    ...buildSpokes(32, 32, 5.2, 23.5, 8),
    { kind: 'polygon', points: '32,18.8 45.2,32 32,45.2 18.8,32', role: 'hairline' },
    // Cardinal solstice pointers
    { kind: 'line', x1: 32, y1: 5.5, x2: 32, y2: 8.5, role: 'accent' },
    { kind: 'line', x1: 32, y1: 55.5, x2: 32, y2: 58.5, role: 'accent' },
    { kind: 'line', x1: 5.5, y1: 32, x2: 8.5, y2: 32, role: 'accent' },
    { kind: 'line', x1: 55.5, y1: 32, x2: 58.5, y2: 32, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 32, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 45.8, cy: 18.2, r: 1.1, role: 'accent' },
    { kind: 'dot', cx: 18.2, cy: 18.2, r: 1.1, role: 'accent' },
    { kind: 'dot', cx: 45.8, cy: 45.8, r: 1.1, role: 'accent' },
    { kind: 'dot', cx: 18.2, cy: 45.8, r: 1.1, role: 'accent' },
  ],

  // 11 - Strength: lemniscate over radiant lion-sun crest
  11: [
    {
      kind: 'path',
      d: 'M 17.5,13.5 C 17.5,8.8 26,8.8 32,13.5 C 38,18.2 46.5,18.2 46.5,13.5 C 46.5,8.8 38,8.8 32,13.5 C 26,18.2 17.5,18.2 17.5,13.5',
      role: 'accent',
    },
    { kind: 'circle', cx: 32, cy: 37, r: 9.2, role: 'primary' },
    { kind: 'circle', cx: 32, cy: 37, r: 13, role: 'hairline' },
    ...buildStarRays(32, 37, 12, 9.2, 18.8, 15.2),
    { kind: 'path', d: 'M 16.5,41 L 32,56.5 L 47.5,41', role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 37, r: 1.6, role: 'accent' },
    { kind: 'dot', cx: 22.5, cy: 13.5, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 41.5, cy: 13.5, r: 1.1, role: 'primary' },
  ],

  // 12 - The Hanged One: inverted triangle suspended from crossbar + halo
  12: [
    { kind: 'line', x1: 10.5, y1: 12.5, x2: 53.5, y2: 12.5, role: 'primary' },
    { kind: 'line', x1: 10.5, y1: 9.5, x2: 10.5, y2: 15.5, role: 'primary' },
    { kind: 'line', x1: 53.5, y1: 9.5, x2: 53.5, y2: 15.5, role: 'primary' },
    { kind: 'line', x1: 32, y1: 12.5, x2: 32, y2: 22.5, role: 'primary' },
    { kind: 'polygon', points: '32,15.5 34.4,17.8 32,20.2 29.6,17.8', role: 'hairline' },
    // Inverted triangle
    { kind: 'polygon', points: '16.5,22.5 47.5,22.5 32,47.5', role: 'primary' },
    { kind: 'polygon', points: '22,25.8 42,25.8 32,42', role: 'hairline' },
    // Radiant halo encircling the inverted apex
    { kind: 'circle', cx: 32, cy: 47.5, r: 7.4, role: 'accent' },
    { kind: 'line', x1: 32, y1: 55, x2: 32, y2: 58.5, role: 'hairline' },
    { kind: 'line', x1: 24.5, y1: 52.5, x2: 21.5, y2: 55.2, role: 'hairline' },
    { kind: 'line', x1: 39.5, y1: 52.5, x2: 42.5, y2: 55.2, role: 'hairline' },
    { kind: 'line', x1: 21, y1: 47.5, x2: 24.4, y2: 47.5, role: 'hairline' },
    { kind: 'line', x1: 39.6, y1: 47.5, x2: 43, y2: 47.5, role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 47.5, r: 1.5, role: 'accent' },
  ],

  // 13 - Transformation: eclipsed crescent + phoenix arc
  13: [
    { kind: 'line', x1: 32, y1: 7.5, x2: 32, y2: 56.5, role: 'hairline' },
    { kind: 'polygon', points: '32,7.5 34.5,11 32,14.5 29.5,11', role: 'accent' },
    // Eclipsed disc & crescent
    { kind: 'circle', cx: 32, cy: 27.5, r: 11.2, role: 'hairline', dash: '2 2.5' },
    { kind: 'path', d: 'M 36.2,17.2 A 11.2,11.2 0 1,0 36.2,37.8 A 8.8,8.8 0 1,1 36.2,17.2 Z', role: 'primary' },
    // Symmetrical rising phoenix wing arcs
    { kind: 'path', d: 'M 32,53.5 C 19.5,47 10.5,36.5 9.5,21.5', role: 'primary' },
    { kind: 'path', d: 'M 32,53.5 C 44.5,47 53.5,36.5 54.5,21.5', role: 'primary' },
    { kind: 'path', d: 'M 32,48.5 C 22,43 15.5,34.5 14.5,24.5', role: 'hairline' },
    { kind: 'path', d: 'M 32,48.5 C 42,43 48.5,34.5 49.5,24.5', role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 53.5, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 27.5, r: 1.2, role: 'primary' },
  ],

  // 14 - Temperance: two tilted vessels + flowing sine wave
  14: [
    // Subtle alchemical balance triangle behind
    { kind: 'polygon', points: '32,11 52,46.5 12,46.5', role: 'hairline' },
    // Upper-left tilted chalice
    { kind: 'polygon', points: '12.5,15.5 23.5,11.5 26,20.5 16.5,24.5', role: 'primary' },
    { kind: 'line', x1: 11, y1: 16, x2: 24.5, y2: 11, role: 'hairline' },
    // Lower-right tilted chalice
    { kind: 'polygon', points: '38,43.5 47.5,39.5 51.5,48.5 40.5,52.5', role: 'primary' },
    { kind: 'line', x1: 39.5, y1: 53, x2: 53, y2: 48, role: 'hairline' },
    // Twin harmonic flowing sine waves
    { kind: 'path', d: 'M 24.5,19.5 C 33,21.5 26,31 32,32 C 38,33 31,42.5 39.5,44.5', role: 'accent' },
    { kind: 'path', d: 'M 21.8,22.2 C 29,25 24,33 30,34.5 C 36,36 30,44 37.5,46.5', role: 'hairline' },
    { kind: 'circle', cx: 32, cy: 32, r: 4.4, role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 32, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 24.5, cy: 19.5, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 39.5, cy: 44.5, r: 1.1, role: 'primary' },
  ],

  // 15 - The Devil: interlocked geometric chains + central ember
  15: [
    // Left geometric chain link
    { kind: 'polygon', points: '9,27 25.5,27 28,32 25.5,37 9,37 6.5,32', role: 'primary' },
    { kind: 'polygon', points: '11.5,29.5 23.5,29.5 25,32 23.5,34.5 11.5,34.5 10,32', role: 'hairline' },
    // Right geometric chain link
    { kind: 'polygon', points: '38.5,27 55,27 57.5,32 55,37 38.5,37 36,32', role: 'primary' },
    { kind: 'polygon', points: '40.5,29.5 52.5,29.5 54,32 52.5,34.5 40.5,34.5 39,32', role: 'hairline' },
    // Center interlocking octagonal collar
    { kind: 'polygon', points: '25.5,21.5 38.5,21.5 42.5,32 38.5,42.5 25.5,42.5 21.5,32', role: 'primary' },
    // Upper horned tension chevron & lower reflection
    { kind: 'path', d: 'M 21,11.5 L 32,19.5 L 43,11.5', role: 'hairline' },
    { kind: 'path', d: 'M 21,52.5 L 32,44.5 L 43,52.5', role: 'hairline' },
    // Central lucid ember diamond
    { kind: 'polygon', points: '32,26.5 37.5,32 32,37.5 26.5,32', role: 'accent' },
    { kind: 'dot', cx: 32, cy: 32, r: 1.6, role: 'accent' },
    { kind: 'dot', cx: 14, cy: 32, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 50, cy: 32, r: 1.1, role: 'primary' },
  ],

  // 16 - The Tower: lightning bolt cleaving crown spire
  16: [
    // Tapered tower masonry
    { kind: 'path', d: 'M 22,54 L 24.5,23.5 L 39.5,23.5 L 42,54', role: 'primary' },
    { kind: 'line', x1: 16.5, y1: 54, x2: 47.5, y2: 54, role: 'primary' },
    { kind: 'line', x1: 23.8, y1: 34, x2: 40.2, y2: 34, role: 'hairline' },
    { kind: 'line', x1: 23, y1: 44, x2: 41, y2: 44, role: 'hairline' },
    // Crown spire dislodged slightly above
    { kind: 'path', d: 'M 21.5,19.5 L 23.5,12.5 L 28,16 L 32,10.5 L 36,16 L 40.5,12.5 L 42.5,19.5', role: 'primary' },
    // Decisive lightning bolt cleaving across spire
    { kind: 'path', d: 'M 52,8.5 L 34.5,23 L 41,25 L 22.5,41.5', role: 'accent' },
    { kind: 'path', d: 'M 22.5,41.5 L 26,35.5 M 22.5,41.5 L 28.5,39.5', role: 'accent' },
    // Sparks flanking the fissure
    { kind: 'polygon', points: '14,26 16,28 14,30 12,28', role: 'hairline' },
    { kind: 'polygon', points: '50,31 52,33 50,35 48,33', role: 'hairline' },
    { kind: 'dot', cx: 32, cy: 10.5, r: 1.1, role: 'primary' },
    { kind: 'dot', cx: 52, cy: 8.5, r: 1.3, role: 'accent' },
  ],

  // 17 - The Star: 8-point navigational star + 7 satellite points
  17: [
    { kind: 'circle', cx: 32, cy: 32, r: 24.2, role: 'hairline', dash: '1.5 3' },
    // 4 primary cardinal slender diamond rays
    { kind: 'polygon', points: '32,12 34.8,29.2 52,32 34.8,34.8 32,52 29.2,34.8 12,32 29.2,29.2', role: 'primary' },
    // 4 diagonal secondary compass rays
    { kind: 'line', x1: 22.5, y1: 22.5, x2: 41.5, y2: 41.5, role: 'accent' },
    { kind: 'line', x1: 41.5, y1: 22.5, x2: 22.5, y2: 41.5, role: 'accent' },
    { kind: 'circle', cx: 32, cy: 32, r: 3.4, role: 'hairline' },
    // 7 satellite celestial points
    ...buildMiniStar(18, 12.5, 2.2, 'accent'),
    ...buildMiniStar(46, 12.5, 2.2, 'accent'),
    ...buildMiniStar(10.5, 23, 1.9, 'hairline'),
    ...buildMiniStar(53.5, 23, 1.9, 'hairline'),
    ...buildMiniStar(12, 43.5, 1.9, 'hairline'),
    ...buildMiniStar(52, 43.5, 1.9, 'hairline'),
    ...buildMiniStar(32, 56.5, 2.2, 'accent'),
    { kind: 'dot', cx: 32, cy: 32, r: 1.5, role: 'accent' },
  ],

  // 18 - The Moon: twin towers + lunar phase reflection
  18: [
    // Luminous moon & nested crescent above
    { kind: 'circle', cx: 32, cy: 18.5, r: 9.8, role: 'primary' },
    { kind: 'path', d: 'M 35.5,10 A 8.8,8.8 0 1,0 35.5,27 A 6.6,6.6 0 1,1 35.5,10', role: 'accent' },
    // Twin observatory watchtowers
    { kind: 'path', d: 'M 12.5,52.5 L 12.5,32 L 15,32 L 15,34 L 17.5,34 L 17.5,32 L 20,32 L 20,52.5', role: 'primary' },
    { kind: 'path', d: 'M 44,52.5 L 44,32 L 46.5,32 L 46.5,34 L 49,34 L 49,32 L 51.5,32 L 51.5,52.5', role: 'primary' },
    { kind: 'line', x1: 16.25, y1: 37.5, x2: 16.25, y2: 43, role: 'hairline' },
    { kind: 'line', x1: 47.75, y1: 37.5, x2: 47.75, y2: 43, role: 'hairline' },
    // Still tidal water horizon & lunar reflection ripples
    { kind: 'line', x1: 9.5, y1: 45, x2: 54.5, y2: 45, role: 'hairline' },
    { kind: 'line', x1: 23.5, y1: 48.8, x2: 40.5, y2: 48.8, role: 'accent' },
    { kind: 'line', x1: 26.5, y1: 52.5, x2: 37.5, y2: 52.5, role: 'hairline' },
    { kind: 'line', x1: 29.5, y1: 56, x2: 34.5, y2: 56, role: 'hairline' },
    { kind: 'line', x1: 32, y1: 32, x2: 32, y2: 45, role: 'hairline', dash: '1.5 2.5' },
    { kind: 'dot', cx: 16.25, cy: 17, r: 1.2, role: 'accent' },
    { kind: 'dot', cx: 47.75, cy: 17, r: 1.2, role: 'accent' },
  ],

  // 19 - The Sun: 16-ray solar compass
  19: [
    { kind: 'circle', cx: 32, cy: 32, r: 10, role: 'primary' },
    { kind: 'circle', cx: 32, cy: 32, r: 6.2, role: 'hairline' },
    { kind: 'circle', cx: 32, cy: 32, r: 14.5, role: 'hairline', dash: '1.5 2.5' },
    ...buildStarRays(32, 32, 16, 10, 25.5, 20.5),
    { kind: 'dot', cx: 32, cy: 32, r: 1.8, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 6.5, r: 1.1, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 57.5, r: 1.1, role: 'accent' },
    { kind: 'dot', cx: 6.5, cy: 32, r: 1.1, role: 'accent' },
    { kind: 'dot', cx: 57.5, cy: 32, r: 1.1, role: 'accent' },
  ],

  // 20 - Judgement: resonant horn wave + rising triad
  20: [
    // Ceremonial horn / bell above
    { kind: 'polygon', points: '29.2,8 34.8,8 36.2,19 42.5,24.5 21.5,24.5 27.8,19', role: 'primary' },
    { kind: 'line', x1: 32, y1: 12, x2: 32, y2: 21, role: 'hairline' },
    { kind: 'line', x1: 28.5, y1: 16.5, x2: 35.5, y2: 16.5, role: 'hairline' },
    // Concentric resonant sound waves
    { kind: 'path', d: 'M 24.5,29 A 9,9 0 0,0 39.5,29', role: 'accent' },
    { kind: 'path', d: 'M 19.5,32.5 A 14.5,14.5 0 0,0 44.5,32.5', role: 'hairline' },
    { kind: 'path', d: 'M 14.5,36.5 A 20,20 0 0,0 49.5,36.5', role: 'hairline' },
    // Rising triad
    { kind: 'polygon', points: '32,39 39.5,53.5 24.5,53.5', role: 'primary' },
    { kind: 'polygon', points: '18.5,45 23.5,53.5 13.5,53.5', role: 'hairline' },
    { kind: 'polygon', points: '45.5,45 50.5,53.5 40.5,53.5', role: 'hairline' },
    { kind: 'line', x1: 10, y1: 53.5, x2: 54, y2: 53.5, role: 'primary' },
    { kind: 'dot', cx: 32, cy: 24.5, r: 1.3, role: 'accent' },
    { kind: 'dot', cx: 32, cy: 39, r: 1.4, role: 'accent' },
  ],

  // 21 - The World: laurel ellipse + four corner compass points
  21: [
    { kind: 'ellipse', cx: 32, cy: 32, rx: 14.5, ry: 22, role: 'primary' },
    { kind: 'ellipse', cx: 32, cy: 32, rx: 10.8, ry: 18.2, role: 'hairline' },
    ...buildWorldLaurelTicks(),
    // Inner harmonic cross
    { kind: 'line', x1: 32, y1: 20, x2: 32, y2: 44, role: 'hairline' },
    { kind: 'line', x1: 24.5, y1: 32, x2: 39.5, y2: 32, role: 'hairline' },
    // Four fixed-sign corner compass points
    ...buildMiniStar(12.5, 12.5, 3, 'accent'),
    ...buildMiniStar(51.5, 12.5, 3, 'accent'),
    ...buildMiniStar(12.5, 51.5, 3, 'accent'),
    ...buildMiniStar(51.5, 51.5, 3, 'accent'),
    { kind: 'dot', cx: 32, cy: 32, r: 1.6, role: 'accent' },
  ],

  // 22 - The Fool: open compass horizon + zero-circle over cliff arc
  22: [
    // Open zero-circle poised above
    { kind: 'circle', cx: 32, cy: 20.5, r: 10.5, role: 'primary' },
    { kind: 'circle', cx: 32, cy: 20.5, r: 6.8, role: 'hairline' },
    { kind: 'line', x1: 32, y1: 6.5, x2: 32, y2: 10, role: 'accent' },
    // Open compass horizon line + degree ticks
    { kind: 'line', x1: 8.5, y1: 38.5, x2: 55.5, y2: 38.5, role: 'hairline' },
    { kind: 'line', x1: 14, y1: 36.5, x2: 14, y2: 40.5, role: 'hairline' },
    { kind: 'line', x1: 23, y1: 36.5, x2: 23, y2: 40.5, role: 'hairline' },
    { kind: 'line', x1: 41, y1: 36.5, x2: 41, y2: 40.5, role: 'hairline' },
    { kind: 'line', x1: 50, y1: 36.5, x2: 50, y2: 40.5, role: 'hairline' },
    // Cliff edge precipice arc curving to open sky
    { kind: 'path', d: 'M 9.5,55.5 Q 23.5,39.5 36.5,38.5', role: 'primary' },
    { kind: 'path', d: 'M 14.5,56.5 Q 25.5,44.5 34.5,42.5', role: 'hairline' },
    // Open-air directional feather/compass arrow to right
    { kind: 'path', d: 'M 43.5,27.5 L 51.5,19.5 M 46.5,19.5 L 51.5,19.5 L 51.5,24.5', role: 'accent' },
    { kind: 'dot', cx: 32, cy: 20.5, r: 1.5, role: 'accent' },
    { kind: 'dot', cx: 36.5, cy: 38.5, r: 1.3, role: 'primary' },
  ],
};

function clampArcana(n: ArcanaNumber): number {
  const v = Math.trunc(n);
  if (v < 1) return 1;
  if (v > 22) return 22;
  return v;
}

export function ArcanaSigil({
  number,
  size = 64,
  className,
  tone = 'copper',
  decorative = false,
}: ArcanaSigilProps) {
  const safeNum = clampArcana(number);
  const primitives = SIGIL_SPECS[safeNum];
  const palette = TONE_PALETTES[tone];
  const entry = getArcana(safeNum);

  const strokeFor = (
    role: StrokeRole = 'primary'
  ): { stroke: string; strokeWidth: number; strokeOpacity: number } => {
    if (role === 'hairline') {
      return {
        stroke: palette.hairline,
        strokeWidth: 0.78,
        strokeOpacity: 0.82,
      };
    }
    if (role === 'accent') {
      return {
        stroke: palette.accent,
        strokeWidth: 1.25,
        strokeOpacity: 0.96,
      };
    }
    return {
      stroke: palette.primary,
      strokeWidth: 1.32,
      strokeOpacity: 1,
    };
  };

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className ? `ap-arcana-sigil ${className}` : 'ap-arcana-sigil'}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${entry.roman} ${entry.title} geometric copperplate sigil`}
    >
      {primitives.map((item, index) => {
        if (item.kind === 'dot') {
          return (
            <circle
              key={index}
              cx={item.cx}
              cy={item.cy}
              r={item.r ?? 1.4}
              fill={item.role === 'accent' ? palette.accent : palette.primary}
              stroke="none"
            />
          );
        }

        const styleProps = strokeFor(item.role);
        const dashProps = item.dash ? { strokeDasharray: item.dash } : {};

        switch (item.kind) {
          case 'path':
            return <path key={index} d={item.d} {...styleProps} {...dashProps} />;
          case 'circle':
            return <circle key={index} cx={item.cx} cy={item.cy} r={item.r} {...styleProps} {...dashProps} />;
          case 'ellipse':
            return (
              <ellipse
                key={index}
                cx={item.cx}
                cy={item.cy}
                rx={item.rx}
                ry={item.ry}
                {...styleProps}
                {...dashProps}
              />
            );
          case 'line':
            return (
              <line
                key={index}
                x1={item.x1}
                y1={item.y1}
                x2={item.x2}
                y2={item.y2}
                {...styleProps}
                {...dashProps}
              />
            );
          case 'polygon':
            return <polygon key={index} points={item.points} {...styleProps} {...dashProps} />;
        }
      })}
    </svg>
  );
}

/**
 * Shared HTML5 Canvas 2D renderer for the exact same 22 bespoke geometric sigils,
 * used by posterCanvas.ts to stamp the Core Arcana emblem into 1080x1920 collector prints.
 */
export function drawArcanaSigilOnCanvas(
  ctx: CanvasRenderingContext2D,
  number: ArcanaNumber,
  cx: number,
  cy: number,
  size: number,
  palette: SigilPalette
): void {
  const safeNum = clampArcana(number);
  const primitives = SIGIL_SPECS[safeNum];
  const scale = size / 64;

  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const item of primitives) {
    if (item.kind === 'dot') {
      ctx.save();
      ctx.fillStyle = item.role === 'accent' ? palette.accent : palette.primary;
      ctx.beginPath();
      ctx.arc(item.cx, item.cy, item.r ?? 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }

    ctx.save();
    if (item.role === 'hairline') {
      ctx.strokeStyle = palette.hairline;
      ctx.lineWidth = 0.82;
      ctx.globalAlpha = 0.84;
    } else if (item.role === 'accent') {
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.98;
    } else {
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 1.38;
      ctx.globalAlpha = 1;
    }

    if (item.dash) {
      ctx.setLineDash(item.dash.split(/\s+/).map(Number));
    }

    switch (item.kind) {
      case 'path': {
        if (typeof Path2D !== 'undefined') {
          ctx.stroke(new Path2D(item.d));
        }
        break;
      }
      case 'circle': {
        ctx.beginPath();
        ctx.arc(item.cx, item.cy, item.r, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'ellipse': {
        ctx.beginPath();
        ctx.ellipse(item.cx, item.cy, item.rx, item.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'line': {
        ctx.beginPath();
        ctx.moveTo(item.x1, item.y1);
        ctx.lineTo(item.x2, item.y2);
        ctx.stroke();
        break;
      }
      case 'polygon': {
        const coords = item.points
          .trim()
          .split(/\s+/)
          .map((pair) => pair.split(',').map(Number));
        if (coords.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(coords[0][0], coords[0][1]);
          for (let i = 1; i < coords.length; i += 1) {
            ctx.lineTo(coords[i][0], coords[i][1]);
          }
          ctx.closePath();
          ctx.stroke();
        }
        break;
      }
    }

    ctx.restore();
  }

  ctx.restore();
}
