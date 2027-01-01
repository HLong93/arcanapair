export type ArcanaNumber = number; // integer 1..22

export type AncestralInnerNodeId =
  | 'F1'
  | 'F2'
  | 'G1'
  | 'G2'
  | 'H1'
  | 'H2'
  | 'I1'
  | 'I2';

export type NodeId =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'A2'
  | 'A1'
  | 'B2'
  | 'B1'
  | 'C2'
  | 'C1'
  | 'D2'
  | 'D1'
  | AncestralInnerNodeId
  | 'S'
  | 'M'
  | 'L'
  | 'K'
  | 'sky'
  | 'earth'
  | 'personalPurpose'
  | 'maleLine'
  | 'femaleLine'
  | 'socialPurpose'
  | 'spiritualPurpose'
  | 'planetaryPurpose'
  | 'leftHeart'
  | 'topHeart';

export type ArcanaQuadrant = 'architect' | 'catalyst' | 'luminance' | 'depth';

export interface MatrixVertices {
  A: ArcanaNumber;
  B: ArcanaNumber;
  C: ArcanaNumber;
  D: ArcanaNumber;
}

export interface BirthDateInput {
  year: number;
  month: number;
  day: number;
  label?: string;
}

export interface ReductionStep {
  from: number;
  expression: string;
  to: number;
}

export interface FormulaNode {
  id: NodeId;
  label: string;
  shortLabel: string;
  group:
    | 'core'
    | 'personal'
    | 'ancestral'
    | 'karmic'
    | 'love_money'
    | 'talent'
    | 'purpose'
    | 'chakra'
    | 'cycle';
  value: ArcanaNumber;
  formula: string;
  parents: NodeId[];
  steps: ReductionStep[];
  note: string;
}

export interface KarmicTailTriple {
  key: string;
  inner: ArcanaNumber;
  middle: ArcanaNumber;
  outer: ArcanaNumber;
}

export interface AgeCycle {
  startAge: number;
  endAge: number;
  arcana: ArcanaNumber;
  fromNode: NodeId;
  toNode: NodeId;
  theme: string;
}

export interface AgeTimelinePoint {
  index: number; // 0..63
  decadeIndex: number; // 0..7
  startAge: number; // 0, 1.25, 2.5, ..., 78.75
  endAge: number; // 1.25, 2.5, ..., 80
  arcana: ArcanaNumber;
  depth: 0 | 1 | 2 | 3; // 0=corner, 1=5yr mid, 2=2.5yr qtr, 3=1.25yr eighth
  fromNode: NodeId;
  toNode: NodeId;
  formula: string;
  parentAges: [number, number] | null;
  parentValues: [ArcanaNumber, ArcanaNumber] | null;
}

export interface AncestralLineTriads {
  paternalSpiritual: [ArcanaNumber, ArcanaNumber, ArcanaNumber]; // [F, F1, F2]
  maternalSpiritual: [ArcanaNumber, ArcanaNumber, ArcanaNumber]; // [G, G1, G2]
  paternalMaterial: [ArcanaNumber, ArcanaNumber, ArcanaNumber]; // [H, H1, H2]
  maternalMaterial: [ArcanaNumber, ArcanaNumber, ArcanaNumber]; // [I, I1, I2]
  alternateAncestralNote: {
    anchorCenterS: ArcanaNumber;
    coreCenterE: ArcanaNumber;
    differs: boolean;
    explanation: string;
    eAnchoredTriads: {
      F2: ArcanaNumber;
      G2: ArcanaNumber;
      H2: ArcanaNumber;
      I2: ArcanaNumber;
    };
  };
}

export interface PersonalYearCycle {
  targetYear: number;
  universalYearArcana: ArcanaNumber;
  personalYearArcana: ArcanaNumber;
  formula: string;
  alternateFormulaNote?: string;
  ageAtYearStart?: number;
  ageAtYearEnd?: number;
  ageMilestonesInYear: AgeTimelinePoint[];
  transitionMonth?: number; // 1..12 when a 1.25-yr boundary crosses inside targetYear
}

export interface ChakraRow {
  index: number;
  sanskrit: string;
  reflectionArea: string;
  physicalArcana: ArcanaNumber;
  emotionalArcana: ArcanaNumber;
  synthesisArcana: ArcanaNumber;
  reflectionNote: string;
}

export interface MatrixChart {
  version: '1.0' | '1.1';
  kind: 'solo' | 'compatibility';
  label: string;
  birthDateSummary?: string;
  partnerALabel?: string;
  partnerBLabel?: string;
  nodes: Record<NodeId, FormulaNode>;
  karmicTail: KarmicTailTriple;
  talents: [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  loveLine: [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  moneyLine: [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  ageCycles: AgeCycle[];
  ageTimeline: AgeTimelinePoint[];
  ancestralTriads: AncestralLineTriads;
  chakras: ChakraRow[];
  alternateCenterNote?: {
    value: ArcanaNumber;
    formula: string;
    explanation: string;
  };
}

export interface ArcanaEntry {
  number: ArcanaNumber;
  roman: string;
  title: string;
  keyword: string;
  element: string;
  essence: string;
  upright: string;
  shadow: string;
  loveTheme: string;
  moneyTheme: string;
  purposeTheme: string;
  reflectionPrompt: string;
  firstAction: string;
  chakraCue: string;
  quadrant: ArcanaQuadrant;
  shadowSabotage: string;
  moneyUnlocker: string;
  partnerNeeds: string;
  childGiftLens: string;
  childCareCue: string;
  annualTheme: string;
  weeklyMicroPractice: string;
}

export interface KarmicTailEntry {
  key: string;
  inner: ArcanaNumber;
  middle: ArcanaNumber;
  outer: ArcanaNumber;
  title: string;
  corePattern: string;
  shadowLoop: string;
  growthInvitation: string;
  relationalEcho: string;
  firstPractice: string;
  reflectionQuestion: string;
  fiveStepReset: [string, string, string, string, string];
  affirmation: string;
  weeklyStep: string;
}

export interface CompatibilityArchetypeEntry {
  number: ArcanaNumber;
  unionTitle: string;
  gift: string;
  friction: string;
  communicationCue: string;
  sharedMoneyStyle: string;
  dateNightPrompt: string;
  reflectionQuestion: string;
  whyYouMet: string;
  emotionalSafety: string;
  conflictRepairScript: string;
  sharedMoneyRhythm: string;
  tenMinuteRitual: string;
  longTermHorizon: string;
}

export interface AncestralLineEntry {
  arcana: ArcanaNumber;
  paternalGift: string;
  paternalTask: string;
  maternalGift: string;
  maternalTask: string;
}

export interface QuadrantPairInsight {
  headline: string;
  body: string;
  prompt: string;
}

export interface UniversalYearBackdrop {
  year: number;
  arcana: ArcanaNumber;
  title: string;
  collectiveTone: string;
  reflectionCue: string;
}

export interface WorkbookDayItem {
  day: number;
  week: 1 | 2 | 3;
  phase: 'Observation' | 'Boundaries & Voice' | 'Integration & Ritual';
  title: string;
  prompt: string;
  microAction: string;
}

export interface SavedChartRecord {
  id: string;
  name: string;
  tag: 'Self' | 'Partner' | 'Child' | 'Family' | 'Friend';
  birthDate: BirthDateInput;
  createdAt: number;
  updatedAt: number;
  coreArcana: ArcanaNumber;
  karmicTailKey: string;
}

export interface RepeatingArcanaFinding {
  arcana: ArcanaNumber;
  count: number;
  tier: 'harmonic-echo' | 'dominant-signature';
  positions: string[];
  synthesis: string;
}

export interface MonographChapter {
  index: number;
  slug: string;
  title: string;
  subtitle: string;
  arcanaRefs: ArcanaNumber[];
  previewLocked: boolean;
  teaser: string;
  sections: { heading: string; body: string; prompt?: string }[];
}

export interface PersonalDossier {
  maskVsCore: QuadrantPairInsight;
  coreTailTension: QuadrantPairInsight;
  coreBridgeInsight: QuadrantPairInsight;
  repeatingArcana: RepeatingArcanaFinding[];
  exactAge?: number;
  activeAgePoint?: AgeTimelinePoint;
  personalYear: PersonalYearCycle;
  chapters: MonographChapter[];
  checklist21Day: WorkbookDayItem[];
  weeklyMicroPractice: string;
}

export interface PairDossier {
  sharedArcana: { arcana: ArcanaNumber; slotsA: string[]; slotsB: string[] }[];
  chapters: {
    index: number;
    title: string;
    subtitle: string;
    body: string;
    scriptOrPrompt?: string;
  }[];
  tenMinuteRitual: string;
  sharedPaceNote: string;
}

export interface ChildDossier {
  disclaimer: string;
  temperament: { arcana: ArcanaNumber; gift: string; careCue: string };
  naturalTalents: { arcana: ArcanaNumber; title: string; lens: string }[];
  socialTone: { arcana: ArcanaNumber; lens: string };
  calmGrowthCue: { tailKey: string; title: string; gentleGuide: string };
  earlySeasons: {
    startAge: number;
    endAge: number;
    arcana: ArcanaNumber;
    prompt: string;
  }[];
  parentBridge?: QuadrantPairInsight;
}

export interface InvitePayload {
  v: 1;
  token: string;
  name: string;
  createdAt: number;
  expiresAt: number;
  vertices: MatrixVertices;
}

export type CheckoutSku = 'personal' | 'couples' | 'family';
