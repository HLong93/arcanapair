export type ArcanaNumber = number; // integer 1..22

export type NodeId =
  | 'A' | 'B' | 'C' | 'D' | 'E'
  | 'F' | 'G' | 'H' | 'I'
  | 'A2' | 'A1' | 'B2' | 'B1' | 'C2' | 'C1' | 'D2' | 'D1'
  | 'S' | 'M' | 'L' | 'K'
  | 'sky' | 'earth' | 'personalPurpose'
  | 'maleLine' | 'femaleLine' | 'socialPurpose'
  | 'spiritualPurpose' | 'planetaryPurpose'
  | 'leftHeart' | 'topHeart';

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
  group: 'core' | 'personal' | 'ancestral' | 'karmic' | 'love_money' | 'talent' | 'purpose' | 'chakra' | 'cycle';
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
  version: '1.0';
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
}

export interface InvitePayload {
  v: 1;
  token: string;
  name: string;
  createdAt: number;
  expiresAt: number;
  vertices: MatrixVertices;
}

export type CheckoutSku = 'personal' | 'couples';
