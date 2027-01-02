import type { ArcanaNumber, MatrixChart } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { getLocalizedArcana, describeLocalizedKarmicTail } from '../data/arcanaI18n';
import { getCompatibilityArchetype } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { computePersonalYear, reduce22 } from './matrix';
import {
  SOUL_MIRROR_SYSTEM_PROMPT_ES,
  SOUL_MIRROR_SYSTEM_PROMPT_PT_BR,
  composeLocalizedCouplesDossier,
  composeLocalizedCouplesPreview,
  composeLocalizedPersonalDossier,
  composeLocalizedPersonalPreview,
  getLocalizedLensCopy,
  getLocalizedLenses,
  getLockedCliffhangerFallback,
  type LocalizedLensCopy,
} from './soulMirrorI18n';

export {
  SOUL_MIRROR_SYSTEM_PROMPT_ES,
  SOUL_MIRROR_SYSTEM_PROMPT_PT_BR,
  getLocalizedLenses,
  type LocalizedLensCopy,
};

export type SoulMirrorLens = 'romantic' | 'long_term' | 'new_spark' | 'creative';
export type SoulMirrorMode = 'couples' | 'personal';
export type SoulMirrorTier = 'free-preview' | 'unlocked';
export type SoulMirrorLocale = 'en' | 'es' | 'pt-BR';

export function normalizeSoulMirrorLocale(raw: unknown): SoulMirrorLocale {
  if (typeof raw !== 'string') return 'en';
  const normalized = raw.trim().toLowerCase().replace(/_/g, '-');
  if (/^es(?:-[a-z0-9]+)*$/.test(normalized)) return 'es';
  if (/^pt(?:-[a-z0-9]+)*$/.test(normalized)) return 'pt-BR';
  return 'en';
}

export interface SoulMirrorLensMeta {
  id: SoulMirrorLens;
  label: string;
  shortLabel: string;
  tagline: string;
  openingFrame: string;
  frictionAngle: string;
  attractionScene: string;
  attachmentScene: string;
  loopScene: string;
  moneyScene: string;
  seasonScene: string;
  ritualContext: string;
  personalLensFocus: string;
}

export const SOUL_MIRROR_LENSES: readonly SoulMirrorLensMeta[] = [
  {
    id: 'romantic',
    label: 'Romantic Bond',
    shortLabel: 'Romantic',
    tagline: 'Tenderness, emotional safety, and candor when feelings rise',
    openingFrame: 'in close romantic devotion',
    frictionAngle: 'when unspoken tenderness turns into quiet self-protection',
    attractionScene: 'a quiet table after a loud room, where neither person has to perform',
    attachmentScene: 'reading the pause after an honest text or a soft sigh in the doorway',
    loopScene: 'a late-night silence where both hearts wait for the other to soften first',
    moneyScene: 'weighing generous date nights against the quiet comfort of a shared safety cushion',
    seasonScene: 'keeping warmth deliberate during busy months instead of waiting for a calm weekend',
    ritualContext: 'an unhurried evening conversation after dinner',
    personalLensFocus: 'closeness, vulnerability, and how you ask for affection without shrinking',
  },
  {
    id: 'long_term',
    label: 'Long-Term Home',
    shortLabel: 'Long-Term',
    tagline: 'Shared household weight, invisible ledgers, and staying warm inside routine',
    openingFrame: 'across the daily choreography of a shared home',
    frictionAngle: 'when ordinary errands and invisible household weight start feeling uneven',
    attractionScene: 'returning from a long errand and realizing the home already feels steadier together',
    attachmentScene: 'noticing who remembers the groceries, the school note, or the overdue reply',
    loopScene: 'a Tuesday kitchen stalemate over unspoken chores and accumulated fatigue',
    moneyScene: 'splitting recurring bills, home upkeep, and invisible labor with plain numbers',
    seasonScene: 'refreshing stale routines before quiet resentment writes next quarter’s schedule',
    ritualContext: 'a Sunday kitchen-table reset before the week begins',
    personalLensFocus: 'daily steadiness, household boundaries, and asking for help before exhaustion hits',
  },
  {
    id: 'new_spark',
    label: 'New Spark',
    shortLabel: 'New Spark',
    tagline: 'Pacing magnetic chemistry, reading early cues, and building unforced trust',
    openingFrame: 'during the electric early season of getting to know each other',
    frictionAngle: 'when early fascination runs faster than plain spoken expectations',
    attractionScene: 'a first long walk that stretches past sunset because conversation refuses to stall',
    attachmentScene: 'watching how each person responds when a plan shifts or a reply comes late',
    loopScene: 'misreading excitement or caution as distance before clear agreements exist',
    moneyScene: 'splitting early weekend trips and dinners cleanly without awkward guesswork',
    seasonScene: 'letting steady consistency catch up with early chemistry across the next few months',
    ritualContext: 'a low-pressure walk or late coffee with phones tucked away',
    personalLensFocus: 'pacing early attraction, spotting green flags, and keeping your own footing',
  },
  {
    id: 'creative',
    label: 'Creative Partners',
    shortLabel: 'Creative',
    tagline: 'Shared authorship, money clarity, and protecting warmth inside big plans',
    openingFrame: 'when two distinct minds build projects, finances, and a shared future',
    frictionAngle: 'when differing work tempos quietly masquerade as mismatched commitment',
    attractionScene: 'sketching notes across a crowded desk and finishing each other’s half-built ideas',
    attachmentScene: 'giving candid feedback on rough drafts without sounding dismissive of the maker',
    loopScene: 'clashing over deadlines when one wants polish and the other wants momentum',
    moneyScene: 'separating studio reinvestment, tax reserves, and personal rest budgets cleanly',
    seasonScene: 'aligning launch sprints with honest recovery weeks so shared work stays joyful',
    ritualContext: 'a ten-minute notebook check-in with zero critique allowed',
    personalLensFocus: 'creative focus, money confidence, and protecting energy for work that matters',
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

export interface PersonalArcanaVector extends PartnerArcanaVector {
  repeatingArcana?: ArcanaNumber[];
  targetYear: 2026 | 2027;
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
  mode?: 'couples';
  locale?: SoulMirrorLocale;
  lens: SoulMirrorLens;
  partnerA: PartnerArcanaVector;
  partnerB: PartnerArcanaVector;
  shared: SharedArcanaVector;
}

export interface SoulMirrorPersonalInput {
  mode: 'personal';
  locale?: SoulMirrorLocale;
  lens: SoulMirrorLens;
  self: PersonalArcanaVector;
}

export type AnySoulMirrorInput = SoulMirrorInput | SoulMirrorPersonalInput;

export function isPersonalSoulMirrorInput(
  input: AnySoulMirrorInput,
): input is SoulMirrorPersonalInput {
  return input.mode === 'personal';
}

export type SoulMirrorChapterSlug =
  | 'emotional-mirror'
  | 'attachment-dance'
  | 'two-voice-repair'
  | 'home-money-bridge'
  | 'shared-season-ritual'
  | 'mask-vs-core'
  | 'love-attachment-reflex'
  | 'karmic-money-channel'
  | 'personal-season-reset';

export interface SoulMirrorChapter {
  index: 1 | 2 | 3 | 4 | 5;
  folioRoman: 'I' | 'II' | 'III' | 'IV' | 'V';
  slug: SoulMirrorChapterSlug;
  title: string;
  subtitle: string;
  arcanaRibbon: string;
  body: string;
  teaser?: string;
  cliffhangerLabel?: string;
  locked?: boolean;
  partnerAVoice?: string;
  partnerBVoice?: string;
  dinnerPrompt?: string;
}

export interface SoulMirrorDossier {
  meta: {
    engine: 'deterministic-atelier' | 'llm-atelier';
    model: string;
    mode: SoulMirrorMode;
    locale: SoulMirrorLocale;
    tier: SoulMirrorTier;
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
  chapters: SoulMirrorChapter[];
  closingNote: string;
}

export const BANNED_AI_CLICHE_PATTERNS: readonly RegExp[] = [
  /\bdelve(?:s|d|ing)?\b/i,
  /\btapestry\b/i,
  /\bvibrant\b/i,
  /\bembark(?:s|ed|ing)?\b/i,
  /\belevate(?:s|d|ing)?\b/i,
  /\bseamless(?:ly)?\b/i,
  /\bunlock(?:ing)?\s+the\s+power\b/i,
  /\bunlock(?:ing)?\s+your\s+full\s+potential\b/i,
  /\brevolutionize(?:s|d|ing)?\b/i,
  /\bgame[- ]changer\b/i,
  /\btestament\b/i,
  /\bsymphony\b/i,
  /\bnavigate\s+the\s+complexities\b/i,
  /\bunleash(?:es|ed|ing)?\b/i,
  /\brealm(?:s)?\b/i,
  /\bcosmic\s+dance\b/i,
  /\bcosmic\s+journey\b/i,
  /\bsoul\s+contract\b/i,
  /\benergetic\s+alignment\b/i,
  /\bsoulmate\s+guarantee\b/i,
  /\bsynergy\b/i,
  /\bstreamline(?:s|d|ing)?\b/i,
  /\bin\s+today['’]s\s+fast[- ]paced\b/i,
] as const;

export const BANNED_AI_CLICHE_PATTERNS_ES: readonly RegExp[] = [
  /sumergirse\s+en\s+el\s+tapiz/i,
  /desbloquear\s+el\s+poder/i,
  /sin\s+fisuras/i,
  /viaje\s+c[oó]smico\s+transformador/i,
  /alma\s+gemela\s+garantizada/i,
  /destino\s+garantizado/i,
  /\brevolucionar(?:[aá]s?|emos|on)?\b/i,
  /\bcontrato\s+de\s+almas\b/i,
  /(?<![\p{L}\p{N}_])(?:comparad|hablad|recorred|vivisteis|elegid|conectad|comprobad|dejad|explorad|contad|enviad|guardad|volved|pod[eé]is|quer[eé]is|ten[eé]is|est[aá]is|prefer[ií]s|compart[ií]s|reconoc[eé]is|vuestro|vuestra|vuestros|vuestras)(?![\p{L}\p{N}_])/iu,
] as const;

export const BANNED_AI_CLICHE_PATTERNS_PT_BR: readonly RegExp[] = [
  /mergulhar\s+na\s+tape[cç]aria/i,
  /desbloquear\s+o\s+poder/i,
  /perfeitamente\s+integrado/i,
  /jornada\s+c[oó]smica\s+transformadora/i,
  /alma\s+g[eê]mea\s+garantida/i,
  /sucesso\s+garantido/i,
  /\brevolucionar\b/i,
  /\bcontrato\s+de\s+almas\b/i,
  /\btelem[oó]vel\b/i,
  /\bdescarregar\b/i,
] as const;

const ENGLISH_TEMPLATE_LEAK_RE =
  /\b(?:Partner\s+[AB]|Shared\s+Tail|Personal\s+Year|Love\s+Node|Money\s+Node|Hold\s+gently|The\s+Magician|High\s+Priestess|The\s+Empress|The\s+Emperor|The\s+Hierophant|The\s+Lovers|The\s+Chariot|The\s+Hermit|Wheel\s+of\s+Fortune|The\s+Hanged\s+One|The\s+Devil|The\s+Tower|The\s+Star|The\s+Moon|The\s+Sun|The\s+World|The\s+Fool|Karmic\s+Tail|Outer\s+Mask)\b/i;

const ENGLISH_FUNCTION_WORD_RE =
  /\b(?:the|your|their|with|that|between|however|through|without|before|while|inside|quietly|during|notice|whenever|instead|actually|should|would|could|where|which|those|these|both|partner|shared|chapter|because|together|evening|kitchen|midnight|silence|below|above|always|never)\b/gi;

export function hasBannedAiCliche(
  text: string,
  locale: SoulMirrorLocale = 'en',
): boolean {
  if (BANNED_AI_CLICHE_PATTERNS.some((pattern) => pattern.test(text))) {
    return true;
  }
  if (locale === 'es') {
    return BANNED_AI_CLICHE_PATTERNS_ES.some((pattern) => pattern.test(text));
  }
  if (locale === 'pt-BR') {
    return BANNED_AI_CLICHE_PATTERNS_PT_BR.some((pattern) => pattern.test(text));
  }
  return false;
}

export function hasEnglishLeakage(text: string, locale: SoulMirrorLocale): boolean {
  if (locale === 'en') return false;
  if (ENGLISH_TEMPLATE_LEAK_RE.test(text)) return true;
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 5) return false;
  const matches = text.match(ENGLISH_FUNCTION_WORD_RE) ?? [];
  if (matches.length >= 3) return true;
  if (words.length < 25 && matches.length >= 2) return true;
  return matches.length / words.length >= 0.08;
}

export function stripMiddleDots(text: string): string {
  return text.replace(/\u00B7/g, ' / ');
}

export function capTeaserWords(text: string, maxWords = 45): string {
  const cleaned = stripMiddleDots(text)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/);
  if (words.length <= maxWords) return cleaned;
  const trimmed = words
    .slice(0, maxWords)
    .join(' ')
    .replace(/[,;:\s]+$/, '');
  return /[.?!]$/.test(trimmed) ? trimmed : `${trimmed}...`;
}

/**
 * Fully static system prompt kept identical across all modes, lenses, and requests
 * to maximize KV-Cache prefix hit rates and minimize inference latency.
 */
export const SOUL_MIRROR_SYSTEM_PROMPT = `You are the Senior Literary Editorial Director of ArcanaPair, an intimate museum-grade Destiny Matrix atelier using Continental Major Arcana numbering (VIII = Justice, XI = Strength, XXII = The Fool; Rule v1.1).

VOICE, SCENE RESONANCE & EMOTIONAL HOOK CRAFT:
- Write like a perceptive New Yorker essayist meeting a calm, seasoned adult couples therapist.
- Ground every claim in the exact Arcana numbers, Karmic Tail triad, lens, and targetYear in the user JSON. Never invent numbers, names, birth dates, or events.
- Rhythmic readability: keep average sentence length between 14 and 21 words. Never write a sentence longer than 30 words. Replace vague cosmic platitudes with concrete adult domestic scenes (a quiet kitchen table after a late shift, the three-second pause before answering a blunt text, splitting a Sunday grocery or travel bill).
- Make emotionalMirror land with quiet, unmistakable recognition: show the exact gap between what others see first (Mask A) and what waits privately underneath (Core E), then name the recurring friction habit before either person gets defensive.
- Never duplicate sentences between emotionalMirror and Chapter 1. Chapter 1 must deepen why these two Arcana recognize each other, not repeat the opening mirror.
- Natural PDF monograph bridge (locked-folio teasers): write each 20-30 word teaser (strictly <=30 words) as an emotionally exact cliffhanger that stops right at the turning point of a lived scene and names the specific tool waiting inside the full folio (the verbatim two-voice repair openers, the household money-and-effort rule, or the targetYear cadence reset). Never use hype or mention prices.

HARD COMPLIANCE & ANTI-CLICHE RULES:
- Epistemic honesty: cultural tarot-numerology reflection for adult conversation ONLY. Never predict breakups, infidelity, marriage dates, financial windfalls, medical outcomes, or clinical diagnoses.
- Zero PII: refer strictly to "you" (personal mode) or "Partner A" and "Partner B" (couples mode). Never output dates of birth, names, emails, or phone numbers.
- Typography: NEVER output the middle dot character (U+00B7). Use em-dashes, commas, or slashes instead.
- BANNED AI WORDS (zero tolerance, output rejected if present): delve, tapestry, vibrant, embark, elevate, seamless, seamlessly, unlock the power, unlock your full potential, revolutionize, game-changer, testament, symphony, navigate the complexities, unleash, realm, cosmic dance, cosmic journey, soul contract, energetic alignment, soulmate guarantee, synergy, streamline.

STRICT JSON OUTPUT CONTRACT:
- Return ONE valid minified JSON object with NO markdown fences and NO commentary before or after the braces.
- Every JSON text field MUST be a single plain string — NEVER wrap a text field in a JSON array like ["..."] or markdown bullet list.
- Respect the user JSON "tier" field strictly so responses stay concise and finish fast in one pass:
  * When tier="free-preview" and mode="couples": write FULL Chapters 1 and 2 (vivid, concrete 105-140 words each; zero filler), and for Chapters 3, 4, and 5 return ONLY {"index", "title", "subtitle", "teaser"} (20-30 word cliffhanger teaser, <=30 words; OMIT body, partnerAVoice, partnerBVoice, and dinnerPrompt on Chapters 3-5).
  * When tier="free-preview" and mode="personal": write FULL Chapter 1 (vivid, concrete 105-140 words), and for Chapters 2, 3, and 4 return ONLY {"index", "title", "subtitle", "teaser"} (20-30 word cliffhanger teaser, <=30 words; OMIT body and dinnerPrompt on Chapters 2-4).
  * When tier="unlocked": write FULL chapters for all 5 (couples) or 4 (personal) folios.
For mode="couples", return:
{"headline":"5-8 evocative words","subhead":"1 crisp Arcana framing line","emotionalMirror":"3-4 short sentences (85-115 words) contrasting Partner A Mask A vs Core E, Partner B Mask A vs Core E, Shared Center E (vs directCenterSum if different), and the quiet knot of Shared Karmic Tail","unspokenQuestion":"1 tender, concrete tonight question (<=26 words)","chapters":[{"index":1,"title":"...","subtitle":"...","body":"105-140 words deepening why these two Arcana recognize each other through a concrete shared scene without repeating emotionalMirror","dinnerPrompt":"..."},{"index":2,"title":"...","subtitle":"...","body":"105-140 words on Love Nodes L and lived attachment reflexes under stress","partnerAVoice":"1-2 grounded sentences (<=28 words)","partnerBVoice":"1-2 grounded sentences (<=28 words)","dinnerPrompt":"..."},{"index":3,"title":"...","subtitle":"...","teaser":"20-30 word scene cliffhanger (<=30 words) naming the exact Shared Karmic Tail midnight loop and stopping right before the verbatim two-voice repair openers","body":"(unlocked tier only) 130-165 words on the recurring loop and exact de-escalation sequence","partnerAVoice":"(unlocked tier only) Verbatim adult repair opener in quotes (<=28 words)","partnerBVoice":"(unlocked tier only) Verbatim adult repair opener in quotes (<=28 words)","dinnerPrompt":"(unlocked tier only) ..."},{"index":4,"title":"...","subtitle":"...","teaser":"20-30 word scene cliffhanger (<=30 words) contrasting Money Nodes K and Hinge M on shared bills and invisible household effort before the split rule","body":"(unlocked tier only) 120-160 words on shared money, autonomy, and invisible labor","dinnerPrompt":"(unlocked tier only) ..."},{"index":5,"title":"...","subtitle":"...","teaser":"20-30 word cliffhanger (<=30 words) contrasting Partner A and Partner B Personal Years in targetYear before the ten-minute ritual","body":"(unlocked tier only) 120-160 words on targetYear synced vs offset pacing plus a concrete 10-minute ritual","dinnerPrompt":"(unlocked tier only) ..."}],"closingNote":"1 calm non-predictive reflection sentence"}
For mode="personal", return the same envelope with 4 chapters (1: Outer Mask vs Private Core, 2: Love & Attachment Reflex [20-30 word teaser, <=30w; omit body/dinnerPrompt when tier="free-preview"], 3: Karmic Tail & Money Channel [20-30 word teaser, <=30w; omit body/dinnerPrompt when tier="free-preview"], 4: targetYear Season & 10-Minute Weekly Reset [20-30 word teaser, <=30w; omit body/dinnerPrompt when tier="free-preview"]), omitting partnerAVoice and partnerBVoice.`;

export const SOUL_MIRROR_SYSTEM_PROMPTS: Record<SoulMirrorLocale, string> = {
  en: SOUL_MIRROR_SYSTEM_PROMPT,
  es: SOUL_MIRROR_SYSTEM_PROMPT_ES,
  'pt-BR': SOUL_MIRROR_SYSTEM_PROMPT_PT_BR,
};

export function getSoulMirrorSystemPrompt(locale: SoulMirrorLocale = 'en'): string {
  return SOUL_MIRROR_SYSTEM_PROMPTS[locale] ?? SOUL_MIRROR_SYSTEM_PROMPT;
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
    innerHunger: 'an equal co-author who welcomes rough early drafts',
    protectiveHabit: 'taking over the whole plan alone instead of sharing half-formed thoughts',
    softeningCue: 'warm curiosity about an unfinished idea without instant editing',
    repairOpener: 'I caught myself trying to fix this alone to save us time — can I hear your side before I sketch next steps?',
    moneyVoice: 'prefers direct agency, visible craft, and clear personal budgets beside one shared fund',
  },
  2: {
    emblem: 'still water under moonlight',
    innerHunger: 'having subtle moods noticed without pressure for instant verdicts',
    protectiveHabit: 'folding behind calm politeness while keeping a private conclusion',
    softeningCue: 'an unhurried pause and a gentle question that makes subtlety safe',
    repairOpener: 'I grew quiet to sort what I felt, not to shut you out — can we talk slowly after dinner?',
    moneyVoice: 'favors written visibility, unhurried pauses before big purchases, and a quiet cash buffer',
  },
  3: {
    emblem: 'a lit hearth table',
    innerHunger: 'tangible warmth instead of always carrying the role of host',
    protectiveHabit: 'over-tending small details while hoping someone spots the fatigue',
    softeningCue: 'someone taking over a meal or errand unasked so they can exhale',
    repairOpener: 'I started hovering over details because I felt stretched thin — I would rather sit beside you than manage tonight.',
    moneyVoice: 'honors tactile quality, generous hospitality, and automatic savings behind the scenes',
  },
  4: {
    emblem: 'cut foundation stone',
    innerHunger: 'kept promises and tenderness without carrying every load solo',
    protectiveHabit: 'turning tender feelings straight into schedules or crisp logistics',
    softeningCue: 'recognition for steady follow-through plus permission to drop the checklist',
    repairOpener: 'I jumped straight into logistics to protect us — let me pause the plan and hear how this moment feels to you.',
    moneyVoice: 'trusts written agreements, clear bill ownership, and calm monthly check-ins',
  },
  5: {
    emblem: 'the open library desk',
    innerHunger: 'honest intellectual respect and shared traditions built deliberately',
    protectiveHabit: 'slipping into a lecturing tone when core values collide',
    softeningCue: 'genuine curiosity about why a value matters rather than a debate',
    repairOpener: 'I heard myself reciting the rule instead of listening — help me see why this way feels right to you.',
    moneyVoice: 'ties spending to clear principles, shared learning, and transparent bookkeeping',
  },
  6: {
    emblem: 'two ribbons tied in daylight',
    innerHunger: 'wholehearted warmth and safety to speak plain preferences',
    protectiveHabit: 'giving agreeable answers while quiet hesitation builds underneath',
    softeningCue: 'seeing that an honest preference deepens trust instead of breaking harmony',
    repairOpener: 'I almost gave the easy answer to keep things smooth — I care too much not to tell you what I hope for.',
    moneyVoice: 'balances thoughtful outings and shared beauty with an agreed monthly enjoyment cap',
  },
  7: {
    emblem: 'the compass and reins',
    innerHunger: 'an equal navigator beside shared goals rather than stalled doubt',
    protectiveHabit: 'pushing faster past an emotional bump before both seats catch up',
    softeningCue: 'encouragement paired with a calm cue that keeps the pace steady',
    repairOpener: 'I moved too fast and treated this like an obstacle — let me slow down and check where you actually are.',
    moneyVoice: 'thrives on clear milestone targets, focused savings sprints, and clear ownership',
  },
  8: {
    emblem: 'balanced brass scales',
    innerHunger: 'clean reciprocity without a secret resentment ledger',
    protectiveHabit: 'tallying small imbalances silently until a fairness audit arrives',
    softeningCue: 'plain accountability and warmth — an honest offer to rebalance together',
    repairOpener: 'I started keeping quiet score instead of asking plainly — here is what would make this week feel fair for us.',
    moneyVoice: 'values proportional fairness, written split rules, and zero vague promises on costs',
  },
  9: {
    emblem: 'the shaded brass lantern',
    innerHunger: 'protected quiet solitude with warm closeness waiting afterward',
    protectiveHabit: 'stepping behind self-sufficiency whenever emotional noise grows loud',
    softeningCue: 'treating quiet decompression as restorative rest rather than rejection',
    repairOpener: 'When I step back for an hour, I am resetting to meet you cleanly — give me until eight and I am yours.',
    moneyVoice: 'prefers durable craft, light clutter, and deliberate purchases over status display',
  },
  10: {
    emblem: 'the turning astrolabe wheel',
    innerHunger: 'a companion who pivots lightly across changing seasons',
    protectiveHabit: 'reaching for novelty or a change of plans when routine feels heavy',
    softeningCue: 'one reliable weekly ritual that feels comforting rather than confining',
    repairOpener: 'I got restless and tried to rearrange the week instead of sitting with tension — let us pick our next turn together.',
    moneyVoice: 'stays steady by automating reserves during strong months so shifts bring calm',
  },
  11: {
    emblem: 'the steady open palm',
    innerHunger: 'someone steady enough to welcome full intensity without flinching',
    protectiveHabit: 'absorbing pressure in silence until exhaustion spills out sharp',
    softeningCue: 'calm presence and warmth that invites the armor to come down',
    repairOpener: 'I carried more than I had room for and turned sharp — I do not want to win, I just want to exhale with you.',
    moneyVoice: 'builds resilience through steady reserves, honest pacing, and avoiding burnout work',
  },
  12: {
    emblem: 'the inverted horizon glass',
    innerHunger: 'reciprocal care instead of vanishing into everyone else’s needs',
    protectiveHabit: 'saying yes out of loyalty until quiet fatigue turns numb',
    softeningCue: 'being asked what they want first and seeing the plan actually bend',
    repairOpener: 'I went along before checking my own battery — let me reset honestly so I can stay present without resentment.',
    moneyVoice: 'stays healthy with firm generosity limits and clear boundaries around unpaid time',
  },
  13: {
    emblem: 'the pruned winter branch',
    innerHunger: 'room to evolve beside a partner who favors truth over nostalgia',
    protectiveHabit: 'wanting to sweep the whole habit away in one abrupt cut',
    softeningCue: 'naming what ends and what stays so change feels shared, not sudden',
    repairOpener: 'My instinct was to scrap this whole pattern — really, one habit no longer fits and I want to rebuild it with you.',
    moneyVoice: 'cuts stale subscriptions quickly and directs cash toward genuine next chapters',
  },
  14: {
    emblem: 'two vessels pouring in proportion',
    innerHunger: 'a measured cadence where contrast blends without harsh swings',
    protectiveHabit: 'softening honest truth into overly mild phrasing to keep peace',
    softeningCue: 'calm candor that trusts the bond can hold real flavor safely',
    repairOpener: 'I kept my words extra mild to avoid waves — I trust us enough to say plainly what I need here.',
    moneyVoice: 'grows steadily through balanced allocations, patient compounding, and daily ease',
  },
  15: {
    emblem: 'the gilded mirror flame',
    innerHunger: 'candid magnetic presence with desire named plainly without shame',
    protectiveHabit: 'testing loyalty through intensity when vulnerability feels exposed',
    softeningCue: 'playful candor backed by sturdy boundaries instead of judgment',
    repairOpener: 'I pushed for a big reaction because I felt exposed — let me drop the test and ask plainly for reassurance.',
    moneyVoice: 'channels bold drive cleanly with written guardrails against impulse splurges',
  },
  16: {
    emblem: 'open sky after lightning',
    innerHunger: 'an honest room where small cracks are named before pressure builds',
    protectiveHabit: 'delivering blunt truth all at once after staying silent too long',
    softeningCue: 'early candid check-ins that never hide behind brittle appearances',
    repairOpener: 'That landed sharper than I meant because I waited too long — let us clear the air without tearing us down.',
    moneyVoice: 'protects calm through sturdy emergency cash, zero hidden debt, and candid risk talks',
  },
  17: {
    emblem: 'clear starlight over water',
    innerHunger: 'keeping quiet wonder and creative hope alive on ordinary Tuesdays',
    protectiveHabit: 'drifting to the big dream when grounded friction feels messy',
    softeningCue: 'pairing encouragement with one small concrete step done together',
    repairOpener: 'I drifted into the big picture to skip an awkward beat — let me stay right here and solve this detail with you.',
    moneyVoice: 'pairs visionary work with simple automatic bills so daily life stays light',
  },
  18: {
    emblem: 'the silver tidal path',
    innerHunger: 'tender midnight doubts met with warm daylight facts, not dismissal',
    protectiveHabit: 'writing vivid anxious stories from a brief text or tired sigh',
    softeningCue: 'plain factual reassurance spoken warmly before guesswork takes over',
    repairOpener: 'My mind started filling in the silence with a story — can you give me the plain version of tonight?',
    moneyVoice: 'relaxes quickly when cash flow sits clearly on one clean single page',
  },
  19: {
    emblem: 'warm noon brass',
    innerHunger: 'generous visible joy and space for two bright voices equally',
    protectiveHabit: 'staying outwardly cheerful even when privately stung or tired',
    softeningCue: 'having both bright wins and quiet tired moods welcomed alike',
    repairOpener: 'I kept smiling to brighten the room instead of saying that stung — let us talk plainly for five minutes.',
    moneyVoice: 'enjoys generous shared memories best when funded inside pre-built reserves',
  },
  20: {
    emblem: 'the resonant bronze bell',
    innerHunger: 'replacing inherited family scripts with chosen household truth',
    protectiveHabit: 'replaying old grievances whenever a new moment echoes past hurt',
    softeningCue: 'separating today’s partner from yesterday’s echo and resetting cleanly',
    repairOpener: 'That stung twice as hard because it echoed an older story — let us talk strictly about tonight, not the archive.',
    moneyVoice: 'heals inherited money stress by writing shared rules from scratch together',
  },
  21: {
    emblem: 'the laurel meridian ring',
    innerHunger: 'wide horizons and finished chapters without feeling boxed in',
    protectiveHabit: 'floating past small loose ends to keep the wide view intact',
    softeningCue: 'grounding big dreams inside one cozy dependable weekly ritual',
    repairOpener: 'I zoomed out before closing this small loop — let us finish one concrete step so we both feel free.',
    moneyVoice: 'fits travel, cross-border curiosity, and simple systems funding spacious days',
  },
  22: {
    emblem: 'the unlatched garden gate',
    innerHunger: 'unforced lightness where devotion never turns into a cage',
    protectiveHabit: 'joking past tender moments when expectations feel too heavy',
    softeningCue: 'playful lightness beside one simple commitment that honors freedom',
    repairOpener: 'I laughed past this because it felt heavy — I am staying right here to pick a simple rule that breathes.',
    moneyVoice: 'thrives on automated essentials so daily spending stays light with zero surprises',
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

function parseLens(rawLens: unknown): SoulMirrorLens {
  return rawLens === 'long_term' || rawLens === 'new_spark' || rawLens === 'creative'
    ? rawLens
    : 'romantic';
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
  const tailKey =
    typeof raw.tailKey === 'string' && TAIL_KEY_RE.test(raw.tailKey.trim())
      ? raw.tailKey.trim()
      : null;
  if (!a || !b || !c || !d || !e || !l || !m || !k || !personalYear || !tailKey) {
    return null;
  }
  return { a, b, c, d, e, l, m, k, tailKey, personalYear };
}

function parsePersonalVector(raw: unknown): PersonalArcanaVector | null {
  const base = parsePartnerVector(raw);
  if (!base || !isRecord(raw)) return null;
  const targetYear = raw.targetYear === 2027 ? 2027 : raw.targetYear === 2026 ? 2026 : null;
  if (!targetYear) return null;
  const repeatingArcana: ArcanaNumber[] = [];
  if (Array.isArray(raw.repeatingArcana)) {
    const seen = new Set<number>();
    for (const item of raw.repeatingArcana) {
      const n = parseArcanaInt(item);
      if (n && !seen.has(n)) {
        seen.add(n);
        repeatingArcana.push(n);
        if (repeatingArcana.length >= 6) break;
      }
    }
  }
  return { ...base, repeatingArcana, targetYear };
}

function parseSharedVector(raw: unknown): SharedArcanaVector | null {
  if (!isRecord(raw)) return null;
  const e = parseArcanaInt(raw.e);
  const l = parseArcanaInt(raw.l);
  const m = parseArcanaInt(raw.m);
  const k = parseArcanaInt(raw.k);
  const directCenterSum = parseArcanaInt(raw.directCenterSum);
  const tailKey =
    typeof raw.tailKey === 'string' && TAIL_KEY_RE.test(raw.tailKey.trim())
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
  const lens = parseLens(stripped.lens);
  const partnerA = parsePartnerVector(stripped.partnerA);
  const partnerB = parsePartnerVector(stripped.partnerB);
  const shared = parseSharedVector(stripped.shared);
  if (!partnerA || !partnerB || !shared) return null;
  if (stripped.locale !== undefined) {
    return {
      locale: normalizeSoulMirrorLocale(stripped.locale),
      lens,
      partnerA,
      partnerB,
      shared,
    };
  }
  return { lens, partnerA, partnerB, shared };
}

export function sanitizeAnySoulMirrorRequest(input: unknown): AnySoulMirrorInput | null {
  const stripped = stripSoulMirrorPii(input);
  if (stripped.mode === 'personal') {
    const lens = parseLens(stripped.lens);
    const self = parsePersonalVector(stripped.self);
    if (!self) return null;
    if (stripped.locale !== undefined) {
      return {
        mode: 'personal',
        locale: normalizeSoulMirrorLocale(stripped.locale),
        lens,
        self,
      };
    }
    return { mode: 'personal', lens, self };
  }
  return sanitizeSoulMirrorRequest(stripped);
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
  locale?: SoulMirrorLocale,
): SoulMirrorInput {
  const pyA = computePersonalYear(chartA, targetYear).personalYearArcana;
  const pyB = computePersonalYear(chartB, targetYear).personalYearArcana;
  const directCenterSum = reduce22(chartA.nodes.E.value + chartB.nodes.E.value);
  const resolvedLocale = locale ? normalizeSoulMirrorLocale(locale) : undefined;

  return {
    ...(resolvedLocale && resolvedLocale !== 'en' ? { locale: resolvedLocale } : {}),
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

/**
 * Extracts a strictly zero-PII SoulMirrorPersonalInput from a solo Rule v1.1 chart.
 * Zero birth dates, years of birth, or personal names are included.
 */
export function buildPersonalSoulMirrorInputFromChart(
  chart: MatrixChart,
  lens: SoulMirrorLens,
  targetYear: 2026 | 2027,
  locale?: SoulMirrorLocale,
): SoulMirrorPersonalInput {
  const py = computePersonalYear(chart, targetYear).personalYearArcana;
  const counts = new Map<ArcanaNumber, number>();
  const keys = ['A', 'B', 'C', 'D', 'E', 'L', 'M', 'K', 'B1', 'B2'] as const;
  for (const key of keys) {
    const val = chart.nodes[key]?.value;
    if (val) counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  const repeatingArcana = Array.from(counts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([arcana]) => arcana)
    .slice(0, 4);
  const resolvedLocale = locale ? normalizeSoulMirrorLocale(locale) : undefined;

  return {
    mode: 'personal',
    ...(resolvedLocale && resolvedLocale !== 'en' ? { locale: resolvedLocale } : {}),
    lens,
    self: {
      a: chart.nodes.A.value,
      b: chart.nodes.B.value,
      c: chart.nodes.C.value,
      d: chart.nodes.D.value,
      e: chart.nodes.E.value,
      l: chart.nodes.L.value,
      m: chart.nodes.M.value,
      k: chart.nodes.K.value,
      tailKey: chart.karmicTail.key,
      personalYear: py,
      repeatingArcana,
      targetYear,
    },
  };
}

function getLensMeta(lens: SoulMirrorLens): SoulMirrorLensMeta {
  return SOUL_MIRROR_LENSES.find((item) => item.id === lens) ?? SOUL_MIRROR_LENSES[0];
}

function parseTailNumbers(tailKey: string): [ArcanaNumber, ArcanaNumber, ArcanaNumber] {
  return tailKey.split('-').map(Number) as [ArcanaNumber, ArcanaNumber, ArcanaNumber];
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
 * Generates the free rhythmic couples "Emotional Mirror" preview instantaneously
 * from pure Rule v1.1 Arcana integers (zero birth dates or names).
 */
export function composeEmotionalMirrorPreview(input: SoulMirrorInput): EmotionalMirrorPreview {
  const locale = normalizeSoulMirrorLocale(input.locale);
  if (locale === 'es' || locale === 'pt-BR') {
    return composeLocalizedCouplesPreview(input, locale);
  }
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

  const lineA =
    partnerA.a !== partnerA.e
      ? `Partner A wears ${maskA.roman} ${maskA.title} outward. Privately, ${coreA.roman} ${coreA.title} seeks ${voiceA.innerHunger}.`
      : `Partner A shows ${coreA.roman} ${coreA.title} plainly. Inside, that center seeks ${voiceA.innerHunger}.`;

  const lineB =
    partnerB.a !== partnerB.e
      ? `Partner B leads with ${maskB.roman} ${maskB.title} in public. At rest, ${coreB.roman} ${coreB.title} wants ${voiceB.innerHunger}.`
      : `Partner B holds a steady ${coreB.roman} ${coreB.title} core. It quietly wants ${voiceB.innerHunger}.`;

  const centerShift =
    shared.e !== shared.directCenterSum
      ? `Your direct centers add to ${directSumEntry.roman} ${directSumEntry.title}. Yet your four outer corners merge into ${sharedCore.roman} ${sharedCore.title}: ${union.unionTitle}.`
      : `Both your direct sum and merged corners meet at ${sharedCore.roman} ${sharedCore.title}: ${union.unionTitle}.`;

  const tailLines = [
    `Watch closely ${lensMeta.openingFrame}.`,
    `Tension surfaces ${lensMeta.frictionAngle}.`,
    `On Shared Tail ${shared.tailKey} (${sharedTail.title}), Partner A guards by ${loveVoiceA.protectiveHabit}.`,
    `Partner B answers by ${loveVoiceB.protectiveHabit}.`,
    `Naming that reflex aloud softens the room before silence turns into a verdict.`,
  ];

  const paragraph = stripMiddleDots([tailLines[0], lineA, lineB, centerShift, ...tailLines.slice(1)].join(' '));

  const unspokenQuestion =
    input.lens === 'long_term'
      ? `Which hidden errand or worry has one of us carried quietly this week, and how could we split it plainly?`
      : input.lens === 'new_spark'
        ? `What small pacing cue would help both of us stay open without guessing what a quiet pause means?`
        : input.lens === 'creative'
          ? `Where are we mistaking different working tempos (${coreA.roman} vs ${coreB.roman}) for different levels of care?`
          : stripMiddleDots(union.reflectionQuestion);

  const signatureTokens = [
    `A: ${coreA.roman} (${partnerA.e})`,
    `B: ${coreB.roman} (${partnerB.e})`,
    `Shared E: ${sharedCore.roman} (${shared.e})`,
    `Tail: ${shared.tailKey}`,
    `Bridge: ${getArcana(shared.m).roman} (${shared.m})`,
  ];

  return {
    headline: stripMiddleDots(`${union.unionTitle} — ${lensMeta.label} Mirror`),
    subhead: stripMiddleDots(
      `Partner A (${coreA.roman}) and Partner B (${coreB.roman}) through Shared Center ${sharedCore.roman} and Tail ${shared.tailKey}`,
    ),
    paragraph,
    unspokenQuestion,
    signatureTokens,
    lensLabel: lensMeta.label,
  };
}

/**
 * Generates the free Solo "Emotional Mirror" preview instantaneously
 * from pure Rule v1.1 Arcana integers (zero birth dates or names).
 */
export function composePersonalMirrorPreview(input: SoulMirrorPersonalInput): EmotionalMirrorPreview {
  const locale = normalizeSoulMirrorLocale(input.locale);
  if (locale === 'es' || locale === 'pt-BR') {
    return composeLocalizedPersonalPreview(input, locale);
  }
  const lensMeta = getLensMeta(input.lens);
  const { self } = input;
  const mask = getArcana(self.a);
  const talent = getArcana(self.b);
  const core = getArcana(self.e);
  const coreVoice = ARCANA_VOICE_PROFILES[self.e];
  const loveVoice = ARCANA_VOICE_PROFILES[self.l];
  const [tInner, tMid, tOuter] = parseTailNumbers(self.tailKey);
  const tail = describeKarmicTail(tInner, tMid, tOuter);

  const maskSentence =
    self.a !== self.e
      ? `Friends often read your ${mask.roman} ${mask.title} doorway first. Yet alone at night, your ${core.roman} ${core.title} center asks for ${coreVoice.innerHunger}.`
      : `People feel your ${core.roman} ${core.title} core right away. Beneath that clarity, you still crave ${coreVoice.innerHunger}.`;

  const paragraph = stripMiddleDots(
    [
      maskSentence,
      `Your Talent node ${talent.roman} ${talent.title} shapes how you solve problems under ${lensMeta.label.toLowerCase()} pressure.`,
      `On Karmic Tail ${self.tailKey} (${tail.title}), your guarded reflex is ${loveVoice.protectiveHabit}.`,
      `Notice that habit early tonight. Small honesty beats silent endurance every time.`,
    ].join(' '),
  );

  const unspokenQuestion =
    input.lens === 'long_term'
      ? `Which household expectation did I silently accept this week that I actually need to renegotiate?`
      : input.lens === 'new_spark'
        ? `When chemistry runs fast, what one boundary keeps my ${core.roman} center steady?`
        : input.lens === 'creative'
          ? `Which unfinished draft am I shielding out of pride instead of sharing for honest eyes?`
          : `Where did I wear ${mask.title} politeness when my ${core.title} self wanted a plainer answer?`;

  const signatureTokens = [
    `Mask A: ${mask.roman} (${self.a})`,
    `Core E: ${core.roman} (${self.e})`,
    `Love L: ${getArcana(self.l).roman} (${self.l})`,
    `Money K: ${getArcana(self.k).roman} (${self.k})`,
    `Tail: ${self.tailKey}`,
  ];

  return {
    headline: stripMiddleDots(`${mask.title} Doorway, ${core.title} Core`),
    subhead: stripMiddleDots(
      `Solo ${lensMeta.label} Mirror / Rule v1.1 / Tail ${self.tailKey} / ${self.targetYear} Year ${getArcana(self.personalYear).roman}`,
    ),
    paragraph,
    unspokenQuestion,
    signatureTokens,
    lensLabel: lensMeta.label,
  };
}

function lowerFirst(sentence: string): string {
  const trimmed = sentence.trim();
  if (!trimmed) return trimmed;
  if (
    /^(?:Partner\s+[AB]|I\b|II\b|III\b|IV\b|V\b|VI\b|VII\b|VIII\b|IX\b|X\b|XI\b|XII\b|XIII\b|XIV\b|XV\b|XVI\b|XVII\b|XVIII\b|XIX\b|XX\b|XXI\b|XXII\b)/.test(
      trimmed,
    )
  ) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

/**
 * Generates the full 5-chapter Couples Soul-Mirror dossier deterministically
 * with zero 8-gram duplication between emotionalMirror and Folio I.
 */
export function composeDeterministicSoulMirrorDossier(
  input: SoulMirrorInput,
  generatedAt: string = new Date().toISOString(),
): SoulMirrorDossier {
  const locale = normalizeSoulMirrorLocale(input.locale);
  if (locale === 'es' || locale === 'pt-BR') {
    return composeLocalizedCouplesDossier(input, locale, generatedAt);
  }
  const preview = composeEmotionalMirrorPreview(input);
  const lensMeta = getLensMeta(input.lens);
  const { partnerA, partnerB, shared } = input;

  const talentA = getArcana(partnerA.b);
  const talentB = getArcana(partnerB.b);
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
      ? `Both charts share ${shared.sharedArcanaNumbers.slice(0, 3).map(arcTag).join(', ')}. Familiar habits spark instant shorthand even when your styles differ.`
      : `Your main positions carry zero literal overlap. Each brings a fresh perceptual lens the other could not invent alone.`;

  // Folio I deepens magnetic recognition and complementarity — zero repetition of preview.paragraph.
  const chapter1: SoulMirrorChapter = {
    index: 1,
    folioRoman: 'I',
    slug: 'emotional-mirror',
    title: 'Why These Two Archetypes Recognize Each Other',
    subtitle: `Talent ${talentA.roman} and Talent ${talentB.roman} magnetized inside ${arcTag(shared.e)}`,
    arcanaRibbon: `Talents ${talentA.roman} + ${talentB.roman} / Union ${sharedCore.roman}`,
    body: stripMiddleDots(
      [
        `Picture ${lensMeta.attractionScene}. That is the setting where attraction between these charts feels unmistakable.`,
        `Partner A brings the craft of ${talentA.roman} ${talentA.title}. Partner B contributes ${talentB.roman} ${talentB.title}.`,
        overlapNote,
        `Seen through ${lensMeta.label.toLowerCase()}, ${lowerFirst(union.whyYouMet)}`,
        `Mutual curiosity keeps growing whenever neither person mistakes the other’s default gift for stubbornness.`,
      ].join(' '),
    ),
    locked: false,
    dinnerPrompt: preview.unspokenQuestion,
  };

  const chapter2: SoulMirrorChapter = {
    index: 2,
    folioRoman: 'II',
    slug: 'attachment-dance',
    title: 'The Unspoken Attachment Dance',
    subtitle: `Love Nodes ${loveA.roman} and ${loveB.roman} meeting at Shared Love ${sharedLove.roman}`,
    arcanaRibbon: `Love ${loveA.roman} x ${loveB.roman} -> ${sharedLove.roman}`,
    body: stripMiddleDots(
      [
        `In calm weeks, ${lowerFirst(union.emotionalSafety)}`,
        `Stress usually enters through ${lensMeta.attachmentScene}.`,
        `Partner A’s Love Node (${arcTag(partnerA.l)}, emblem: ${voiceLoveA.emblem}) softens with ${voiceLoveA.softeningCue}.`,
        `Partner B’s Love Node (${arcTag(partnerB.l)}, emblem: ${voiceLoveB.emblem}) eases with ${voiceLoveB.softeningCue}.`,
        `Merged Love ${sharedLove.roman} asks for plain warmth before mind-reading begins.`,
      ].join(' '),
    ),
    locked: false,
    partnerAVoice: stripMiddleDots(
      `What steadies Partner A (${loveA.roman}): ${voiceLoveA.softeningCue.charAt(0).toUpperCase()}${voiceLoveA.softeningCue.slice(1)}.`,
    ),
    partnerBVoice: stripMiddleDots(
      `What steadies Partner B (${loveB.roman}): ${voiceLoveB.softeningCue.charAt(0).toUpperCase()}${voiceLoveB.softeningCue.slice(1)}.`,
    ),
    dinnerPrompt: stripMiddleDots(union.communicationCue),
  };

  const ch3Teaser = capTeaserWords(
    `Inside ${lensMeta.loopScene}, Shared Tail ${shared.tailKey} (${sharedTail.title}) pulls both protective reflexes tight at once. Neither means harm, yet both wait for the first thaw. Folio III holds the exact de-escalation sequence and both verbatim repair openers.`,
    42,
  );

  const chapter3: SoulMirrorChapter = {
    index: 3,
    folioRoman: 'III',
    slug: 'two-voice-repair',
    title: 'Inside the Shared Karmic Tail — Two-Voice Repair Script',
    subtitle: `Shared Tail ${shared.tailKey} (${sharedTail.title})`,
    arcanaRibbon: `Tail ${shared.tailKey} / ${sharedTail.title}`,
    teaser: ch3Teaser,
    cliffhangerLabel: `Shared Tail ${shared.tailKey} midnight loop & verbatim Partner A / B repair scripts`,
    locked: false,
    body: stripMiddleDots(
      [
        `Every pair repeats one signature loop during ${lensMeta.loopScene}.`,
        `Your Shared Karmic Tail ${shared.tailKey} ("${sharedTail.title}") traces the pattern: ${sharedTail.shadowLoop}`,
        `${union.friction}`,
        `Breaking that cycle takes one calm opening line, not a midnight courtroom replay.`,
        `Speak the matching opener below before either tone sharpens.`,
      ].join(' '),
    ),
    partnerAVoice: stripMiddleDots(`Partner A (${coreA.roman}) repair opener: "${voiceCoreA.repairOpener}"`),
    partnerBVoice: stripMiddleDots(`Partner B (${coreB.roman}) repair opener: "${voiceCoreB.repairOpener}"`),
    dinnerPrompt: stripMiddleDots(union.conflictRepairScript),
  };

  const ch4Teaser = capTeaserWords(
    `Quiet friction builds while ${lensMeta.moneyScene}, where Money Node ${moneyA.roman} meets ${moneyB.roman} across Hinge ${sharedBridge.roman} ${sharedBridge.title}. Folio IV maps how both charts share bills, autonomy, and invisible labor without keeping silent score.`,
    42,
  );

  const chapter4: SoulMirrorChapter = {
    index: 4,
    folioRoman: 'IV',
    slug: 'home-money-bridge',
    title: 'Shared Home, Effort & Money Bridge',
    subtitle: `Resource Nodes ${moneyA.roman} and ${moneyB.roman} hinged on ${sharedBridge.roman} ${sharedBridge.title}`,
    arcanaRibbon: `Money ${moneyA.roman} x ${moneyB.roman} / Hinge ${sharedBridge.roman} / Shared ${sharedMoney.roman}`,
    teaser: ch4Teaser,
    cliffhangerLabel: `Money Nodes ${moneyA.roman} x ${moneyB.roman} & Hinge ${sharedBridge.roman} household effort rules`,
    locked: false,
    body: stripMiddleDots(
      [
        `Real compatibility gets tested while ${lensMeta.moneyScene}.`,
        `Partner A (${arcTag(partnerA.k)}) ${voiceMoneyA.moneyVoice}.`,
        `Partner B (${arcTag(partnerB.k)}) ${voiceMoneyB.moneyVoice}.`,
        `Your Hinge ${arcTag(shared.m)} filters both habits through ${sharedMoney.roman} ${sharedMoney.title}: ${union.sharedMoneyRhythm}`,
      ].join(' '),
    ),
    dinnerPrompt: `Name one expense that feels like breathing room for Partner A (${moneyA.roman}) and one that feels like shelter for Partner B (${moneyB.roman}).`,
  };

  const sameYear = partnerA.personalYear === partnerB.personalYear;
  const yearInterplay = sameYear
    ? `In ${shared.targetYear}, both walk through Personal Year ${arcTag(partnerA.personalYear)}. Your pacing stays naturally synced.`
    : `In ${shared.targetYear}, Partner A walks ${arcTag(partnerA.personalYear)} while Partner B walks ${arcTag(partnerB.personalYear)}. Naming that offset turns mismatched energy into teamwork.`;

  const ch5Teaser = capTeaserWords(
    sameYear
      ? `In ${shared.targetYear}, both charts share Personal Year ${arcTag(partnerA.personalYear)} — a rare synced cadence. Folio V pairs your shared season rhythm with a concrete ten-minute ritual tailored to ${lensMeta.ritualContext}.`
      : `In ${shared.targetYear}, Partner A walks ${arcTag(partnerA.personalYear)} while Partner B walks ${arcTag(partnerB.personalYear)}. Folio V turns that mismatched energy into an offset-season playbook plus your ten-minute reset ritual.`,
    42,
  );

  const chapter5: SoulMirrorChapter = {
    index: 5,
    folioRoman: 'V',
    slug: 'shared-season-ritual',
    title: `The ${shared.targetYear} Shared Season & Tonight’s Ritual`,
    subtitle: `${shared.targetYear} Cadence: A ${pyA.roman} / B ${pyB.roman} — ${lensMeta.label}`,
    arcanaRibbon: `${shared.targetYear}: ${pyA.roman} x ${pyB.roman}`,
    teaser: ch5Teaser,
    cliffhangerLabel: `${shared.targetYear} synced vs offset pacing & 10-minute reset ritual`,
    locked: false,
    body: stripMiddleDots(
      [
        yearInterplay,
        `Your priority right now is ${lensMeta.seasonScene}.`,
        `Longer term, ${lowerFirst(union.longTermHorizon)}`,
        `Try this during ${lensMeta.ritualContext}: ${union.tenMinuteRitual}`,
      ].join(' '),
    ),
    dinnerPrompt: stripMiddleDots(union.dateNightPrompt),
  };

  return {
    meta: {
      engine: 'deterministic-atelier',
      model: 'arcanapair-soul-mirror-v1.1',
      mode: 'couples',
      locale: 'en',
      tier: 'unlocked',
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

/**
 * Generates the full 4-chapter Personal Soul-Mirror dossier deterministically
 * for Solo visitors ($9.99 Personal Folio funnel) with zero 8-gram overlap on Folio I.
 */
export function composeDeterministicPersonalDossier(
  input: SoulMirrorPersonalInput,
  generatedAt: string = new Date().toISOString(),
): SoulMirrorDossier {
  const locale = normalizeSoulMirrorLocale(input.locale);
  if (locale === 'es' || locale === 'pt-BR') {
    return composeLocalizedPersonalDossier(input, locale, generatedAt);
  }
  const preview = composePersonalMirrorPreview(input);
  const lensMeta = getLensMeta(input.lens);
  const { self } = input;

  const mask = getArcana(self.a);
  const talent = getArcana(self.b);
  const core = getArcana(self.e);
  const love = getArcana(self.l);
  const hinge = getArcana(self.m);
  const money = getArcana(self.k);
  const py = getArcana(self.personalYear);
  const [tInner, tMid, tOuter] = parseTailNumbers(self.tailKey);
  const tail = describeKarmicTail(tInner, tMid, tOuter);

  const voiceCore = ARCANA_VOICE_PROFILES[self.e];
  const voiceLove = ARCANA_VOICE_PROFILES[self.l];
  const voiceMoney = ARCANA_VOICE_PROFILES[self.k];

  const repeatLine =
    self.repeatingArcana && self.repeatingArcana.length > 0
      ? `Repeating nodes highlight ${self.repeatingArcana.slice(0, 3).map(arcTag).join(', ')}. That echo doubles both the gift and the blind spot.`
      : `Your key vertices span distinct Arcana with no heavy repetition. Flexibility comes easily when you keep one clear anchor.`;

  const chapter1: SoulMirrorChapter = {
    index: 1,
    folioRoman: 'I',
    slug: 'mask-vs-core',
    title: 'Outer Mask vs. Private Core',
    subtitle: `How ${mask.roman} ${mask.title}, ${talent.roman} ${talent.title}, and ${core.roman} ${core.title} shape trust`,
    arcanaRibbon: `A ${mask.roman} / B ${talent.roman} / E ${core.roman}`,
    locked: false,
    body: stripMiddleDots(
      [
        `In everyday rooms, your ${mask.roman} doorway creates the first impression while ${core.roman} sets your true pace.`,
        `This shapes ${lensMeta.personalLensFocus}.`,
        repeatLine,
        `Your natural gift (${talent.title}) works cleanly once you stop hiding behind ${mask.title} polish.`,
        `Plain words save more energy than guessing how others interpret your mood.`,
      ].join(' '),
    ),
    dinnerPrompt: preview.unspokenQuestion,
  };

  const chapter2: SoulMirrorChapter = {
    index: 2,
    folioRoman: 'II',
    slug: 'love-attachment-reflex',
    title: 'Love Node & Attachment Reflex',
    subtitle: `Love Node ${love.roman} ${love.title} (${voiceLove.emblem})`,
    arcanaRibbon: `Love ${love.roman} / Emblem: ${voiceLove.emblem}`,
    teaser: capTeaserWords(
      `During ${lensMeta.attachmentScene}, Love Node ${love.roman} ${love.title} quietly reaches for ${voiceLove.emblem}. Folio II names the exact reassurance cue that lowers your armor plus a plain adult line for asking clearly.`,
      42,
    ),
    cliffhangerLabel: `Love Node ${love.roman} attachment reflex & adult softening cue`,
    locked: false,
    body: stripMiddleDots(
      [
        `Love Node ${love.roman} ${love.title} governs how you react during ${lensMeta.attachmentScene}.`,
        `Under calm skies, you relax quickly through ${voiceLove.softeningCue}.`,
        `When tension climbs, your instinct slips into ${voiceLove.protectiveHabit}.`,
        `Try speaking this line early: "${voiceCore.repairOpener}"`,
      ].join(' '),
    ),
    dinnerPrompt: `Name one quiet reassurance you hesitate to ask for until you feel depleted.`,
  };

  const chapter3: SoulMirrorChapter = {
    index: 3,
    folioRoman: 'III',
    slug: 'karmic-money-channel',
    title: 'Karmic Tail Blind Spot & Money Channel',
    subtitle: `Tail ${self.tailKey} (${tail.title}) meeting Money ${money.roman} via Hinge ${hinge.roman}`,
    arcanaRibbon: `Tail ${self.tailKey} / Money ${money.roman} / Hinge ${hinge.roman}`,
    teaser: capTeaserWords(
      `When ${lensMeta.moneyScene}, Tail ${self.tailKey} (${tail.title}) tugs quietly on Money Node ${money.roman} via Hinge ${hinge.roman}. Folio III maps the exact link between self-worth, energy pacing, and clean spending rules.`,
      42,
    ),
    cliffhangerLabel: `Tail ${self.tailKey} blind spot & Money Channel ${money.roman} rhythm`,
    locked: false,
    body: stripMiddleDots(
      [
        `Karmic Tail ${self.tailKey} ("${tail.title}") reveals a familiar tug: ${tail.shadowLoop}`,
        `That reflex shows up most sharply when ${lensMeta.moneyScene}.`,
        `Your Money Node ${arcTag(self.k)} ${voiceMoney.moneyVoice}.`,
        `Hinge ${arcTag(self.m)} keeps income and self-respect aligned when you simplify recurring commitments early.`,
      ].join(' '),
    ),
    dinnerPrompt: `Pick one recurring expense or obligation that drains focus and decide what cleaner rule replaces it.`,
  };

  const chapter4: SoulMirrorChapter = {
    index: 4,
    folioRoman: 'IV',
    slug: 'personal-season-reset',
    title: `${self.targetYear} Season & Ten-Minute Weekly Reset`,
    subtitle: `Personal Year ${py.roman} ${py.title} — ${lensMeta.label}`,
    arcanaRibbon: `${self.targetYear} Year ${py.roman} / ${py.keyword}`,
    teaser: capTeaserWords(
      `In ${self.targetYear}, Personal Year ${py.roman} ${py.title} quietly rewrites your weekly stamina. Folio IV shows what to cut first and anchors the season with a ten-minute ritual for ${lensMeta.ritualContext}.`,
      42,
    ),
    cliffhangerLabel: `${self.targetYear} Personal Year ${py.roman} cadence & 10-minute weekly reset`,
    locked: false,
    body: stripMiddleDots(
      [
        `In ${self.targetYear}, Personal Year ${arcTag(self.personalYear)} spotlights ${py.keyword.toLowerCase()}.`,
        `Through ${lensMeta.label.toLowerCase()}, focus on ${lensMeta.seasonScene}.`,
        `Set a ten-minute ritual during ${lensMeta.ritualContext}.`,
        `Write one boundary to keep, one small draft to finish, and one person to thank plainly.`,
      ].join(' '),
    ),
    dinnerPrompt: `Which single habit from last year no longer deserves a seat in your ${self.targetYear} calendar?`,
  };

  return {
    meta: {
      engine: 'deterministic-atelier',
      model: 'arcanapair-soul-mirror-v1.1',
      mode: 'personal',
      locale: 'en',
      tier: 'unlocked',
      lens: input.lens,
      lensLabel: lensMeta.label,
      ruleVersion: '1.1',
      generatedAt,
      privacyAttestation:
        'This report uses derived Arcana numbers, tail codes, lens and target year, not names or raw birth dates.',
    },
    headline: preview.headline,
    subhead: preview.subhead,
    emotionalMirror: preview.paragraph,
    unspokenQuestion: preview.unspokenQuestion,
    signatureTokens: preview.signatureTokens,
    chapters: [chapter1, chapter2, chapter3, chapter4],
    closingNote:
      'Offered as cultural tarot-numerology symbolism and an invitation to quiet self-reflection — never as prediction, verdict, or clinical counsel.',
  };
}

export function composeDeterministicAnySoulMirrorDossier(
  input: AnySoulMirrorInput,
  generatedAt: string = new Date().toISOString(),
): SoulMirrorDossier {
  return isPersonalSoulMirrorInput(input)
    ? composeDeterministicPersonalDossier(input, generatedAt)
    : composeDeterministicSoulMirrorDossier(input, generatedAt);
}

/**
 * Projects a dossier into either full unlocked form or server-enforced free-preview form.
 * Couples free-preview: Folios I-II full, Folios III-V teaser only (<=45 words, zero body/scripts).
 * Personal free-preview: Folio I full, Folios II-IV teaser only (<=45 words, zero body/scripts).
 */
export function applySoulMirrorPaywall(
  dossier: SoulMirrorDossier,
  tier: SoulMirrorTier,
): SoulMirrorDossier {
  if (tier === 'unlocked') {
    return {
      ...dossier,
      meta: { ...dossier.meta, tier: 'unlocked' },
      chapters: dossier.chapters.map((chapter) => ({
        ...chapter,
        locked: false,
      })),
    };
  }

  const gatedFromIndex = dossier.meta.mode === 'personal' ? 2 : 3;
  return {
    ...dossier,
    meta: { ...dossier.meta, tier: 'free-preview' },
    chapters: dossier.chapters.map((chapter) => {
      if (chapter.index < gatedFromIndex) {
        return { ...chapter, locked: false };
      }
      const teaser = capTeaserWords(chapter.teaser || chapter.body, 45);
      return {
        index: chapter.index,
        folioRoman: chapter.folioRoman,
        slug: chapter.slug,
        title: chapter.title,
        subtitle: chapter.subtitle,
        arcanaRibbon: chapter.arcanaRibbon,
        body: '',
        teaser,
        cliffhangerLabel:
          chapter.cliffhangerLabel ||
          getLockedCliffhangerFallback(chapter.folioRoman, dossier.meta.locale),
        locked: true,
      };
    }),
  };
}

export interface LlmPromptMessage {
  role: 'system' | 'user';
  content: string;
}

/**
 * Builds KV-Cache-friendly OpenAI-compatible messages:
 * - messages[0] is the byte-identical static SOUL_MIRROR_SYSTEM_PROMPT
 * - messages[1] contains compact derived Rule v1.1 integers only (zero PII)
 */
export function buildSoulMirrorLlmMessages(
  input: AnySoulMirrorInput,
  tier: SoulMirrorTier = 'unlocked',
): LlmPromptMessage[] {
  const locale = normalizeSoulMirrorLocale(input.locale);
  const systemPrompt = getSoulMirrorSystemPrompt(locale);
  const lensMeta = getLensMeta(input.lens);
  const formatArcTag = (n: ArcanaNumber) => {
    if (locale === 'es' || locale === 'pt-BR') {
      const info = getLocalizedArcana(n, locale);
      return `${info.roman} ${info.title}`;
    }
    return arcTag(n);
  };
  const formatArcKeyword = (n: ArcanaNumber) =>
    locale === 'es' || locale === 'pt-BR'
      ? getLocalizedArcana(n, locale).keyword
      : getArcana(n).keyword;
  const localizedLens =
    locale === 'es' || locale === 'pt-BR' ? getLocalizedLensCopy(input.lens, locale) : null;

  if (isPersonalSoulMirrorInput(input)) {
    const { self } = input;
    const [tInner, tMid, tOuter] = parseTailNumbers(self.tailKey);
    const tailTitle =
      locale === 'es' || locale === 'pt-BR'
        ? describeLocalizedKarmicTail(tInner, tMid, tOuter, locale).title
        : describeKarmicTail(tInner, tMid, tOuter).title;
    const payload = {
      mode: 'personal',
      ...(locale !== 'en' ? { locale } : {}),
      tier,
      ruleVersion: '1.1',
      lens: {
        id: lensMeta.id,
        label: localizedLens ? localizedLens.label : lensMeta.label,
        focus: localizedLens ? localizedLens.personalFocus : lensMeta.personalLensFocus,
      },
      targetYear: self.targetYear,
      self: {
        maskA: `${formatArcTag(self.a)} (${formatArcKeyword(self.a)})`,
        talentB: formatArcTag(self.b),
        coreE: `${formatArcTag(self.e)} (${formatArcKeyword(self.e)})`,
        loveL: formatArcTag(self.l),
        hingeM: formatArcTag(self.m),
        moneyK: formatArcTag(self.k),
        karmicTail: `${self.tailKey} (${tailTitle})`,
        personalYear: `${self.targetYear}: ${formatArcTag(self.personalYear)}`,
        repeatingArcana: (self.repeatingArcana ?? []).map(formatArcTag),
      },
    };
    const scopeHint =
      locale === 'es'
        ? tier === 'free-preview'
          ? 'Para tier="free-preview", escribe completo el Folio 1 (105-135 palabras) y devuelve solo index/title/subtitle/teaser (30-40 palabras, <=42) para los Folios 2-4.'
          : 'Para tier="unlocked", escribe completos los 4 folios.'
        : locale === 'pt-BR'
          ? tier === 'free-preview'
            ? 'Para tier="free-preview", escreva completo o Fólio 1 (105-135 palavras) e retorne apenas index/title/subtitle/teaser (30-40 palavras, <=42) para os Fólios 2-4.'
            : 'Para tier="unlocked", escreva completos os 4 fólios.'
          : tier === 'free-preview'
            ? 'For tier="free-preview", write full Folio 1 (105-140w) and return only index/title/subtitle/teaser (20-30w, <=30 words) for Folios 2-4.'
            : 'For tier="unlocked", write all 4 full folios.';
    const userInstruction =
      locale === 'es'
        ? `Redacta el JSON Soul-Mirror de ArcanaPair 100% en español (tú, sin vosotros, claves JSON en inglés) usando solo este vector Regla v1.1 sin PII (${scopeHint}):`
        : locale === 'pt-BR'
          ? `Redija o JSON Soul-Mirror do ArcanaPair 100% em português brasileiro (você, chaves JSON em inglês) usando apenas este vetor Regra v1.1 sem PII (${scopeHint}):`
          : `Compose the ArcanaPair Soul-Mirror JSON dossier strictly from this zero-PII Rule v1.1 vector (${scopeHint}):`;
    return [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `${userInstruction}\n${JSON.stringify(payload)}`,
      },
    ];
  }

  const { partnerA, partnerB, shared } = input;
  const [tInner, tMid, tOuter] = parseTailNumbers(shared.tailKey);
  const sharedTailTitle =
    locale === 'es' || locale === 'pt-BR'
      ? describeLocalizedKarmicTail(tInner, tMid, tOuter, locale).title
      : describeKarmicTail(tInner, tMid, tOuter).title;
  const union = getCompatibilityArchetype(shared.e);

  const payload = {
    mode: 'couples',
    ...(locale !== 'en' ? { locale } : {}),
    tier,
    ruleVersion: '1.1',
    lens: {
      id: lensMeta.id,
      label: localizedLens ? localizedLens.label : lensMeta.label,
      focus: localizedLens ? localizedLens.subtitle : lensMeta.tagline,
    },
    targetYear: shared.targetYear,
    partnerA: {
      maskA: `${formatArcTag(partnerA.a)} (${formatArcKeyword(partnerA.a)})`,
      talentB: formatArcTag(partnerA.b),
      coreE: `${formatArcTag(partnerA.e)} (${formatArcKeyword(partnerA.e)})`,
      loveL: formatArcTag(partnerA.l),
      hingeM: formatArcTag(partnerA.m),
      moneyK: formatArcTag(partnerA.k),
      karmicTail: partnerA.tailKey,
      personalYear: `${shared.targetYear}: ${formatArcTag(partnerA.personalYear)}`,
    },
    partnerB: {
      maskA: `${formatArcTag(partnerB.a)} (${formatArcKeyword(partnerB.a)})`,
      talentB: formatArcTag(partnerB.b),
      coreE: `${formatArcTag(partnerB.e)} (${formatArcKeyword(partnerB.e)})`,
      loveL: formatArcTag(partnerB.l),
      hingeM: formatArcTag(partnerB.m),
      moneyK: formatArcTag(partnerB.k),
      karmicTail: partnerB.tailKey,
      personalYear: `${shared.targetYear}: ${formatArcTag(partnerB.personalYear)}`,
    },
    shared: {
      mergedCenterE:
        locale === 'en'
          ? `${arcTag(shared.e)} — ${union.unionTitle}`
          : `${formatArcTag(shared.e)} (${formatArcKeyword(shared.e)})`,
      directCenterSum: `${partnerA.e} + ${partnerB.e} -> ${formatArcTag(shared.directCenterSum)}`,
      loveL: formatArcTag(shared.l),
      hingeM: formatArcTag(shared.m),
      moneyK: formatArcTag(shared.k),
      karmicTail: `${shared.tailKey} (${sharedTailTitle})`,
      overlappingArcana: shared.sharedArcanaNumbers.map(formatArcTag),
    },
  };

  const scopeHint =
    locale === 'es'
      ? tier === 'free-preview'
        ? 'Para tier="free-preview", escribe completos los Folios 1-2 (105-135 palabras cada uno, escenas concretas) y devuelve solo index/title/subtitle/teaser (30-40 palabras, <=42) para los Folios 3-5.'
        : 'Para tier="unlocked", escribe completos los 5 folios.'
      : locale === 'pt-BR'
        ? tier === 'free-preview'
          ? 'Para tier="free-preview", escreva completos os Fólios 1-2 (105-135 palavras cada, cenas concretas) e retorne apenas index/title/subtitle/teaser (30-40 palavras, <=42) para os Fólios 3-5.'
          : 'Para tier="unlocked", escreva completos os 5 fólios.'
        : tier === 'free-preview'
          ? 'For tier="free-preview", write full Folios 1-2 (105-140w each, vivid scenes) and return only index/title/subtitle/teaser (20-30w, <=30 words) for Folios 3-5.'
          : 'For tier="unlocked", write all 5 full folios.';
  const userInstruction =
    locale === 'es'
      ? `Redacta el JSON Soul-Mirror de ArcanaPair 100% en español (ustedes, Persona A y Persona B, sin vosotros, claves JSON en inglés) usando solo este vector Regla v1.1 sin PII (${scopeHint}):`
      : locale === 'pt-BR'
        ? `Redija o JSON Soul-Mirror do ArcanaPair 100% em português brasileiro (vocês, Pessoa A e Pessoa B, chaves JSON em inglês) usando apenas este vetor Regra v1.1 sem PII (${scopeHint}):`
        : `Compose the ArcanaPair Soul-Mirror JSON dossier strictly from this zero-PII Rule v1.1 vector (${scopeHint}):`;
  return [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `${userInstruction}\n${JSON.stringify(payload)}`,
    },
  ];
}
