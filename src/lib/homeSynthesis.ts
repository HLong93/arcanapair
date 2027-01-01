import type {
  ArcanaNumber,
  ArcanaQuadrant,
  MatrixChart,
  NodeId,
  QuadrantPairInsight,
  RepeatingArcanaFinding,
} from '../types/matrix';
import { ARCANA_QUADRANTS, getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import { MASK_CORE_TENSION } from '../data/maskCoreTension';

const PRIMARY_REPEAT_SLOTS: ReadonlyArray<{ id: NodeId; label: string }> = [
  { id: 'A', label: 'Outer Mask (A)' },
  { id: 'B', label: 'Talent Crown (B)' },
  { id: 'C', label: 'Material Root (C)' },
  { id: 'D', label: 'Karmic Root (D)' },
  { id: 'E', label: 'Core Center (E)' },
  { id: 'F', label: 'Paternal Spiritual (F)' },
  { id: 'G', label: 'Maternal Spiritual (G)' },
  { id: 'H', label: 'Paternal Material (H)' },
  { id: 'I', label: 'Maternal Material (I)' },
  { id: 'A2', label: 'Inner Personal (A2)' },
  { id: 'B2', label: 'Inner Talent (B2)' },
  { id: 'C2', label: 'Material Entry (C2)' },
  { id: 'D2', label: 'Karmic & Relationship Entry (D2)' },
  { id: 'D1', label: 'Karmic Tail Middle (D1)' },
  { id: 'leftHeart', label: 'Personal Heart (HW)' },
  { id: 'topHeart', label: 'Aspirational Heart (HN)' },
  { id: 'L', label: 'Partnership Entry (L)' },
  { id: 'M', label: 'Love & Money Bridge (M)' },
  { id: 'K', label: 'Resource Flow (K)' },
  { id: 'F2', label: 'Paternal Spiritual Inner (F2)' },
  { id: 'G2', label: 'Maternal Spiritual Inner (G2)' },
  { id: 'H2', label: 'Paternal Material Inner (H2)' },
  { id: 'I2', label: 'Maternal Material Inner (I2)' },
];

export function getArcanaQuadrant(n: ArcanaNumber): ArcanaQuadrant {
  const entry = getArcana(n);
  if (entry.quadrant) {
    return entry.quadrant;
  }
  for (const [quad, meta] of Object.entries(ARCANA_QUADRANTS) as [
    ArcanaQuadrant,
    { label: string; subtitle: string; arcana: ArcanaNumber[] },
  ][]) {
    if (meta.arcana.includes(n)) {
      return quad;
    }
  }
  return 'architect';
}

export function detectRepeatingArcana(chart: MatrixChart): RepeatingArcanaFinding[] {
  const occurrences = new Map<ArcanaNumber, string[]>();

  for (const slot of PRIMARY_REPEAT_SLOTS) {
    const val = chart.nodes[slot.id].value;
    const list = occurrences.get(val) ?? [];
    list.push(slot.label);
    occurrences.set(val, list);
  }

  const findings: RepeatingArcanaFinding[] = [];
  for (const [arcana, positions] of occurrences.entries()) {
    if (positions.length < 2) continue;
    const entry = getArcana(arcana);
    const tier: RepeatingArcanaFinding['tier'] =
      positions.length >= 3 ? 'dominant-signature' : 'harmonic-echo';
    const joinedPositions = positions.join(', ');
    const synthesis =
      tier === 'dominant-signature'
        ? `${entry.roman} ${entry.title} forms a dominant signature across ${positions.length} key positions (${joinedPositions}). Because this theme repeats across multiple rooms of your chart, its constructive gift of ${entry.keyword.toLowerCase()} becomes an unmistakable hallmark — and noticing its shadow loop (${entry.shadowSabotage}) yields outsized relief everywhere at once.`
        : `${entry.roman} ${entry.title} appears as a harmonic echo across ${positions.length} positions (${joinedPositions}). Habits that steady ${entry.keyword.toLowerCase()} in one sphere naturally reinforce the other.`;

    findings.push({
      arcana,
      count: positions.length,
      tier,
      positions,
      synthesis,
    });
  }

  return findings.sort((a, b) => b.count - a.count || a.arcana - b.arcana);
}

export interface HomeSummary {
  maskVsCore: QuadrantPairInsight;
  repeatingArcana: RepeatingArcanaFinding[];
  weeklyMicroPractice: string;
}

/**
 * Lightweight homepage synthesis that avoids pulling ancestral, childMatrix,
 * and workbook dossier banks into the initial `/` bundle.
 */
export function synthesizeHomeSummary(chart: MatrixChart): HomeSummary {
  const nodeA = chart.nodes.A.value;
  const nodeE = chart.nodes.E.value;
  const entryA = getArcana(nodeA);
  const entryE = getArcana(nodeE);
  const quadA = getArcanaQuadrant(nodeA);
  const quadE = getArcanaQuadrant(nodeE);

  const rawMaskCore = MASK_CORE_TENSION[quadA][quadE];
  const maskVsCore: QuadrantPairInsight = {
    headline: rawMaskCore.headline,
    body: `${rawMaskCore.body} In your specific chart, others first register ${entryA.roman} ${entryA.title} (${entryA.keyword.toLowerCase()}) at Vertex A, while your private center restores itself through ${entryE.roman} ${entryE.title} (${entryE.keyword.toLowerCase()}) at Core E.`,
    prompt: rawMaskCore.prompt,
  };

  const tail = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );

  return {
    maskVsCore,
    repeatingArcana: detectRepeatingArcana(chart),
    weeklyMicroPractice: `${entryE.weeklyMicroPractice} Paired tail step: ${tail.weeklyStep}`,
  };
}
