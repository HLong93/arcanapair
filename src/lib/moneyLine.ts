import { ARCANA_QUADRANTS, getArcana } from '../data/arcana';
import type { FoilFinish } from '../components/ArcanaCardArt';
import type {
  ArcanaEntry,
  ArcanaNumber,
  ArcanaQuadrant,
  BirthDateInput,
  FormulaNode,
  MatrixChart,
  NodeId,
  PersonalYearCycle,
  ReductionStep,
} from '../types/matrix';
import {
  computePersonalYear,
  computeSoloMatrix,
  formatBirthDateIso,
  parseBirthDateIso,
  toRoman,
  validateBirthDate,
} from './matrix';
import { parsePastedBirthDate } from './dateFields';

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
    caption: 'Preview Plate (Core IV Architect vs. Money XXI)',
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
    caption: 'Frida Kahlo (Core VI Luminance vs. Money Depth)',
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
    q: 'Why does my Core Center (E) feel like it clashes with my Money Line (K)?',
    a: 'Many calculators translate each number in isolation and hand out generic hustle advice. When your Core Center E and your Wealth Amplifier K sit in different temperaments (for example, an introspective Depth or Architect core paired with a high-visibility Catalyst or Luminance earning axis), forcing extroverted tactics creates burnout. Your Balance Hinge M shows the bridge habit that lets both rhythms coexist.',
  },
  {
    q: 'How can I verify these numbers against my full Destiny Matrix chart?',
    a: 'Enter the same birth date on the main Celestial Orrery calculator and inspect nodes C2, M, and K. Because this tool runs the exact same computeSoloMatrix engine, your triad code M-K-C2, center E, material vertex C, love line, and karmic tail will match node for node.',
  },
  {
    q: 'Are my birth date or Money Line results uploaded to a server?',
    a: 'No. Every digit reduction and Arcana lookup runs locally inside your browser. Turn on Privacy Mask to hide your visible birth date on screen, and copying a summary shares only the Arcana triad, tension title, and page link without your birth date.',
  },
  {
    q: 'Does the Money Line predict my income or give financial advice?',
    a: 'No. ArcanaPair treats the 22 Major Arcana as cultural symbolism and structured self-reflection prompts for entertainment only, never predictions, financial guidance, or career guarantees.',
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

export interface MoneyQuadrantCopy {
  quadrant: ArcanaQuadrant;
  title: string;
  workStyle: string;
  shortLabel: string;
}

export const MONEY_QUADRANT_META: Record<ArcanaQuadrant, MoneyQuadrantCopy> = {
  architect: {
    quadrant: 'architect',
    title: 'Structure & Stewardship',
    workStyle: 'Methodical craft, clear systems, and durable standards',
    shortLabel: ARCANA_QUADRANTS.architect.label,
  },
  catalyst: {
    quadrant: 'catalyst',
    title: 'Expansion & Momentum',
    workStyle: 'Visible initiative, decisive turns, and high-leverage launches',
    shortLabel: ARCANA_QUADRANTS.catalyst.label,
  },
  luminance: {
    quadrant: 'luminance',
    title: 'Relational & Visibility',
    workStyle: 'Warm trust, creative expression, and community resonance',
    shortLabel: ARCANA_QUADRANTS.luminance.label,
  },
  depth: {
    quadrant: 'depth',
    title: 'Introspection & Insight',
    workStyle: 'Quiet discernment, pattern synthesis, and behind-the-scenes depth',
    shortLabel: ARCANA_QUADRANTS.depth.label,
  },
};

export interface CoreMoneyQuadrantBlueprint {
  hasTension: boolean;
  headline: string;
  inTheMinus: string;
  inThePlus: string;
  tensionReason: string;
}

/**
 * Complete 4x4 Core Center (E) x Money Axis (K) temperament synthesis bank.
 * Covers all 16 combinations across Architect, Catalyst, Luminance, and Depth.
 * Every prompt is strictly reflective self-observation, never financial advice.
 */
export const CORE_MONEY_MATRIX: Record<
  ArcanaQuadrant,
  Record<ArcanaQuadrant, CoreMoneyQuadrantBlueprint>
> = {
  architect: {
    architect: {
      hasTension: false,
      headline: 'Double Structure: High Craft, Risk of Silent Over-Polishing',
      inTheMinus:
        'You keep refining frameworks, credentials, or deliverables in private while underpricing the hours already spent. Work feels heavy when you mistake endless preparation for safety and delay putting a clear offer on the table.',
      inThePlus:
        'Your natural leverage comes from repeatable, well-documented expertise: clear scopes, dependable retainers, and calm authority that clients trust without theatrical selling.',
      tensionReason:
        'Both your core and earning axis speak the language of order. Generic hype playbooks feel fake to you — your real trap is not chaos, but hiding finished craft behind one more perfectionist edit.',
    },
    catalyst: {
      hasTension: true,
      headline: 'Methodical Core vs. High-Velocity Earning Axis',
      inTheMinus:
        'Chasing nonstop launches or loud hustle advice leaves your nervous system depleted, so you swing between impulsive sprints and abrupt shutdowns where unfinished work sits idle.',
      inThePlus:
        'Build a steady operating backbone first, then release focused bursts of visible work on a calendar you control. Short, crisp campaign windows protect your calm core while feeding your expansion axis.',
      tensionReason:
        'Your Core Center craves deliberate order while your Money Axis rewards bold visible leaps. Copying constant-grind advice drains you because you need structured recovery between bold moves.',
    },
    luminance: {
      hasTension: true,
      headline: 'Private Craftsperson Core vs. Warm Visibility Earning Axis',
      inTheMinus:
        'You stay invisible behind neat spreadsheets hoping quality speaks for itself — or force constant networking until social fatigue makes you resent clients and pull back entirely.',
      inThePlus:
        'Show the warmth inside your craft through curated demos, clear storytelling, or small-group teaching. People gladly pay when your structured mastery feels human, generous, and easy to approach.',
      tensionReason:
        'Your core prefers quiet standards while your Money Axis opens through warmth and public resonance. Performing bubbly extroversion burns you out; hosting calm, well-prepared showcases fits both.',
    },
    depth: {
      hasTension: true,
      headline: 'Practical Builder Core vs. Nuanced Advisory Earning Axis',
      inTheMinus:
        'You over-explain simple logistics to avoid sounding abstract, or absorb other people’s ambiguity until scope creep quietly drains your time and patience.',
      inThePlus:
        'Pair your crisp operational discipline with high-trust behind-the-scenes analysis: audits, research syntheses, or private advisory work where clarity turns complex fog into calm decisions.',
      tensionReason:
        'Your core wants tangible rules while your Money Axis works in subtler human undercurrents. Treating deep diagnostic work like commodity hourly labor creates quiet friction.',
    },
  },
  catalyst: {
    architect: {
      hasTension: true,
      headline: 'Fast-Moving Core vs. Patient Systems Earning Axis',
      inTheMinus:
        'You spark exciting ideas and abandon them right before they compound, leaking energy into shiny restarts while leaving invoices, follow-ups, or simple processes half-built.',
      inThePlus:
        'Use your natural spark to initiate high-value work, then anchor it to one dead-simple repeatable checklist. Turning one strong sprint into a durable template lets momentum pay off repeatedly.',
      tensionReason:
        'Your Core Center thrives on speed and novelty, yet your Money Axis rewards steady stewardship and clean boundaries. Pure improvisation caps your traction until you keep one reliable container.',
    },
    catalyst: {
      hasTension: false,
      headline: 'Double Momentum: Bold Starts, Risk of Burnout Sprints',
      inTheMinus:
        'Saying yes to every urgent opportunity turns your calendar into permanent adrenaline. When you equate speed with worth, income swings wildly with your physical stamina.',
      inThePlus:
        'Focus your initiative on fewer, higher-stakes milestones with deliberate rest built in. Clear start-and-finish projects showcase your decisiveness without grinding down your energy.',
      tensionReason:
        'Both your core and Money Axis prize forward motion. Advice telling you to push even harder backfires — your breakthrough comes from pruning low-impact busyness so your best leaps land cleanly.',
    },
    luminance: {
      hasTension: true,
      headline: 'Driven Core vs. Relationship-Led Earning Axis',
      inTheMinus:
        'Moving too fast in conversations makes collaborators feel rushed or steamrolled, causing warm leads to cool off even when your underlying work is strong.',
      inThePlus:
        'Channel your decisive energy into generous leadership: rally people around a vivid vision, celebrate shared wins, and let authentic enthusiasm carry your offers without hard-sell pressure.',
      tensionReason:
        'Your core pushes straight to outcomes while your Money Axis opens through warmth and rapport. Slowing down ten percent to invite genuine connection multiplies every bold step you take.',
    },
    depth: {
      hasTension: true,
      headline: 'Action-First Core vs. Quiet Mastery Earning Axis',
      inTheMinus:
        'You force visible activity during seasons that actually call for careful observation, or blurt out unrefined moves before reading the room’s deeper dynamics.',
      inThePlus:
        'Lead high-trust transformations from a calm strategic seat: combine decisive courage with sharp intuition so clients come to you for hard pivots and honest perspective.',
      tensionReason:
        'Your core wants immediate motion while your Money Axis rewards depth and timing. High-volume visibility tactics exhaust you; selective, high-impact work matches both halves.',
    },
  },
  luminance: {
    architect: {
      hasTension: true,
      headline: 'Warm Expressive Core vs. Structured Stewardship Earning Axis',
      inTheMinus:
        'You give away generous help informally to stay likable, avoid awkward boundary or pricing talks, and then feel quietly depleted when goodwill does not translate into steady livelihood.',
      inThePlus:
        'Wrap your natural warmth inside clear agreements, written packages, and predictable schedules. Clients love working with someone who brings both genuine hospitality and dependable follow-through.',
      tensionReason:
        'Your Core Center leads with heart and openness while your Money Axis asks for firm containers and measurable terms. Naming clear boundaries does not dim your warmth — it protects it.',
    },
    catalyst: {
      hasTension: true,
      headline: 'Relational Core vs. Bold Expansion Earning Axis',
      inTheMinus:
        'Softening your real ambition to keep everyone comfortable leads to hesitation right at the moment of launch, or over-promising to please people until your bandwidth snaps.',
      inThePlus:
        'Pair charismatic storytelling with decisive launches: host visible events, lead creative collaborations, and state clear offers boldly without apologizing for taking up space.',
      tensionReason:
        'Your core values harmony while your Money Axis rewards crisp, visible initiative. Waiting for universal approval stalls momentum; clear, kind directness unlocks both.',
    },
    luminance: {
      hasTension: false,
      headline: 'Double Radiance: Magnetic Presence, Risk of People-Pleasing Drift',
      inTheMinus:
        'Performing warmth on demand drains your private battery, and saying yes to emotionally messy favors blurs the line between genuine friendship and compensated craft.',
      inThePlus:
        'Protect quiet creative recovery so your public presence stays effortless. Audience-facing teaching, creative direction, and warm community leadership reward your authentic voice most naturally.',
      tensionReason:
        'Both your core and Money Axis glow through connection and expression. Your hidden leak is over-giving emotional energy without clear containers to recharge.',
    },
    depth: {
      hasTension: true,
      headline: 'Sunlit Core vs. Behind-the-Scenes Depth Earning Axis',
      inTheMinus:
        'You keep things breezy on the surface while secretly carrying heavy unspoken stress about money, or hesitate to charge fairly for the perceptive emotional labor people rely on you for.',
      inThePlus:
        'Become the rare voice that makes complex or sensitive topics feel approachable and human. Thoughtful counseling, boutique curation, or nuanced creative strategy honors both warmth and depth.',
      tensionReason:
        'Your core seeks lightness and rapport while your Money Axis draws value from quiet insight and shadow literacy. Honoring private recharge time keeps your bright voice sustainable.',
    },
  },
  depth: {
    architect: {
      hasTension: true,
      headline: 'Introspective Core vs. Tangible Systems Earning Axis',
      inTheMinus:
        'Rich insights stay locked in private notebooks because translating intuition into plain deliverables feels tedious, leaving others unaware of how much clarity you actually hold.',
      inThePlus:
        'Turn your quiet pattern recognition into concrete artifacts — written playbooks, crisp diagnostics, or structured retainers — so your depth earns steadily without constant self-promotion.',
      tensionReason:
        'Your Core Center processes quietly below the surface while your Money Axis rewards visible structure and clear terms. Packaging insight into plain formats bridges the gap cleanly.',
    },
    catalyst: {
      hasTension: true,
      headline: 'Introspective Core vs. High-Exposure Expansion Earning Axis',
      inTheMinus:
        'Forcing loud, extroverted personal-branding advice triggers rapid burnout, making you retreat into total silence right when visibility was starting to work.',
      inThePlus:
        'Lead through asymmetric leverage instead of nonstop chatter: publish sharp, high-conviction pieces, build focused products, or steer decisive turns from a calm editorial seat.',
      tensionReason:
        'Your Core Center needs solitude and quiet processing while your Money Axis points toward bold expansion. Copying extroverted hustle playbooks creates immediate inner friction — asynchronous leverage fits you far better.',
    },
    luminance: {
      hasTension: true,
      headline: 'Private Intuitive Core vs. Relational Visibility Earning Axis',
      inTheMinus:
        'Waiting to be discovered without speaking up keeps your craft hidden, yet forcing constant small talk leaves you emotionally wrung out and tempted to under-engage.',
      inThePlus:
        'Share honest, resonant stories on your own cadence — intimate workshops, written letters, or thoughtful one-to-one advisory — where real depth creates warm loyalty without loud performance.',
      tensionReason:
        'Your core guards inner quiet while your Money Axis thrives on human warmth and visibility. You do not need to become louder; you only need smaller, higher-trust stages.',
    },
    depth: {
      hasTension: false,
      headline: 'Double Depth: Razor-Sharp Insight, Risk of Staying Invisible',
      inTheMinus:
        'You spot subtle patterns faster than anyone in the room yet hold back from naming your price or publishing your perspective, assuming obvious truths need no formal container.',
      inThePlus:
        'Lean into specialized, high-discretion craft — research, complex problem-solving, editing, or quiet strategy — where depth and privacy are the exact value people seek.',
      tensionReason:
        'Both your core and Money Axis live in nuance and solitude. Generic social-media volume playbooks alienate you; clear written positioning lets the right people find you calmly.',
    },
  },
};

export interface CoreMoneyContradiction {
  coreArcana: ArcanaEntry;
  moneyAxisArcana: ArcanaEntry;
  entryArcana: ArcanaEntry;
  hingeArcana: ArcanaEntry;
  coreQuadrant: ArcanaQuadrant;
  moneyQuadrant: ArcanaQuadrant;
  entryQuadrant: ArcanaQuadrant;
  coreQuadrantMeta: MoneyQuadrantCopy;
  moneyQuadrantMeta: MoneyQuadrantCopy;
  hasTension: boolean;
  tensionBadge: string;
  headline: string;
  inTheMinus: string;
  inThePlus: string;
  tensionCard: string;
  hingeBridge: string;
  entryShiftNote: string | null;
}

export interface PersonalFolioModulePreview {
  id: 'bridge' | 'karmic' | 'forecast' | 'workbook';
  codeBadge: string;
  title: string;
  detail: string;
}

export interface PersonalFolioUnlockPreview {
  loveMoneyBridgeCode: string;
  karmicTailCode: string;
  personalYear2027: PersonalYearCycle;
  personalYear2027Arcana: ArcanaEntry;
  modules: [
    PersonalFolioModulePreview,
    PersonalFolioModulePreview,
    PersonalFolioModulePreview,
    PersonalFolioModulePreview,
  ];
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
  contradiction: CoreMoneyContradiction;
  personalFolioPreview: PersonalFolioUnlockPreview;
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

export function buildCoreMoneyContradiction(chart: MatrixChart): CoreMoneyContradiction {
  const arcE = getArcana(chart.nodes.E.value);
  const arcK = getArcana(chart.nodes.K.value);
  const arcC2 = getArcana(chart.nodes.C2.value);
  const arcM = getArcana(chart.nodes.M.value);

  const coreQuadrant = arcE.quadrant;
  const moneyQuadrant = arcK.quadrant;
  const entryQuadrant = arcC2.quadrant;

  const coreQuadrantMeta = MONEY_QUADRANT_META[coreQuadrant];
  const moneyQuadrantMeta = MONEY_QUADRANT_META[moneyQuadrant];
  const blueprint = CORE_MONEY_MATRIX[coreQuadrant][moneyQuadrant];

  const tensionBadge = blueprint.hasTension
    ? `Core ${coreQuadrantMeta.shortLabel} vs. Money ${moneyQuadrantMeta.shortLabel} Tension`
    : `Harmonic ${coreQuadrantMeta.shortLabel} Alignment`;

  const tensionCard = blueprint.hasTension
    ? `Your Core Center E (${arcE.number} ${arcE.title}, ${coreQuadrantMeta.title}) moves at a different rhythm from your Wealth Amplifier K (${arcK.number} ${arcK.title}, ${moneyQuadrantMeta.title}). ${blueprint.tensionReason}`
    : `Both your Core Center E (${arcE.number} ${arcE.title}) and Wealth Amplifier K (${arcK.number} ${arcK.title}) sit in ${coreQuadrantMeta.title}. ${blueprint.tensionReason}`;

  const hingeBridge = `Use your Balance Hinge M (${arcM.number} ${arcM.roman} ${arcM.title}) as the daily bridge: ${arcM.weeklyMicroPractice}`;

  const entryShiftNote =
    entryQuadrant !== moneyQuadrant
      ? `Entry Gate C2 (${arcC2.number} ${arcC2.title}, ${MONEY_QUADRANT_META[entryQuadrant].title}) opens doors differently from long-term amplifier K (${arcK.number} ${arcK.title}, ${moneyQuadrantMeta.title}): enter through ${arcC2.keyword.toLowerCase()}, then stabilize long-term stewardship through ${arcK.keyword.toLowerCase()}.`
      : null;

  return {
    coreArcana: arcE,
    moneyAxisArcana: arcK,
    entryArcana: arcC2,
    hingeArcana: arcM,
    coreQuadrant,
    moneyQuadrant,
    entryQuadrant,
    coreQuadrantMeta,
    moneyQuadrantMeta,
    hasTension: blueprint.hasTension,
    tensionBadge,
    headline: blueprint.headline,
    inTheMinus: `${blueprint.inTheMinus} Notice your ${arcK.roman} ${arcK.title} friction signal: ${arcK.shadowSabotage}`,
    inThePlus: `${blueprint.inThePlus} Natural ${arcK.roman} ${arcK.title} leverage: ${arcK.moneyUnlocker}`,
    tensionCard,
    hingeBridge,
    entryShiftNote,
  };
}

export function computeMoneyLineReading(input: BirthDateInput): MoneyLineReading {
  const chart = computeSoloMatrix(input);
  const isoDate = formatBirthDateIso(input);
  const displayLabel = input.label?.trim() || isoDate;

  const nodeC2 = chart.nodes.C2;
  const nodeM = chart.nodes.M;
  const nodeK = chart.nodes.K;
  const nodeL = chart.nodes.L;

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

  const contradiction = buildCoreMoneyContradiction(chart);
  const personalYear2027 = computePersonalYear(chart, 2027, input);
  const personalYear2027Arcana = getArcana(personalYear2027.personalYearArcana);
  const loveMoneyBridgeCode = `${nodeL.value}-${nodeM.value}-${nodeK.value}`;
  const karmicTailCode = chart.karmicTail.key;

  const personalFolioPreview: PersonalFolioUnlockPreview = {
    loveMoneyBridgeCode,
    karmicTailCode,
    personalYear2027,
    personalYear2027Arcana,
    modules: [
      {
        id: 'bridge',
        codeBadge: `L-M-K ${loveMoneyBridgeCode}`,
        title: `Love x Money Balance Bridge (${loveMoneyBridgeCode})`,
        detail: `Full chapter connecting relationship flow L (${nodeL.value}), balance hinge M (${nodeM.value} ${arcM.title}), and earning axis K (${nodeK.value} ${arcK.title}).`,
      },
      {
        id: 'karmic',
        codeBadge: `Tail ${karmicTailCode}`,
        title: `Karmic Tail (${karmicTailCode}) 5-Step Pattern Reset`,
        detail: `Uncovers the repeating emotional reflex beneath career hesitation and money friction, with five concrete weekly reset prompts.`,
      },
      {
        id: 'forecast',
        codeBadge: `2027 Year ${personalYear2027Arcana.roman}`,
        title: `2027 Personal Year (${personalYear2027.personalYearArcana} ${personalYear2027Arcana.title}) & 12 Monthly Transition Cues`,
        detail: `Rule v1.1 annual pacing for 2027 (${personalYear2027.formula}) paired with month-by-month reflection checkpoints.`,
      },
      {
        id: 'workbook',
        codeBadge: 'A4 PDF + 21 Days',
        title: 'Interactive 21-Day Reflection Checklist + Printable A4 PDF',
        detail:
          'Opens immediately inside your browser after one-time unlock — zero email delay, zero subscription, ready for clean A4 print-to-PDF.',
      },
    ],
  };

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
    contradiction,
    personalFolioPreview,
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
 * Forgiving birth date decoder accepting ISO, DD/MM/YYYY, MM/DD/YYYY, and text dates.
 */
export function decodeMoneyLineInput(raw: string, label?: string): DecodeMoneyLineResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a birth date (for example 1988-07-14 or July 14, 1988).' };
  }
  const direct = decodeMoneyLineIso(trimmed, label);
  if (direct.ok) return direct;

  const pasted = parsePastedBirthDate(trimmed);
  if (pasted) {
    const year = Number(pasted.year);
    const month = Number(pasted.month);
    const day = Number(pasted.day);
    return {
      ok: true,
      reading: computeMoneyLineReading({
        year,
        month,
        day,
        label: label?.trim() || undefined,
      }),
    };
  }
  return direct;
}

/**
 * Generates a zero-PII plain-text Money Line summary safe for clipboard sharing.
 * Intentionally omits any birth date, year, or personal identifier.
 */
export function formatMoneyLineShareText(reading: MoneyLineReading): string {
  const [entry, hinge, amplifier] = reading.cards;
  const { contradiction } = reading;
  return [
    `ArcanaPair Money Line Triad (M-K-C2): ${reading.triadCode}`,
    `- Entry Gate (C2): ${entry.node.value} (${entry.arcana.roman} ${entry.arcana.title})`,
    `- Balance Hinge (M): ${hinge.node.value} (${hinge.arcana.roman} ${hinge.arcana.title})`,
    `- Wealth Amplifier (K): ${amplifier.node.value} (${amplifier.arcana.roman} ${amplifier.arcana.title})`,
    `- Core (E=${contradiction.coreArcana.number}) vs. Money (K=${contradiction.moneyAxisArcana.number}): ${contradiction.headline}`,
    `Verify the Rule v1.1 math: ${MONEY_LINE_CANONICAL}`,
  ].join('\n');
}
