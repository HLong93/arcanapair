import type {
  AgeCycle,
  AgeTimelinePoint,
  AncestralInnerNodeId,
  AncestralLineTriads,
  ArcanaNumber,
  BirthDateInput,
  ChakraRow,
  FormulaNode,
  InvitePayload,
  KarmicTailTriple,
  MatrixChart,
  MatrixVertices,
  NodeId,
  PersonalYearCycle,
  ReductionStep,
} from '../types/matrix';

export const MIN_BIRTH_YEAR = 1900;
export const MAX_BIRTH_YEAR = 2100;
export const TROPICAL_YEAR_DAYS = 365.2425;
export const MS_PER_DAY = 86_400_000;

export const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
  8: 'VIII',
  9: 'IX',
  10: 'X',
  11: 'XI',
  12: 'XII',
  13: 'XIII',
  14: 'XIV',
  15: 'XV',
  16: 'XVI',
  17: 'XVII',
  18: 'XVIII',
  19: 'XIX',
  20: 'XX',
  21: 'XXI',
  22: 'XXII',
};

export const V1_NODE_IDS: readonly NodeId[] = [
  'A', 'B', 'C', 'D', 'E',
  'F', 'G', 'H', 'I', 'S',
  'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2',
  'leftHeart', 'topHeart',
  'L', 'M', 'K',
  'sky', 'earth', 'personalPurpose',
  'maleLine', 'femaleLine', 'socialPurpose',
  'spiritualPurpose', 'planetaryPurpose',
] as const;

export const ANCESTRAL_INNER_NODE_IDS: readonly AncestralInnerNodeId[] = [
  'F1', 'F2', 'G1', 'G2', 'H1', 'H2', 'I1', 'I2',
] as const;

export const ALL_NODE_IDS: readonly NodeId[] = [
  ...V1_NODE_IDS,
  ...ANCESTRAL_INNER_NODE_IDS,
] as const;

export interface BirthDateValidation {
  valid: boolean;
  error?: string;
}

export interface ReductionTrace {
  value: ArcanaNumber;
  steps: ReductionStep[];
}

export function isArcanaNumber(value: unknown): value is ArcanaNumber {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 22;
}

export function toRoman(n: number): string {
  const rounded = Math.trunc(n);
  if (!Number.isInteger(n) || rounded < 1 || rounded > 22) {
    throw new RangeError(`Expected an Arcana integer between 1 and 22, received ${String(n)}.`);
  }
  return ROMAN_NUMERALS[rounded];
}

const GREGORIAN_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function validateBirthDate(year: number, month: number, day: number): BirthDateValidation {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return { valid: false, error: 'Enter whole numbers for year, month, and day.' };
  }
  if (year < MIN_BIRTH_YEAR || year > MAX_BIRTH_YEAR) {
    return {
      valid: false,
      error: `Year must be between ${MIN_BIRTH_YEAR} and ${MAX_BIRTH_YEAR}.`,
    };
  }
  if (month < 1 || month > 12) {
    return { valid: false, error: 'Select a month from 01 (January) to 12 (December).' };
  }
  if (day < 1 || day > 31) {
    return { valid: false, error: 'Enter a day between 1 and 31.' };
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const monthName = GREGORIAN_MONTH_NAMES[month - 1] ?? 'That month';
    if (month === 2 && day === 29 && maxDay === 28) {
      return { valid: false, error: `February ${year} has 28 days (not a leap year).` };
    }
    if (month === 2) {
      return { valid: false, error: `February only has ${maxDay} days in ${year}.` };
    }
    return { valid: false, error: `${monthName} only has ${maxDay} days.` };
  }

  return { valid: true };
}

export function formatBirthDateIso(input: Pick<BirthDateInput, 'year' | 'month' | 'day'>): string {
  const y = String(input.year).padStart(4, '0');
  const m = String(input.month).padStart(2, '0');
  const d = String(input.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseBirthDateIso(iso: string | undefined): BirthDateInput | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!validateBirthDate(year, month, day).valid) return null;
  return { year, month, day };
}

export function reduceTo22WithTrace(n: number): ReductionTrace {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`Arcana reduction requires a positive integer, received ${String(n)}.`);
  }
  if (n <= 22) {
    return { value: n, steps: [] };
  }

  const steps: ReductionStep[] = [];
  let current = n;
  while (current > 22) {
    const digits = String(current).split('').map((ch) => Number(ch));
    const next = digits.reduce((sum, digit) => sum + digit, 0);
    steps.push({
      from: current,
      expression: digits.join(' + '),
      to: next,
    });
    current = next;
  }

  return { value: current, steps };
}

export function reduce22(n: number): ArcanaNumber {
  return reduceTo22WithTrace(n).value;
}

function makeSumNode(params: {
  id: NodeId;
  label: string;
  shortLabel: string;
  group: FormulaNode['group'];
  parents: NodeId[];
  values: ArcanaNumber[];
  formulaPrefix?: string;
  note: string;
}): FormulaNode {
  const total = params.values.reduce((sum, v) => sum + v, 0);
  const trace = reduceTo22WithTrace(total);
  const symbolSum = params.formulaPrefix ?? params.parents.join(' + ');
  const numericSum = params.values.join(' + ');
  const formula =
    total > 22
      ? `reduce22(${symbolSum}) = ${numericSum} = ${total} → ${trace.value}`
      : `${symbolSum} = ${numericSum} = ${total}`;

  return {
    id: params.id,
    label: params.label,
    shortLabel: params.shortLabel,
    group: params.group,
    value: trace.value,
    formula,
    parents: params.parents,
    steps: trace.steps,
    note: params.note,
  };
}

const DECADE_SPANS: ReadonlyArray<{
  decadeIndex: number;
  startAge: number;
  endAge: number;
  fromNode: NodeId;
  toNode: NodeId;
  theme: string;
}> = [
  {
    decadeIndex: 0,
    startAge: 0,
    endAge: 10,
    fromNode: 'A',
    toNode: 'F',
    theme: 'Early temperament meeting family tone and first habits of belonging.',
  },
  {
    decadeIndex: 1,
    startAge: 10,
    endAge: 20,
    fromNode: 'F',
    toNode: 'B',
    theme: 'Emerging curiosity, voice, and the first deliberate choices outside the nest.',
  },
  {
    decadeIndex: 2,
    startAge: 20,
    endAge: 30,
    fromNode: 'B',
    toNode: 'G',
    theme: 'Testing creative strengths in community, work, and close partnerships.',
  },
  {
    decadeIndex: 3,
    startAge: 30,
    endAge: 40,
    fromNode: 'G',
    toNode: 'C',
    theme: 'Building durable craft, material stewardship, and clearer personal boundaries.',
  },
  {
    decadeIndex: 4,
    startAge: 40,
    endAge: 50,
    fromNode: 'C',
    toNode: 'H',
    theme: 'Re-examining ambition, responsibility, and what deserves sustained care.',
  },
  {
    decadeIndex: 5,
    startAge: 50,
    endAge: 60,
    fromNode: 'H',
    toNode: 'D',
    theme: 'Distilling experience into mentorship, steadiness, and honest self-knowledge.',
  },
  {
    decadeIndex: 6,
    startAge: 60,
    endAge: 70,
    fromNode: 'D',
    toNode: 'I',
    theme: 'Reconciling old expectations with quiet gratitude and everyday simplicity.',
  },
  {
    decadeIndex: 7,
    startAge: 70,
    endAge: 80,
    fromNode: 'I',
    toNode: 'A',
    theme: 'Returning to first essence with lightness, perspective, and lived warmth.',
  },
];

export function buildAgeCycles(nodes: Record<NodeId, FormulaNode>): AgeCycle[] {
  return DECADE_SPANS.map((span) => ({
    startAge: span.startAge,
    endAge: span.endAge,
    fromNode: span.fromNode,
    toNode: span.toNode,
    arcana: reduce22(nodes[span.fromNode].value + nodes[span.toNode].value),
    theme: span.theme,
  }));
}

function formatAgeSumFormula(
  leftLabel: string,
  leftVal: ArcanaNumber,
  rightLabel: string,
  rightVal: ArcanaNumber,
  result: ArcanaNumber
): string {
  const total = leftVal + rightVal;
  if (total > 22) {
    return `reduce22(${leftLabel}(${leftVal}) + ${rightLabel}(${rightVal})) = ${total} → ${result}`;
  }
  return `${leftLabel}(${leftVal}) + ${rightLabel}(${rightVal}) = ${result}`;
}

function formatAgeMark(age: number): string {
  return `Age ${Number.isInteger(age) ? String(age) : String(age)}`;
}

export function buildAgeTimeline(nodes: Record<NodeId, FormulaNode>): AgeTimelinePoint[] {
  const timeline: AgeTimelinePoint[] = [];

  for (const span of DECADE_SPANS) {
    const base = span.startAge;
    const v0 = nodes[span.fromNode].value;
    const v8 = nodes[span.toNode].value;

    const p0 = v0;
    const p4 = reduce22(v0 + v8);
    const p2 = reduce22(v0 + p4);
    const p6 = reduce22(p4 + v8);
    const p1 = reduce22(v0 + p2);
    const p3 = reduce22(p2 + p4);
    const p5 = reduce22(p4 + p6);
    const p7 = reduce22(p6 + v8);

    const stepSpecs: ReadonlyArray<{
      step: number;
      arcana: ArcanaNumber;
      depth: 0 | 1 | 2 | 3;
      formula: string;
      parentAges: [number, number] | null;
      parentValues: [ArcanaNumber, ArcanaNumber] | null;
    }> = [
      {
        step: 0,
        arcana: p0,
        depth: 0,
        formula: `${span.fromNode} = ${p0}`,
        parentAges: null,
        parentValues: null,
      },
      {
        step: 1,
        arcana: p1,
        depth: 3,
        formula: formatAgeSumFormula(formatAgeMark(base), p0, formatAgeMark(base + 2.5), p2, p1),
        parentAges: [base, base + 2.5],
        parentValues: [p0, p2],
      },
      {
        step: 2,
        arcana: p2,
        depth: 2,
        formula: formatAgeSumFormula(formatAgeMark(base), p0, formatAgeMark(base + 5), p4, p2),
        parentAges: [base, base + 5],
        parentValues: [p0, p4],
      },
      {
        step: 3,
        arcana: p3,
        depth: 3,
        formula: formatAgeSumFormula(formatAgeMark(base + 2.5), p2, formatAgeMark(base + 5), p4, p3),
        parentAges: [base + 2.5, base + 5],
        parentValues: [p2, p4],
      },
      {
        step: 4,
        arcana: p4,
        depth: 1,
        formula: formatAgeSumFormula(span.fromNode, v0, span.toNode, v8, p4),
        parentAges: [base, base + 10],
        parentValues: [v0, v8],
      },
      {
        step: 5,
        arcana: p5,
        depth: 3,
        formula: formatAgeSumFormula(formatAgeMark(base + 5), p4, formatAgeMark(base + 7.5), p6, p5),
        parentAges: [base + 5, base + 7.5],
        parentValues: [p4, p6],
      },
      {
        step: 6,
        arcana: p6,
        depth: 2,
        formula: formatAgeSumFormula(formatAgeMark(base + 5), p4, formatAgeMark(base + 10), v8, p6),
        parentAges: [base + 5, base + 10],
        parentValues: [p4, v8],
      },
      {
        step: 7,
        arcana: p7,
        depth: 3,
        formula: formatAgeSumFormula(formatAgeMark(base + 7.5), p6, formatAgeMark(base + 10), v8, p7),
        parentAges: [base + 7.5, base + 10],
        parentValues: [p6, v8],
      },
    ];

    for (const spec of stepSpecs) {
      const startAge = base + spec.step * 1.25;
      timeline.push({
        index: span.decadeIndex * 8 + spec.step,
        decadeIndex: span.decadeIndex,
        startAge,
        endAge: startAge + 1.25,
        arcana: spec.arcana,
        depth: spec.depth,
        fromNode: span.fromNode,
        toNode: span.toNode,
        formula: spec.formula,
        parentAges: spec.parentAges,
        parentValues: spec.parentValues,
      });
    }
  }

  return timeline;
}

export function computeExactDecimalAge(
  birth: Pick<BirthDateInput, 'year' | 'month' | 'day'>,
  refDate: Date = new Date()
): number {
  const birthMs = Date.UTC(birth.year, birth.month - 1, birth.day);
  const diffDays = (refDate.getTime() - birthMs) / MS_PER_DAY;
  if (diffDays <= 0) return 0;
  return Number((diffDays / TROPICAL_YEAR_DAYS).toFixed(4));
}

export function findActiveAgePoint(
  timeline: readonly AgeTimelinePoint[],
  exactAge: number
): AgeTimelinePoint {
  if (timeline.length === 0) {
    throw new RangeError('Age timeline must contain at least one point.');
  }
  if (!Number.isFinite(exactAge) || exactAge <= 0) {
    return timeline[0];
  }
  const wrappedAge = exactAge % 80;
  const index = Math.min(timeline.length - 1, Math.max(0, Math.floor(wrappedAge / 1.25)));
  return timeline[index];
}

// Calendar-year arithmetic needs only the two reduced vertices, not a full birth date.
export function personalYearValues(valA: ArcanaNumber, valB: ArcanaNumber, targetYear: number) {
  if (!Number.isInteger(targetYear) || targetYear < 1) {
    throw new RangeError(`Target year must be a positive integer, received ${String(targetYear)}.`);
  }

  const universalYearArcana = reduce22(targetYear);
  const rawSum = valA + valB + universalYearArcana;
  return { universalYearArcana, rawSum, personalYearArcana: reduce22(rawSum) };
}

export function computePersonalYear(
  chart: MatrixChart,
  targetYear: number,
  birthDate?: Pick<BirthDateInput, 'year' | 'month' | 'day'>
): PersonalYearCycle {
  const valA = chart.nodes.A.value;
  const valB = chart.nodes.B.value;
  const { universalYearArcana, rawSum, personalYearArcana } = personalYearValues(valA, valB, targetYear);

  const formula =
    rawSum > 22
      ? `reduce22(A(${valA}) + B(${valB}) + Y(${universalYearArcana})) = ${rawSum} → ${personalYearArcana}`
      : `A(${valA}) + B(${valB}) + Y(${universalYearArcana}) = ${personalYearArcana}`;

  const abReduced = reduce22(valA + valB);
  const preReducedPersonalYear = reduce22(abReduced + universalYearArcana);
  const alternateFormulaNote =
    preReducedPersonalYear !== personalYearArcana
      ? `Pre-reducing A + B first yields reduce22(${valA} + ${valB}) = ${abReduced}, then reduce22(${abReduced} + ${universalYearArcana}) = ${preReducedPersonalYear}. Both share the same mod-9 root; ArcanaPair Rule v1.1 sums A + B + Year Energy in one pass before reducing to 1–22.`
      : undefined;

  const effectiveBirth = birthDate ?? parseBirthDateIso(chart.birthDateSummary) ?? undefined;
  if (!effectiveBirth) {
    return {
      targetYear,
      universalYearArcana,
      personalYearArcana,
      formula,
      alternateFormulaNote,
      ageMilestonesInYear: [],
    };
  }

  const startOfYear = new Date(Date.UTC(targetYear, 0, 1));
  const endOfYear = new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59));
  const birthMs = Date.UTC(effectiveBirth.year, effectiveBirth.month - 1, effectiveBirth.day);

  if (endOfYear.getTime() < birthMs) {
    return {
      targetYear,
      universalYearArcana,
      personalYearArcana,
      formula,
      alternateFormulaNote,
      ageAtYearStart: 0,
      ageAtYearEnd: 0,
      ageMilestonesInYear: [],
    };
  }

  const ageAtYearStart = computeExactDecimalAge(effectiveBirth, startOfYear);
  const ageAtYearEnd = computeExactDecimalAge(effectiveBirth, endOfYear);

  const startPoint = findActiveAgePoint(chart.ageTimeline, ageAtYearStart);
  const endPoint = findActiveAgePoint(chart.ageTimeline, ageAtYearEnd);

  if (startPoint.index === endPoint.index) {
    return {
      targetYear,
      universalYearArcana,
      personalYearArcana,
      formula,
      alternateFormulaNote,
      ageAtYearStart,
      ageAtYearEnd,
      ageMilestonesInYear: [startPoint],
    };
  }

  const nextBoundaryAge = (Math.floor(ageAtYearStart / 1.25) + 1) * 1.25;
  const crossingMs = birthMs + nextBoundaryAge * TROPICAL_YEAR_DAYS * MS_PER_DAY;
  const crossingDate = new Date(crossingMs);
  let transitionMonth: number;
  if (crossingDate.getUTCFullYear() < targetYear) {
    transitionMonth = 1;
  } else if (crossingDate.getUTCFullYear() > targetYear) {
    transitionMonth = 12;
  } else {
    transitionMonth = crossingDate.getUTCMonth() + 1;
  }

  return {
    targetYear,
    universalYearArcana,
    personalYearArcana,
    formula,
    alternateFormulaNote,
    ageAtYearStart,
    ageAtYearEnd,
    ageMilestonesInYear: [startPoint, endPoint],
    transitionMonth,
  };
}

export function buildChakras(nodes: Record<NodeId, FormulaNode>): ChakraRow[] {
  const specs: ReadonlyArray<{
    index: number;
    sanskrit: string;
    reflectionArea: string;
    physicalNode: NodeId;
    emotionalNode: NodeId;
    reflectionNote: string;
  }> = [
    {
      index: 1,
      sanskrit: 'Sahasrara',
      reflectionArea: 'Crown — Meaning & worldview',
      physicalNode: 'B',
      emotionalNode: 'A',
      reflectionNote: 'Symbolic lens for how personal outlook meets overarching values and curiosity.',
    },
    {
      index: 2,
      sanskrit: 'Ajna',
      reflectionArea: 'Third Eye — Perspective & insight',
      physicalNode: 'B1',
      emotionalNode: 'A1',
      reflectionNote: 'Symbolic lens for reflection, pattern awareness, and noticing unspoken assumptions.',
    },
    {
      index: 3,
      sanskrit: 'Vishuddha',
      reflectionArea: 'Throat — Voice & candid speech',
      physicalNode: 'B2',
      emotionalNode: 'A2',
      reflectionNote: 'Symbolic lens for plain communication, listening, and translating intent into words.',
    },
    {
      index: 4,
      sanskrit: 'Anahata',
      reflectionArea: 'Heart — Tenderness & trust',
      physicalNode: 'topHeart',
      emotionalNode: 'leftHeart',
      reflectionNote: 'Symbolic lens for emotional warmth, reciprocity, and keeping boundaries kind.',
    },
    {
      index: 5,
      sanskrit: 'Manipura',
      reflectionArea: 'Solar Plexus — Agency & center',
      physicalNode: 'E',
      emotionalNode: 'E',
      reflectionNote: 'Symbolic lens for self-direction, steadiness under pressure, and everyday confidence.',
    },
    {
      index: 6,
      sanskrit: 'Svadhisthana',
      reflectionArea: 'Sacral — Pleasure & reciprocity',
      physicalNode: 'D2',
      emotionalNode: 'C2',
      reflectionNote: 'Symbolic lens for creative play, shared enjoyment, and give-and-take in daily life.',
    },
    {
      index: 7,
      sanskrit: 'Muladhara',
      reflectionArea: 'Root — Grounding & rhythm',
      physicalNode: 'D',
      emotionalNode: 'C',
      reflectionNote: 'Symbolic lens for practical structure, reliability, and tending home and resources.',
    },
  ];

  return specs.map((spec) => {
    const physicalArcana = nodes[spec.physicalNode].value;
    const emotionalArcana = nodes[spec.emotionalNode].value;
    return {
      index: spec.index,
      sanskrit: spec.sanskrit,
      reflectionArea: spec.reflectionArea,
      physicalArcana,
      emotionalArcana,
      synthesisArcana: reduce22(physicalArcana + emotionalArcana),
      reflectionNote: spec.reflectionNote,
    };
  });
}

function buildChartFromOuterNodes(params: {
  kind: 'solo' | 'compatibility';
  label: string;
  birthDateSummary?: string;
  partnerALabel?: string;
  partnerBLabel?: string;
  nodeA: FormulaNode;
  nodeB: FormulaNode;
  nodeC: FormulaNode;
  nodeD: FormulaNode;
  alternateCenterNote?: MatrixChart['alternateCenterNote'];
}): MatrixChart {
  const { nodeA: A, nodeB: B, nodeC: C, nodeD: D } = params;

  const E = makeSumNode({
    id: 'E',
    label: 'Core Center',
    shortLabel: 'Center',
    group: 'core',
    parents: ['A', 'B', 'C', 'D'],
    values: [A.value, B.value, C.value, D.value],
    note:
      params.kind === 'compatibility'
        ? 'Central archetype of the shared matrix, derived from the four merged outer vertices.'
        : 'Central archetype integrating day, month, year, and karmic root.',
  });

  const F = makeSumNode({
    id: 'F',
    label: 'Ancestral North-West',
    shortLabel: 'Paternal Spiritual',
    group: 'ancestral',
    parents: ['A', 'B'],
    values: [A.value, B.value],
    note: 'Upper-left corner of the ancestral square bridging personal presence and inherited tone.',
  });

  const G = makeSumNode({
    id: 'G',
    label: 'Ancestral North-East',
    shortLabel: 'Maternal Spiritual',
    group: 'ancestral',
    parents: ['B', 'C'],
    values: [B.value, C.value],
    note: 'Upper-right corner of the ancestral square linking expressive gifts with material expression.',
  });

  const H = makeSumNode({
    id: 'H',
    label: 'Ancestral South-East',
    shortLabel: 'Paternal Material',
    group: 'ancestral',
    parents: ['C', 'D'],
    values: [C.value, D.value],
    note: 'Lower-right corner reflecting learned approaches to work, structure, and duty.',
  });

  const I = makeSumNode({
    id: 'I',
    label: 'Ancestral South-West',
    shortLabel: 'Maternal Material',
    group: 'ancestral',
    parents: ['D', 'A'],
    values: [D.value, A.value],
    note: 'Lower-left corner reflecting inherited instincts around care, safety, and grounding.',
  });

  const S = makeSumNode({
    id: 'S',
    label: 'Ancestral Center',
    shortLabel: 'Lineage Sum',
    group: 'ancestral',
    parents: ['F', 'G', 'H', 'I'],
    values: [F.value, G.value, H.value, I.value],
    note: 'Composite balance point of the four ancestral square corners.',
  });

  // Rule v1.1: 8 ancestral inner nodes anchored canonically to S = reduce22(F + G + H + I)
  const F2 = makeSumNode({
    id: 'F2',
    label: 'Paternal Spiritual Inner',
    shortLabel: 'Pat. Spirit Inner',
    group: 'ancestral',
    parents: ['F', 'S'],
    values: [F.value, S.value],
    note: 'Inner ancestral node along the paternal spiritual axis anchored to lineage center S.',
  });

  const F1 = makeSumNode({
    id: 'F1',
    label: 'Paternal Spiritual Bridge',
    shortLabel: 'Pat. Spirit Mid',
    group: 'ancestral',
    parents: ['F', 'F2'],
    values: [F.value, F2.value],
    note: 'Middle ancestral node completing the paternal spiritual triad [F, F1, F2].',
  });

  const G2 = makeSumNode({
    id: 'G2',
    label: 'Maternal Spiritual Inner',
    shortLabel: 'Mat. Spirit Inner',
    group: 'ancestral',
    parents: ['G', 'S'],
    values: [G.value, S.value],
    note: 'Inner ancestral node along the maternal spiritual axis anchored to lineage center S.',
  });

  const G1 = makeSumNode({
    id: 'G1',
    label: 'Maternal Spiritual Bridge',
    shortLabel: 'Mat. Spirit Mid',
    group: 'ancestral',
    parents: ['G', 'G2'],
    values: [G.value, G2.value],
    note: 'Middle ancestral node completing the maternal spiritual triad [G, G1, G2].',
  });

  const H2 = makeSumNode({
    id: 'H2',
    label: 'Paternal Material Inner',
    shortLabel: 'Pat. Mat. Inner',
    group: 'ancestral',
    parents: ['H', 'S'],
    values: [H.value, S.value],
    note: 'Inner ancestral node along the paternal material axis anchored to lineage center S.',
  });

  const H1 = makeSumNode({
    id: 'H1',
    label: 'Paternal Material Bridge',
    shortLabel: 'Pat. Mat. Mid',
    group: 'ancestral',
    parents: ['H', 'H2'],
    values: [H.value, H2.value],
    note: 'Middle ancestral node completing the paternal material triad [H, H1, H2].',
  });

  const I2 = makeSumNode({
    id: 'I2',
    label: 'Maternal Material Inner',
    shortLabel: 'Mat. Mat. Inner',
    group: 'ancestral',
    parents: ['I', 'S'],
    values: [I.value, S.value],
    note: 'Inner ancestral node along the maternal material axis anchored to lineage center S.',
  });

  const I1 = makeSumNode({
    id: 'I1',
    label: 'Maternal Material Bridge',
    shortLabel: 'Mat. Mat. Mid',
    group: 'ancestral',
    parents: ['I', 'I2'],
    values: [I.value, I2.value],
    note: 'Middle ancestral node completing the maternal material triad [I, I1, I2].',
  });

  const A2 = makeSumNode({
    id: 'A2',
    label: 'Inner Personal Axis',
    shortLabel: 'Inner A',
    group: 'personal',
    parents: ['A', 'E'],
    values: [A.value, E.value],
    note: 'Bridge between outer presentation and central steadiness.',
  });

  const A1 = makeSumNode({
    id: 'A1',
    label: 'Expressive Personal Step',
    shortLabel: 'Step A',
    group: 'personal',
    parents: ['A', 'A2'],
    values: [A.value, A2.value],
    note: 'First inward refinement of the left vertex, shaping everyday tone.',
  });

  const B2 = makeSumNode({
    id: 'B2',
    label: 'Inner Talent Axis',
    shortLabel: 'Inner B',
    group: 'talent',
    parents: ['B', 'E'],
    values: [B.value, E.value],
    note: 'Innermost node of the talent triad connecting intuition to core purpose.',
  });

  const B1 = makeSumNode({
    id: 'B1',
    label: 'Middle Talent Node',
    shortLabel: 'Talent Mid',
    group: 'talent',
    parents: ['B', 'B2'],
    values: [B.value, B2.value],
    note: 'Middle note of the talent triad highlighting practiced creative strengths.',
  });

  const C2 = makeSumNode({
    id: 'C2',
    label: 'Material Entry',
    shortLabel: 'Money Root',
    group: 'love_money',
    parents: ['C', 'E'],
    values: [C.value, E.value],
    note: 'Inner right anchor opening the resource and livelihood line.',
  });

  const C1 = makeSumNode({
    id: 'C1',
    label: 'Outer Material Step',
    shortLabel: 'Step C',
    group: 'personal',
    parents: ['C', 'C2'],
    values: [C.value, C2.value],
    note: 'Transition node linking practical habits with broader material outcomes.',
  });

  const D2 = makeSumNode({
    id: 'D2',
    label: 'Karmic & Relationship Entry',
    shortLabel: 'Tail Inner',
    group: 'karmic',
    parents: ['D', 'E'],
    values: [D.value, E.value],
    note: 'Shared inner anchor of both the karmic tail and the relationship line.',
  });

  const D1 = makeSumNode({
    id: 'D1',
    label: 'Karmic Tail Middle',
    shortLabel: 'Tail Mid',
    group: 'karmic',
    parents: ['D', 'D2'],
    values: [D.value, D2.value],
    note: 'Central tension and growth motif within the lower karmic triad.',
  });

  const leftHeart = makeSumNode({
    id: 'leftHeart',
    label: 'Personal Heart Node',
    shortLabel: 'Heart West',
    group: 'chakra',
    parents: ['A2', 'E'],
    values: [A2.value, E.value],
    note: 'Reflects emotional openness and how tenderness expresses through everyday demeanor.',
  });

  const topHeart = makeSumNode({
    id: 'topHeart',
    label: 'Aspirational Heart Node',
    shortLabel: 'Heart North',
    group: 'chakra',
    parents: ['B2', 'E'],
    values: [B2.value, E.value],
    note: 'Reflects the values and shared ideals that sustain emotional warmth.',
  });

  const M = makeSumNode({
    id: 'M',
    label: 'Love & Money Bridge',
    shortLabel: 'Bridge M',
    group: 'love_money',
    parents: ['D2', 'C2'],
    values: [D2.value, C2.value],
    note: 'Central hinge linking relational dynamics and material stewardship.',
  });

  const L = makeSumNode({
    id: 'L',
    label: 'Partnership Entry',
    shortLabel: 'Love Node',
    group: 'love_money',
    parents: ['D2', 'M'],
    values: [D2.value, M.value],
    note: 'Tone of reciprocity, listening, and closeness along the love line.',
  });

  const K = makeSumNode({
    id: 'K',
    label: 'Resource Flow Node',
    shortLabel: 'Money Node',
    group: 'love_money',
    parents: ['M', 'C2'],
    values: [M.value, C2.value],
    note: 'Practical rhythm of earning, spending, and shared planning along the money line.',
  });

  const sky = makeSumNode({
    id: 'sky',
    label: 'Vertical Axis (Sky)',
    shortLabel: 'Sky',
    group: 'purpose',
    parents: ['B', 'D'],
    values: [B.value, D.value],
    note: 'Sum of the vertical personal diamond poles reflecting aspiration and grounding.',
  });

  const earth = makeSumNode({
    id: 'earth',
    label: 'Horizontal Axis (Earth)',
    shortLabel: 'Earth',
    group: 'purpose',
    parents: ['A', 'C'],
    values: [A.value, C.value],
    note: 'Sum of the horizontal personal diamond poles reflecting presence and material craft.',
  });

  const personalPurpose = makeSumNode({
    id: 'personalPurpose',
    label: 'Personal Purpose',
    shortLabel: 'Personal',
    group: 'purpose',
    parents: ['sky', 'earth'],
    values: [sky.value, earth.value],
    note: 'Integration of vertical ideals and horizontal action, traditionally reflected on in early adulthood.',
  });

  const maleLine = makeSumNode({
    id: 'maleLine',
    label: 'Paternal Diagonal Sum',
    shortLabel: 'Male Line',
    group: 'purpose',
    parents: ['F', 'H'],
    values: [F.value, H.value],
    note: 'Sum along the top-left to bottom-right ancestral axis.',
  });

  const femaleLine = makeSumNode({
    id: 'femaleLine',
    label: 'Maternal Diagonal Sum',
    shortLabel: 'Female Line',
    group: 'purpose',
    parents: ['G', 'I'],
    values: [G.value, I.value],
    note: 'Sum along the top-right to bottom-left ancestral axis.',
  });

  const socialPurpose = makeSumNode({
    id: 'socialPurpose',
    label: 'Social Purpose',
    shortLabel: 'Social',
    group: 'purpose',
    parents: ['maleLine', 'femaleLine'],
    values: [maleLine.value, femaleLine.value],
    note: 'Theme of contribution, collaboration, and stewardship beyond the self.',
  });

  const spiritualPurpose = makeSumNode({
    id: 'spiritualPurpose',
    label: 'Spiritual Synthesis',
    shortLabel: 'Spiritual',
    group: 'purpose',
    parents: ['personalPurpose', 'socialPurpose'],
    values: [personalPurpose.value, socialPurpose.value],
    note: 'Synthesis joining personal alignment with wider civic and relational service.',
  });

  const planetaryPurpose = makeSumNode({
    id: 'planetaryPurpose',
    label: 'Planetary Horizon',
    shortLabel: 'Planetary',
    group: 'purpose',
    parents: ['socialPurpose', 'spiritualPurpose'],
    values: [socialPurpose.value, spiritualPurpose.value],
    note: 'Broader reflective motif linking community effort with long-range legacy.',
  });

  const nodes: Record<NodeId, FormulaNode> = {
    A, B, C, D, E,
    F, G, H, I, S,
    F1, F2, G1, G2, H1, H2, I1, I2,
    A2, A1, B2, B1, C2, C1, D2, D1,
    leftHeart, topHeart,
    M, L, K,
    sky, earth, personalPurpose,
    maleLine, femaleLine, socialPurpose,
    spiritualPurpose, planetaryPurpose,
  };

  const karmicTail: KarmicTailTriple = {
    key: `${D2.value}-${D1.value}-${D.value}`,
    inner: D2.value,
    middle: D1.value,
    outer: D.value,
  };

  const eAnchoredTriads = {
    F2: reduce22(F.value + E.value),
    G2: reduce22(G.value + E.value),
    H2: reduce22(H.value + E.value),
    I2: reduce22(I.value + E.value),
  };
  const ancestralDiffers = S.value !== E.value;

  const ancestralTriads: AncestralLineTriads = {
    paternalSpiritual: [F.value, F1.value, F2.value],
    maternalSpiritual: [G.value, G1.value, G2.value],
    paternalMaterial: [H.value, H1.value, H2.value],
    maternalMaterial: [I.value, I1.value, I2.value],
    alternateAncestralNote: {
      anchorCenterS: S.value,
      coreCenterE: E.value,
      differs: ancestralDiffers,
      explanation: ancestralDiffers
        ? `ArcanaPair Rule v1.1 anchors the 8 ancestral inner nodes to ancestral square center S = reduce22(F + G + H + I) = ${S.value}. Because F + G + H + I = 2(A + B + C + D), S always obeys S ≡ 2E (mod 9) (here S = ${S.value}, E = ${E.value}). Calculators that anchor inner diagonal nodes to core center E instead obtain F2 = ${eAnchoredTriads.F2}, G2 = ${eAnchoredTriads.G2}, H2 = ${eAnchoredTriads.H2}, and I2 = ${eAnchoredTriads.I2}.`
        : `For this chart, ancestral square center S (${S.value}) equals core center E (${E.value}), obeying S ≡ 2E (mod 9). Both S-anchored and E-anchored ancestral derivations yield identical inner values F2 = ${F2.value}, G2 = ${G2.value}, H2 = ${H2.value}, and I2 = ${I2.value}.`,
      eAnchoredTriads,
    },
  };

  return {
    version: '1.1',
    kind: params.kind,
    label: params.label,
    birthDateSummary: params.birthDateSummary,
    partnerALabel: params.partnerALabel,
    partnerBLabel: params.partnerBLabel,
    nodes,
    karmicTail,
    talents: [B.value, B1.value, B2.value],
    loveLine: [D2.value, L.value, M.value],
    moneyLine: [M.value, K.value, C2.value],
    ageCycles: buildAgeCycles(nodes),
    ageTimeline: buildAgeTimeline(nodes),
    ancestralTriads,
    chakras: buildChakras(nodes),
    alternateCenterNote: params.alternateCenterNote,
  };
}

export function computeSoloMatrix(input: BirthDateInput): MatrixChart {
  const validation = validateBirthDate(input.year, input.month, input.day);
  if (!validation.valid) {
    throw new Error(validation.error ?? 'Invalid birth date.');
  }

  const dayTrace = reduceTo22WithTrace(input.day);
  const monthTrace = reduceTo22WithTrace(input.month);
  const yearTrace = reduceTo22WithTrace(input.year);

  const nodeA: FormulaNode = {
    id: 'A',
    label: 'Personality Vertex (Day)',
    shortLabel: 'Day A',
    group: 'personal',
    value: dayTrace.value,
    formula:
      input.day > 22
        ? `reduce22(${input.day}) = ${dayTrace.steps.map((s) => `${s.expression} = ${s.to}`).join(' → ')}`
        : `day = ${input.day}`,
    parents: [],
    steps: dayTrace.steps,
    note: 'Left vertex derived directly from the day of birth, reduced to 1–22.',
  };

  const nodeB: FormulaNode = {
    id: 'B',
    label: 'Talent Vertex (Month)',
    shortLabel: 'Month B',
    group: 'talent',
    value: monthTrace.value,
    formula: `month = ${input.month}`,
    parents: [],
    steps: monthTrace.steps,
    note: 'Top vertex derived directly from the birth month (1–12).',
  };

  const nodeC: FormulaNode = {
    id: 'C',
    label: 'Material Vertex (Year)',
    shortLabel: 'Year C',
    group: 'love_money',
    value: yearTrace.value,
    formula: `reduce22(${input.year}) = ${yearTrace.steps[0]?.expression ?? input.year} = ${yearTrace.steps[0]?.to ?? yearTrace.value}${
      yearTrace.steps.length > 1 ? ` → ${yearTrace.value}` : ''
    }`,
    parents: [],
    steps: yearTrace.steps,
    note: 'Right vertex derived by summing digits of the birth year until ≤ 22.',
  };

  const nodeD = makeSumNode({
    id: 'D',
    label: 'Karmic Root Vertex',
    shortLabel: 'Root D',
    group: 'karmic',
    parents: ['A', 'B', 'C'],
    values: [nodeA.value, nodeB.value, nodeC.value],
    note: 'Bottom vertex summarizing the three birth-date vertices and anchoring the karmic tail.',
  });

  const iso = formatBirthDateIso(input);
  const label = input.label?.trim() || iso;

  return buildChartFromOuterNodes({
    kind: 'solo',
    label,
    birthDateSummary: iso,
    nodeA,
    nodeB,
    nodeC,
    nodeD,
  });
}

export function getVertices(chart: MatrixChart): MatrixVertices {
  return {
    A: chart.nodes.A.value,
    B: chart.nodes.B.value,
    C: chart.nodes.C.value,
    D: chart.nodes.D.value,
  };
}

function assertValidVertices(vertices: MatrixVertices, who: string): void {
  const keys: ReadonlyArray<keyof MatrixVertices> = ['A', 'B', 'C', 'D'];
  for (const key of keys) {
    if (!isArcanaNumber(vertices[key])) {
      throw new RangeError(`${who} vertex ${key} must be an integer between 1 and 22.`);
    }
  }
}

export function computeCompatibilityMatrix(
  verticesA: MatrixVertices,
  verticesB: MatrixVertices,
  labelA = 'Partner A',
  labelB = 'Partner B',
  rawCenterNote?: { centerA?: ArcanaNumber; centerB?: ArcanaNumber }
): MatrixChart {
  assertValidVertices(verticesA, labelA);
  assertValidVertices(verticesB, labelB);

  const safeLabelA = labelA.trim() || 'Partner A';
  const safeLabelB = labelB.trim() || 'Partner B';

  const makeMergedVertex = (
    id: 'A' | 'B' | 'C' | 'D',
    label: string,
    shortLabel: string,
    group: FormulaNode['group'],
    note: string
  ): FormulaNode => {
    const valA = verticesA[id];
    const valB = verticesB[id];
    const total = valA + valB;
    const trace = reduceTo22WithTrace(total);
    const formula =
      total > 22
        ? `reduce22(${id}A(${valA}) + ${id}B(${valB})) = ${total} → ${trace.value}`
        : `${id}A(${valA}) + ${id}B(${valB}) = ${total}`;

    return {
      id,
      label,
      shortLabel,
      group,
      value: trace.value,
      formula,
      parents: [],
      steps: trace.steps,
      note,
    };
  };

  const nodeA = makeMergedVertex(
    'A',
    'Shared Personality Vertex',
    'Shared A',
    'personal',
    `Rule v1.1 merges the left vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );
  const nodeB = makeMergedVertex(
    'B',
    'Shared Talent Vertex',
    'Shared B',
    'talent',
    `Rule v1.1 merges the top vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );
  const nodeC = makeMergedVertex(
    'C',
    'Shared Material Vertex',
    'Shared C',
    'love_money',
    `Rule v1.1 merges the right vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );
  const nodeD = makeMergedVertex(
    'D',
    'Shared Karmic Root Vertex',
    'Shared D',
    'karmic',
    `Rule v1.1 merges the bottom vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );

  const centerA =
    rawCenterNote?.centerA && isArcanaNumber(rawCenterNote.centerA)
      ? rawCenterNote.centerA
      : reduce22(verticesA.A + verticesA.B + verticesA.C + verticesA.D);
  const centerB =
    rawCenterNote?.centerB && isArcanaNumber(rawCenterNote.centerB)
      ? rawCenterNote.centerB
      : reduce22(verticesB.A + verticesB.B + verticesB.C + verticesB.D);
  const directCenterSum = centerA + centerB;
  const directCenterValue = reduce22(directCenterSum);

  const mergedCenterValue = reduce22(nodeA.value + nodeB.value + nodeC.value + nodeD.value);
  const differs = directCenterValue !== mergedCenterValue;

  const alternateCenterNote = {
    value: directCenterValue,
    formula:
      directCenterSum > 22
        ? `reduce22(EA(${centerA}) + EB(${centerB})) = ${directCenterSum} → ${directCenterValue}`
        : `EA(${centerA}) + EB(${centerB}) = ${directCenterValue}`,
    explanation: differs
      ? `Some web calculators add the two solo centers directly (${centerA} + ${centerB} → ${directCenterValue}) instead of merging outer vertices first (${mergedCenterValue}). Because digit reduction stops at 22, both results share the same mod-9 root while landing on different Arcana numbers. ArcanaPair Rule v1.1 uses merged-vertices first so every inner node obeys one consistent octagon derivation.`
      : `For this pairing, direct center addition (${centerA} + ${centerB} → ${directCenterValue}) yields the same center as ArcanaPair Rule v1.1's merged-vertices derivation (${mergedCenterValue}).`,
  };

  return buildChartFromOuterNodes({
    kind: 'compatibility',
    label: `${safeLabelA} & ${safeLabelB}`,
    partnerALabel: safeLabelA,
    partnerBLabel: safeLabelB,
    nodeA,
    nodeB,
    nodeC,
    nodeD,
    alternateCenterNote,
  });
}

export function computeCompatibilityFromCharts(
  chartA: MatrixChart,
  chartB: MatrixChart
): MatrixChart {
  return computeCompatibilityMatrix(
    getVertices(chartA),
    getVertices(chartB),
    chartA.label,
    chartB.label,
    {
      centerA: chartA.nodes.E.value,
      centerB: chartB.nodes.E.value,
    }
  );
}

export function computeCompatibilityFromInvite(
  invite: InvitePayload,
  chartB: MatrixChart
): MatrixChart {
  return computeCompatibilityMatrix(
    invite.vertices,
    getVertices(chartB),
    invite.name,
    chartB.label,
    {
      centerB: chartB.nodes.E.value,
    }
  );
}
