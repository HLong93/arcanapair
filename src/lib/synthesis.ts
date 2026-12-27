import type {
  ArcanaNumber,
  ArcanaQuadrant,
  BirthDateInput,
  ChildDossier,
  MatrixChart,
  MonographChapter,
  NodeId,
  PairDossier,
  PersonalDossier,
  QuadrantPairInsight,
  RepeatingArcanaFinding,
} from '../types/matrix';
import {
  computeExactDecimalAge,
  computePersonalYear,
  findActiveAgePoint,
  parseBirthDateIso,
} from './matrix';
import { ARCANA_DATA, ARCANA_QUADRANTS, getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import { getCompatibilityArchetype } from '../data/compatibility';
import {
  CORE_BRIDGE_SYNTHESIS,
  CORE_TAIL_SYNTHESIS,
  MASK_CORE_TENSION,
  getAncestralProgram,
  getUniversalYearBackdrop,
} from '../data/ancestral';
import {
  CHILD_EARLY_SEASON_PROMPTS,
  CHILD_MATRIX_DISCLAIMER,
  PARENT_CHILD_BRIDGE,
} from '../data/childMatrix';
import { build21DayChecklist } from '../data/workbook';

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

const PAIR_SHARED_SLOTS: ReadonlyArray<{ id: NodeId; label: string }> = [
  { id: 'A', label: 'Outer Mask (A)' },
  { id: 'B', label: 'Talent Crown (B)' },
  { id: 'C', label: 'Material Root (C)' },
  { id: 'D', label: 'Karmic Root (D)' },
  { id: 'E', label: 'Core Center (E)' },
  { id: 'F', label: 'Paternal Spiritual (F)' },
  { id: 'G', label: 'Maternal Spiritual (G)' },
  { id: 'H', label: 'Paternal Material (H)' },
  { id: 'I', label: 'Maternal Material (I)' },
  { id: 'D2', label: 'Relationship Entry (D2)' },
  { id: 'D1', label: 'Karmic Tail Middle (D1)' },
  { id: 'L', label: 'Love Node (L)' },
  { id: 'M', label: 'Bridge Hinge (M)' },
  { id: 'K', label: 'Money Node (K)' },
];

const MONTH_NAMES = [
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

function uniqueArcana(nums: ArcanaNumber[]): ArcanaNumber[] {
  return Array.from(new Set(nums));
}

function formatArcanaTag(n: ArcanaNumber): string {
  const entry = getArcana(n);
  return `${entry.roman} ${entry.title}`;
}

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

export interface PersonalSynthesisOptions {
  birthDate?: BirthDateInput;
  targetYear?: number;
  refDate?: Date;
}

export function synthesizePersonalDossier(
  chart: MatrixChart,
  options: PersonalSynthesisOptions = {}
): PersonalDossier {
  const nodeA = chart.nodes.A.value;
  const nodeD = chart.nodes.D.value;
  const nodeE = chart.nodes.E.value;
  const nodeD1 = chart.nodes.D1.value;
  const nodeD2 = chart.nodes.D2.value;
  const nodeL = chart.nodes.L.value;
  const nodeM = chart.nodes.M.value;
  const nodeK = chart.nodes.K.value;
  const nodeC2 = chart.nodes.C2.value;

  const entryA = getArcana(nodeA);
  const entryE = getArcana(nodeE);
  const entryD = getArcana(nodeD);
  const entryL = getArcana(nodeL);
  const entryM = getArcana(nodeM);
  const entryK = getArcana(nodeK);
  const entryC2 = getArcana(nodeC2);

  const quadA = getArcanaQuadrant(nodeA);
  const quadE = getArcanaQuadrant(nodeE);
  const quadD1 = getArcanaQuadrant(nodeD1);
  const quadM = getArcanaQuadrant(nodeM);

  const tail = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );

  const rawMaskCore = MASK_CORE_TENSION[quadA][quadE];
  const maskVsCore: QuadrantPairInsight = {
    headline: rawMaskCore.headline,
    body: `${rawMaskCore.body} In your specific chart, others first register ${entryA.roman} ${entryA.title} (${entryA.keyword.toLowerCase()}) at Vertex A, while your private center restores itself through ${entryE.roman} ${entryE.title} (${entryE.keyword.toLowerCase()}) at Core E.`,
    prompt: rawMaskCore.prompt,
  };

  const rawCoreTail = CORE_TAIL_SYNTHESIS[quadE][quadD1];
  const coreTailTension: QuadrantPairInsight = {
    headline: rawCoreTail.headline,
    body: `${rawCoreTail.body} Here your Core ${entryE.roman} ${entryE.title} meets Karmic Tail ${tail.key} ("${tail.title}"), where ${tail.corePattern}`,
    prompt: rawCoreTail.prompt,
  };

  const rawCoreBridge = CORE_BRIDGE_SYNTHESIS[quadE][quadM];
  const coreBridgeInsight: QuadrantPairInsight = {
    headline: rawCoreBridge.headline,
    body: `${rawCoreBridge.body} Specifically, ${entryM.roman} ${entryM.title} acts as the hinge between your Love entry (${entryL.roman} ${entryL.title}) and your Resource flow (${entryK.roman} ${entryK.title}).`,
    prompt: rawCoreBridge.prompt,
  };

  const repeatingArcana = detectRepeatingArcana(chart);

  const refDate = options.refDate ?? new Date();
  const targetYear = options.targetYear ?? refDate.getUTCFullYear();
  const effectiveBirth = options.birthDate ?? parseBirthDateIso(chart.birthDateSummary) ?? undefined;

  const exactAge = effectiveBirth ? computeExactDecimalAge(effectiveBirth, refDate) : undefined;
  const activeAgePoint =
    exactAge !== undefined ? findActiveAgePoint(chart.ageTimeline, exactAge) : undefined;

  const personalYear = computePersonalYear(chart, targetYear, effectiveBirth);
  const nextPersonalYear = computePersonalYear(chart, targetYear + 1, effectiveBirth);
  const pyEntry = getArcana(personalYear.personalYearArcana);
  const nextPyEntry = getArcana(nextPersonalYear.personalYearArcana);
  const universalBackdrop = getUniversalYearBackdrop(
    personalYear.targetYear,
    personalYear.universalYearArcana
  );

  const checklist21Day = build21DayChecklist({
    coreArcana: nodeE,
    tailKey: chart.karmicTail.key,
    bridgeM: nodeM,
    personalYearArcana: personalYear.personalYearArcana,
  });

  const weeklyMicroPractice = `${entryE.weeklyMicroPractice} Paired tail step: ${tail.weeklyStep}`;

  // Temporal resonance commentary for Chapter 9 & 10
  const temporalNotes: string[] = [];
  if (personalYear.personalYearArcana === nodeE || activeAgePoint?.arcana === nodeE) {
    temporalNotes.push(
      `Identity Reset Resonance: your current cycle directly echoes Core Center ${formatArcanaTag(nodeE)}, inviting you to strip back borrowed habits and return to your cleanest baseline.`
    );
  }
  const tailSet = new Set([nodeD2, nodeD1, nodeD]);
  if (activeAgePoint && tailSet.has(activeAgePoint.arcana)) {
    temporalNotes.push(
      `Threshold Review Window: your active 1.25-year milestone (${formatArcanaTag(activeAgePoint.arcana)}) revisits your Karmic Tail (${tail.key}), making old loops unusually visible so they can be retired consciously.`
    );
  }
  const bridgeSet = new Set([nodeL, nodeM, nodeK]);
  if (activeAgePoint && bridgeSet.has(activeAgePoint.arcana)) {
    temporalNotes.push(
      `Love & Livelihood Calibration Window: your active milestone (${formatArcanaTag(activeAgePoint.arcana)}) lights up your relational-material hinge, highlighting reciprocity and practical balance.`
    );
  }
  const pyQuad = getArcanaQuadrant(personalYear.personalYearArcana);
  if (pyQuad !== quadE) {
    temporalNotes.push(
      `Cross-Quadrant Tempo: your baseline Core E leans toward ${ARCANA_QUADRANTS[quadE].label}, while ${targetYear} introduces ${ARCANA_QUADRANTS[pyQuad].label} through ${pyEntry.roman} ${pyEntry.title}. Treating the contrast as a seasonal stretch rather than friction keeps your pacing steady.`
    );
  }
  if (temporalNotes.length === 0) {
    temporalNotes.push(
      `Harmonic Tempo: ${targetYear} resonates inside your natural ${ARCANA_QUADRANTS[quadE].label} quadrant via ${pyEntry.roman} ${pyEntry.title}, rewarding patient depth over sudden reinvention.`
    );
  }

  // Ancestral lineage synthesis for Chapter 8
  const [f0, f1, f2] = chart.ancestralTriads.paternalSpiritual;
  const [g0, g1, g2] = chart.ancestralTriads.maternalSpiritual;
  const [h0, h1, h2] = chart.ancestralTriads.paternalMaterial;
  const [i0, i1, i2] = chart.ancestralTriads.maternalMaterial;
  const patSpiritProg = getAncestralProgram(f0);
  const matSpiritProg = getAncestralProgram(g0);
  const patMatProg = getAncestralProgram(h0);
  const matMatProg = getAncestralProgram(i0);

  const [t0, t1, t2] = chart.talents;
  const talentEntries = [getArcana(t0), getArcana(t1), getArcana(t2)];
  const leftHeartEntry = getArcana(chart.nodes.leftHeart.value);
  const topHeartEntry = getArcana(chart.nodes.topHeart.value);

  const activeAgeSummary = activeAgePoint
    ? `At exact age ${exactAge?.toFixed(2)}, your vernier marker sits in the ${activeAgePoint.startAge}–${activeAgePoint.endAge} window governed by ${formatArcanaTag(activeAgePoint.arcana)} (${activeAgePoint.formula}).`
    : `Your 64-point precision ring subdivides every decade from 0 to 80 into eight 1.25-year increments derived by binary midpoint reduction.`;

  const transitionText = personalYear.transitionMonth
    ? `A 1.25-year age-ring transition crosses around ${MONTH_NAMES[personalYear.transitionMonth - 1]} ${targetYear}, shifting from ${formatArcanaTag(personalYear.ageMilestonesInYear[0].arcana)} into ${formatArcanaTag(personalYear.ageMilestonesInYear[1].arcana)}.`
    : personalYear.ageMilestonesInYear.length === 1
      ? `Throughout ${targetYear}, your age ring holds steady inside the ${personalYear.ageMilestonesInYear[0].startAge}–${personalYear.ageMilestonesInYear[0].endAge} window (${formatArcanaTag(personalYear.ageMilestonesInYear[0].arcana)}).`
      : `Enter a full birth date to overlay exact 1.25-year age-ring crossings onto your ${targetYear} calendar resonance.`;

  const chapters: MonographChapter[] = [
    {
      index: 1,
      slug: 'mask-vs-core',
      title: 'Why Others Misread You',
      subtitle: `Outer Mask ${entryA.roman} ${entryA.title} vs. Private Center ${entryE.roman} ${entryE.title}`,
      arcanaRefs: uniqueArcana([nodeA, nodeE]),
      previewLocked: false,
      teaser: maskVsCore.headline,
      sections: [
        {
          heading: maskVsCore.headline,
          body: maskVsCore.body,
          prompt: maskVsCore.prompt,
        },
        {
          heading: `First Impression at Vertex A — ${entryA.roman} ${entryA.title}`,
          body: `${entryA.essence} In everyday rooms, people often meet your ${entryA.keyword.toLowerCase()} first, before they ever discover how ${entryE.roman} ${entryE.title} actually recharges underneath.`,
          prompt: entryA.reflectionPrompt,
        },
        {
          heading: `Private Center at Core E — ${entryE.roman} ${entryE.title}`,
          body: `${entryE.upright} When strain builds, notice this signature loop early: ${entryE.shadowSabotage}`,
          prompt: entryE.reflectionPrompt,
        },
      ],
    },
    {
      index: 2,
      slug: 'core-architecture',
      title: 'Your Central Axis & Repeating Signatures',
      subtitle: `${ARCANA_QUADRANTS[quadE].label} — ${repeatingArcana.length} Recurring Echoes Detected`,
      arcanaRefs: uniqueArcana([nodeE, ...repeatingArcana.slice(0, 3).map((r) => r.arcana)]),
      previewLocked: true,
      teaser:
        repeatingArcana.length > 0
          ? `${formatArcanaTag(repeatingArcana[0].arcana)} repeats ${repeatingArcana[0].count} times across your primary geometry.`
          : `Core ${entryE.roman} ${entryE.title} anchors a wide, varied spread of distinct archetypes across your octagon.`,
      sections: [
        {
          heading: `Quadrant Temperament — ${ARCANA_QUADRANTS[quadE].label}`,
          body: `${ARCANA_QUADRANTS[quadE].subtitle}. Anchored by ${entryE.roman} ${entryE.title}, your inner compass stays clearest when daily habits honor ${entryE.keyword.toLowerCase()} without rushing into borrowed metrics.`,
        },
        {
          heading: 'Repeating Arcana Amplification',
          body:
            repeatingArcana.length > 0
              ? repeatingArcana.map((r) => r.synthesis).join(' ')
              : 'Every primary slot in this chart carries a distinct Arcana, giving you unusually broad range across contexts while asking for deliberate weekly focus so energy does not scatter.',
        },
      ],
    },
    {
      index: 3,
      slug: 'shadow-sabotage',
      title: 'Shadow Sabotage Loops & Quiet Recovery',
      subtitle: `Spotting Stress Patterns Across ${entryE.roman}, ${entryA.roman}, and ${entryD.roman}`,
      arcanaRefs: uniqueArcana([nodeE, nodeA, nodeD]),
      previewLocked: true,
      teaser: `How stress narrows ${entryE.title} and ${entryA.title} into familiar overcorrections, and the grounded habit that breaks the loop.`,
      sections: [
        {
          heading: `Core Center Loop — ${entryE.roman} ${entryE.title}`,
          body: `${entryE.shadowSabotage} Balanced anchor: ${entryE.upright}`,
          prompt: entryE.reflectionPrompt,
        },
        {
          heading: `Outer Posture & Root Tension — ${entryA.roman} and ${entryD.roman}`,
          body: `At the threshold of first impressions (${entryA.roman}): ${entryA.shadowSabotage} At your foundational Karmic Root (${entryD.roman}): ${entryD.shadowSabotage}`,
          prompt: `Try this in the next 7 days: ${entryE.weeklyMicroPractice}`,
        },
      ],
    },
    {
      index: 4,
      slug: 'karmic-tail',
      title: `The Karmic Tail (${tail.key}) — 5-Step Pattern Reset`,
      subtitle: tail.title,
      arcanaRefs: uniqueArcana([tail.inner, tail.middle, tail.outer]),
      previewLocked: true,
      teaser: `${coreTailTension.headline} — complete with a 5-step sequential reset and grounded adult affirmation.`,
      sections: [
        {
          heading: coreTailTension.headline,
          body: `${coreTailTension.body} Shadow pattern: ${tail.shadowLoop}`,
          prompt: tail.reflectionQuestion,
        },
        {
          heading: 'Five-Step Reset Sequence',
          body: tail.fiveStepReset.map((step, idx) => `${idx + 1}. ${step}`).join(' '),
          prompt: `Grounded affirmation: "${tail.affirmation}" — Week 1 experiment: ${tail.weeklyStep}`,
        },
      ],
    },
    {
      index: 5,
      slug: 'natural-talents',
      title: 'Talent Triad & Unforced Craft',
      subtitle: `${talentEntries.map((t) => `${t.roman} ${t.title}`).join(' | ')}`,
      arcanaRefs: uniqueArcana(chart.talents),
      previewLocked: true,
      teaser: `How your upper vertical triad (${t0}-${t1}-${t2}) turns natural perception into durable, visible craft.`,
      sections: [
        {
          heading: `Primary Gift — ${talentEntries[0].roman} ${talentEntries[0].title} (Vertex B)`,
          body: `${talentEntries[0].purposeTheme} ${talentEntries[0].upright}`,
        },
        {
          heading: `Practiced Depth — ${talentEntries[1].roman} (B1) & ${talentEntries[2].roman} (B2)`,
          body: `In daily execution, ${talentEntries[1].roman} ${talentEntries[1].title} lends ${talentEntries[1].keyword.toLowerCase()}, while inner anchor ${talentEntries[2].roman} ${talentEntries[2].title} steadies your output through ${talentEntries[2].keyword.toLowerCase()}.`,
          prompt: talentEntries[0].firstAction,
        },
      ],
    },
    {
      index: 6,
      slug: 'love-reciprocity',
      title: 'Love Line, Partner Needs & Emotional Safety',
      subtitle: `Love Line ${chart.loveLine.join('-')} | Heart Nodes ${leftHeartEntry.roman} & ${topHeartEntry.roman}`,
      arcanaRefs: uniqueArcana([...chart.loveLine, chart.nodes.leftHeart.value, chart.nodes.topHeart.value]),
      previewLocked: true,
      teaser: `What genuinely helps ${entryL.title} and ${entryE.title} feel emotionally met without silent scorekeeping or retreat.`,
      sections: [
        {
          heading: `What Builds Emotional Safety — ${entryL.roman} ${entryL.title}`,
          body: `${entryL.partnerNeeds} At your Core Center (${entryE.roman}): ${entryE.partnerNeeds}`,
          prompt: entryL.reflectionPrompt,
        },
        {
          heading: `Heart Resonance — ${leftHeartEntry.roman} & ${topHeartEntry.roman}`,
          body: `Your Personal Heart (${leftHeartEntry.roman} ${leftHeartEntry.title}) shapes everyday tenderness through ${leftHeartEntry.keyword.toLowerCase()}, while your Aspirational Heart (${topHeartEntry.roman} ${topHeartEntry.title}) asks partners to share ${topHeartEntry.keyword.toLowerCase()}. ${tail.relationalEcho}`,
        },
      ],
    },
    {
      index: 7,
      slug: 'money-livelihood',
      title: 'Money Channel Unlocker & Sustainable Livelihood',
      subtitle: `Money Line ${chart.moneyLine.join('-')} | Hinge ${entryM.roman} ${entryM.title}`,
      arcanaRefs: uniqueArcana(chart.moneyLine),
      previewLocked: true,
      teaser: `${coreBridgeInsight.headline} — naming the exact earning bottleneck and practical craft shift for ${entryK.title}.`,
      sections: [
        {
          heading: coreBridgeInsight.headline,
          body: coreBridgeInsight.body,
          prompt: coreBridgeInsight.prompt,
        },
        {
          heading: `Earning Bottleneck & Practical Shift — ${entryK.roman} ${entryK.title}`,
          body: `${entryK.moneyUnlocker} Material entry (${entryC2.roman} ${entryC2.title}) reinforces this through: ${entryC2.moneyUnlocker}`,
          prompt: entryK.firstAction,
        },
      ],
    },
    {
      index: 8,
      slug: 'ancestral-lineages',
      title: 'Paternal & Maternal Lineages — The 39-Node Square',
      subtitle: `Paternal [${f0}-${f1}-${f2} | ${h0}-${h1}-${h2}] & Maternal [${g0}-${g1}-${g2} | ${i0}-${i1}-${i2}]`,
      arcanaRefs: uniqueArcana([f0, f1, f2, g0, g1, g2, h0, h1, h2, i0, i1, i2]),
      previewLocked: true,
      teaser: `Inherited household rhythms, unspoken family rules, and durable strengths carried along all four ancestral triads.`,
      sections: [
        {
          heading: `Paternal Lineage Triads — ${formatArcanaTag(f0)} & ${formatArcanaTag(h0)}`,
          body: `Spiritual axis [${f0}-${f1}-${f2}]: Gift — ${patSpiritProg.paternalGift} Task — ${patSpiritProg.paternalTask} Material axis [${h0}-${h1}-${h2}]: Gift — ${patMatProg.paternalGift} Task — ${patMatProg.paternalTask}`,
        },
        {
          heading: `Maternal Lineage Triads — ${formatArcanaTag(g0)} & ${formatArcanaTag(i0)}`,
          body: `Spiritual axis [${g0}-${g1}-${g2}]: Gift — ${matSpiritProg.maternalGift} Task — ${matSpiritProg.maternalTask} Material axis [${i0}-${i1}-${i2}]: Gift — ${matMatProg.maternalGift} Task — ${matMatProg.maternalTask}`,
          prompt: chart.ancestralTriads.alternateAncestralNote.explanation,
        },
      ],
    },
    {
      index: 9,
      slug: 'precision-age-timeline',
      title: '64-Point Precision Age Ring & Active Milestone',
      subtitle: activeAgePoint
        ? `Current Window: ${activeAgePoint.startAge}–${activeAgePoint.endAge} (${formatArcanaTag(activeAgePoint.arcana)})`
        : 'Eight Decades Subdivided in 1.25-Year Increments',
      arcanaRefs: uniqueArcana(
        activeAgePoint
          ? [activeAgePoint.arcana, ...chart.ageCycles.slice(0, 3).map((c) => c.arcana)]
          : chart.ageCycles.slice(0, 4).map((c) => c.arcana)
      ),
      previewLocked: true,
      teaser: activeAgeSummary,
      sections: [
        {
          heading: 'Active Vernier Window',
          body: `${activeAgeSummary} ${temporalNotes.join(' ')}`,
          prompt: activeAgePoint ? getArcana(activeAgePoint.arcana).reflectionPrompt : entryE.reflectionPrompt,
        },
        {
          heading: 'Decade Horizon Landmarks (0–80)',
          body: chart.ageCycles
            .map((c) => `Ages ${c.startAge}–${c.endAge}: ${formatArcanaTag(c.arcana)} (${c.theme})`)
            .join(' '),
        },
      ],
    },
    {
      index: 10,
      slug: 'personal-year-cycle',
      title: `Annual Resonance — ${targetYear} & ${targetYear + 1} Personal Year`,
      subtitle: `${targetYear}: ${pyEntry.roman} ${pyEntry.title} | ${targetYear + 1}: ${nextPyEntry.roman} ${nextPyEntry.title}`,
      arcanaRefs: uniqueArcana([
        personalYear.personalYearArcana,
        personalYear.universalYearArcana,
        nextPersonalYear.personalYearArcana,
      ]),
      previewLocked: true,
      teaser: `${targetYear} carries ${pyEntry.roman} ${pyEntry.title} against the collective backdrop of ${universalBackdrop.title}.`,
      sections: [
        {
          heading: `${targetYear} Personal Year — ${pyEntry.roman} ${pyEntry.title}`,
          body: `${pyEntry.annualTheme} Collective backdrop (${universalBackdrop.title}): ${universalBackdrop.collectiveTone} Formula: ${personalYear.formula}. ${transitionText}`,
          prompt: universalBackdrop.reflectionCue,
        },
        {
          heading: `Looking Ahead to ${targetYear + 1} — ${nextPyEntry.roman} ${nextPyEntry.title}`,
          body: `${nextPyEntry.annualTheme} Formula: ${nextPersonalYear.formula}.${personalYear.alternateFormulaNote ? ` Note: ${personalYear.alternateFormulaNote}` : ''}`,
          prompt: pyEntry.weeklyMicroPractice,
        },
      ],
    },
    {
      index: 11,
      slug: 'reflection-centers',
      title: 'Purpose Horizons & Seven Symbolic Reflection Centers',
      subtitle: `Personal ${formatArcanaTag(chart.nodes.personalPurpose.value)} | Social ${formatArcanaTag(chart.nodes.socialPurpose.value)}`,
      arcanaRefs: uniqueArcana([
        chart.nodes.personalPurpose.value,
        chart.nodes.socialPurpose.value,
        chart.nodes.spiritualPurpose.value,
        chart.nodes.planetaryPurpose.value,
      ]),
      previewLocked: true,
      teaser: `Integrating personal alignment, civic contribution, and all seven traditional symbolic reflection centers (strictly non-medical).`,
      sections: [
        {
          heading: 'Four Purpose Milestones',
          body: `Personal Purpose (${formatArcanaTag(chart.nodes.personalPurpose.value)}) centers on ${getArcana(chart.nodes.personalPurpose.value).purposeTheme} Social Purpose (${formatArcanaTag(chart.nodes.socialPurpose.value)}) broadens this through ${getArcana(chart.nodes.socialPurpose.value).keyword.toLowerCase()}, culminating in Spiritual Synthesis (${formatArcanaTag(chart.nodes.spiritualPurpose.value)}) and Planetary Horizon (${formatArcanaTag(chart.nodes.planetaryPurpose.value)}).`,
        },
        {
          heading: 'Seven Symbolic Reflection Centers (Cultural Lens)',
          body: chart.chakras
            .map(
              (c) =>
                `${c.sanskrit} (${c.reflectionArea}): ${c.physicalArcana}-${c.emotionalArcana}-${c.synthesisArcana} (${getArcana(c.synthesisArcana).keyword}).`
            )
            .join(' '),
        },
      ],
    },
    {
      index: 12,
      slug: 'workbook-21-day',
      title: 'The 21-Day Self-Reflection Workbook',
      subtitle: 'Observation | Boundaries & Voice | Integration & Ritual',
      arcanaRefs: uniqueArcana([nodeE, nodeM, personalYear.personalYearArcana]),
      previewLocked: true,
      teaser: `Twenty-one daily 5-minute prompts and micro-actions calibrated specifically to ${entryE.roman}, Tail ${tail.key}, Bridge ${entryM.roman}, and Year ${pyEntry.roman}.`,
      sections: [
        {
          heading: 'Week 1 (Observation) through Week 3 (Integration & Ritual)',
          body: `This deterministic 21-day sequence moves from noticing automatic habits (Days 1–7), to testing clearer boundaries and spoken candor (Days 8–14), to cementing sustainable weekly rituals (Days 15–21).`,
          prompt: `Start today: ${weeklyMicroPractice}`,
        },
        {
          heading: 'First Three Days Preview',
          body: checklist21Day
            .slice(0, 3)
            .map((item) => `Day ${item.day} (${item.title}): ${item.microAction}`)
            .join(' '),
        },
      ],
    },
  ];

  return {
    maskVsCore,
    coreTailTension,
    coreBridgeInsight,
    repeatingArcana,
    exactAge,
    activeAgePoint,
    personalYear,
    chapters,
    checklist21Day,
    weeklyMicroPractice,
  };
}

export function synthesizePairDossier(
  chartA: MatrixChart,
  chartB: MatrixChart,
  compat: MatrixChart,
  targetYear: number = new Date().getUTCFullYear()
): PairDossier {
  const slotsMapA = new Map<ArcanaNumber, string[]>();
  const slotsMapB = new Map<ArcanaNumber, string[]>();

  for (const slot of PAIR_SHARED_SLOTS) {
    const valA = chartA.nodes[slot.id].value;
    const listA = slotsMapA.get(valA) ?? [];
    listA.push(slot.label);
    slotsMapA.set(valA, listA);

    const valB = chartB.nodes[slot.id].value;
    const listB = slotsMapB.get(valB) ?? [];
    listB.push(slot.label);
    slotsMapB.set(valB, listB);
  }

  const sharedArcana: PairDossier['sharedArcana'] = [];
  for (const [arcana, slotsA] of slotsMapA.entries()) {
    const slotsB = slotsMapB.get(arcana);
    if (slotsB && slotsB.length > 0) {
      sharedArcana.push({ arcana, slotsA, slotsB });
    }
  }
  sharedArcana.sort(
    (x, y) =>
      y.slotsA.length + y.slotsB.length - (x.slotsA.length + x.slotsB.length) ||
      x.arcana - y.arcana
  );

  const union = getCompatibilityArchetype(compat.nodes.E.value);
  const quadA = getArcanaQuadrant(chartA.nodes.E.value);
  const quadB = getArcanaQuadrant(chartB.nodes.E.value);
  const labelA = chartA.label || 'Partner A';
  const labelB = chartB.label || 'Partner B';

  const coreA = getArcana(chartA.nodes.E.value);
  const coreB = getArcana(chartB.nodes.E.value);
  const sharedCenter = getArcana(compat.nodes.E.value);
  const loveA = getArcana(chartA.nodes.L.value);
  const loveB = getArcana(chartB.nodes.L.value);
  const sharedLove = getArcana(compat.nodes.L.value);
  const moneyA = getArcana(chartA.nodes.K.value);
  const moneyB = getArcana(chartB.nodes.K.value);
  const sharedBridge = getArcana(compat.nodes.M.value);
  const sharedMoney = getArcana(compat.nodes.K.value);
  const sharedTail = describeKarmicTail(
    compat.karmicTail.inner,
    compat.karmicTail.middle,
    compat.karmicTail.outer
  );

  const pyA = computePersonalYear(chartA, targetYear);
  const pyB = computePersonalYear(chartB, targetYear);
  const pyEntryA = getArcana(pyA.personalYearArcana);
  const pyEntryB = getArcana(pyB.personalYearArcana);
  const pyQuadA = getArcanaQuadrant(pyA.personalYearArcana);
  const pyQuadB = getArcanaQuadrant(pyB.personalYearArcana);

  const sharedPaceNote =
    pyA.personalYearArcana === pyB.personalYearArcana
      ? `Synced Annual Cadence (${targetYear}): both ${labelA} and ${labelB} walk through Personal Year ${pyEntryA.roman} ${pyEntryA.title} simultaneously, amplifying shared timing and making joint rituals unusually natural.`
      : pyQuadA === pyQuadB
        ? `Parallel Quadrant Pace (${targetYear}): ${labelA} (${pyEntryA.roman} ${pyEntryA.title}) and ${labelB} (${pyEntryB.roman} ${pyEntryB.title}) both move inside ${ARCANA_QUADRANTS[pyQuadA].label}, letting you keep a harmonious weekly rhythm while pursuing distinct personal projects.`
        : `Contrasting Annual Paces (${targetYear}): ${labelA} navigates ${pyEntryA.roman} ${pyEntryA.title} (${ARCANA_QUADRANTS[pyQuadA].label}) while ${labelB} moves through ${pyEntryB.roman} ${pyEntryB.title} (${ARCANA_QUADRANTS[pyQuadB].label}). Naming your differing seasonal energy early prevents mistaking different tempos for distance.`;

  const sharedArcanaSummary =
    sharedArcana.length > 0
      ? `You share ${sharedArcana.length} overlapping Arcana across your primary slots — led by ${formatArcanaTag(sharedArcana[0].arcana)} (${labelA}: ${sharedArcana[0].slotsA.join(', ')} | ${labelB}: ${sharedArcana[0].slotsB.join(', ')}).`
      : `Your primary slots contain zero exact numeric overlaps, meaning you bring genuinely distinct perspectives to almost every room you enter together.`;

  const quadrantInterplay =
    quadA === quadB
      ? `Both cores reside in ${ARCANA_QUADRANTS[quadA].label} (${coreA.roman} & ${coreB.roman}), creating fast intuitive recognition alongside a shared blind spot whenever both double down on the same reflex.`
      : `${labelA}'s ${ARCANA_QUADRANTS[quadA].label} center (${coreA.roman} ${coreA.title}) complements ${labelB}'s ${ARCANA_QUADRANTS[quadB].label} center (${coreB.roman} ${coreB.title}), turning contrast into durable balance when pacing is named aloud.`;

  const chapters: PairDossier['chapters'] = [
    {
      index: 1,
      title: 'Why Your Orbits Intersect',
      subtitle: `Shared Center ${sharedCenter.roman} ${sharedCenter.title} — ${union.unionTitle}`,
      body: `${union.whyYouMet} ${quadrantInterplay} ${sharedArcanaSummary}`,
      scriptOrPrompt: union.reflectionQuestion,
    },
    {
      index: 2,
      title: 'Emotional Safety & Attachment Cue',
      subtitle: `Love Nodes ${loveA.roman} × ${loveB.roman} -> Shared ${sharedLove.roman} ${sharedLove.title}`,
      body: `${union.emotionalSafety} ${labelA} feels met through ${loveA.partnerNeeds} ${labelB} steadies through ${loveB.partnerNeeds}`,
      scriptOrPrompt: union.communicationCue,
    },
    {
      index: 3,
      title: 'Shared Money & Home Rhythm',
      subtitle: `Resource Flow ${moneyA.roman} × ${moneyB.roman} -> Shared Bridge ${sharedBridge.roman} & Money ${sharedMoney.roman}`,
      body: `${union.sharedMoneyRhythm} Together your shared hinge (${sharedBridge.roman} ${sharedBridge.title}) asks you to translate practical plans through ${sharedMoney.keyword.toLowerCase()}. ${union.sharedMoneyStyle}`,
      scriptOrPrompt: `Shared money check-in: compare one expense that feels like quiet freedom to ${labelA} with one that feels like reliable safety to ${labelB}.`,
    },
    {
      index: 4,
      title: 'When Conflict Loops — Verbatim Repair Script',
      subtitle: `Shared Karmic Tail ${compat.karmicTail.key} — ${sharedTail.title}`,
      body: `${union.friction} Under pressure, your merged tail (${sharedTail.key}) highlights this shared tension: ${sharedTail.shadowLoop}`,
      scriptOrPrompt: union.conflictRepairScript,
    },
    {
      index: 5,
      title: `Shared ${targetYear} Pace & Long-Term Horizon`,
      subtitle: `${labelA}: ${pyEntryA.roman} | ${labelB}: ${pyEntryB.roman} — Multi-Year Arc`,
      body: `${sharedPaceNote} Long-term horizon: ${union.longTermHorizon}`,
      scriptOrPrompt: `Weekly 10-Minute Ritual: ${union.tenMinuteRitual}`,
    },
  ];

  return {
    sharedArcana,
    chapters,
    tenMinuteRitual: union.tenMinuteRitual,
    sharedPaceNote,
  };
}

export interface ChildSynthesisOptions {
  birthDate?: BirthDateInput;
  parentChart?: MatrixChart | null;
}

export function synthesizeChildDossier(
  childChart: MatrixChart,
  options: ChildSynthesisOptions = {}
): ChildDossier {
  const coreNum = childChart.nodes.E.value;
  const socialNum = childChart.nodes.A.value;
  const coreEntry = getArcana(coreNum);
  const socialEntry = getArcana(socialNum);
  const tail = describeKarmicTail(
    childChart.karmicTail.inner,
    childChart.karmicTail.middle,
    childChart.karmicTail.outer
  );

  const naturalTalents = childChart.talents.map((num) => {
    const entry = getArcana(num);
    return {
      arcana: num,
      title: `${entry.roman} ${entry.title}`,
      lens: entry.childGiftLens,
    };
  });

  const earlySeasons = childChart.ageTimeline.slice(0, 16).map((point, idx) => {
    const entry = getArcana(point.arcana);
    const basePrompt =
      CHILD_EARLY_SEASON_PROMPTS[idx] ??
      `Notice how curiosity, play, and gentle independence unfold during ages ${point.startAge}–${point.endAge}.`;
    return {
      startAge: point.startAge,
      endAge: point.endAge,
      arcana: point.arcana,
      prompt: `${basePrompt} (${entry.roman} ${entry.title}: ${entry.childGiftLens})`,
    };
  });

  let parentBridge: QuadrantPairInsight | undefined;
  if (options.parentChart) {
    const parentCore = options.parentChart.nodes.E.value;
    const parentEntry = getArcana(parentCore);
    const parentQuad = getArcanaQuadrant(parentCore);
    const childQuad = getArcanaQuadrant(coreNum);
    const baseBridge = PARENT_CHILD_BRIDGE[parentQuad][childQuad];
    parentBridge = {
      headline: baseBridge.headline,
      body: `${baseBridge.body} Specifically, your ${parentEntry.roman} ${parentEntry.title} household steadiness meets your child's ${coreEntry.roman} ${coreEntry.title} curiosity. Care cue: ${coreEntry.childCareCue}`,
      prompt: baseBridge.prompt,
    };
  }

  return {
    disclaimer: CHILD_MATRIX_DISCLAIMER,
    temperament: {
      arcana: coreNum,
      gift: coreEntry.childGiftLens,
      careCue: coreEntry.childCareCue,
    },
    naturalTalents,
    socialTone: {
      arcana: socialNum,
      lens: `${socialEntry.childGiftLens} ${socialEntry.childCareCue}`,
    },
    calmGrowthCue: {
      tailKey: childChart.karmicTail.key,
      title: tail.title,
      gentleGuide: `${tail.growthInvitation} Parent reflection cue: ${coreEntry.childCareCue}`,
    },
    earlySeasons,
    parentBridge,
  };
}

export { ARCANA_DATA };
