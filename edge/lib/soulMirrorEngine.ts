import type { ArcanaNumber, MatrixChart } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { getCompatibilityArchetype } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { computePersonalYear, reduce22 } from './matrix';

export type SoulMirrorLens = 'romantic' | 'long_term' | 'new_spark' | 'creative';

export interface SoulMirrorLensMeta {
  id: SoulMirrorLens;
  label: string;
  shortLabel: string;
  tagline: string;
  openingFrame: string;
  frictionAngle: string;
  ritualContext: string;
}

export const SOUL_MIRROR_LENSES: readonly SoulMirrorLensMeta[] = [
  {
    id: 'romantic',
    label: 'Romantic Bond',
    shortLabel: 'Romantic',
    tagline: 'Tenderness, emotional safety, and candor when feelings rise',
    openingFrame: 'in close romantic devotion',
    frictionAngle: 'when unspoken tenderness turns into quiet self-protection',
    ritualContext: 'an unhurried evening conversation after dinner',
  },
  {
    id: 'long_term',
    label: 'Long-Term Home',
    shortLabel: 'Long-Term',
    tagline: 'Shared household weight, invisible ledgers, and staying warm inside routine',
    openingFrame: 'across the daily choreography of a shared home',
    frictionAngle: 'when ordinary errands and invisible household weight start feeling uneven',
    ritualContext: 'a Sunday kitchen-table reset before the week begins',
  },
  {
    id: 'new_spark',
    label: 'New Spark',
    shortLabel: 'New Spark',
    tagline: 'Pacing magnetic chemistry, reading early cues, and building unforced trust',
    openingFrame: 'during the electric early season of getting to know each other',
    frictionAngle: 'when early fascination runs faster than plain spoken expectations',
    ritualContext: 'a low-pressure walk or late coffee with phones tucked away',
  },
  {
    id: 'creative',
    label: 'Creative Partners',
    shortLabel: 'Creative',
    tagline: 'Shared authorship, money clarity, and protecting warmth inside big plans',
    openingFrame: 'when two distinct minds build projects, finances, and a shared future',
    frictionAngle: 'when differing work tempos quietly masquerade as mismatched commitment',
    ritualContext: 'a ten-minute notebook check-in with zero critique allowed',
  },
] as const;

export interface PartnerArcanaVector {
  a: ArcanaNumber;
  b: ArcanaNumber;
  c: ArcanaNumber;
  d: ArcanaNumber;
  e: ArcanaNumber;
  l: ArcanaNumber;
  m: ArcanaNumber;
  k: ArcanaNumber;
  tailKey: string;
  personalYear: ArcanaNumber;
}

export interface SharedArcanaVector {
  e: ArcanaNumber;
  l: ArcanaNumber;
  m: ArcanaNumber;
  k: ArcanaNumber;
  tailKey: string;
  directCenterSum: ArcanaNumber;
  sharedArcanaNumbers: ArcanaNumber[];
  targetYear: 2026 | 2027;
}

export interface SoulMirrorInput {
  lens: SoulMirrorLens;
  partnerA: PartnerArcanaVector;
  partnerB: PartnerArcanaVector;
  shared: SharedArcanaVector;
}

export interface SoulMirrorChapter {
  index: 1 | 2 | 3 | 4 | 5;
  folioRoman: 'I' | 'II' | 'III' | 'IV' | 'V';
  slug: 'emotional-mirror' | 'attachment-dance' | 'two-voice-repair' | 'home-money-bridge' | 'shared-season-ritual';
  title: string;
  subtitle: string;
  arcanaRibbon: string;
  body: string;
  partnerAVoice?: string;
  partnerBVoice?: string;
  dinnerPrompt: string;
}

export interface SoulMirrorDossier {
  meta: {
    engine: 'deterministic-atelier' | 'llm-atelier';
    model: string;
    lens: SoulMirrorLens;
    lensLabel: string;
    ruleVersion: '1.1';
    generatedAt: string;
    privacyAttestation: string;
  };
  headline: string;
  subhead: string;
  emotionalMirror: string;
  unspokenQuestion: string;
  signatureTokens: string[];
  chapters: [
    SoulMirrorChapter,
    SoulMirrorChapter,
    SoulMirrorChapter,
    SoulMirrorChapter,
    SoulMirrorChapter,
  ];
  closingNote: string;
}

interface ArcanaVoiceProfile {
  emblem: string;
  innerHunger: string;
  protectiveHabit: string;
  softeningCue: string;
  repairOpener: string;
  moneyVoice: string;
}

const ARCANA_VOICE_PROFILES: Record<ArcanaNumber, ArcanaVoiceProfile> = {
  1: {
    emblem: 'the workbench lamp',
    innerHunger: 'being met as an active co-author whose early sparks are welcomed before they are polished',
    protectiveHabit: 'quietly taking over the whole plan alone rather than risking a clumsy first draft in front of someone who matters',
    softeningCue: 'hearing genuine curiosity about an unfinished idea without instant editing or correction',
    repairOpener: 'I caught myself trying to fix this alone so neither of us would feel slowed down — can I hear your side before I sketch the next step?',
    moneyVoice: 'prefers direct agency, visible craft, and clear individual budgets beside one transparent shared project fund',
  },
  2: {
    emblem: 'still water under moonlight',
    innerHunger: 'having unspoken nuances noticed gently without being pressured for a verdict before the room settles',
    protectiveHabit: 'folding inward behind calm politeness while silently filing away a private conclusion',
    softeningCue: 'being offered an unhurried pause and a quiet question that proves their subtlety is safe in the open',
    repairOpener: 'I grew quiet because I needed a moment to sort what I felt, not because I am closing a door — can we talk slowly after dinner?',
    moneyVoice: 'favors calm written visibility, unhurried pauses before large spending, and an untouched safety margin',
  },
  3: {
    emblem: 'a lit hearth table',
    innerHunger: 'feeling cherished through tangible warmth rather than always carrying the quiet role of host',
    protectiveHabit: 'over-tending small domestic details while quietly hoping someone notices they are tired too',
    softeningCue: 'having someone take over a meal, errand, or room detail unasked so they can simply exhale and receive',
    repairOpener: 'I started hovering over the details because I felt stretched thin myself — I would rather sit beside you for ten minutes than manage tonight.',
    moneyVoice: 'honors tactile quality, generous hospitality, and a joyful home budget paired with automatic quiet savings',
  },
  4: {
    emblem: 'cut foundation stone',
    innerHunger: 'knowing that promises keep their weight and that tenderness does not require carrying every burden solo',
    protectiveHabit: 'routing vulnerable feelings straight into schedules, rules, or crisp executive problem-solving',
    softeningCue: 'being appreciated for steady follow-through and gently invited to put the checklist down for an evening',
    repairOpener: 'I jumped straight into logistics because I wanted to protect us — let me pause the plan and hear how this moment actually feels to you.',
    moneyVoice: 'trusts written agreements, unambiguous bill ownership, and scheduled calm monthly reviews with a small unplanned fun pocket',
  },
  5: {
    emblem: 'the open library desk',
    innerHunger: 'sharing honest intellectual respect and building household traditions that belong uniquely to the two of you',
    protectiveHabit: 'slipping into an unintended lecturing tone whenever core principles or family habits collide',
    softeningCue: 'being met with genuine curiosity about why a value matters rather than a courtroom rebuttal',
    repairOpener: 'I can hear myself starting to explain the rule instead of listening to your story — help me see why this way feels right to you.',
    moneyVoice: 'aligns spending with ethical clarity, shared learning, and open transparent bookkeeping',
  },
  6: {
    emblem: 'two ribbons tied in daylight',
    innerHunger: 'being chosen wholeheartedly with visible affection and the freedom to voice honest preferences safely',
    protectiveHabit: 'smoothing over small hesitations with agreeable warmth until quiet ambivalence builds underneath',
    softeningCue: 'discovering that speaking a plain preference deepens closeness instead of disturbing the harmony',
    repairOpener: 'I almost gave the agreeable answer so I would not disappoint you, and I care about us too much not to tell you what I really hope for.',
    moneyVoice: 'balances thoughtful aesthetic enjoyment and memorable outings with an open monthly enjoyment cap',
  },
  7: {
    emblem: 'the compass and reins',
    innerHunger: 'moving toward a meaningful horizon beside an equal navigator rather than feeling stalled by unspoken doubt',
    protectiveHabit: 'accelerating into action or pushing past an emotional bump before both people have caught their breath',
    softeningCue: 'having their ambition celebrated while a partner calmly names the pace that keeps both seats steady',
    repairOpener: 'I moved too fast and treated this like an obstacle to clear — let me slow the wheels down and check where you actually are.',
    moneyVoice: 'thrives on clear milestone targets, decisive savings sprints, and naming who steers each financial push',
  },
  8: {
    emblem: 'balanced brass scales',
    innerHunger: 'living inside clean reciprocity where agreements match actions and nobody keeps a secret resentment ledger',
    protectiveHabit: 'tallying small imbalances silently until a crisp fairness audit arrives all at once',
    softeningCue: 'direct accountability paired with warmth — an honest "you are right, let us rebalance this" without defensiveness',
    repairOpener: 'I started keeping quiet score in my head instead of asking cleanly — here is what would make this week feel fair and light for both of us.',
    moneyVoice: 'values proportional fairness, clean written split rules, and zero vague promises about recurring costs',
  },
  9: {
    emblem: 'the shaded brass lantern',
    innerHunger: 'keeping a sacred pocket of unhurried solitude while knowing closeness waits warmly when they return',
    protectiveHabit: 'retreating behind thoughtful self-sufficiency when emotional noise gets crowded',
    softeningCue: 'a partner who treats quiet decompression as love-preserving rest rather than rejection',
    repairOpener: 'When I step back for an hour, I am clearing space to meet you cleanly, not pulling away — give me until eight and I am fully yours.',
    moneyVoice: 'prefers understated durability, minimal clutter, and unhurried deliberate purchases over status display',
  },
  10: {
    emblem: 'the turning astrolabe wheel',
    innerHunger: 'riding changing seasons with a companion who can pivot lightly without mistaking motion for instability',
    protectiveHabit: 'treating restlessness or a sudden shift of plans as an escape hatch when routine grows heavy',
    softeningCue: 'anchoring spontaneous delight inside one dependable weekly ritual that never feels like a cage',
    repairOpener: 'I got restless and tried to spin the week into something new instead of sitting with the tension — let us pause and choose our next turn together.',
    moneyVoice: 'benefits from automating baseline reserves during high-tide months so shifting rhythms never create anxiety',
  },
  11: {
    emblem: 'the steady open palm',
    innerHunger: 'meeting a partner strong enough to welcome their full intensity without flinching or demanding they shrink',
    protectiveHabit: 'absorbing too much pressure in silence until fierce exhaustion spills out sideways',
    softeningCue: 'unruffled physical warmth and a calm presence that invites them to set the armor down',
    repairOpener: 'I tried to shoulder more than I had energy for and my tone turned sharp — I do not need to win this, I just need to exhale with you.',
    moneyVoice: 'builds steady resilience through disciplined reserves, honest pacing, and refusing burnout-driven overwork',
  },
  12: {
    emblem: 'the inverted horizon glass',
    innerHunger: 'having their tender empathy reciprocated instead of quietly disappearing into everyone else’s needs',
    protectiveHabit: 'saying yes out of devotion until silent self-erasure turns into sudden numbness',
    softeningCue: 'being asked specifically what they want first — and seeing their preference actually change the plan',
    repairOpener: 'I let myself go along with the plan before checking my own energy — I want to reset honestly so I can be present without resentment.',
    moneyVoice: 'stays healthiest with firm generosity limits, clear invoicing of time, and guarding against rescuing habits',
  },
  13: {
    emblem: 'the pruned winter branch',
    innerHunger: 'being allowed to evolve honestly beside a partner who prefers clean truth over polite nostalgia',
    protectiveHabit: 'wanting to sweep the whole table clean in one drastic stroke the moment an old habit feels stale',
    softeningCue: 'naming what is ending and what is staying side by side so renewal feels shared rather than abrupt',
    repairOpener: 'My instinct was to declare this whole pattern broken — what I really mean is that one habit no longer fits us and I want to rebuild it with you.',
    moneyVoice: 'excels at pruning dead subscriptions, simplifying obligations, and directing cash toward genuine next chapters',
  },
  14: {
    emblem: 'two vessels pouring in proportion',
    innerHunger: 'an unhurried cadence where contrast blends gently rather than forcing abrupt extremes',
    protectiveHabit: 'diluting sharp truth into overly diplomatic phrasing to keep the temperature lukewarm',
    softeningCue: 'calm, unhurried candor that trusts the relationship can hold strong flavor without shattering',
    repairOpener: 'I have been keeping my words extra mild to avoid rocking the boat, and I trust us enough to say clearly what I need here.',
    moneyVoice: 'flourishes through measured allocation, steady compounding, and balanced harmony between saving and daily ease',
  },
  15: {
    emblem: 'the gilded mirror flame',
    innerHunger: 'unflinching honesty, vivid magnetic presence, and permission to name desire and ambition without shame',
    protectiveHabit: 'testing loyalty through intensity or subtle control whenever vulnerability feels too exposed',
    softeningCue: 'playful, unashamed candor that meets passion with sturdy boundaries instead of moralizing',
    repairOpener: 'I pushed for an intense reaction because I felt exposed — let me drop the test and ask plainly for the reassurance I actually want.',
    moneyVoice: 'channels bold ambition cleanly when paired with written guardrails against impulse splurges or power games',
  },
  16: {
    emblem: 'open sky after lightning',
    innerHunger: 'living in an honest room where small cracks are named early so nothing false ever has to collapse',
    protectiveHabit: 'delivering blunt, roof-shaking truth all at once after tolerating unspoken strain too long',
    softeningCue: 'a partner who welcomes candid reality checks early and never hides behind brittle appearances',
    repairOpener: 'That came out sharper than I meant because I held it in too long — I want to clear the air cleanly without tearing down what we love.',
    moneyVoice: 'protects peace through sturdy emergency buffers, zero hidden debt, and candid early conversations about risk',
  },
  17: {
    emblem: 'clear starlight over water',
    innerHunger: 'keeping a shared sense of quiet wonder and creative hope alive even across ordinary Tuesdays',
    protectiveHabit: 'drifting into an idealized horizon when grounded domestic friction asks for messy presence',
    softeningCue: 'pairing dreamy encouragement with one concrete small step done side by side',
    repairOpener: 'I drifted into the big picture so I would not have to sit in this awkward moment — let me stay right here and work through the practical detail with you.',
    moneyVoice: 'shines when visionary craft is paired with simple recurring systems that keep bills effortless in the background',
  },
  18: {
    emblem: 'the silver tidal path',
    innerHunger: 'having subtle intuition and tender midnight fears met with steady daylight reassurance rather than dismissal',
    protectiveHabit: 'spinning vivid private stories in the dark from a brief text or a tired sigh',
    softeningCue: 'simple, unmistakable factual clarity delivered warmly before imagination fills in the blanks',
    repairOpener: 'My mind started writing a quiet story about that silence — can you give me the plain version of where your head is tonight?',
    moneyVoice: 'calms down dramatically when cash flow is visible on one simple page instead of left to vague intuition',
  },
  19: {
    emblem: 'warm noon brass',
    innerHunger: 'generous visible joy, wholehearted celebration of each other’s light, and room for two bright voices',
    protectiveHabit: 'performing cheerful brightness even when quietly stung, or assuming the warmest tone should always lead',
    softeningCue: 'having both their radiance and their unpolished tired moments welcomed equally',
    repairOpener: 'I kept trying to brighten the room instead of admitting that moment hurt — can we drop the cheerful mask and talk plainly for five minutes?',
    moneyVoice: 'enjoys generous shared experiences best when joyful spending sits cleanly inside pre-funded reserves',
  },
  20: {
    emblem: 'the resonant bronze bell',
    innerHunger: 'breaking inherited family scripts together so the two of you live by chosen truth rather than echo',
    protectiveHabit: 'replaying old grievances like a courtroom archive whenever a new misunderstanding echoes a past hurt',
    softeningCue: 'distinguishing today’s partner from yesterday’s family script and choosing one clean reset together',
    repairOpener: 'I realized this stung twice as hard because it echoed an old story from before us — let us talk strictly about tonight, not the archive.',
    moneyVoice: 'heals inherited money anxieties by writing your own shared household rules instead of copying either family default',
  },
  21: {
    emblem: 'the laurel meridian ring',
    innerHunger: 'wide horizons, cultural curiosity, and completing meaningful chapters together without feeling boxed in',
    protectiveHabit: 'floating gracefully above small unfinished loose ends to keep the grand panorama intact',
    softeningCue: 'grounding expansive dreams inside one cozy, dependable weekly ritual that feels like home anywhere',
    repairOpener: 'I zoomed out to the wide view before we finished closing this small loop — let us settle this one concrete thing first so we both feel free.',
    moneyVoice: 'aligns naturally with travel, cross-border curiosity, and clean systems that fund spacious living',
  },
  22: {
    emblem: 'the unlatched garden gate',
    innerHunger: 'unforced lightness, room to improvise, and knowing devotion never turns into surveillance or a cage',
    protectiveHabit: 'joking past a tender moment or stepping sideways the instant an expectation feels too heavy',
    softeningCue: 'playful lightness paired with one simple, zero-drama commitment that proves freedom and loyalty coexist',
    repairOpener: 'I tried to laugh past this because it felt heavy — I am staying right here, and I want to choose a simple agreement that still lets us breathe.',
    moneyVoice: 'works best with dead-simple automated essentials so daily spending stays spontaneous without surprises',
  },
};

const FORBIDDEN_PII_KEY =
  /birth|dob|date_of_birth|dateofbirth|year_of_birth|birthyear|birthmonth|birthday|partner_?name|partner_?dob|full_?name|first_?name|last_?name|email|phone|^name$|^day$|^month$|^year$/i;

const TAIL_KEY_RE = /^(?:[1-9]|1\d|2[0-2])-(?:[1-9]|1\d|2[0-2])-(?:[1-9]|1\d|2[0-2])$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Recursively strips any raw birth-date, personal-name, or contact PII fields
 * so only derived Rule v1.1 Arcana integers (1..22) ever enter synthesis or LLM prompts.
 */
export function stripSoulMirrorPii(input: unknown): Record<string, unknown> {
  if (!isRecord(input)) return {};
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (FORBIDDEN_PII_KEY.test(key)) continue;
    if (isRecord(value)) {
      cleaned[key] = stripSoulMirrorPii(value);
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map((item) => (isRecord(item) ? stripSoulMirrorPii(item) : item));
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function parseArcanaInt(value: unknown): ArcanaNumber | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) return null;
  if (value < 1 || value > 22) return null;
  return value as ArcanaNumber;
}

function parsePartnerVector(raw: unknown): PartnerArcanaVector | null {
  if (!isRecord(raw)) return null;
  const a = parseArcanaInt(raw.a);
  const b = parseArcanaInt(raw.b);
  const c = parseArcanaInt(raw.c);
  const d = parseArcanaInt(raw.d);
  const e = parseArcanaInt(raw.e);
  const l = parseArcanaInt(raw.l);
  const m = parseArcanaInt(raw.m);
  const k = parseArcanaInt(raw.k);
  const personalYear = parseArcanaInt(raw.personalYear);
  const tailKey = typeof raw.tailKey === 'string' && TAIL_KEY_RE.test(raw.tailKey.trim())
    ? raw.tailKey.trim()
    : null;
  if (!a || !b || !c || !d || !e || !l || !m || !k || !personalYear || !tailKey) {
    return null;
  }
  return { a, b, c, d, e, l, m, k, tailKey, personalYear };
}

function parseSharedVector(raw: unknown): SharedArcanaVector | null {
  if (!isRecord(raw)) return null;
  const e = parseArcanaInt(raw.e);
  const l = parseArcanaInt(raw.l);
  const m = parseArcanaInt(raw.m);
  const k = parseArcanaInt(raw.k);
  const directCenterSum = parseArcanaInt(raw.directCenterSum);
  const tailKey = typeof raw.tailKey === 'string' && TAIL_KEY_RE.test(raw.tailKey.trim())
    ? raw.tailKey.trim()
    : null;
  const targetYear = raw.targetYear === 2027 ? 2027 : raw.targetYear === 2026 ? 2026 : null;
  if (!e || !l || !m || !k || !directCenterSum || !tailKey || !targetYear) {
    return null;
  }
  const sharedArcanaNumbers: ArcanaNumber[] = [];
  if (Array.isArray(raw.sharedArcanaNumbers)) {
    const seen = new Set<number>();
    for (const item of raw.sharedArcanaNumbers) {
      const n = parseArcanaInt(item);
      if (n && !seen.has(n)) {
        seen.add(n);
        sharedArcanaNumbers.push(n);
        if (sharedArcanaNumbers.length >= 8) break;
      }
    }
  }
  return { e, l, m, k, tailKey, directCenterSum, sharedArcanaNumbers, targetYear };
}

export function sanitizeSoulMirrorRequest(input: unknown): SoulMirrorInput | null {
  const stripped = stripSoulMirrorPii(input);
  const rawLens = stripped.lens;
  const lens: SoulMirrorLens =
    rawLens === 'long_term' || rawLens === 'new_spark' || rawLens === 'creative'
      ? rawLens
      : 'romantic';
  const partnerA = parsePartnerVector(stripped.partnerA);
  const partnerB = parsePartnerVector(stripped.partnerB);
  const shared = parseSharedVector(stripped.shared);
  if (!partnerA || !partnerB || !shared) return null;
  return { lens, partnerA, partnerB, shared };
}

/**
 * Extracts a strictly zero-PII SoulMirrorInput from locally computed Rule v1.1 charts.
 * Zero birth dates, years of birth, or personal names are included.
 */
export function buildSoulMirrorInputFromCharts(
  chartA: MatrixChart,
  chartB: MatrixChart,
  compatChart: MatrixChart,
  sharedArcanaNumbers: ArcanaNumber[],
  lens: SoulMirrorLens,
  targetYear: 2026 | 2027,
): SoulMirrorInput {
  const pyA = computePersonalYear(chartA, targetYear).personalYearArcana;
  const pyB = computePersonalYear(chartB, targetYear).personalYearArcana;
  const directCenterSum = reduce22(chartA.nodes.E.value + chartB.nodes.E.value);

  return {
    lens,
    partnerA: {
      a: chartA.nodes.A.value,
      b: chartA.nodes.B.value,
      c: chartA.nodes.C.value,
      d: chartA.nodes.D.value,
      e: chartA.nodes.E.value,
      l: chartA.nodes.L.value,
      m: chartA.nodes.M.value,
      k: chartA.nodes.K.value,
      tailKey: chartA.karmicTail.key,
      personalYear: pyA,
    },
    partnerB: {
      a: chartB.nodes.A.value,
      b: chartB.nodes.B.value,
      c: chartB.nodes.C.value,
      d: chartB.nodes.D.value,
      e: chartB.nodes.E.value,
      l: chartB.nodes.L.value,
      m: chartB.nodes.M.value,
      k: chartB.nodes.K.value,
      tailKey: chartB.karmicTail.key,
      personalYear: pyB,
    },
    shared: {
      e: compatChart.nodes.E.value,
      l: compatChart.nodes.L.value,
      m: compatChart.nodes.M.value,
      k: compatChart.nodes.K.value,
      tailKey: compatChart.karmicTail.key,
      directCenterSum,
      sharedArcanaNumbers: Array.from(new Set(sharedArcanaNumbers)).slice(0, 6),
      targetYear,
    },
  };
}

function getLensMeta(lens: SoulMirrorLens): SoulMirrorLensMeta {
  return SOUL_MIRROR_LENSES.find((item) => item.id === lens) ?? SOUL_MIRROR_LENSES[0];
}

function parseTailNumbers(tailKey: string): [ArcanaNumber, ArcanaNumber, ArcanaNumber] {
  const parts = tailKey.split('-').map(Number) as [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  return parts;
}

function arcTag(n: ArcanaNumber): string {
  const entry = getArcana(n);
  return `${entry.roman} ${entry.title}`;
}

export interface EmotionalMirrorPreview {
  headline: string;
  subhead: string;
  paragraph: string;
  unspokenQuestion: string;
  signatureTokens: string[];
  lensLabel: string;
}

/**
 * Generates the signature free 1-paragraph "Emotional Mirror" preview instantaneously
 * from pure Rule v1.1 Arcana integers (zero birth dates or names).
 */
export function composeEmotionalMirrorPreview(input: SoulMirrorInput): EmotionalMirrorPreview {
  const lensMeta = getLensMeta(input.lens);
  const { partnerA, partnerB, shared } = input;

  const maskA = getArcana(partnerA.a);
  const coreA = getArcana(partnerA.e);
  const maskB = getArcana(partnerB.a);
  const coreB = getArcana(partnerB.e);
  const sharedCore = getArcana(shared.e);
  const directSumEntry = getArcana(shared.directCenterSum);
  const union = getCompatibilityArchetype(shared.e);

  const voiceA = ARCANA_VOICE_PROFILES[partnerA.e];
  const voiceB = ARCANA_VOICE_PROFILES[partnerB.e];
  const loveVoiceA = ARCANA_VOICE_PROFILES[partnerA.l];
  const loveVoiceB = ARCANA_VOICE_PROFILES[partnerB.l];
  const [tInner, tMid, tOuter] = parseTailNumbers(shared.tailKey);
  const sharedTail = describeKarmicTail(tInner, tMid, tOuter);

  const centerShiftClause =
    shared.e !== shared.directCenterSum
      ? `On the surface, your two personal centers add toward ${directSumEntry.roman} ${directSumEntry.title} (${directSumEntry.keyword.toLowerCase()}), yet once your four outer corners actually live side by side, the room settles into ${sharedCore.roman} ${sharedCore.title} — ${union.unionTitle}.`
      : `Both your outer geometry and your direct centers converge cleanly on ${sharedCore.roman} ${sharedCore.title} — ${union.unionTitle}, giving the bond an unmistakable gravity from the first conversation.`;

  const maskContrastA =
    partnerA.a !== partnerA.e
      ? `leads with ${maskA.roman} ${maskA.title} (${maskA.keyword.toLowerCase()}) while privately aching for ${coreA.roman} ${coreA.title}: ${voiceA.innerHunger}`
      : `shows up consistently through ${coreA.roman} ${coreA.title}, carrying an unguarded longing for ${voiceA.innerHunger}`;

  const maskContrastB =
    partnerB.a !== partnerB.e
      ? `greets the world through ${maskB.roman} ${maskB.title} (${maskB.keyword.toLowerCase()}) while restoring inside ${coreB.roman} ${coreB.title}: ${voiceB.innerHunger}`
      : `holds a steady ${coreB.roman} ${coreB.title} center that quietly hungers for ${voiceB.innerHunger}`;

  const paragraph = [
    `Look closely at what happens ${lensMeta.openingFrame}: Partner A ${maskContrastA}, while Partner B ${maskContrastB}.`,
    centerShiftClause,
    `The quiet knot between you appears ${lensMeta.frictionAngle} — along your shared Karmic Tail ${shared.tailKey} (${sharedTail.title}), Partner A’s instinct is ${loveVoiceA.protectiveHabit}, while Partner B answers by ${loveVoiceB.protectiveHabit}.`,
    `Neither of you is asking for perfection; the whole atmosphere softens the moment one person names that reflex aloud before silence turns it into a verdict.`,
  ].join(' ');

  const unspokenQuestion =
    input.lens === 'long_term'
      ? `Which invisible piece of daily weight has one of us been carrying quietly so the other would not feel pressured — and how could we divide it cleanly this week?`
      : input.lens === 'new_spark'
        ? `What small boundary or pace cue would help both of us stay open and curious without guessing what the other person means by a pause?`
        : input.lens === 'creative'
          ? `Where are we confusing different working tempos (${coreA.roman} vs ${coreB.roman}) with different levels of care for what we are building together?`
          : union.reflectionQuestion;

  const signatureTokens = [
    `A: ${coreA.roman} (${partnerA.e})`,
    `B: ${coreB.roman} (${partnerB.e})`,
    `Shared E: ${sharedCore.roman} (${shared.e})`,
    `Tail: ${shared.tailKey}`,
    `Bridge: ${getArcana(shared.m).roman} (${shared.m})`,
  ];

  return {
    headline: `${union.unionTitle} — ${lensMeta.label} Mirror`,
    subhead: `Weaving Partner A (${coreA.roman}) and Partner B (${coreB.roman}) through Shared Center ${sharedCore.roman} and Tail ${shared.tailKey}`,
    paragraph,
    unspokenQuestion,
    signatureTokens,
    lensLabel: lensMeta.label,
  };
}

function lowerFirst(sentence: string): string {
  const trimmed = sentence.trim();
  if (!trimmed) return trimmed;
  // Preserve Roman numerals or proper nouns like "Partner A"
  if (/^(?:Partner\s+[AB]|I\b|II\b|III\b|IV\b|V\b|VI\b|VII\b|VIII\b|IX\b|X\b|XI\b|XII\b|XIII\b|XIV\b|XV\b|XVI\b|XVII\b|XVIII\b|XIX\b|XX\b|XXI\b|XXII\b)/.test(trimmed)) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

/**
 * Generates the complete 5-chapter structured Soul-Mirror Deep-Dive Dossier
 * deterministically from pure Rule v1.1 Arcana integers (zero PII, zero network dependency).
 */
export function composeDeterministicSoulMirrorDossier(
  input: SoulMirrorInput,
  generatedAt: string = new Date().toISOString(),
): SoulMirrorDossier {
  const preview = composeEmotionalMirrorPreview(input);
  const lensMeta = getLensMeta(input.lens);
  const { partnerA, partnerB, shared } = input;

  const coreA = getArcana(partnerA.e);
  const coreB = getArcana(partnerB.e);
  const loveA = getArcana(partnerA.l);
  const loveB = getArcana(partnerB.l);
  const sharedCore = getArcana(shared.e);
  const sharedLove = getArcana(shared.l);
  const sharedBridge = getArcana(shared.m);
  const sharedMoney = getArcana(shared.k);
  const moneyA = getArcana(partnerA.k);
  const moneyB = getArcana(partnerB.k);
  const pyA = getArcana(partnerA.personalYear);
  const pyB = getArcana(partnerB.personalYear);
  const union = getCompatibilityArchetype(shared.e);
  const [tInner, tMid, tOuter] = parseTailNumbers(shared.tailKey);
  const sharedTail = describeKarmicTail(tInner, tMid, tOuter);

  const voiceCoreA = ARCANA_VOICE_PROFILES[partnerA.e];
  const voiceCoreB = ARCANA_VOICE_PROFILES[partnerB.e];
  const voiceLoveA = ARCANA_VOICE_PROFILES[partnerA.l];
  const voiceLoveB = ARCANA_VOICE_PROFILES[partnerB.l];
  const voiceMoneyA = ARCANA_VOICE_PROFILES[partnerA.k];
  const voiceMoneyB = ARCANA_VOICE_PROFILES[partnerB.k];

  const overlapNote =
    shared.sharedArcanaNumbers.length > 0
      ? `Across your primary geometry, ${shared.sharedArcanaNumbers.slice(0, 3).map(arcTag).join(', ')} repeat between both charts — explaining why certain habits feel instantly recognizable even when your outward styles differ.`
      : `Your primary positions carry distinct Arcana with zero literal overlap, which means each partner brings a genuinely fresh room of perception the other could never invent alone.`;

  const chapter1: SoulMirrorChapter = {
    index: 1,
    folioRoman: 'I',
    slug: 'emotional-mirror',
    title: 'The Emotional Mirror',
    subtitle: `Why ${arcTag(partnerA.e)} and ${arcTag(partnerB.e)} recognize each other inside ${arcTag(shared.e)}`,
    arcanaRibbon: `A ${coreA.roman} / B ${coreB.roman} -> Shared ${sharedCore.roman}`,
    body: `${preview.paragraph} ${overlapNote} When you view this bond through the lens of ${lensMeta.label.toLowerCase()}, ${lowerFirst(union.whyYouMet)}`,
    dinnerPrompt: preview.unspokenQuestion,
  };

  const chapter2: SoulMirrorChapter = {
    index: 2,
    folioRoman: 'II',
    slug: 'attachment-dance',
    title: 'The Unspoken Attachment Dance',
    subtitle: `Love Nodes ${loveA.roman} and ${loveB.roman} meeting at Shared Love ${sharedLove.roman}`,
    arcanaRibbon: `Love ${loveA.roman} x ${loveB.roman} -> ${sharedLove.roman}`,
    body: [
      `Under calm skies, ${lowerFirst(union.emotionalSafety)}`,
      `Yet each chart protects a tender spot differently. Partner A’s Love Node (${arcTag(partnerA.l)}, pictured by ${voiceLoveA.emblem}) softens immediately through ${voiceLoveA.softeningCue}, whereas strain triggers ${voiceLoveA.protectiveHabit}.`,
      `Partner B’s Love Node (${arcTag(partnerB.l)}, pictured by ${voiceLoveB.emblem}) lowers its guard through ${voiceLoveB.softeningCue}, while stress nudges them toward ${voiceLoveB.protectiveHabit}.`,
      `Together, your merged Love Node (${arcTag(shared.l)}) invites you to trade silent mind-reading for plain, warm cues before either nervous system goes on guard.`,
    ].join(' '),
    partnerAVoice: `What steadies Partner A (${loveA.roman}): ${voiceLoveA.softeningCue.charAt(0).toUpperCase()}${voiceLoveA.softeningCue.slice(1)}.`,
    partnerBVoice: `What steadies Partner B (${loveB.roman}): ${voiceLoveB.softeningCue.charAt(0).toUpperCase()}${voiceLoveB.softeningCue.slice(1)}.`,
    dinnerPrompt: union.communicationCue,
  };

  const chapter3: SoulMirrorChapter = {
    index: 3,
    folioRoman: 'III',
    slug: 'two-voice-repair',
    title: 'Inside the Shared Karmic Tail — Two-Voice Repair Script',
    subtitle: `Shared Tail ${shared.tailKey} (${sharedTail.title})`,
    arcanaRibbon: `Tail ${shared.tailKey} / ${sharedTail.title}`,
    body: [
      `Every couple develops one recurring midnight loop — not because the bond is fragile, but because two protective instincts lock gears at the exact same second.`,
      `In your merged chart, Shared Karmic Tail ${shared.tailKey} ("${sharedTail.title}") traces this pattern: ${sharedTail.shadowLoop}`,
      `${union.friction} Breaking the loop rarely requires a two-hour post-mortem; it starts when whichever partner notices the script first speaks one disarming, non-blaming opening line.`,
    ].join(' '),
    partnerAVoice: `Partner A (${coreA.roman}) repair opener: "${voiceCoreA.repairOpener}"`,
    partnerBVoice: `Partner B (${coreB.roman}) repair opener: "${voiceCoreB.repairOpener}"`,
    dinnerPrompt: union.conflictRepairScript,
  };

  const chapter4: SoulMirrorChapter = {
    index: 4,
    folioRoman: 'IV',
    slug: 'home-money-bridge',
    title: 'Shared Home, Effort & Money Bridge',
    subtitle: `Resource Nodes ${moneyA.roman} and ${moneyB.roman} hinged on ${sharedBridge.roman} ${sharedBridge.title}`,
    arcanaRibbon: `Money ${moneyA.roman} x ${moneyB.roman} / Hinge ${sharedBridge.roman} / Shared ${sharedMoney.roman}`,
    body: [
      `Money and household effort are rarely about spreadsheets alone — they are how two temperaments negotiate safety, generosity, and autonomy in daylight.`,
      `Partner A (${arcTag(partnerA.k)}) ${voiceMoneyA.moneyVoice}. Partner B (${arcTag(partnerB.k)}) ${voiceMoneyB.moneyVoice}.`,
      `Your shared Love-and-Money Hinge (${arcTag(shared.m)}) translates those two rhythms through ${sharedMoney.roman} ${sharedMoney.title} (${sharedMoney.keyword.toLowerCase()}): ${union.sharedMoneyRhythm}`,
    ].join(' '),
    dinnerPrompt: `Compare one recurring expense that feels like quiet oxygen to Partner A (${moneyA.roman}) with one that feels like solid shelter to Partner B (${moneyB.roman}).`,
  };

  const sameYear = partnerA.personalYear === partnerB.personalYear;
  const yearInterplay = sameYear
    ? `In ${shared.targetYear}, both charts walk through Personal Year ${arcTag(partnerA.personalYear)} simultaneously — a rare synced cadence where joint milestones and quiet resets feel naturally timed.`
    : `In ${shared.targetYear}, Partner A moves through Personal Year ${arcTag(partnerA.personalYear)} (${pyA.keyword.toLowerCase()}) while Partner B navigates Personal Year ${arcTag(partnerB.personalYear)} (${pyB.keyword.toLowerCase()}). Naming that one of you is in a season of ${pyA.keyword.toLowerCase()} while the other leans into ${pyB.keyword.toLowerCase()} turns mismatched timing into deliberate teamwork.`;

  const chapter5: SoulMirrorChapter = {
    index: 5,
    folioRoman: 'V',
    slug: 'shared-season-ritual',
    title: `The ${shared.targetYear} Shared Season & Tonight’s Ritual`,
    subtitle: `${shared.targetYear} Cadence: A ${pyA.roman} / B ${pyB.roman} — ${lensMeta.label}`,
    arcanaRibbon: `${shared.targetYear}: ${pyA.roman} x ${pyB.roman}`,
    body: [
      yearInterplay,
      `Across multi-year chapters, ${lowerFirst(union.longTermHorizon)}`,
      `Try this in ${lensMeta.ritualContext}: ${union.tenMinuteRitual}`,
    ].join(' '),
    dinnerPrompt: union.dateNightPrompt,
  };

  return {
    meta: {
      engine: 'deterministic-atelier',
      model: 'arcanapair-soul-mirror-v1.1',
      lens: input.lens,
      lensLabel: lensMeta.label,
      ruleVersion: '1.1',
      generatedAt,
      privacyAttestation:
        'This report uses derived Arcana numbers, tail codes, relationship lens and target year, not names or raw birth dates.',
    },
    headline: preview.headline,
    subhead: preview.subhead,
    emotionalMirror: preview.paragraph,
    unspokenQuestion: preview.unspokenQuestion,
    signatureTokens: preview.signatureTokens,
    chapters: [chapter1, chapter2, chapter3, chapter4, chapter5],
    closingNote:
      'Offered as cultural tarot-numerology symbolism and an invitation to candid adult conversation — never as prediction, verdict, or clinical counsel.',
  };
}

export interface LlmPromptMessage {
  role: 'system' | 'user';
  content: string;
}

/**
 * Builds pluggable OpenAI-compatible system + user messages strictly from
 * derived Rule v1.1 Arcana integers (zero birth dates or personal names).
 */
export function buildSoulMirrorLlmMessages(input: SoulMirrorInput): LlmPromptMessage[] {
  const lensMeta = getLensMeta(input.lens);
  const { partnerA, partnerB, shared } = input;
  const [tInner, tMid, tOuter] = parseTailNumbers(shared.tailKey);
  const sharedTail = describeKarmicTail(tInner, tMid, tOuter);
  const union = getCompatibilityArchetype(shared.e);

  const system = [
    'You are the Senior Literary Editorial Director for ArcanaPair, a warm, tactile, museum-grade Destiny Matrix and 22 Major Arcana relationship atelier.',
    'Voice: intimate literary essayist meets grounded adult relationship counselor — warm, startlingly perceptive, emotionally empathetic, vivid, and specific to continental Major Arcana symbolism (VIII = Justice, XI = Strength, XXII = The Fool).',
    'Hard editorial rules:',
    '- NEVER use generic horoscope clichés, mystical fluff, emoji, or AI buzzwords.',
    '- NEVER make predictions about outcomes, breakups, wealth, or health; frame everything as cultural self-reflection and adult dialogue.',
    '- NEVER invent birth dates, real names, or clinical/medical claims; refer cleanly to Partner A and Partner B.',
    '- NEVER use the middle dot character (U+00B7). Use em-dashes, commas, or slashes instead.',
    '- Return valid JSON matching the exact requested schema with rich, distinct, deeply moving prose across all 5 chapters.',
  ].join('\n');

  const payloadSummary = {
    ruleVersion: '1.1',
    lens: { id: lensMeta.id, label: lensMeta.label, focus: lensMeta.tagline },
    partnerA: {
      outerMaskA: `${arcTag(partnerA.a)} (${getArcana(partnerA.a).keyword})`,
      talentB: arcTag(partnerA.b),
      coreCenterE: `${arcTag(partnerA.e)} (${getArcana(partnerA.e).keyword})`,
      loveNodeL: arcTag(partnerA.l),
      bridgeM: arcTag(partnerA.m),
      moneyNodeK: arcTag(partnerA.k),
      karmicTail: partnerA.tailKey,
      personalYear: `${shared.targetYear}: ${arcTag(partnerA.personalYear)}`,
    },
    partnerB: {
      outerMaskA: `${arcTag(partnerB.a)} (${getArcana(partnerB.a).keyword})`,
      talentB: arcTag(partnerB.b),
      coreCenterE: `${arcTag(partnerB.e)} (${getArcana(partnerB.e).keyword})`,
      loveNodeL: arcTag(partnerB.l),
      bridgeM: arcTag(partnerB.m),
      moneyNodeK: arcTag(partnerB.k),
      karmicTail: partnerB.tailKey,
      personalYear: `${shared.targetYear}: ${arcTag(partnerB.personalYear)}`,
    },
    sharedMatrix: {
      mergedCenterE: `${arcTag(shared.e)} — ${union.unionTitle}`,
      directCenterSumComparison: `${partnerA.e} + ${partnerB.e} -> ${arcTag(shared.directCenterSum)}`,
      sharedLoveL: arcTag(shared.l),
      sharedBridgeM: arcTag(shared.m),
      sharedMoneyK: arcTag(shared.k),
      sharedKarmicTail: `${shared.tailKey} (${sharedTail.title})`,
      overlappingArcana: shared.sharedArcanaNumbers.map(arcTag),
      targetYear: shared.targetYear,
    },
  };

  const user = [
    'Compose a personalized ArcanaPair "Soul-Mirror" 5-chapter relationship dossier strictly from this zero-PII Rule v1.1 geometry:',
    JSON.stringify(payloadSummary, null, 2),
    '',
    'Return ONLY a JSON object with this exact shape:',
    '{',
    '  "headline": "Short evocative editorial title (5-9 words)",',
    '  "subhead": "One-sentence arcana framing subtitle",',
    '  "emotionalMirror": "ONE unforgettable, deeply specific 120-165 word literary paragraph that feels uncannily accurate about Partner A (Mask A vs Core E), Partner B (Mask A vs Core E), their Shared Center E (and contrast with direct sum if different), and their Shared Karmic Tail.",',
    '  "unspokenQuestion": "One tender, concrete dinner-table question they can ask tonight",',
    '  "chapters": [',
    '    { "index": 1, "title": "...", "subtitle": "...", "body": "160-220 words", "dinnerPrompt": "..." },',
    '    { "index": 2, "title": "...", "subtitle": "...", "body": "160-220 words", "partnerAVoice": "1-2 sentences", "partnerBVoice": "1-2 sentences", "dinnerPrompt": "..." },',
    '    { "index": 3, "title": "...", "subtitle": "...", "body": "160-220 words", "partnerAVoice": "Verbatim adult repair script for Partner A in quotes", "partnerBVoice": "Verbatim adult repair script for Partner B in quotes", "dinnerPrompt": "..." },',
    '    { "index": 4, "title": "...", "subtitle": "...", "body": "150-210 words", "dinnerPrompt": "..." },',
    '    { "index": 5, "title": "...", "subtitle": "...", "body": "150-210 words including a concrete 10-minute ritual", "dinnerPrompt": "..." }',
    '  ],',
    '  "closingNote": "1 warm non-predictive reflection sentence"',
    '}',
  ].join('\n');

  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
}
