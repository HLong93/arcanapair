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

export const MONEY_LINE_PATH = '/destiny-matrix-money-line-calculator/' as const;
export const MONEY_LINE_CANONICAL = `https://arcanapair.com${MONEY_LINE_PATH}`;

export interface MoneyLinePreset {
  id: 'preview-1988' | 'turing-1912' | 'kahlo-1907';
  label: string;
  iso: string;
  caption: string;
  birthDate: BirthDateInput;
}

export const MONEY_LINE_PRESETS: readonly MoneyLinePreset[] = [
  {
    id: 'preview-1988',
    label: 'July 14, 1988',
    iso: '1988-07-14',
    caption: 'Preview Plate (matches home chart)',
    birthDate: { year: 1988, month: 7, day: 14, label: 'Preview Plate' },
  },
  {
    id: 'turing-1912',
    label: 'June 23, 1912',
    iso: '1912-06-23',
    caption: 'Alan Turing (day 23 reduces to 5)',
    birthDate: { year: 1912, month: 6, day: 23, label: 'Alan Turing' },
  },
  {
    id: 'kahlo-1907',
    label: 'July 6, 1907',
    iso: '1907-07-06',
    caption: 'Frida Kahlo (low-digit vertices)',
    birthDate: { year: 1907, month: 7, day: 6, label: 'Frida Kahlo' },
  },
];

export const MONEY_LINE_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: 'How is the Destiny Matrix Money Line calculated?',
    a: 'Under ArcanaPair Rule v1.1, every sum above 22 is reduced by adding its digits until it falls between 1 and 22. First derive the four outer vertices A (day), B (month), C (year), and D = reduce22(A + B + C), then find center E = reduce22(A + B + C + D). From there, compute C2 = reduce22(C + E), D2 = reduce22(D + E), the central hinge M = reduce22(D2 + C2), and the flow node K = reduce22(M + C2).',
  },
  {
    q: 'What do the three Money Line nodes mean?',
    a: 'C2 is the Entry Gate showing how practical skills and offers first open material exchange. M is the Blockage and Flow Hinge linking relationships and money habits. K is the Wealth Amplifier reflecting sustainable earning rhythms and stewardship. The full chart displays the triad in chart order as M-K-C2.',
  },
  {
    q: 'How can I verify these numbers against my full Destiny Matrix chart?',
    a: 'Enter the same birth date on the main Celestial Orrery calculator and inspect nodes C2, M, and K. Because this tool runs the exact same computeSoloMatrix engine, your triad code M-K-C2, center E, material vertex C, love line, and karmic tail will match node for node.',
  },
  {
    q: 'Are my birth date or Money Line results uploaded to a server?',
    a: 'No. Every digit reduction and Arcana lookup runs locally inside your browser. Copying a summary shares only the three Arcana numbers, titles, and page link without your birth date.',
  },
  {
    q: 'Does the Money Line predict my income or give financial advice?',
    a: 'No. ArcanaPair treats the 22 Major Arcana as cultural symbolism and structured reflection prompts, not predictions, financial guidance, or career guarantees.',
  },
];

export type MoneyLineNodeRole = 'entry' | 'hinge' | 'amplifier';

export interface MoneyLineRoleCard {
  role: MoneyLineNodeRole;
  nodeId: 'C2' | 'M' | 'K';
  label: string;
  shortRole: string;
  derivedFrom: string;
  finish: FoilFinish;
  node: FormulaNode;
  arcana: ArcanaEntry;
  roleSummary: string;
  flowCue: string;
  blockageCue: string;
  practiceCue: string;
}

export type DerivationStage =
  | 'Outer Vertices & Core'
  | 'Inner Channel Anchors'
  | 'Money Line Triad';

export interface MoneyLineDerivationStep {
  id: NodeId;
  stage: DerivationStage;
  label: string;
  value: ArcanaNumber;
  roman: string;
  arcanaTitle: string;
  formula: string;
  steps: ReductionStep[];
  parents: NodeId[];
  isMoneyLineNode: boolean;
}

export interface MoneyLineCrossCheck {
  triadCode: string;
  coreCenter: ArcanaNumber;
  materialVertex: ArcanaNumber;
  karmicTailKey: string;
  loveLineCode: string;
  matchesFullMatrix: boolean;
}

export interface MoneyLineReading {
  chart: MatrixChart;
  isoDate: string;
  displayLabel: string;
  triad: [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  triadCode: string;
  cards: [MoneyLineRoleCard, MoneyLineRoleCard, MoneyLineRoleCard];
  derivationSteps: MoneyLineDerivationStep[];
  crossCheck: MoneyLineCrossCheck;
}

const DERIVATION_SPECS: ReadonlyArray<{
  id: NodeId;
  stage: DerivationStage;
  isMoneyLineNode: boolean;
}> = [
  { id: 'A', stage: 'Outer Vertices & Core', isMoneyLineNode: false },
  { id: 'B', stage: 'Outer Vertices & Core', isMoneyLineNode: false },
  { id: 'C', stage: 'Outer Vertices & Core', isMoneyLineNode: false },
  { id: 'D', stage: 'Outer Vertices & Core', isMoneyLineNode: false },
  { id: 'E', stage: 'Outer Vertices & Core', isMoneyLineNode: false },
  { id: 'C2', stage: 'Inner Channel Anchors', isMoneyLineNode: true },
  { id: 'D2', stage: 'Inner Channel Anchors', isMoneyLineNode: false },
  { id: 'M', stage: 'Money Line Triad', isMoneyLineNode: true },
  { id: 'K', stage: 'Money Line Triad', isMoneyLineNode: true },
];

export function computeMoneyLineReading(input: BirthDateInput): MoneyLineReading {
  const chart = computeSoloMatrix(input);
  const isoDate = formatBirthDateIso(input);
  const displayLabel = input.label?.trim() || isoDate;

  const nodeC2 = chart.nodes.C2;
  const nodeM = chart.nodes.M;
  const nodeK = chart.nodes.K;

  const arcC2 = getArcana(nodeC2.value);
  const arcM = getArcana(nodeM.value);
  const arcK = getArcana(nodeK.value);

  const cards: [MoneyLineRoleCard, MoneyLineRoleCard, MoneyLineRoleCard] = [
    {
      role: 'entry',
      nodeId: 'C2',
      label: 'Money Channel Entry',
      shortRole: 'Entry Gate',
      derivedFrom: 'C + E',
      finish: 'ivory-gold',
      node: nodeC2,
      arcana: arcC2,
      roleSummary:
        'Sets the practical doorway for livelihood: the posture, offer, or visible craft that opens steady material exchange.',
      flowCue: arcC2.moneyTheme,
      blockageCue: arcC2.shadowSabotage,
      practiceCue: arcC2.weeklyMicroPractice,
    },
    {
      role: 'hinge',
      nodeId: 'M',
      label: 'Blockage & Flow Hinge',
      shortRole: 'Love & Money Bridge',
      derivedFrom: 'D2 + C2',
      finish: 'copper-espresso',
      node: nodeM,
      arcana: arcM,
      roleSummary:
        'Connects your karmic relationship anchor (D2) with your material gate (C2). Friction here often shows up as repeating money habits or unspoken expectations.',
      flowCue: arcM.moneyTheme,
      blockageCue: arcM.shadowSabotage,
      practiceCue: arcM.weeklyMicroPractice,
    },
    {
      role: 'amplifier',
      nodeId: 'K',
      label: 'Wealth Amplifier',
      shortRole: 'Resource Flow Node',
      derivedFrom: 'M + C2',
      finish: 'emerald-gold',
      node: nodeK,
      arcana: arcK,
      roleSummary:
        'Describes the repeatable cadence of earning, pricing, stewardship, and long-term planning once the entry gate and hinge are working in alignment.',
      flowCue: arcK.upright,
      blockageCue: arcK.moneyUnlocker,
      practiceCue: arcK.weeklyMicroPractice,
    },
  ];

  const derivationSteps: MoneyLineDerivationStep[] = DERIVATION_SPECS.map((spec) => {
    const node = chart.nodes[spec.id];
    const arcana = getArcana(node.value);
    return {
      id: spec.id,
      stage: spec.stage,
      label: node.label,
      value: node.value,
      roman: toRoman(node.value),
      arcanaTitle: arcana.title,
      formula: node.formula,
      steps: node.steps,
      parents: node.parents,
      isMoneyLineNode: spec.isMoneyLineNode,
    };
  });

  const triad = chart.moneyLine;
  const triadCode = triad.join('-');
  const matchesFullMatrix =
    triad[0] === nodeM.value && triad[1] === nodeK.value && triad[2] === nodeC2.value;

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
      materialVertex: chart.nodes.C.value,
      karmicTailKey: chart.karmicTail.key,
      loveLineCode: chart.loveLine.join('-'),
      matchesFullMatrix,
    },
  };
}

export type DecodeMoneyLineResult =
  | { ok: true; reading: MoneyLineReading }
  | { ok: false; error: string };

export function decodeMoneyLineIso(iso: string, label?: string): DecodeMoneyLineResult {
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
    reading: computeMoneyLineReading({
      ...parsed,
      label: label?.trim() || undefined,
    }),
  };
}

/**
 * Generates a zero-PII plain-text Money Line summary safe for clipboard sharing.
 * Intentionally omits any birth date or personal identifier.
 */
export function formatMoneyLineShareText(reading: MoneyLineReading): string {
  const [entry, hinge, amplifier] = reading.cards;
  return [
    `ArcanaPair Money Line Triad (M-K-C2): ${reading.triadCode}`,
    `- Entry Gate (C2): ${entry.node.value} (${entry.arcana.roman} ${entry.arcana.title})`,
    `- Blockage & Flow Hinge (M): ${hinge.node.value} (${hinge.arcana.roman} ${hinge.arcana.title})`,
    `- Wealth Amplifier (K): ${amplifier.node.value} (${amplifier.arcana.roman} ${amplifier.arcana.title})`,
    `Verify the Rule v1.1 math: ${MONEY_LINE_CANONICAL}`,
  ].join('\n');
}
