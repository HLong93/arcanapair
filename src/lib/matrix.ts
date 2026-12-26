import type {
  AgeCycle,
  ArcanaNumber,
  BirthDateInput,
  ChakraRow,
  FormulaNode,
  InvitePayload,
  KarmicTailTriple,
  MatrixChart,
  MatrixVertices,
  NodeId,
  ReductionStep,
} from '../types/matrix';

export const MIN_BIRTH_YEAR = 1900;
export const MAX_BIRTH_YEAR = 2100;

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

export const ALL_NODE_IDS: readonly NodeId[] = [
  'A', 'B', 'C', 'D', 'E',
  'F', 'G', 'H', 'I', 'S',
  'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2',
  'leftHeart', 'topHeart',
  'L', 'M', 'K',
  'sky', 'earth', 'personalPurpose',
  'maleLine', 'femaleLine', 'socialPurpose',
  'spiritualPurpose', 'planetaryPurpose',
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

export function validateBirthDate(year: number, month: number, day: number): BirthDateValidation {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return { valid: false, error: 'Enter whole numbers for year, month, and day.' };
  }
  if (year < MIN_BIRTH_YEAR || year > MAX_BIRTH_YEAR) {
    return {
      valid: false,
      error: `Year must fall between ${MIN_BIRTH_YEAR} and ${MAX_BIRTH_YEAR}.`,
    };
  }
  if (month < 1 || month > 12) {
    return { valid: false, error: 'Month must fall between 1 and 12.' };
  }
  if (day < 1 || day > 31) {
    return { valid: false, error: 'Day must fall between 1 and 31.' };
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return { valid: false, error: 'That calendar date does not exist in the Gregorian calendar.' };
  }

  return { valid: true };
}

export function formatBirthDateIso(input: Pick<BirthDateInput, 'year' | 'month' | 'day'>): string {
  const y = String(input.year).padStart(4, '0');
  const m = String(input.month).padStart(2, '0');
  const d = String(input.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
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

export function buildAgeCycles(nodes: Record<NodeId, FormulaNode>): AgeCycle[] {
  const spans: ReadonlyArray<{
    startAge: number;
    endAge: number;
    fromNode: NodeId;
    toNode: NodeId;
    theme: string;
  }> = [
    {
      startAge: 0,
      endAge: 10,
      fromNode: 'A',
      toNode: 'F',
      theme: 'Early temperament meeting family tone and first habits of belonging.',
    },
    {
      startAge: 10,
      endAge: 20,
      fromNode: 'F',
      toNode: 'B',
      theme: 'Emerging curiosity, voice, and the first deliberate choices outside the nest.',
    },
    {
      startAge: 20,
      endAge: 30,
      fromNode: 'B',
      toNode: 'G',
      theme: 'Testing creative strengths in community, work, and close partnerships.',
    },
    {
      startAge: 30,
      endAge: 40,
      fromNode: 'G',
      toNode: 'C',
      theme: 'Building durable craft, material stewardship, and clearer personal boundaries.',
    },
    {
      startAge: 40,
      endAge: 50,
      fromNode: 'C',
      toNode: 'H',
      theme: 'Re-examining ambition, responsibility, and what deserves sustained care.',
    },
    {
      startAge: 50,
      endAge: 60,
      fromNode: 'H',
      toNode: 'D',
      theme: 'Distilling experience into mentorship, steadiness, and honest self-knowledge.',
    },
    {
      startAge: 60,
      endAge: 70,
      fromNode: 'D',
      toNode: 'I',
      theme: 'Reconciling old expectations with quiet gratitude and everyday simplicity.',
    },
    {
      startAge: 70,
      endAge: 80,
      fromNode: 'I',
      toNode: 'A',
      theme: 'Returning to first essence with lightness, perspective, and lived warmth.',
    },
  ];

  return spans.map((span) => ({
    startAge: span.startAge,
    endAge: span.endAge,
    fromNode: span.fromNode,
    toNode: span.toNode,
    arcana: reduce22(nodes[span.fromNode].value + nodes[span.toNode].value),
    theme: span.theme,
  }));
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

  return {
    version: '1.0',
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
    `Rule v1.0 merges the left vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );
  const nodeB = makeMergedVertex(
    'B',
    'Shared Talent Vertex',
    'Shared B',
    'talent',
    `Rule v1.0 merges the top vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );
  const nodeC = makeMergedVertex(
    'C',
    'Shared Material Vertex',
    'Shared C',
    'love_money',
    `Rule v1.0 merges the right vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
  );
  const nodeD = makeMergedVertex(
    'D',
    'Shared Karmic Root Vertex',
    'Shared D',
    'karmic',
    `Rule v1.0 merges the bottom vertex of ${safeLabelA} and ${safeLabelB} before deriving inner nodes.`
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
      ? `Some web calculators add the two solo centers directly (${centerA} + ${centerB} → ${directCenterValue}) instead of merging outer vertices first (${mergedCenterValue}). Because digit reduction stops at 22, both results share the same mod-9 root while landing on different Arcana numbers. ArcanaPair Rule v1.0 uses merged-vertices first so every inner node obeys one consistent octagon derivation.`
      : `For this pairing, direct center addition (${centerA} + ${centerB} → ${directCenterValue}) yields the same center as ArcanaPair Rule v1.0's merged-vertices derivation (${mergedCenterValue}).`,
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
