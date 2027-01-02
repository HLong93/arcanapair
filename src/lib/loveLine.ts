import { getArcana } from '../data/arcana';
import type { FoilFinish } from '../components/ArcanaCardArt';
import type {
  ArcanaEntry,
  ArcanaNumber,
  BirthDateInput,
  FormulaNode,
  MatrixChart,
  NodeId,
  ReductionStep,
} from '../types/matrix';
import {
  computeSoloMatrix,
  formatBirthDateIso,
  parseBirthDateIso,
  toRoman,
  validateBirthDate,
} from './matrix';

export const LOVE_LINE_PATH = '/destiny-matrix-love-line-calculator/' as const;
export const LOVE_LINE_CANONICAL = `https://arcanapair.com${LOVE_LINE_PATH}`;
export const PRIVACY_MASKED_ISO = '\u2022\u2022\u2022\u2022-\u2022\u2022-\u2022\u2022';

export interface LoveLinePreset {
  id: 'preview-1988' | 'turing-1912' | 'kahlo-1907';
  label: string;
  iso: string;
  name: string;
  triadPreview: string;
  caption: string;
  maskedCaption: string;
  birthDate: BirthDateInput;
}

export const LOVE_LINE_PRESETS: readonly LoveLinePreset[] = [
  {
    id: 'preview-1988',
    label: 'July 14, 1988',
    iso: '1988-07-14',
    name: 'Preview Plate',
    triadPreview: '15-6-9',
    caption: 'Preview Plate (15-6-9 — matches home chart)',
    maskedCaption: 'Triad 15-6-9 (birth date masked)',
    birthDate: { year: 1988, month: 7, day: 14, label: 'Preview Plate' },
  },
  {
    id: 'turing-1912',
    label: 'June 23, 1912',
    iso: '1912-06-23',
    name: 'Alan Turing',
    triadPreview: '9-16-7',
    caption: 'Alan Turing (9-16-7 — day 23 reduces to 5)',
    maskedCaption: 'Triad 9-16-7 (birth date masked)',
    birthDate: { year: 1912, month: 6, day: 23, label: 'Alan Turing' },
  },
  {
    id: 'kahlo-1907',
    label: 'July 6, 1907',
    iso: '1907-07-06',
    name: 'Frida Kahlo',
    triadPreview: '9-5-14',
    caption: 'Frida Kahlo (9-5-14 — low-digit vertices)',
    maskedCaption: 'Triad 9-5-14 (birth date masked)',
    birthDate: { year: 1907, month: 7, day: 6, label: 'Frida Kahlo' },
  },
];

export const LOVE_LINE_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: 'How is the personal Destiny Matrix Love Line (D2, L, M) calculated under Rule v1.1?',
    a: 'Under ArcanaPair Rule v1.1, any positive integer above 22 is reduced by summing its decimal digits until it falls between 1 and 22. First derive the four outer vertices A (day), B (month), C (year), and D = reduce22(A + B + C), then compute core center E = reduce22(A + B + C + D). Next find inner anchors D2 = reduce22(D + E) and C2 = reduce22(C + E). From those two anchors, compute the balance hinge M = reduce22(D2 + C2) and partnership heart L = reduce22(D2 + M). The Love Line reads in chart order as D2-L-M.',
  },
  {
    q: 'What is the difference between a Personal Love Line and Couples Compatibility?',
    a: 'Your Personal Love Line uses only one birth date to map your own relationship entry point (D2), emotional reciprocity needs (L), and love-and-money boundary hinge (M). Couples Compatibility merges two separate birth dates across all four outer vertices to generate a shared partner octagon, conflict repair scripts, and 16 couple conversation cards.',
  },
  {
    q: 'Why does the Love Line share D2 with the Karmic Tail and M with the Money Line?',
    a: 'Inside the 39-node Destiny Matrix octagon, inner channels meet at structural bridge points. Node D2 opens both your Karmic Tail (D2-D1-D) and your Love Line (D2-L-M), reflecting how familiar emotional habits follow you into closeness. Node M joins your Love Line (D2-L-M) with your Money Line (M-K-C2), showing how shared time, budgets, and personal boundaries affect both intimacy and livelihood.',
  },
  {
    q: 'Is my birth date uploaded to a server, and how does the Privacy Mask work?',
    a: 'No. Every digit reduction and Arcana lookup runs locally inside your browser tab with zero birth date upload. Turning on the Privacy Mask hides your raw birth day, month, and year from the on-screen input fields, result header, and Stage 1 reduction rows so you can safely take screenshots or share your screen. Copied summaries never contain your birth date or name.',
  },
  {
    q: 'Does the Love Line predict when I will meet a soulmate or replace relationship therapy?',
    a: 'No. For symbolic reflection only. ArcanaPair treats the 22 Major Arcana as cultural numerology prompts for noticing relationship habits, attachment cues, and communication patterns — never as romantic predictions, soulmate forecasts, or relationship therapy.',
  },
];

export type LoveLineNodeRole = 'entry' | 'heart' | 'hinge';

export interface LoveLineRoleCard {
  role: LoveLineNodeRole;
  nodeId: 'D2' | 'L' | 'M';
  label: string;
  shortRole: string;
  derivedFrom: string;
  finish: FoilFinish;
  node: FormulaNode;
  arcana: ArcanaEntry;
  roleSummary: string;
  warmthCue: string;
  balanceCue?: string;
  frictionCue: string;
  practiceCue: string;
}

export type LoveLineDerivationStage =
  | 'Outer Vertices & Core'
  | 'Inner Channel Anchors'
  | 'Love Line Triad';

export interface LoveLineDerivationStep {
  id: NodeId;
  stage: LoveLineDerivationStage;
  label: string;
  value: ArcanaNumber;
  roman: string;
  arcanaTitle: string;
  formula: string;
  maskedFormula: string;
  steps: ReductionStep[];
  parents: NodeId[];
  isLoveLineNode: boolean;
  isBirthDateDerived: boolean;
}

export interface LoveLineCrossCheck {
  triadCode: string;
  coreCenter: ArcanaNumber;
  karmicRoot: ArcanaNumber;
  karmicTailKey: string;
  moneyLineCode: string;
  matchesFullMatrix: boolean;
}

export interface LoveLineReading {
  chart: MatrixChart;
  isoDate: string;
  displayLabel: string;
  triad: [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  triadCode: string;
  cards: [LoveLineRoleCard, LoveLineRoleCard, LoveLineRoleCard];
  derivationSteps: LoveLineDerivationStep[];
  crossCheck: LoveLineCrossCheck;
}

const DERIVATION_SPECS: ReadonlyArray<{
  id: NodeId;
  stage: LoveLineDerivationStage;
  isLoveLineNode: boolean;
  isBirthDateDerived: boolean;
  maskedSourceLabel?: 'Day' | 'Month' | 'Year';
}> = [
  { id: 'A', stage: 'Outer Vertices & Core', isLoveLineNode: false, isBirthDateDerived: true, maskedSourceLabel: 'Day' },
  { id: 'B', stage: 'Outer Vertices & Core', isLoveLineNode: false, isBirthDateDerived: true, maskedSourceLabel: 'Month' },
  { id: 'C', stage: 'Outer Vertices & Core', isLoveLineNode: false, isBirthDateDerived: true, maskedSourceLabel: 'Year' },
  { id: 'D', stage: 'Outer Vertices & Core', isLoveLineNode: false, isBirthDateDerived: false },
  { id: 'E', stage: 'Outer Vertices & Core', isLoveLineNode: false, isBirthDateDerived: false },
  { id: 'D2', stage: 'Inner Channel Anchors', isLoveLineNode: true, isBirthDateDerived: false },
  { id: 'C2', stage: 'Inner Channel Anchors', isLoveLineNode: false, isBirthDateDerived: false },
  { id: 'M', stage: 'Love Line Triad', isLoveLineNode: true, isBirthDateDerived: false },
  { id: 'L', stage: 'Love Line Triad', isLoveLineNode: true, isBirthDateDerived: false },
];

export function computeLoveLineReading(input: BirthDateInput): LoveLineReading {
  const chart = computeSoloMatrix(input);
  const isoDate = formatBirthDateIso(input);
  const displayLabel = input.label?.trim() || isoDate;

  const nodeD2 = chart.nodes.D2;
  const nodeL = chart.nodes.L;
  const nodeM = chart.nodes.M;

  const arcD2 = getArcana(nodeD2.value);
  const arcL = getArcana(nodeL.value);
  const arcM = getArcana(nodeM.value);

  const cards: [LoveLineRoleCard, LoveLineRoleCard, LoveLineRoleCard] = [
    {
      role: 'entry',
      nodeId: 'D2',
      label: 'Relationship Entry',
      shortRole: 'Entry Anchor',
      derivedFrom: 'D + E',
      finish: 'ivory-gold',
      node: nodeD2,
      arcana: arcD2,
      roleSummary:
        'Opens your relationship channel and anchors the inner position of your Karmic Tail. Shows the emotional threshold you cross when closeness begins to feel real.',
      warmthCue: arcD2.loveTheme,
      frictionCue: arcD2.shadowSabotage,
      practiceCue: arcD2.weeklyMicroPractice,
    },
    {
      role: 'heart',
      nodeId: 'L',
      label: 'Partnership Heart',
      shortRole: 'Heart Node',
      derivedFrom: 'D2 + M',
      finish: 'emerald-gold',
      node: nodeL,
      arcana: arcL,
      roleSummary:
        'Sits at the center of your Love Line between Entry (D2) and Balance Hinge (M). Names what makes you feel genuinely met, respected, and emotionally steady with a partner.',
      warmthCue: arcL.partnerNeeds,
      balanceCue: arcL.upright,
      frictionCue: arcL.shadowSabotage,
      practiceCue: arcL.weeklyMicroPractice,
    },
    {
      role: 'hinge',
      nodeId: 'M',
      label: 'Love & Money Hinge',
      shortRole: 'Balance Hinge',
      derivedFrom: 'D2 + C2',
      finish: 'copper-espresso',
      node: nodeM,
      arcana: arcM,
      roleSummary:
        'Joins your relationship channel (D2) with your material entry gate (C2). Reveals how unspoken agreements around time, money, energy, and fairness shape intimacy.',
      warmthCue: arcM.loveTheme,
      balanceCue: arcM.moneyTheme,
      frictionCue: arcM.shadowSabotage,
      practiceCue: arcM.weeklyMicroPractice,
    },
  ];

  const derivationSteps: LoveLineDerivationStep[] = DERIVATION_SPECS.map((spec) => {
    const node = chart.nodes[spec.id];
    const arcana = getArcana(node.value);
    const maskedFormula = spec.maskedSourceLabel
      ? `${spec.maskedSourceLabel} (masked) -> ${spec.id} = ${node.value}`
      : node.formula;

    return {
      id: spec.id,
      stage: spec.stage,
      label: node.label,
      value: node.value,
      roman: toRoman(node.value),
      arcanaTitle: arcana.title,
      formula: node.formula,
      maskedFormula,
      steps: node.steps,
      parents: node.parents,
      isLoveLineNode: spec.isLoveLineNode,
      isBirthDateDerived: spec.isBirthDateDerived,
    };
  });

  const triad = chart.loveLine;
  const triadCode = triad.join('-');
  const matchesFullMatrix =
    triad[0] === nodeD2.value && triad[1] === nodeL.value && triad[2] === nodeM.value;

  return {
    chart,
    isoDate,
    displayLabel,
    triad,
    triadCode,
    cards,
    derivationSteps,
    crossCheck: {
      triadCode,
      coreCenter: chart.nodes.E.value,
      karmicRoot: chart.nodes.D.value,
      karmicTailKey: chart.karmicTail.key,
      moneyLineCode: chart.moneyLine.join('-'),
      matchesFullMatrix,
    },
  };
}

export type DecodeLoveLineResult =
  | { ok: true; reading: LoveLineReading }
  | { ok: false; error: string };

export function decodeLoveLineIso(iso: string, label?: string): DecodeLoveLineResult {
  const trimmed = iso.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a valid birth date in YYYY-MM-DD format.' };
  }
  const parsed = parseBirthDateIso(trimmed);
  if (!parsed) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (match) {
      const check = validateBirthDate(Number(match[1]), Number(match[2]), Number(match[3]));
      return {
        ok: false,
        error: check.error ?? 'Enter a valid Gregorian birth date between 1900 and 2100.',
      };
    }
    return { ok: false, error: 'Enter a valid Gregorian birth date between 1900 and 2100.' };
  }

  return {
    ok: true,
    reading: computeLoveLineReading({
      ...parsed,
      label: label?.trim() || undefined,
    }),
  };
}

/**
 * Masks any ISO birth date string for screenshot-safe on-screen display.
 */
export function maskIsoDateForPrivacy(_iso: string): string {
  return PRIVACY_MASKED_ISO;
}

/**
 * Generates a zero-PII plain-text Love Line summary safe for clipboard sharing.
 * Intentionally omits any birth date, year, or personal identifier.
 */
export function formatLoveLineShareText(reading: LoveLineReading): string {
  const [entry, heart, hinge] = reading.cards;
  return [
    `ArcanaPair Personal Love Line Triad (D2-L-M): ${reading.triadCode}`,
    `- Relationship Entry (D2): ${entry.node.value} (${entry.arcana.roman} ${entry.arcana.title})`,
    `- Partnership Heart (L): ${heart.node.value} (${heart.arcana.roman} ${heart.arcana.title})`,
    `- Love & Money Hinge (M): ${hinge.node.value} (${hinge.arcana.roman} ${hinge.arcana.title})`,
    `Verify the Rule v1.1 math: ${LOVE_LINE_CANONICAL}`,
  ].join('\n');
}
