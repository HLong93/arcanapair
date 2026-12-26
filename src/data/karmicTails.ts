import type { KarmicTailEntry } from '../types/matrix';
import { getArcana } from './arcana';

/**
 * The complete set of 26 mathematically reachable solo Karmic Tail triples
 * (D2-D1-D) derived from valid calendar birth dates (A in 1..22, B in 1..12,
 * C in 1..22) under Rule v1.0 reduction (digits summed while > 22).
 *
 * Invariants satisfied by every entry:
 *   1. middle === reduce22(inner + outer)
 *   2. inner % 9 === (3 * outer) % 9  (hence inner is always a multiple of 3)
 *
 * All prose is 100% original cultural self-reflection commentary.
 */
export const KARMIC_TAILS: KarmicTailEntry[] = [
  {
    key: '3-7-22',
    inner: 3,
    middle: 7,
    outer: 22,
    title: 'The Hearth and the Open Road',
    corePattern:
      'This triad holds a quiet tug between comfort and movement: longing to build warm, rooted shelter while simultaneously guarding the freedom to step away whenever walls begin to feel narrow.',
    shadowLoop:
      'Under strain, domestic care can feel like an obligation to outrun, or wanderlust can become an excuse to keep commitments half-unpacked. Alternating between over-nesting and sudden exits keeps neither desire satisfied.',
    growthInvitation:
      'Treat freedom and belonging as complementary crafts rather than rivals. Roots feel spacious when routines stay flexible, and exploration feels richer when there is a calm home base to return to.',
    relationalEcho:
      'Partners may read shifting pacing as hesitation unless both name their rhythms aloud. Planning solo breathing room inside reliable weekly anchors reassures everyone involved.',
    firstPractice:
      'Agree on one recurring shared anchor each week and one protected block of unscheduled personal time—honoring both with equal warmth.',
    reflectionQuestion:
      'What small change would make your daily commitments feel chosen freely rather than confining?',
  },
  {
    key: '3-13-10',
    inner: 3,
    middle: 13,
    outer: 10,
    title: 'The Pruning Season',
    corePattern:
      'Care, decisive renewal, and shifting cycles meet in this pattern. There is an instinctive gift for helping projects, households, and seasons move gracefully from bloom through quiet release into fresh form.',
    shadowLoop:
      'Tension shows up either as holding tightly to depleted arrangements out of warmth, or clearing the table too abruptly before the natural cycle finishes. Swinging between nostalgia and sudden reset creates needless fatigue.',
    growthInvitation:
      'Honor endings as thoughtful stewardship rather than failure. Letting finished chapters conclude cleanly preserves the energy needed to notice what is genuinely ready to grow next.',
    relationalEcho:
      'In close bonds, giving others permission to change pace prevents caretaking from feeling controlling. Updating shared plans each season keeps affection nimble.',
    firstPractice:
      'Choose one outdated habit or clutter corner and retire it gently, marking one thing it taught you before moving on.',
    reflectionQuestion:
      'Which chapter in your routine is already tapering naturally, waiting simply for a gracious closing?',
  },
  {
    key: '3-22-19',
    inner: 3,
    middle: 22,
    outer: 19,
    title: 'The Open Courtyard',
    corePattern:
      'Abundant care, beginner’s lightness, and straightforward warmth combine here. This pattern resonates with hospitality, playful creativity, and the wish to make shared spaces feel unforced and bright.',
    shadowLoop:
      'Out of balance, generosity can drift into over-hosting, taking responsibility for everyone’s mood, or glossing over quiet discomfort with relentless cheerfulness. Play can hide a reluctance to sit with ordinary gravity.',
    growthInvitation:
      'Let warmth stay candid and proportionate. Real welcome makes room for silence, tired days, and imperfect rooms—not only high spirits.',
    relationalEcho:
      'Others often lean on this bright tone for reassurance. Asking directly for support on low-energy days balances the ledger without dimming the relationship.',
    firstPractice:
      'Invite someone into an unpolished moment—an ordinary meal or half-finished thought—without smoothing the edges first.',
    reflectionQuestion:
      'Where do you keep smiling through fatigue when honest simplicity would feel far kinder?',
  },
  {
    key: '6-5-17',
    inner: 6,
    middle: 5,
    outer: 17,
    title: 'The Quiet Desk and the Open Stage',
    corePattern:
      'Aesthetic choice, principled study, and visible clarity weave together in this signature. It leans toward refining craft thoughtfully so meaningful ideas can reach daylight with integrity.',
    shadowLoop:
      'Strain often appears as comparing early drafts against distant ideals, or waiting endlessly for external endorsement before sharing honest work. Perfectionism disguises itself as respect for tradition.',
    growthInvitation:
      'Measure craft by clarity and usefulness rather than faultless applause. Sharing earnest, well-considered work teaches far more than polishing it in secret.',
    relationalEcho:
      'Admiration sometimes puts partners or mentors on a quiet pedestal. Seeing human limits gently invites truer companionship than idealization ever can.',
    firstPractice:
      'Publish, send, or speak aloud one thoughtful observation you have hesitated to share because it felt merely good rather than spotless.',
    reflectionQuestion:
      'What standard of quality genuinely serves your work, and what part mainly shields you from ordinary feedback?',
  },
  {
    key: '6-8-20',
    inner: 6,
    middle: 8,
    outer: 20,
    title: 'The Inherited Choice',
    corePattern:
      'Conscious choice, fairness, and honest reckoning meet here. This triad explores the delicate threshold between honoring family history and authoring agreements that fit the present day.',
    shadowLoop:
      'Under pressure, decisions can feel weighed down by unspoken family expectations, subtle guilt, or harsh mental audits of who disappointed whom. Trying to settle every old debt steals focus from today’s bond.',
    growthInvitation:
      'Respect the past without treating it as a binding script. Choosing transparently—even when choices differ from earlier generations—creates cleaner fairness for everyone.',
    relationalEcho:
      'Notice when current disagreements carry echoes of older family rooms. Naming that context plainly cools tension into shared curiosity.',
    firstPractice:
      'Write down one inherited expectation about partnership or work and rewrite it as a sentence that honestly reflects your values today.',
    reflectionQuestion:
      'Which agreement in your life feels genuinely mutual, and which one quietly echoes an older household rule?',
  },
  {
    key: '6-14-8',
    inner: 6,
    middle: 14,
    outer: 8,
    title: 'The Measured Accord',
    corePattern:
      'Taste, calm proportion, and clear reciprocity form a finely calibrated triad. There is natural sensitivity to balance—knowing how tone, fairness, and patience turn disparate elements into harmony.',
    shadowLoop:
      'When tense, grace can over-correct into smoothing away legitimate friction or tallying subtle imbalances silently instead of naming them kindly. Keeping things pleasant becomes a substitute for keeping them honest.',
    growthInvitation:
      'Allow healthy contrast inside your notion of harmony. A frank, courteous disagreement cleared early preserves far more genuine balance than months of polite restraint.',
    relationalEcho:
      'Partners appreciate the steadiness here, yet may not realize small resentments are accumulating until tone turns cool. Brief weekly check-ins prevent quiet buildup.',
    firstPractice:
      'Voice one small preference or fairness adjustment calmly the same day it arises rather than postponing it for smoother weather.',
    reflectionQuestion:
      'What mild tension have you been keeping tidy on the surface that deserves a calm, straightforward conversation?',
  },
  {
    key: '6-17-11',
    inner: 6,
    middle: 17,
    outer: 11,
    title: 'The Crafted Spotlight',
    corePattern:
      'Devotion to beauty, open clarity, and steady endurance come together in this pattern. It reflects the capacity to sustain demanding creative or relational effort while keeping it approachable and luminous.',
    shadowLoop:
      'Out of balance, desire to shine warmly can cross into over-exertion, pushing past quiet exhaustion to maintain an effortless appearance. Frustration rises when visible dedication seems unnoticed.',
    growthInvitation:
      'Build rhythm into endurance so effort stays sustainable and unhurried. Genuine warmth carries further when rest is honored openly rather than hidden behind composure.',
    relationalEcho:
      'Letting trusted people witness the unglamorous middle of an effort invites real partnership instead of polite admiration from the sidelines.',
    firstPractice:
      'Share one candid update about a workload or limit before fatigue forces an abrupt halt.',
    reflectionQuestion:
      'Where are you investing heroic stamina to uphold an image that could instead be simplified gracefully?',
  },
  {
    key: '6-20-14',
    inner: 6,
    middle: 20,
    outer: 14,
    title: 'The Reconciled Table',
    corePattern:
      'Connection, generational awareness, and gentle synthesis converge here. This triad speaks to weaving contrasting personal histories into a calm, coherent everyday pace.',
    shadowLoop:
      'In strain, empathy can become over-responsibility for reconciling people who are not yet ready to meet halfway. Nostalgia or impatience can disrupt steady progress.',
    growthInvitation:
      'Practice patient mediation without carrying the outcome alone. Offer clarity and warmth at the table, then allow each person to choose their own seat and tempo.',
    relationalEcho:
      'Naming family scripts around affection and repair softens misunderstandings early, helping both partners build fresh customs rather than repeating old debates.',
    firstPractice:
      'Ask one curious, non-leading question about a valued custom from a partner’s or friend’s upbringing and listen fully.',
    reflectionQuestion:
      'Which family rhythm are you proud to keep alive, and which tiny adjustment helps it fit your own home?',
  },
  {
    key: '9-3-21',
    inner: 9,
    middle: 3,
    outer: 21,
    title: 'The Archivist’s Horizon',
    corePattern:
      'Deep reflection, nurturing craft, and wide perspective meet in this expansive pattern. It pairs love of solitary study with appreciation for diverse worlds, cultures, and finished bodies of work.',
    shadowLoop:
      'Tension surfaces as feeling pulled between retreat and broad contribution—either keeping rich ideas sheltered inside a small room or scattering attention across too many horizons to tend any one deeply.',
    growthInvitation:
      'Carry one modest, well-tended insight from the quiet study out into the broader courtyard. Completion links solitude back to community.',
    relationalEcho:
      'Rich inner life needs occasional plain translation. Sharing what excites your curiosity bridges quiet privacy and shared adventure.',
    firstPractice:
      'Gather three notes from recent reading or reflection into one concise page someone else can actually use.',
    reflectionQuestion:
      'What quiet fascination have you tended privately that could become a bridge to someone beyond your usual circle?',
  },
  {
    key: '9-9-18',
    inner: 9,
    middle: 9,
    outer: 18,
    title: 'The Lantern in the Mist',
    corePattern:
      'Twofold solitude meets vivid imagination here. This contemplative triad prizes quiet nuance, symbolic depth, and the patient art of letting meaning emerge slowly rather than under harsh glare.',
    shadowLoop:
      'When unanchored, privacy and imagination amplify each other into circular worry, second-guessing quiet pauses, or drifting far from everyday feedback. Ambiguity feels heavier when examined alone for too long.',
    growthInvitation:
      'Anchor reflective depth in daylight checkpoints. A trusted friend, a brisk walk, or plain written facts keep imagination luminous rather than foggy.',
    relationalEcho:
      'Silence in this pattern rarely signals indifference; it often signals deep processing. Saying “I need a quiet hour and will circle back” prevents unnecessary worry.',
    firstPractice:
      'When a thought loops twice after dusk, jot down one plain checkable question and wait for morning light to ask it.',
    reflectionQuestion:
      'Which quiet comfort helps your imagination feel clear and curious rather than crowded with guesswork?',
  },
  {
    key: '9-12-3',
    inner: 9,
    middle: 12,
    outer: 3,
    title: 'The Quiet Caretaker',
    corePattern:
      'Introspection, reframed empathy, and warm stewardship align in this gentle signature. There is natural skill for tending details behind the scenes and noticing what others overlook.',
    shadowLoop:
      'Under pressure, devotion can tilt toward silent self-sacrifice—absorbing extra work without asking, then quietly pulling back into solitude when exhaustion settles in. Unspoken needs feel obvious from the inside yet invisible across the room.',
    growthInvitation:
      'Let care be sustainable and visible. Naming what helps you stay rested turns behind-the-scenes service into balanced partnership.',
    relationalEcho:
      'Allowing others to return practical kindness—even imperfectly—strengthens reciprocity and frees you from carrying every quiet chore alone.',
    firstPractice:
      'Accept one small offer of help this week completely, without hovering or tidying it over afterward.',
    reflectionQuestion:
      'Where does quiet self-reliance begin to cross into depriving both yourself and others of genuine reciprocity?',
  },
  {
    key: '9-15-6',
    inner: 9,
    middle: 15,
    outer: 6,
    title: 'The Candor Behind the Curtain',
    corePattern:
      'Private discernment, candid appetite, and relational choice meet here. It asks for uncommon honesty about what genuinely draws you closer—and where polite reserve hides deeper wants.',
    shadowLoop:
      'Out of balance, fear of rejection can keep real desires tucked away while testing closeness indirectly or scrutinizing motives from a safe distance. Intensity rises precisely around what remains unspoken.',
    growthInvitation:
      'Bring plain warmth and unembarrassed honesty to simple wants. Being known clearly—imperfections included—is steadier than being admired selectively.',
    relationalEcho:
      'Replacing oblique hints with gentle, direct preferences disarms power dynamics and lets real tenderness settle in.',
    firstPractice:
      'State one modest desire plainly in a safe conversation without cushioning it with hints or irony.',
    reflectionQuestion:
      'What honest wish becomes much simpler—and far kinder—once you stop pretending you do not mind either way?',
  },
  {
    key: '9-18-9',
    inner: 9,
    middle: 18,
    outer: 9,
    title: 'The Mirror Study',
    corePattern:
      'Bookended by reflection with imagination at its center, this rare symmetrical pattern treasures solitude, rich inner imagery, and thoughtful synthesis distilled away from rush.',
    shadowLoop:
      'When over-extended, inward focus can create an echo chamber where doubts feel magnified and everyday conversation feels oddly distant. Leaving impressions unspoken makes minor ripples seem larger than they are.',
    growthInvitation:
      'Pair your contemplative gift with steady tactile anchors: craft, movement, simple meals, and occasional candid exchanges with grounded peers.',
    relationalEcho:
      'Partners benefit enormously from gentle transparency about pacing. Inviting someone briefly into the doorway of your inner world creates trust without demanding constant talk.',
    firstPractice:
      'Translate one recurring mood or image into something tangible—a sketch, meal, short paragraph, or brisk walk—before analyzing it further.',
    reflectionQuestion:
      'What grounded everyday activity reliably reminds you that clarity lives outside the thinking loop too?',
  },
  {
    key: '12-16-4',
    inner: 12,
    middle: 16,
    outer: 4,
    title: 'The Compassionate Rebuild',
    corePattern:
      'Empathy, structural candor, and grounded order intersect here. This pattern studies how to support others honestly while maintaining clear, resilient frameworks that hold up under real weight.',
    shadowLoop:
      'Under strain, tension bounces between yielding too much to keep peace and clamping down abruptly when limits snap. Fragile bargains collapse only after patience has been stretched thin.',
    growthInvitation:
      'Build gentle boundaries early while goodwill is high. Sturdy structures protect empathy far better than endless unspoken concessions.',
    relationalEcho:
      'Clarity about roles, budgets, and workloads frees warmth to breathe. Saying clearly what is feasible beats rescuing an unworkable plan quietly.',
    firstPractice:
      'Identify one recurring commitment with blurry edges and sketch two simple, fair boundaries before the week resumes.',
    reflectionQuestion:
      'Which honest boundary set calmly today would keep tomorrow’s care genuinely generous?',
  },
  {
    key: '12-19-7',
    inner: 12,
    middle: 19,
    outer: 7,
    title: 'The Rested Vanguard',
    corePattern:
      'Alternate vision, candid warmth, and directed momentum combine in this dynamic triad. It excels at seeing creative detours others miss and rallying calm spirit to carry plans forward.',
    shadowLoop:
      'In strain, urgency pushes past real limits—saying yes to every worthy detour, absorbing team stress personally, then mistaking exhaustion for waning commitment. Rest gets postponed behind the next milestone.',
    growthInvitation:
      'Protect deliberate pauses as part of forward motion. Clear pacing keeps optimism trustworthy and lets original perspective stay sharp.',
    relationalEcho:
      'Shared adventures shine brighter when travel pace and downtime are agreed upon honestly before departure.',
    firstPractice:
      'Place one unmovable pause on this week’s calendar before filling in any fresh obligations.',
    reflectionQuestion:
      'What would change if you treated scheduled rest as essential navigation rather than lost speed?',
  },
  {
    key: '15-5-8',
    inner: 15,
    middle: 5,
    outer: 8,
    title: 'The Candid Ledger',
    corePattern:
      'Clear sight into desire, living principle, and reciprocity meet in this incisive signature. It carries a talent for spotting unspoken rules, naming incentives plainly, and straightening crooked bargains.',
    shadowLoop:
      'Out of balance, sharp perception tilts toward moralizing, policing minor slips, or insisting on airtight fairness while overlooking softer human context. Controlling the rules can mask a wish to feel safe.',
    growthInvitation:
      'Lead with curiosity before verdict. Holding honest standards alongside genuine humility turns sharp discernment into trustworthy wisdom.',
    relationalEcho:
      'Agreements thrive when written and revisited with warmth rather than wielded during frustration. Letting minor imperfections pass without a speech fosters ease.',
    firstPractice:
      'Replace one silent critique today with a calm, curious question assuming the other person may simply hold different facts.',
    reflectionQuestion:
      'Where would forgiving a small imperfect rule accomplish more honesty than enforcing the letter of it?',
  },
  {
    key: '15-8-11',
    inner: 15,
    middle: 8,
    outer: 11,
    title: 'The Measured Flame',
    corePattern:
      'Intensity, reciprocity, and sustained endurance weave through this potent triad. It reflects strong vital drive capable of accomplishing deep, demanding work once paired with lucid self-restraint.',
    shadowLoop:
      'When tense, urgency can surge into impatience, blunt confrontations, or proving strength by refusing to soften. Frustration with slower paces invites friction that drains far more energy than the task itself.',
    growthInvitation:
      'Channel vigor into clear, fair craftsmanship rather than contests of will. Poise shows up brightest when force is unnecessary.',
    relationalEcho:
      'Cooling high-voltage moments by stepping away briefly—with an explicit promise to return—keeps honesty constructive and preserves mutual safety.',
    firstPractice:
      'Insert a deliberate ten-minute pause before answering any message that sparks immediate heat or defensiveness.',
    reflectionQuestion:
      'What quiet strength becomes available when you let a tense moment cool before choosing your words?',
  },
  {
    key: '15-20-5',
    inner: 15,
    middle: 20,
    outer: 5,
    title: 'The Family Mirror',
    corePattern:
      'Unflinching candor, generational reckoning, and inherited principle meet here. This classic triad examines family stories about loyalty, control, and approval—keeping the genuine warmth while retiring stale scripts.',
    shadowLoop:
      'Under strain, irritation flares sharpest around relatives or rules that mirror traits we judge in ourselves. Trying to rewrite someone else’s beliefs keeps old arguments looping across decades.',
    growthInvitation:
      'Begin reconciliation with quiet self-honesty. Outgrowing an inherited habit respectfully requires neither rebellion nor compliance—only steady presence.',
    relationalEcho:
      'Close partners flourish when they can distinguish old family echoes from the person actually standing in the kitchen today.',
    firstPractice:
      'Name one inherited family habit—helpful or prickly—and thank it briefly for how it once served, before choosing your current response.',
    reflectionQuestion:
      'Which household debate loses its charge the moment you release the need to win the other person’s agreement?',
  },
  {
    key: '18-3-12',
    inner: 18,
    middle: 3,
    outer: 12,
    title: 'The Tide and the Garden',
    corePattern:
      'Imagination, grounded care, and gentle reframing meet in this poetic triad. It blends atmospheric sensitivity with a longing to shape tender, restorative spaces for everyday living.',
    shadowLoop:
      'In imbalance, porous empathy absorbs nearby moods too readily, blurring where another person’s unease ends and your own day begins. Exhaustion can arrive disguised as quiet resentment or foggy distraction.',
    growthInvitation:
      'Anchor tenderness inside ordinary routines—regular meals, clear sleep, tangible craft. Caring for yourself visibly strengthens the sanctuary you share.',
    relationalEcho:
      'Checking in directly rather than intuiting unspoken trouble keeps gentle care grounded in reality instead of worry.',
    firstPractice:
      'Step outside for ten quiet minutes after absorbing heavy news or emotions, noting five solid details right in front of you.',
    reflectionQuestion:
      'What ordinary physical boundary keeps your empathy warm and clear rather than foggy or drained?',
  },
  {
    key: '18-6-6',
    inner: 18,
    middle: 6,
    outer: 6,
    title: 'The Double Mirror of Affection',
    corePattern:
      'Vivid imagination paired with doubled Lovers resonance emphasizes longing for beauty, sincere connection, and heartfelt belonging. Sensitivity to tone and aesthetic nuance runs unusually deep here.',
    shadowLoop:
      'Under pressure, yearning can swing between idealizing closeness and hesitating to commit for fear of losing perfection. Small ambiguities can feel charged with far more meaning than the facts warrant.',
    growthInvitation:
      'Fall gently in love with real, ordinary reciprocity—including imperfect timing, clear talks, and modest routines that prove far sturdier than daydreaming.',
    relationalEcho:
      'Asking for explicit reassurance plainly, without testing or hinting, clears the haze rapidly and invites steady affection.',
    firstPractice:
      'Replace one silent comparison against an ideal image with one specific appreciation for what is genuinely present today.',
    reflectionQuestion:
      'What quiet charm inside your real, ordinary connections becomes clearer once you soften the search for flawlessness?',
  },
  {
    key: '18-6-15',
    inner: 18,
    middle: 6,
    outer: 15,
    title: 'The Unveiled Wish',
    corePattern:
      'Imagination, conscious choice, and candid appetite form a richly layered triad. It invites looking honestly at fascination, charisma, and longing—distinguishing luminous curiosity from passing distraction.',
    shadowLoop:
      'When tense, secrecy or mixed signals can keep choices hazy, mistaking dramatic tension for genuine intimacy. Self-doubt widens whenever action drifts out of step with stated values.',
    growthInvitation:
      'Let daylight curiosity replace hushed speculation. Plain values paired with honest appetite create choices you feel genuinely calm standing behind.',
    relationalEcho:
      'Transparency about boundaries, attention, and expectations turns intense chemistry into dependable companionship.',
    firstPractice:
      'Check one recurring fascination against three plain words: does it feel clearer, steadier, and kinder in morning light?',
    reflectionQuestion:
      'What choice becomes unmistakably quiet and clear once drama and guesswork are gently set aside?',
  },
  {
    key: '18-9-9',
    inner: 18,
    middle: 9,
    outer: 9,
    title: 'The Night Lamp',
    corePattern:
      'Rich imagination backed by doubled Hermit depth signals a mind tuned to nuance, quiet craft, and unhurried mastery. There is remarkable patience for reading subtle textures that louder paces miss.',
    shadowLoop:
      'Out of balance, rich inner rooms turn insular—postponing visible sharing out of fear of misunderstanding, or ruminating quietly until simple practical errands feel daunting.',
    growthInvitation:
      'Carry one modest draft out of the lamp’s circle regularly. Reality is rarely as unforgiving as an unshared thought rehearsed at midnight.',
    relationalEcho:
      'Plain verbal check-ins bridge the gap between deep reflection and visible warmth, reminding loved ones that quiet means care rather than withdrawal.',
    firstPractice:
      'Turn one half-formed notion into a simple spoken sentence or brief note shared with someone grounded and kind.',
    reflectionQuestion:
      'Where would gentle contact with daylight ease a weight your mind has been trying to solve entirely indoors?',
  },
  {
    key: '21-4-10',
    inner: 21,
    middle: 4,
    outer: 10,
    title: 'The Moving Framework',
    corePattern:
      'Broad horizons, sturdy order, and shifting timing align in this architectural triad. It naturally bridges wide cultural or strategic curiosity with dependable systems that keep real work afloat.',
    shadowLoop:
      'When stressed, control and restlessness collide—either clinging tightly to rigid blueprints while conditions shift, or drifting away from structure whenever boredom arrives.',
    growthInvitation:
      'Design frameworks light enough to adapt each season yet clear enough to shelter steady effort. Discipline enables wide freedom.',
    relationalEcho:
      'Shared long-term plans thrive when milestones stay explicit while leaving flexible pockets for changing seasons and surprise turns.',
    firstPractice:
      'Streamline one overly elaborate plan into three durable anchors and one flexible buffer.',
    reflectionQuestion:
      'Which rule genuinely supports your wider horizon, and which one mainly resists a healthy change of pace?',
  },
  {
    key: '21-7-13',
    inner: 21,
    middle: 7,
    outer: 13,
    title: 'The Crossing',
    corePattern:
      'Expansive vision, directed motion, and clean renewal come together here. This signature feels closely at home during chapter changes—translating big transitions into decisive, well-paced journeys.',
    shadowLoop:
      'Under strain, momentum grows abrupt—discarding functioning systems before alternatives are built, or chasing constant reinvention to evade settling quietly into finished ground.',
    growthInvitation:
      'Practice unhurried transitions. Pause briefly between chapters to honor what worked before setting course for the next stretch.',
    relationalEcho:
      'Sharing transition thoughts early keeps partners walking beside you rather than startled by sudden turns.',
    firstPractice:
      'Before starting your next big shift, list two things from the current chapter you intentionally want to carry forward intact.',
    reflectionQuestion:
      'When does a fresh horizon represent genuine growth, and when is it simply impatience with quiet consolidation?',
  },
  {
    key: '21-10-7',
    inner: 21,
    middle: 10,
    outer: 7,
    title: 'The Steady Compass',
    corePattern:
      'Global outlook, attentive timing, and purposeful travel combine here. There is ease with coordinating movement across diverse contexts while keeping bearings oriented toward worthwhile destinations.',
    shadowLoop:
      'Out of balance, motion outruns reflection—collecting half-finished starts, confusing busy itineraries with real depth, or trusting improvisation where basic groundwork would serve better.',
    growthInvitation:
      'Choose fewer journeys and complete them cleanly. True breadth deepens when paired with patient arrival and follow-through.',
    relationalEcho:
      'Carving out unhurried days with no itinerary lets close companions actually catch up with the view together.',
    firstPractice:
      'Finish one open loose end from a past venture before committing calendar space to the next appealing invitation.',
    reflectionQuestion:
      'Which direction feels richer when you slow down enough to inhabit each mile rather than rushing the arrival?',
  },
  {
    key: '21-10-16',
    inner: 21,
    middle: 10,
    outer: 16,
    title: 'The Open Foundation',
    corePattern:
      'Wide perspective, cyclical rhythm, and honest rebuilding meet in this lucid triad. It reflects willingness to release brittle expectations and redesign shared life on sturdier, simpler ground.',
    shadowLoop:
      'Tension appears as impatience with slow, ordinary repair—expecting sweeping resets to resolve friction that actually asks for small consistent adjustments.',
    growthInvitation:
      'Let honesty remodel gently rather than abruptly. Sustainable reinvention honors foundations worth keeping while simplifying what truly no longer fits.',
    relationalEcho:
      'Candor delivered calmly prevents small structural cracks from shaking mutual trust across major plans.',
    firstPractice:
      'Repair one minor everyday friction—a schedule mismatch or recurring misunderstanding—quietly and completely this week.',
    reflectionQuestion:
      'Where could steady candor reinforce your foundation today so no dramatic reset is ever needed?',
  },
];

export const KARMIC_TAILS_BY_KEY: Record<string, KarmicTailEntry> = Object.fromEntries(
  KARMIC_TAILS.map((entry) => [entry.key, entry]),
);

export function findCanonicalKarmicTail(key: string): KarmicTailEntry | undefined {
  return KARMIC_TAILS_BY_KEY[key];
}

export function describeKarmicTail(
  inner: number,
  middle: number,
  outer: number,
): KarmicTailEntry & { isCanonical: boolean } {
  const key = `${inner}-${middle}-${outer}`;
  const canonical = KARMIC_TAILS_BY_KEY[key];
  if (canonical) {
    return { ...canonical, isCanonical: true };
  }

  const aInner = getArcana(inner);
  const aMiddle = getArcana(middle);
  const aOuter = getArcana(outer);

  return {
    key,
    inner,
    middle,
    outer,
    isCanonical: false,
    title: `Rare Triad: ${aInner.title}, ${aMiddle.title}, and ${aOuter.title}`,
    corePattern: `This uncommon combination—seen primarily in merged compatibility charts rather than single birth dates—links ${aInner.keyword.toLowerCase()} (${aInner.roman}) with ${aOuter.keyword.toLowerCase()} (${aOuter.roman}) through a bridge of ${aMiddle.keyword.toLowerCase()} (${aMiddle.roman}).`,
    shadowLoop: `When strained, the inner habit of ${aInner.title} can collide with the outward posture of ${aOuter.title}. Notice moments where ${aMiddle.title} leans into tension rather than steady dialogue.`,
    growthInvitation: `Anchor the triad by practicing the balanced side of ${aMiddle.title}: ${aMiddle.upright} That calm center turns contrasting instincts into complementary perspective.`,
    relationalEcho: `Treat differences between ${aInner.keyword.toLowerCase()} and ${aOuter.keyword.toLowerCase()} as shared conversation starters rather than proofs of mismatch.`,
    firstPractice: aMiddle.firstAction,
    reflectionQuestion: aMiddle.reflectionPrompt,
  };
}

export function getKarmicTail(
  inner: number,
  middle: number,
  outer: number,
): KarmicTailEntry {
  const { isCanonical: _isCanonical, ...entry } = describeKarmicTail(
    inner,
    middle,
    outer,
  );
  return entry;
}
