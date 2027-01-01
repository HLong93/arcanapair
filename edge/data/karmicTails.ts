import type { KarmicTailEntry } from '../types/matrix';
import { getArcana } from './arcana';

/**
 * The complete set of 26 mathematically reachable solo Karmic Tail triples
 * (D2-D1-D) derived from valid calendar birth dates (A in 1..22, B in 1..12,
 * C in 1..22) under Rule v1.0 / v1.1 reduction (digits summed while > 22).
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
    fiveStepReset: [
      'Notice the exact evening when ordinary domestic tasks begin feeling like a locked room rather than a home you chose.',
      'Pause before inventing an urgent errand or getaway; ask whether you actually need escape or simply two unscheduled hours.',
      'Name both desires out loud to yourself or a partner — the warmth you value and the open breathing room you need to keep enjoying it.',
      'Unpack one symbolic corner you have kept temporary, while placing one protected solo excursion directly on the calendar.',
      'Review your weekly ratio of shared hearth and open air every Sunday evening so neither instinct ever has to shout for space.',
    ],
    affirmation:
      'Belonging does not shrink my horizon; honest roots make every departure calmer and every return sweeter.',
    weeklyStep:
      'Spend ten minutes marking one unbreakable shared ritual and one guilt-free solo two-hour block on this week’s calendar.',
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
    fiveStepReset: [
      'Spot the quiet exhaustion that appears when you keep tending a project, object, or routine strictly out of sentimental duty.',
      'Resist both extremes — neither postponing the change another season nor tossing everything out in a single impatient afternoon.',
      'Write down two honest lines: what this chapter genuinely gave you, and why its current form has finished.',
      'Close one tangible piece cleanly — cancel the subscription, return the borrowed item, or clear the drawer completely.',
      'Leave the newly cleared space empty for seventy-two hours before filling it so fresh timing can emerge naturally.',
    ],
    affirmation:
      'Pruning is a form of care; closing a finished season cleanly protects everything still meant to bloom.',
    weeklyStep:
      'Spend ten minutes sorting one neglected corner or digital folder, retiring three expired items and leaving the shelf visibly lighter.',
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
    fiveStepReset: [
      'Notice the automatic smile or hosting reflex that switches on the moment silence feels slightly heavy in a room.',
      'Drop the silent job of being everyone’s mood thermostat for one conversation; let ordinary pauses breathe untouched.',
      'Admit plainly when your battery is at forty percent instead of offering bright reassurance you do not actually feel.',
      'Ask one trusted person for a small practical favor — making tea, picking dinner, or simply listening without advice.',
      'Anchor one unhurried evening each week where nobody hosts, entertains, or polishes the mood.',
    ],
    affirmation:
      'My warmth stays truest when I allow tired days and unpolished honesty to sit calmly at the table.',
    weeklyStep:
      'Spend ten minutes writing down two places you have been over-hosting lately and choose one simple boundary to soften this week.',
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
    fiveStepReset: [
      'Catch the moment you open another reference tab or rewrite a fine paragraph for the sixth time instead of letting it leave your desk.',
      'Separate honest craftsmanship from stage fright by asking: would a generous reader already gain something clear from this today?',
      'Remove one self-protective disclaimer — no "just a quick rough thought" — before sharing your perspective.',
      'Place one concrete, well-considered work into open daylight for a small audience or respected peer.',
      'Record one calm thing you learned from real contact with readers, letting lived craft gradually replace imagined perfection.',
    ],
    affirmation:
      'Clear, earnest craft shared in daylight serves far more deeply than a spotless draft kept behind glass.',
    weeklyStep:
      'Spend ten minutes picking one tucked-away note, sketch, or essay and sending it cleanly to one trusted reader today.',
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
    fiveStepReset: [
      'Notice when a simple adult decision suddenly feels strangely heavy with guilt or the imagined gaze of earlier generations.',
      'Pause the mental tribunal auditing who owed what; distinguish gratitude for your origins from obligation to repeat their exact choices.',
      'Write down the old unspoken household rule on the left side of a page and your honest present-day standard on the right.',
      'Make one modest decision cleanly from the right-hand column without over-justifying or seeking universal approval.',
      'Revisit shared household agreements once a quarter so your life reflects chosen reciprocity rather than inherited inertia.',
    ],
    affirmation:
      'I can honor the people who came before me while authoring honest agreements tailored to my own table.',
    weeklyStep:
      'Spend ten minutes listing three unspoken rules from your upbringing and circling the one you are ready to gently update.',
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
    fiveStepReset: [
      'Notice the subtle tightening in your tone when you say "it is totally fine" while inwardly tallying an unfair split.',
      'Interrupt the polite smooth-over within twenty-four hours so a tiny imbalance never hardens into cool distance.',
      'Describe the practical adjustment in one warm, specific sentence focused on next week rather than past faults.',
      'Stay present through thirty seconds of ordinary awkwardness without rushing to retract your request just to restore mildness.',
      'Keep a brief ten-minute weekly rhythm for mundane logistics so fairness remains effortless and uncharged.',
    ],
    affirmation:
      'True grace welcomes honest contrast; naming a small imbalance kindly keeps trust spacious and warm.',
    weeklyStep:
      'Spend ten minutes identifying one recurring minor chore or boundary that feels slightly tilted and propose a simple fair swap.',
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
    fiveStepReset: [
      'Spot the prideful reflex that insists on making heavy work look completely effortless even when your shoulders are burning.',
      'Check your actual fuel gauge before volunteering for one more polished detail nobody truly asked you to carry.',
      'Tell one collaborator or partner plainly what effort is actually going into the current week.',
      'Simplify one ornamental expectation by thirty percent without sacrificing the true heart of the work.',
      'Build one visible recovery evening right after every demanding push so sustainable shine replaces heroic sprints.',
    ],
    affirmation:
      'Enduring poise comes from honest pacing; I do not have to hide my effort to merit genuine warmth.',
    weeklyStep:
      'Spend ten minutes trimming one overly ambitious commitment this week down to its crisp, sustainable essentials.',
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
    fiveStepReset: [
      'Notice the urge to step into the middle of two contrasting personalities or relatives and translate until everyone agrees.',
      'Set down the silent assignment of fixing someone else’s pace; you are responsible for your own clarity, not their readiness.',
      'Share your perspective warmly once, acknowledging what is valid in the older history without surrendering your own household rhythm.',
      'Ask one open question about a tradition that matters to someone close, listening without rushing to blend or solve it.',
      'Tend one simple custom that belongs wholly to your present life, letting steady example speak louder than persuasion.',
    ],
    affirmation:
      'I can set a warm, honest table without carrying responsibility for how everyone else chooses to meet it.',
    weeklyStep:
      'Spend ten minutes writing down one cherished custom from your past and one fresh tradition you want to strengthen this year.',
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
    fiveStepReset: [
      'Notice when collecting one more book, article, or research thread becomes a comfortable way to avoid finishing the work already on your desk.',
      'Close extra horizons for seventy-two hours and choose one living question worth bringing into concrete form.',
      'Distill your accumulated notes into plain, warm language that an intelligent outsider could enjoy in five minutes.',
      'Share that finished artifact openly with one wider circle, colleague, or friend beyond your usual private vault.',
      'Alternate quiet study weeks with small public offerings so solitude continuously feeds real community.',
    ],
    affirmation:
      'My quiet study reaches its fullest dignity when it steps across the threshold as finished, generous craft.',
    weeklyStep:
      'Spend ten minutes condensing your sharpest recent notes into one clear half-page summary ready to share with a friend.',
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
    fiveStepReset: [
      'Recognize the exact late-evening hour when thoughtful reflection quietly crosses into circular rehearsing of worst-case scenarios.',
      'Step out of your own head through something immediate and physical — cold water on your wrists, a brief walk, or pen on paper.',
      'Separate observed fact from imagined mood in two spare sentences on an index card.',
      'Bring one plain, non-dramatic question into daylight conversation instead of trying to decode silence in isolation.',
      'Build a regular daytime anchor — a walk, trusted weekly call, or tactile hobby — that keeps your deep inner world brightly lit.',
    ],
    affirmation:
      'My imagination is clearest when paired with morning light, honest questions, and grounded human company.',
    weeklyStep:
      'Spend ten minutes writing two columns for one recurring worry: "What actually happened" on the left and "What I imagined" on the right.',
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
    fiveStepReset: [
      'Notice the silent sigh when you automatically pick up an extra task nobody noticed needed doing.',
      'Pause before absorbing the chore invisibly; ask whether doing it alone will leave you warmer or quietly withdrawn by Friday.',
      'State one simple need directly in daylight without apologizing for taking up modest room.',
      'Receive one returning act of practical care completely — resisting the urge to redo it to your exact private standard.',
      'Keep a small daily ritual strictly for your own restoration before tending anyone else’s details.',
    ],
    affirmation:
      'Visible needs and honest rest make my quiet care sustainable, spacious, and genuinely mutual.',
    weeklyStep:
      'Spend ten minutes naming two invisible chores you carry automatically and inviting someone else to own one of them completely.',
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
    fiveStepReset: [
      'Catch the cool, detached posture that says "either way is fine with me" when you actually care deeply about the answer.',
      'Drop subtle testing or dry irony for a single beat and locate the ordinary, vulnerable wish sitting underneath.',
      'Speak that preference in plain, unembarrassed language to someone who has already earned your trust.',
      'Notice how straightforwardness cools tension and invites warmer reciprocity than guarded mystery ever did.',
      'Practice one small weekly act of unfiltered candor so real intimacy replaces curated poise.',
    ],
    affirmation:
      'Plain honesty about what I want is dignified, kind, and far safer than hiding behind careful reserve.',
    weeklyStep:
      'Spend ten minutes writing one candid sentence beginning with "What I actually hope for right now is..." and share a real piece of it.',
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
    fiveStepReset: [
      'Notice when quiet contemplation turns inward for a third straight day and ordinary errands start feeling strangely unreal.',
      'Step away from pure mental analysis and put your hands into something physical — cooking, walking, gardening, or ink on paper.',
      'Send one plain two-line check-in to a grounded friend simply to re-establish easy contact with the outer room.',
      'Share a single genuine glimpse of what you have been pondering without expecting them to solve it.',
      'Anchor your contemplative rhythm with two weekly physical habits so depth always returns cleanly to solid ground.',
    ],
    affirmation:
      'Solitude is a doorway, not a wall; tactile craft and honest company keep my inner clarity luminous.',
    weeklyStep:
      'Spend ten minutes turning one abstract thought that has circled all week into a physical sketch, list, or brief voice note to a friend.',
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
    fiveStepReset: [
      'Spot the first slight twinge of over-commitment — long before resentment reaches the sudden snapping point.',
      'Refuse the false binary between silent self-erasure and harsh rigid walls; kind structure sits directly between them.',
      'State what is genuinely sustainable in calm, concrete terms — hours, scope, or budget — while goodwill is still warm.',
      'Follow through gently on that clean boundary without apologizing or rushing back in to rescue avoidable mess.',
      'Inspect key household or work frameworks monthly so small structural repairs keep collapse unnecessary.',
    ],
    affirmation:
      'Clear boundaries are how compassion lasts; honest walls shelter warmth far better than silent sacrifice.',
    weeklyStep:
      'Spend ten minutes drawing two concrete guardrails — start time, scope, or cost — around one recurring obligation that feels blurry.',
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
    fiveStepReset: [
      'Notice the rush of generous enthusiasm that volunteers to carry three extra detours on an already full itinerary.',
      'Pause twenty-four hours before saying yes to any exciting new commitment so actual energy — not adrenaline — makes the call.',
      'Name your honest pace out loud to collaborators or travel companions before momentum builds.',
      'Keep one scheduled evening or afternoon completely empty of goals, errands, or self-improvement.',
      'Measure weekly progress by the clarity and warmth you still have on Friday, not merely miles covered.',
    ],
    affirmation:
      'Rest is part of navigation; calm pacing keeps my vision sharp and my warmth completely trustworthy.',
    weeklyStep:
      'Spend ten minutes blocking one protected two-hour rest window on this week’s calendar and declining one optional detour.',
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
    fiveStepReset: [
      'Catch the instant your mind drafts a sharp prosecuting brief over a minor inconsistency or broken micro-rule.',
      'Check underneath the irritation: are you genuinely defending fairness, or trying to feel less vulnerable by holding the moral high ground?',
      'Swap the verdict for one calm, genuinely curious question about the other person’s context.',
      'Let one trivial imperfection pass completely without commentary, noticing how much warmer the room stays.',
      'Keep major agreements crystal-clear in writing so minor everyday life can stay spacious and merciful.',
    ],
    affirmation:
      'My sharpest discernment lands with deepest authority when paired with humility, curiosity, and warmth.',
    weeklyStep:
      'Spend ten minutes reviewing one recurring irritation and writing down a charitable, plain-spoken interpretation of the other side.',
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
    fiveStepReset: [
      'Notice the sudden heat in your chest and jaw when someone moves slowly or pushes back against your plan.',
      'Insert an explicit ten-minute cooling interval — never walking out silently, always naming exactly when you will return.',
      'Move excess physical charge out cleanly with a brisk walk or slow exhale before composing your reply.',
      'Speak your real boundary at half volume and double precision, leaving blame and theatrical intensity off the table.',
      'Direct your abundant stamina into one demanding, deeply meaningful craft each week so vigor builds rather than scorches.',
    ],
    affirmation:
      'True strength never needs to raise its voice; measured composure carries far more weight than heat.',
    weeklyStep:
      'Spend ten minutes rehearsing one calm pause phrase — "Let me take fifteen minutes and come back clearly" — so it is ready under pressure.',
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
    fiveStepReset: [
      'Recognize the familiar flash of heat when a family member or close partner touches an old household nerve.',
      'Pause the urge to prove them wrong or convert their worldview; winning an ancestral debate rarely brings peace.',
      'Ask privately what trait in the mirror also lives inside your own habits — meeting it with wry compassion rather than shame.',
      'Respond calmly to the real person in front of you today with one clean, respectful adult boundary.',
      'Honor one genuine gift carried down your lineage while letting outgrown family rules retire quietly without drama.',
    ],
    affirmation:
      'I outgrow old family scripts not by winning past arguments, but by living steadily in my own adult clarity.',
    weeklyStep:
      'Spend ten minutes writing two brief lists: three family strengths you gladly carry forward and one inherited reaction you can retire kindly.',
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
    fiveStepReset: [
      'Notice the foggy fatigue that arrives right after spending an hour absorbing someone else’s heavy mood or urgent problem.',
      'Ask cleanly: "Which part of this heaviness belongs to my own day, and which part did I just pick up from the room?"',
      'Return to the garden of simple physical anchors — water, warm food, sunlight, and five solid details around you.',
      'Check directly with the other person in one gentle question instead of spinning anxious stories around their silence.',
      'Protect one small daily sensory sanctuary that resets your nervous rhythm before caring for anyone else.',
    ],
    affirmation:
      'Grounded daily anchors keep my empathy luminous, discerning, and completely my own.',
    weeklyStep:
      'Spend ten minutes designing a crisp post-work or post-conversation reset ritual — tea, walk, or lamp — that clears borrowed moods.',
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
    fiveStepReset: [
      'Notice when a minor shift in tone or an imperfect evening makes you mentally pull back and compare reality against an idealized script.',
      'Pause before testing affection indirectly; longing for reassurance is completely ordinary and deserves daylight words.',
      'Ask plainly for one warm, concrete piece of clarity instead of reading subtle pauses as hidden verdicts.',
      'Name two real, unglamorous things you genuinely cherish about the actual person or life sitting in front of you today.',
      'Choose one simple recurring ritual of ordinary affection that deepens across imperfect weeks.',
    ],
    affirmation:
      'Real, slightly imperfect companionship chosen cleanly in daylight is infinitely richer than a flawless daydream.',
    weeklyStep:
      'Spend ten minutes writing three concrete appreciations about an ordinary, unpolished moment from this week and sharing one aloud.',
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
    fiveStepReset: [
      'Notice when intrigue, secrecy, or emotional tug-of-war feels oddly magnetic precisely because the terms are blurry.',
      'Bring the fascination into 9:00 AM daylight and test whether it still feels nourishing without mystery or chase.',
      'Name honestly what deeper human hunger — vitality, recognition, or playful closeness — the impulse is trying to answer.',
      'Choose one transparent action aligned cleanly with both your real appetite and your quiet self-respect.',
      'Keep clear, candid agreements around attention and boundaries so intensity nourishes trust rather than fog.',
    ],
    affirmation:
      'Desire grows cleanest in daylight; I trust choices that feel steady, candid, and unburdened by secrecy.',
    weeklyStep:
      'Spend ten minutes checking one tempting distraction or mixed-signal situation against your core values on a blank sheet of paper.',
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
    fiveStepReset: [
      'Spot the quiet habit of tucking a tender thought or creative draft back into the drawer before anyone has a chance to meet it.',
      'Challenge the late-night assumption that nobody will understand; clarity grows through ordinary dialogue, not endless rehearsal.',
      'Write a simple three-sentence version of the thought as though speaking to an old friend over coffee.',
      'Take one small practical errand or conversation out into daylight before noon so momentum breaks inward inertia.',
      'Pair your deep lamp-lit craft with one dependable weekly social or peer check-in.',
    ],
    affirmation:
      'My quiet depth belongs in the world too; sharing imperfect light steadily dissolves solitary doubt.',
    weeklyStep:
      'Spend ten minutes completing one postponed practical message or sending one unfinished note to a warm, grounded friend.',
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
    fiveStepReset: [
      'Notice the friction when either a rigid schedule starts choking curiosity or loose improvisation leaves simple basics drifting.',
      'Strip your current plan down to its load-bearing beams — no more than three non-negotiable weekly anchors.',
      'Build an explicit flexible margin right inside the framework so seasonal shifts feel invited rather than disruptive.',
      'Review which one outdated rule you can retire today without shaking your core reliability.',
      'Hold a brief monthly navigation check to keep structure nimble and wide ambitions solidly supported.',
    ],
    affirmation:
      'Thoughtful structure is what gives wide horizons their freedom; steady anchors let me adapt with grace.',
    weeklyStep:
      'Spend ten minutes rewriting your cluttered weekly task list into three core anchors plus one open space for serendipity.',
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
    fiveStepReset: [
      'Catch the sudden urge to scrap an entire routine, project, or city the moment ordinary consolidation feels quiet.',
      'Pause forty-eight hours to separate genuine chapter completion from restlessness disguised as reinvention.',
      'Name two durable strengths from your present season that deserve to cross the bridge with you intact.',
      'Share your evolving direction early with the people affected so transition stays collaborative rather than startling.',
      'Celebrate finishing each crossing deliberately before opening the map for the next stretch.',
    ],
    affirmation:
      'Unhurried endings build trustworthy beginnings; I carry forward what endures while stepping cleanly into the new.',
    weeklyStep:
      'Spend ten minutes writing a short "Keep / Release" list for one evolving area of life before making your next big move.',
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
    fiveStepReset: [
      'Notice the thrill of saying yes to a bright new itinerary while two worthwhile earlier efforts sit ninety percent finished.',
      'Check your compass bearing: does this new detour deepen your main journey or merely add scenic noise?',
      'Close one lingering open loop completely before adding another active project or trip.',
      'Build one unhurried, agenda-free morning into your week so arrival actually registers in your senses.',
      'Measure seasons by completed, memorable arcs rather than the sheer count of places touched.',
    ],
    affirmation:
      'Choosing fewer paths wholeheartedly lets me inhabit every mile and arrive with real depth.',
    weeklyStep:
      'Spend ten minutes listing every open half-finished loop on your desk and closing the smallest one completely today.',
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
    fiveStepReset: [
      'Notice when small accumulated frustrations tempt you toward a dramatic "start everything over" fantasy.',
      'Zoom in calmly on the single cracked tile causing the wobble instead of demolishing the entire courtyard.',
      'Name the practical adjustment cleanly while your voice is still gentle and the stakes are still modest.',
      'Complete one boring, durable repair — fixing a calendar clash, clearing a bill, or clarifying a shared expectation.',
      'Adopt a brief quarterly maintenance check so honest rebuilding stays calm, incremental, and reassuring.',
    ],
    affirmation:
      'Small, honest repairs made early keep my foundation wide, calm, and resilient across changing seasons.',
    weeklyStep:
      'Spend ten minutes locating one recurring tiny snag in your daily routine and fixing its simplest root cause cleanly.',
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
    fiveStepReset: [
      `Notice the moment tension flares between ${aInner.title}’s private habit and ${aOuter.title}’s outward reaction.`,
      `Pause before defending either instinct; name the contrast neutrally as two different needs seeking room.`,
      `Bring ${aMiddle.title} (${aMiddle.keyword.toLowerCase()}) into the center of the conversation as the shared bridge.`,
      aMiddle.weeklyMicroPractice,
      `Revisit this hinge weekly until ${aInner.keyword.toLowerCase()} and ${aOuter.keyword.toLowerCase()} reinforce one another calmly.`,
    ],
    affirmation: `We meet our differences most honestly through ${aMiddle.keyword.toLowerCase()}, turning contrast into durable craft.`,
    weeklyStep: `Spend ten minutes together exploring ${aMiddle.title}: ${aMiddle.firstAction}`,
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

export function findKarmicTail(key: string): KarmicTailEntry | undefined {
  const canonical = KARMIC_TAILS_BY_KEY[key];
  if (canonical) return canonical;

  const match = /^(\d+)-(\d+)-(\d+)$/.exec(key.trim());
  if (!match) return undefined;
  const inner = Number(match[1]);
  const middle = Number(match[2]);
  const outer = Number(match[3]);
  if (
    inner >= 1 &&
    inner <= 22 &&
    middle >= 1 &&
    middle <= 22 &&
    outer >= 1 &&
    outer <= 22
  ) {
    return getKarmicTail(inner, middle, outer);
  }
  return undefined;
}
