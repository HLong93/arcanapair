import type { ArcanaNumber, CompatibilityArchetypeEntry } from '../types/matrix';
import { getArcana } from './arcana';

export const SAMPLE_PERSONAS = {
  partnerA: {
    name: 'Claire Bennett',
    year: 1993,
    month: 5,
    day: 14,
  },
  partnerB: {
    name: 'Julian Hayes',
    year: 1991,
    month: 11,
    day: 22,
  },
} as const;

export const SAMPLE_PAIR_NOTE =
  'A fictional editorial pair illustrating Rule v1.0 vertex-merged compatibility, three canonical karmic tails (15-20-5, 15-5-8, and shared 12-16-4), and how merged center E = 8 compares to direct center addition (10 + 7 = 17).';

export const COMPATIBILITY_DATA: Record<number, CompatibilityArchetypeEntry> = {
  1: {
    number: 1,
    unionTitle: 'The Co-Authors',
    gift: 'Together you spark lively momentum, turning stray sketches over coffee into real shared experiments. Fresh curiosity keeps ordinary weeks from feeling repetitive.',
    friction:
      'Two strong initiators can occasionally talk past each other or compete quietly over who steers the plan. Waiting to collaborate until a draft is finished leaves the other feeling sidelined.',
    communicationCue:
      'Begin brainstorming sessions by naming whether you want sounding-board listening, practical feedback, or full co-design.',
    sharedMoneyStyle:
      'Independent budgets paired with one transparent joint pool for shared projects often feel lightest and most respectful.',
    dateNightPrompt:
      'Bring one curiosity or tiny unfinished sketch each and spend an hour trading playful ideas without committing to a deadline.',
    reflectionQuestion:
      'Where would inviting your partner into an early rough draft strengthen both the idea and the bond?',
    whyYouMet:
      'Your two charts meet to sharpen authorship without erasing autonomy — proving that two distinct minds can build side by side instead of taking turns shrinking. Each of you quietly dares the other to turn long-held notebooks into real daylight experiments.',
    emotionalSafety:
      'Trust builds fastest when curiosity is met with honest engagement and neither partner feels silently evaluated on early, unfinished drafts. Retreat sets in the moment collaboration morphs into a subtle contest over who holds the pen.',
    conflictRepairScript:
      'Say this instead: "I hear myself editing your idea before I even finished listening — let me step back and hear how you picture this first."',
    sharedMoneyRhythm:
      'Keep clear individual autonomy for personal tools, books, and side curiosities alongside one mutually visible fund for shared ventures and household staples. Naming who leads each financial project prevents overlapping decisions or quiet duplication.',
    tenMinuteRitual:
      'Every Sunday evening over tea, spend ten minutes trading one half-baked curiosity for the week ahead — zero critique allowed, only genuine interest.',
    longTermHorizon:
      'Across multi-year chapters, this union stays unmistakably alive because neither partner stops evolving or learning new craft. Maturity arrives when early impatience yields to effortless division of authorship — celebrating each other’s solo breakthroughs as shared wealth.',
  },
  2: {
    number: 2,
    unionTitle: 'The Quiet Confidants',
    gift: 'Your bond often feels restorative and perceptive, sheltered from unnecessary clamor. Unspoken understanding grows easily when both have room to think slowly.',
    friction:
      'Too much polite restraint can delay simple conversations until quiet guesses turn unnecessarily heavy. Assuming silence means agreement creates avoidable distance.',
    communicationCue:
      'Use calm check-ins that invite unfinished thoughts: "I am still sorting this out, and here is my first impression."',
    sharedMoneyStyle:
      'Thoughtful, unhurried saving and shared review of recurring obligations build reassuring calm over time.',
    dateNightPrompt:
      'Take an unhurried evening walk or visit a quiet bookshop, then share one question neither of you feels rushed to answer.',
    reflectionQuestion:
      'Which small, ordinary preference could you put into gentle words this week instead of keeping it quiet?',
    whyYouMet:
      'This pairing forms a sheltered sanctuary where subtle feeling never has to shout to be heard. Together you reflect back the quiet art of noticing what matters beneath the rush — and the courage of speaking simple truths before silence grows thick.',
    emotionalSafety:
      'Safety deepens through confidentiality, unhurried listening, and respect for each other’s need to sleep on big questions before answering. Guarded withdrawal creeps in when either partner starts reading polite quiet as hidden disapproval instead of asking plainly.',
    conflictRepairScript:
      'Say this instead: "I went quiet because I am still sorting out what I feel, not because I am pulling away — can we revisit this after dinner?"',
    sharedMoneyRhythm:
      'Calm written overviews, low-drama automatic reserves, and unhurried twenty-four-hour pauses before major purchases fit your natural cadence. Talking through small money worries early keeps private caution from turning into unspoken tension.',
    tenMinuteRitual:
      'Set a ten-minute lamp-lit check-in every Wednesday night with phones in another room to share one unfinished thought that lingered from the week.',
    longTermHorizon:
      'Over decades, this bond develops a rare shorthand — a quiet, luminous refuge where both partners feel unmistakably understood without performance. Its richest growth comes from preserving tenderness while staying boldly candid whenever ordinary friction visits.',
  },
  3: {
    number: 3,
    unionTitle: 'The Warm Hearth',
    gift: 'Hospitality, sensory comfort, and generous everyday care flourish naturally here. Your shared home or rhythm tends to feel welcoming to friends and soothing after long days.',
    friction:
      'Caretaking instincts can occasionally tilt toward managing how the other handles errands, rest, or stress. Small differences in tidiness or pacing can feel disproportionately personal.',
    communicationCue:
      'Ask clearly: "Do you want practical help with this today, or just warm company while you handle it?"',
    sharedMoneyStyle:
      'Enjoying quality household staples balances best with agreed comfort budgets and automatic long-term reserves.',
    dateNightPrompt:
      'Cook a slow seasonal meal together from scratch with music on, letting cleanup wait until conversation winds down.',
    reflectionQuestion:
      'What small routine brings both of you genuine comfort without turning care into an unspoken chore?',
    whyYouMet:
      'Your charts converge around tactile stewardship — building a home, a kitchen table, and a life rhythm that genuinely nourishes everyone who steps inside. You mirror to each other how generosity matures from managing outcomes into effortless, mutual warmth.',
    emotionalSafety:
      'Trust flourishes when care feels unmistakably two-way — when practical thoughtfulness is noticed aloud and both partners are allowed to rest without earning it through chores. Friction quietly builds when nurturing crosses into hovering or silent resentment over domestic load.',
    conflictRepairScript:
      'Say this instead: "I realize I am hovering over how this gets done because I feel tired myself — can I step back and just sit with you for ten minutes?"',
    sharedMoneyRhythm:
      'Honor your shared love for good ingredients, comfortable spaces, and generous hosting by setting a cheerful monthly home-and-table budget alongside steady, boring savings. Buying fewer, better-made essentials satisfies both warmth and long-term prudence.',
    tenMinuteRitual:
      'Spend ten minutes every Friday afternoon clearing one shared table, lighting a lamp or putting on music, and naming one small comfort you appreciated each other providing.',
    longTermHorizon:
      'Across long seasons, this pairing builds an envied sense of grounded richness — a home that smells like real meals and feels safe to walk into after hard days. It deepens gracefully as both partners keep refreshing pleasure and autonomy inside familiar comfort.',
  },
  4: {
    number: 4,
    unionTitle: 'The Sturdy House',
    gift: 'Dependability, clear follow-through, and steady protection of shared priorities define this union. Promises made together tend to hold weight across busy seasons.',
    friction:
      'Practical order can stiffen into inflexibility or unspoken debates over whose method is more efficient. Vulnerability sometimes hides behind logistics and problem-solving.',
    communicationCue:
      'Pause once before offering a fix and ask how the moment actually feels beneath the schedule.',
    sharedMoneyStyle:
      'Clear written categories, transparent savings targets, and scheduled monthly reviews create quiet mutual confidence.',
    dateNightPrompt:
      'Step outside the usual weekly plan for one evening—keeping phones tucked away and letting simple curiosity set the route.',
    reflectionQuestion:
      'Which household habit could be loosened slightly to invite more warmth without losing dependability?',
    whyYouMet:
      'Your two charts meet to build something genuinely durable — replacing vague promises with rock-solid shelter, honest stewardship, and calm reliability. Together you discover that good architecture exists to protect tenderness, never to replace it.',
    emotionalSafety:
      'Trust grows through kept appointments, transparent roles, and steady follow-through when life gets loud. Distance sneaks in when tough feelings get routed straight into spreadsheets or when one partner feels corrected rather than accompanied.',
    conflictRepairScript:
      'Say this instead: "I jumped straight into fixing the logistics because I care — let me pause the plan and hear how this actually feels to you."',
    sharedMoneyRhythm:
      'Written shared priorities, unambiguous bill ownership, and a calm thirty-minute monthly table review keep financial peace effortless. Protect a modest unbudgeted fun allowance too so discipline never crowds out spontaneous warmth.',
    tenMinuteRitual:
      'Spend ten minutes every Sunday evening looking at the week’s calendar together — clearing one bottleneck early and marking one unscheduled evening strictly for softness.',
    longTermHorizon:
      'Over multi-year chapters, this union compounds quietly into enviable stability — homes built, savings grounded, and promises honored through shifting storms. The deepest flowering comes as both partners relax their shoulders inside the strong walls they built together.',
  },
  5: {
    number: 5,
    unionTitle: 'The Shared Library',
    gift: 'Thoughtful dialogue, shared learning, and mutual respect for integrity anchor your connection. You often grow closer by trading perspectives and building intentional rituals.',
    friction:
      'Differing family backgrounds or strong principles can turn minor preferences into debates over who holds the proper rule. Tone matters deeply when values meet.',
    communicationCue:
      'Frame disagreements around curiosity—"Help me see why this tradition matters to you"—rather than presenting a closing argument.',
    sharedMoneyStyle:
      'Open bookkeeping, aligned ethical priorities, and modest education or book budgets harmonize nicely with shared goals.',
    dateNightPrompt:
      'Visit a museum, lecture, or neighborhood historical corner, then discuss one idea that surprised you over tea.',
    reflectionQuestion:
      'Which new custom created strictly by the two of you deserves a permanent place in your year?',
    whyYouMet:
      'These charts intersect to weave two distinct lineages of thought and custom into one living household tradition. Each of you invites the other to examine inherited assumptions gently — keeping what still carries integrity and retiring what merely lectures.',
    emotionalSafety:
      'Safety settles in when values are discussed in daylight with intellectual humility and when family stories are met with genuine respect. Defensiveness flares the moment either partner slips into teacher-and-student tone during an ordinary domestic disagreement.',
    conflictRepairScript:
      'Say this instead: "I can hear myself starting to lecture instead of listen — help me understand why doing it this way matters to you."',
    sharedMoneyRhythm:
      'Transparent accounts, clean written agreements, and conscious alignment between spending and shared ethics bring lasting peace. Budgeting deliberately for books, craft, and meaningful family gatherings honors what feeds your partnership most.',
    tenMinuteRitual:
      'Take ten unhurried minutes every Sunday morning over coffee to read aloud one passage, article paragraph, or reflection that made each of you think differently this week.',
    longTermHorizon:
      'Across long seasons, this partnership matures into a rich culture of two — complete with private idioms, cherished seasonal customs, and deep ethical loyalty. Wisdom deepens as curiosity keeps every tradition breathing and humane.',
  },
  6: {
    number: 6,
    unionTitle: 'The Considered Pair',
    gift: 'Warmth, aesthetic sensitivity, and genuine pleasure in choosing each other stand out here. Ordinary days gain grace through thoughtful gestures and mutual attentiveness.',
    friction:
      'Trying to preserve unbroken smoothness can postpone candid conversations about differing tastes, time, or expectations. Hesitation around small choices sometimes stalls bigger plans.',
    communicationCue:
      'Practice expressing small honest preferences affectionately so agreeing never quietly masks compromise.',
    sharedMoneyStyle:
      'Blending thoughtful enjoyment of beauty and outings with clear caps on impulse treats keeps harmony relaxed.',
    dateNightPrompt:
      'Plan a two-stop evening where each partner chooses one small element—a song, cafe, walk, or film—purely for shared enjoyment.',
    reflectionQuestion:
      'Where does plain honesty bring you closer than keeping every corner impeccably agreeable?',
    whyYouMet:
      'Your charts meet to transform affection from passive chemistry into deliberate, wholehearted choosing. Together you hold up a gentle mirror showing how real harmony grows sturdier — never dimmer — when both partners voice honest preferences.',
    emotionalSafety:
      'Trust glows through visible thoughtfulness, warm appreciation, and the assurance that small disagreements will be met with grace rather than cold withdrawal. Quiet unease creeps in whenever politeness masks real hesitation until resentment leaks sideways.',
    conflictRepairScript:
      'Say this instead: "I have been saying whatever sounded easiest so I would not disappoint you, and I want to be honest about what I actually hope for here."',
    sharedMoneyRhythm:
      'Balance your shared eye for beauty, thoughtful gifts, and memorable evenings with one clear monthly enjoyment cap and automatic savings beneath it. Making shared aesthetic decisions openly turns spending into joyful curation rather than silent guilt.',
    tenMinuteRitual:
      'Every Thursday evening, spend ten minutes sharing one specific detail you noticed and admired about the other person this week — plus one honest small wish for the weekend.',
    longTermHorizon:
      'Across multi-year seasons, this union retains an uncommon grace — couples who still look genuinely glad to cross a room toward each other after ten years. Its enduring beauty comes from choosing the real, evolving human beside you rather than an untouched portrait.',
  },
  7: {
    number: 7,
    unionTitle: 'The Fellow Travelers',
    gift: 'Shared curiosity, forward momentum, and lively teamwork give this union noticeable energy. Moving toward concrete projects or new horizons brings out your best camaraderie.',
    friction:
      'Mismatched tempo can spark impatience—one ready to depart immediately, the other needing breathing space before moving. Perpetual motion leaves little room to savor arrivals.',
    communicationCue:
      'Before launching a plan, agree on both pace and rest stops so moving together feels cooperative rather than hurried.',
    sharedMoneyStyle:
      'Goal-oriented saving—naming specific trips or milestones—motivates steady coordination better than abstract restrictions.',
    dateNightPrompt:
      'Choose a nearby neighborhood neither of you has explored slowly on foot and map it loosely with one unhurried stop.',
    reflectionQuestion:
      'What milestone have you already reached together that deserves a quiet evening of real celebration?',
    whyYouMet:
      'Your two charts align like fellow navigators who accomplish far more side by side than either would sitting still. You mirror to each other the joy of ambitious forward motion — and the equally rare discipline of resting together once you arrive.',
    emotionalSafety:
      'Trust runs high when goals are shared openly, differing paces are respected without eye-rolling, and neither partner feels boxed in from occasional solo exploration. Tension spikes when urgency turns ordinary disagreements into a race to cross the finish line.',
    conflictRepairScript:
      'Say this instead: "I am pushing too fast right now because I want this settled — let us slow down for ten minutes and find a pace that works for both of us."',
    sharedMoneyRhythm:
      'Channel your shared drive into named savings horizons — a studio upgrade, a journey, a home reserve — rather than vague austerity that feels restrictive. Pausing quarterly to celebrate concrete milestones keeps financial teamwork energizing.',
    tenMinuteRitual:
      'Take a brisk ten-minute walk around the block together every Tuesday evening with no destination, checking in on your pace and naming one win from the week.',
    longTermHorizon:
      'Over long years, this pairing collects remarkable shared stories — projects shipped, cities walked, and bold transitions weathered side by side. Depth ripens beautifully as you learn to linger happily in the quiet chapters between big expeditions.',
  },
  8: {
    number: 8,
    unionTitle: 'The Clear Accord',
    gift: 'Fairness, lucid problem-solving, and deep mutual respect anchor this partnership. Difficult logistics are easier to navigate when both value honesty and clear agreements.',
    friction:
      'Under strain, clarity can cool into informal scorekeeping or debating wording instead of tending hurt feelings. Small imbalances feel louder when left unspoken.',
    communicationCue:
      'Trade "who forgot what" for shared design: "How can we adjust this agreement so it feels fair next week?"',
    sharedMoneyStyle:
      'Explicit splits proportional to capacity, written shared commitments, and periodic fair-share reviews keep resentment absent.',
    dateNightPrompt:
      'Set logistics aside completely for an evening—share two moments from the past month when you felt genuinely appreciative.',
    reflectionQuestion:
      'Which recurring practical chore feels lighter the moment both of you agree openly on how it is shared?',
    whyYouMet:
      'Your charts join to demonstrate what adult partnership looks like when promises match actions in broad daylight. Each of you calls the other out of vague guesswork into clean reciprocity — and then gently reminds the other that love is a home, not a courtroom.',
    emotionalSafety:
      'Safety thrives on prompt accountability, explicit fairness, and straightforward repair whenever an agreement slips. Chill creeps into the room the moment silent ledgers start tallying minor favors instead of voicing needs warmly.',
    conflictRepairScript:
      'Say this instead: "I notice I am keeping score right now because I feel stretched thin — can we drop the verdict and redesign this week fairly together?"',
    sharedMoneyRhythm:
      'Proportional contributions, transparent shared accounts, and calm quarterly check-ins ensure neither partner quietly feels overextended. Putting the practical math cleanly on paper frees daily conversation from money suspicion.',
    tenMinuteRitual:
      'Spend ten minutes every Sunday evening resetting household roles cleanly for the week ahead — ending by naming one kindness that had nothing to do with fairness or duty.',
    longTermHorizon:
      'Across multi-year chapters, this union earns profound mutual respect — a rare steadiness that handles contracts, family logistics, and real crises without fracture. Its warmest evolution arrives when clean precision softens effortlessly into everyday mercy.',
  },
  9: {
    number: 9,
    unionTitle: 'The Lantern Bearers',
    gift: 'Depth, loyalty, and respect for inner life create a calm, enduring bond. You rarely need noisy performance to feel sincerely accompanied.',
    friction:
      'When both retreat into private thought during stress, warmth can feel thinner than either intends. Small misunderstandings linger longer if left to be solved solo.',
    communicationCue:
      'Signal quiet processing gently: "I need an evening to gather thoughts, and I care about sorting this together tomorrow."',
    sharedMoneyStyle:
      'Measured, unhurried choices and comfortable rainy-day buffers support quiet peace of mind for both partners.',
    dateNightPrompt:
      'Read or sketch quietly beside one another with warm drinks, then spend twenty unhurried minutes comparing what lingered.',
    reflectionQuestion:
      'What simple sign of presence reassures you most during weeks when both of you need extra quiet?',
    whyYouMet:
      'Your two charts meet with an unmistakable hush of recognition — two rich inner worlds that never demand loud small talk to feel genuine kinship. Together you learn how restorative solitude and warm, spoken tenderness shelter one another.',
    emotionalSafety:
      'Emotional security blossoms when private thinking time is welcomed without suspicion and quiet affection is still spoken aloud now and then. Distance widens only when both partners withdraw into separate lanterns during stress and assume the other prefers to be left alone.',
    conflictRepairScript:
      'Say this instead: "When I feel overwhelmed I disappear into my own head — I need an hour of quiet, and I want to come back and talk this through warmly."',
    sharedMoneyRhythm:
      'Prudent reserves, low-clutter living, and thoughtful long-horizon purchases match your shared taste for depth over spectacle. Checking in on numbers periodically prevents quiet frugality from tipping into unspoken anxiety.',
    tenMinuteRitual:
      'Spend ten quiet minutes sitting side by side after dinner once a week — tea in hand, no screens — each sharing one small thought that felt alive beneath the surface today.',
    longTermHorizon:
      'Over decades, this bond deepens like well-kept books and seasoned timber — understated from the street, extraordinarily warm inside. The long arc rewards small habits of reaching across the table before silence turns from rest into habit.',
  },
  10: {
    number: 10,
    unionTitle: 'The Turning Season',
    gift: 'Adaptability, humor, and ease with shifting chapters keep this relationship resilient. Changing plans often yield unexpected warmth rather than lasting friction.',
    friction:
      'Too much improvisation can leave everyday commitments blurry, or make slow seasons feel restless when novelty fades. Differing appetites for spontaneity ask for gentle pacing.',
    communicationCue:
      'Keep one brief Sunday glance at the week ahead so spontaneous joys rest on dependable footing.',
    sharedMoneyStyle:
      'Steady cushions and flexible discretionary buckets help navigate fluctuating rhythms without tension.',
    dateNightPrompt:
      'Write three light, low-cost evening ideas on slips of paper and draw one together, honoring the element of surprise.',
    reflectionQuestion:
      'Which modest weekly anchor gives your shared spontaneity the most breathing room?',
    whyYouMet:
      'Your charts intersect to teach buoyant poise across changing weather — discovering that humor, timing, and mutual flexibility turn detours into some of your fondest stories. Together you learn how simple weekly anchors actually widen your room for delight.',
    emotionalSafety:
      'Trust grows when both partners keep two or three plain everyday commitments reliably while staying light-footed about the rest. Unease creeps in when shifting plans go uncommunicated or when quiet ordinary weeks get misread as fading spark.',
    conflictRepairScript:
      'Say this instead: "Plans shifted faster than we talked through — let us pause for five minutes, pick two simple anchors we both count on, and loosen the rest."',
    sharedMoneyRhythm:
      'Build a calm baseline cushion automatically during brisk seasons so quieter months feel like peaceful breathers rather than jolts. Pairing steady fixed-bill automation with a playful discretionary jar honors both adaptability and calm sleep.',
    tenMinuteRitual:
      'Every Friday morning, spend ten minutes spinning one light weekend surprise — a fresh cafe, park path, or recipe — while confirming the single practical anchor you both need kept.',
    longTermHorizon:
      'Across multi-year chapters, this pairing rides career pivots, moves, and life transitions with enviable grace and laughter. Maturity shines brightest when steady devotion keeps every turning season feeling unmistakably like home.',
  },
  11: {
    number: 11,
    unionTitle: 'The Steady Torch',
    gift: 'Vitality, resilience, and loyal encouragement shine strongly here. You often help one another meet demanding seasons with grounded stamina and real warmth.',
    friction:
      'High energy can raise volume during disagreements, especially when fatigue accumulates silently. Pride may slow either partner from pausing or asking for gentler pacing.',
    communicationCue:
      'Name exhaustion before debate begins and agree that taking a twenty-minute cool-down pause honors the bond.',
    sharedMoneyStyle:
      'Practical generosity paired with disciplined recovery reserves guards against burnout-driven spending.',
    dateNightPrompt:
      'Share something tactile and active—a brisk walk, gardening hour, or cooking project—followed by deliberate quiet rest.',
    reflectionQuestion:
      'Where could gentler pacing together preserve more genuine closeness than powering straight through?',
    whyYouMet:
      'Your two charts combine substantial vitality and fierce loyalty — a pairing capable of carrying weighty ambitions and protecting loved ones through steep terrain. Each of you mirrors back the quiet truth that gentleness is the highest register of strength.',
    emotionalSafety:
      'Safety settles in when high passion meets steady composure and both partners feel safe laying down their armor at the doorway. Friction escalates fastest when two tired, proud people mistake softening for losing ground.',
    conflictRepairScript:
      'Say this instead: "We are both running hot and tired right now — I care about us far more than winning this point, so let us take twenty minutes and talk softly."',
    sharedMoneyRhythm:
      'Direct your strong collective work capacity into durable goals while budgeting explicitly for real rest, good food, and support that prevents exhaustion-driven splurges. Agreeing on sustainable workload limits protects both prosperity and warmth.',
    tenMinuteRitual:
      'Spend ten minutes every Saturday morning stretching, walking, or sitting quietly with morning light — checking honestly on each other’s real energy level before the weekend accelerates.',
    longTermHorizon:
      'Over long years, this union becomes an unmistakable sanctuary of courage and loyalty — partners who stand steady when seasons grow demanding. Its finest chapter unfolds as heroic endurance yields to unhurried, confident ease.',
  },
  12: {
    number: 12,
    unionTitle: 'The Patient Listeners',
    gift: 'Empathy, creative perspective, and willingness to see beneath surface friction enrich this union deeply. Tough conversations can feel unusually humane when patience leads.',
    friction:
      'Mutual kindness can occasionally slip into over-accommodating, agreeing outwardly while silently feeling stretched. Unclear boundaries invite quiet fatigue.',
    communicationCue:
      'Encourage honest limits explicitly: "Tell me the version of this plan that leaves you genuinely rested too."',
    sharedMoneyStyle:
      'Transparent check-ins on favors, gifts, and shared commitments protect both generosity and personal margin.',
    dateNightPrompt:
      'Try an unfamiliar vantage point together—an indie film, quiet rooftop, or gallery—and trade what each noticed differently.',
    reflectionQuestion:
      'Which small limit spoken gently now would help keep your generosity warm months from today?',
    whyYouMet:
      'Your charts meet to show how radical kindness and clear boundaries belong in the very same sentence. Together you bring unusual perspective to ordinary puzzles — seeing beneath surface moods while learning that saying "no" cleanly keeps love generous.',
    emotionalSafety:
      'Trust deepens when declining an invitation or admitting fatigue is greeted with immediate relief and warmth rather than guilt. Quiet weariness builds whenever both partners say yes to protect the other’s feelings until nobody feels genuinely rested.',
    conflictRepairScript:
      'Say this instead: "I said yes earlier because I wanted to be supportive, not because I had the bandwidth — can we redesign this so neither of us ends up quietly drained?"',
    sharedMoneyRhythm:
      'Keep shared generosity joyful by agreeing upfront on monthly budgets for gifts, family favors, and creative detours so kindness never nibbles silently into essential security. Clear shared limits protect both hearts.',
    tenMinuteRitual:
      'Take ten calm minutes every Sunday afternoon to ask one gentle question each: "Where did you stretch past your real capacity this week, and what can we lighten next week?"',
    longTermHorizon:
      'Across multi-year chapters, this partnership grows into a deeply humane, creatively rich companionship that makes everyone around it feel calmer. Its long-term radiance depends on protecting mutual rest as faithfully as mutual empathy.',
  },
  13: {
    number: 13,
    unionTitle: 'The Fresh Chapter',
    gift: 'Honesty and willingness to evolve keep this bond refreshingly uncluttered. Outdated habits are easier to release together, making genuine renewal part of shared life.',
    friction:
      'During stressful patches, candor can sound abrupt, or restlessness may reach for sweeping changes when modest repair would suffice. Give transitions gentle breathing time.',
    communicationCue:
      'Before proposing a big reset, share both what feels ready to change and what still matters deeply to preserve.',
    sharedMoneyStyle:
      'Regularly trimming unused subscriptions and simplifying clutter keeps shared resources nimble and intentional.',
    dateNightPrompt:
      'Sort one small shelf or photo archive together—retiring what has finished its season and keeping a favorite memory front and center.',
    reflectionQuestion:
      'What earlier version of your routine are you both ready to thank kindly and update for who you are now?',
    whyYouMet:
      'Your two charts intersect to keep love honest, uncluttered, and alive across genuine change. Rather than clinging to dusty scripts, you mirror to each other how closing finished habits cleanly lets devotion renew itself season after season.',
    emotionalSafety:
      'Safety thrives when evolution is narrated warmly — naming what remains steadfast right alongside what needs to shift. Retreat or alarm sets in when sudden abruptness makes a minor routine change sound like rejecting the whole bond.',
    conflictRepairScript:
      'Say this instead: "I am committed to us — the habit that feels finished is how we handle this specific routine, not how much I value you."',
    sharedMoneyRhythm:
      'Hold a clean seasonal edit of recurring bills, storage clutter, and half-used commitments so shared money stays light, agile, and aligned with your actual present chapter. Simplicity buys far more freedom here than accumulation.',
    tenMinuteRitual:
      'Once a week for ten minutes, each name one small stale habit or piece of clutter ready to retire — and one living thing about your partnership right now that you want to preserve.',
    longTermHorizon:
      'Over long years, this union rarely goes stale because both partners allow each other to grow into new chapters without nostalgia turning into a cage. Maturity brings tender pacing — editing cleanly while cherishing what endures.',
  },
  14: {
    number: 14,
    unionTitle: 'The Blended Cup',
    gift: 'Patience, steady proportion, and quiet grace turn differing temperaments into a livable whole. Everyday companionship tends to feel calm, considerate, and durable.',
    friction:
      'Smoothing every edge can dampen spontaneity or defer necessary honesty until quiet frustration settles in. Healthy contrast deserves welcoming space.',
    communicationCue:
      'Invite one candid check-in each month asking simply: "Is there anything we have been smoothing over politely?"',
    sharedMoneyStyle:
      'Gradual compounding, thoughtful moderation, and balanced allowances for both security and small pleasures suit you well.',
    dateNightPrompt:
      'Share an unhurried tasting evening at home—two contrasting cheeses, teas, or vinyl records—savoring nuance without rushing.',
    reflectionQuestion:
      'Which playful bit of contrast between the two of you actually keeps your steady rhythm lively?',
    whyYouMet:
      'Your charts weave two distinct tempos into one quietly luminous daily rhythm — showing that true harmony comes from patient blending rather than sameness. Together you discover that calm stewardship shines brightest when it leaves room for vivid appetite and playful contrast.',
    emotionalSafety:
      'Trust grows through courteous tone, unhurried repair, and reliable everyday thoughtfulness. Subtle flatness slips in only when preserving mild weather stops either partner from voicing a passionate hunger or an honest frustration directly.',
    conflictRepairScript:
      'Say this instead: "I have been keeping my tone mild so things stay smooth, yet this actually matters a lot to me — can we look at it plainly for ten minutes?"',
    sharedMoneyRhythm:
      'Measured compounding, calm recurring transfers, and tasteful everyday quality build lasting ease without dramatic swings. Dedicate a small shared curiosity budget too so prudence always leaves room for joyful surprise.',
    tenMinuteRitual:
      'Every Wednesday evening, spend ten minutes pouring tea or sharing one unhurried snack while trading one honest highlight and one mild snag before it grows quiet roots.',
    longTermHorizon:
      'Across multi-year chapters, this pairing ages with extraordinary poise — low drama, deep consideration, and a shared daily life that feels quietly restorative. Its richest gift is combining enduring peace with lively, candid curiosity.',
  },
  15: {
    number: 15,
    unionTitle: 'The Honest Mirror',
    gift: 'Real chemistry, plain-spoken candor, and sharp humor create unmistakable presence. You rarely have to pretend everything is tidy when real human complexity shows up.',
    friction:
      'Intensity can occasionally veer into stubborn standoffs, unspoken jealousy, or testing reassurance indirectly. Naming vulnerable wishes softly disarms power struggles.',
    communicationCue:
      'Swap ironic jabs or loaded questions for plain warmth: "Here is the simpler thing I am actually hoping for."',
    sharedMoneyStyle:
      'Complete candor about desires, splurges, and obligations keeps trust clean and avoids hidden friction.',
    dateNightPrompt:
      'Play a lighthearted honest-question card round over dinner, celebrating quirks with affectionate laughter rather than judgment.',
    reflectionQuestion:
      'Which recurring spark between you softens immediately when both name the vulnerable need underneath?',
    whyYouMet:
      'Your two charts meet with electric candor — holding up a mirror too clear for polite masks or half-hearted living. Together you learn the rare alchemy of turning intense desire, ambition, and shadow honesty into unshakeable laughter and fierce devotion.',
    emotionalSafety:
      'Trust becomes ironclad when vulnerability is met with warm humor rather than leverage, and when jealousies or cravings are named plainly instead of acted out sideways. Guardedness surges the instant sarcasm or subtle testing enters the conversation.',
    conflictRepairScript:
      'Say this instead: "Underneath my sharp tone right now is something much simpler — I felt insecure and wanted to know we are solidly on the same side."',
    sharedMoneyRhythm:
      'Radical transparency around shared budgets, personal indulgences, and long-term ambitions keeps money cleanly detached from power struggles. Channeling your sharp commercial clarity toward mutual goals builds impressive freedom.',
    tenMinuteRitual:
      'Once a week for ten minutes over dinner, drop all armor and trade one candid confession — a petty annoyance, a bold craving, or a secret pride — met strictly with affectionate humor.',
    longTermHorizon:
      'Across long seasons, this union never loses its magnetism because both partners stay vividly real with one another. As early standoffs soften into warm self-knowledge, chemistry matures into fearless, deeply loyal partnership.',
  },
  16: {
    number: 16,
    unionTitle: 'The Bedrock Builders',
    gift: 'Direct honesty and shared courage under pressure give this bond real structural strength. When plans shift unexpectedly, you can rebuild with surprising clarity.',
    friction:
      'Frustration held too long can surface as abrupt bursts, or blunt honesty can land sharper than intended. Tending minor friction early prevents unnecessary rattles.',
    communicationCue:
      'Keep feedback anchored to one concrete adjustment rather than broad statements about character.',
    sharedMoneyStyle:
      'Strong practical buffers, simple documentation, and calm contingency planning protect ease during uncertain seasons.',
    dateNightPrompt:
      'Leave ambitious plans behind for one simple, grounded evening—good bread, warm light, and honest conversation about small wins.',
    reflectionQuestion:
      'What small candid tune-up this week quietly strengthens the floor beneath your shared plans?',
    whyYouMet:
      'Your charts unite around structural truthfulness — stripping away decorative pretenses so the ground you build together actually holds weight under real weather. You teach each other that small candid repairs made gently make dramatic breakdowns unnecessary.',
    emotionalSafety:
      'Safety solidifies through straightforward facts, visible resilience, and repairing minor bumps while voices are still calm. Startled withdrawal happens when blunt candor arrives without warmth or when overdue frustration breaks loose all at once.',
    conflictRepairScript:
      'Say this instead: "My words just came out sharper than I meant — I want to fix this one specific snag with you, not tear down everything good we have built."',
    sharedMoneyRhythm:
      'Sturdy emergency reserves, simple written plans, and zero brittle illusions give both of you quiet confidence. Valuing tangible durability over shiny status keeps your shared foundation rock-solid across shifting tides.',
    tenMinuteRitual:
      'Spend ten grounded minutes every Sunday afternoon naming one small hairline crack in the upcoming week’s logistics and tightening it together calmly before Monday starts.',
    longTermHorizon:
      'Over multi-year chapters, this pairing proves remarkably durable — the couple friends call when life shakes because you rebuild with calm hands and clear eyes. Tenderness deepens steadily once candor learns to travel softly.',
  },
  17: {
    number: 17,
    unionTitle: 'The Open Sky',
    gift: 'Friendship, mutual encouragement, and shared curiosity make the relationship feel breathable and bright. You tend to notice and nurture each other’s distinctive gifts.',
    friction:
      'Warm idealism can drift past ordinary logistics, or leave one partner feeling slightly distant when attention wanders outward. Staying anchored in concrete weekly care matters.',
    communicationCue:
      'Pair encouraging dreams with one tangible small step each of you will follow through on this week.',
    sharedMoneyStyle:
      'Generous shared values pair best with steady tracking of everyday bills so inspiring plans remain well-funded.',
    dateNightPrompt:
      'Step away from bright city light if possible—or open a window after dusk—and trade one simple hope for the season ahead.',
    reflectionQuestion:
      'How do we balance wide curiosity about the world with close, tactile presence right at home?',
    whyYouMet:
      'Your charts meet under a wide, clear sky — inviting a partnership anchored first in luminous friendship, mutual encouragement, and generous hope. Each of you reflects back the quiet beauty of the other’s craft while learning to bring lofty ideals warmly down to the kitchen table.',
    emotionalSafety:
      'Trust brightens when both partners cheer each other’s distinctive gifts sincerely and back inspiring conversation with dependable everyday follow-through. Subtle loneliness appears only when attention floats too far outward and ordinary close presence gets postponed.',
    conflictRepairScript:
      'Say this instead: "I love where our big hopes are headed, and right now I also need us grounded right here — can we handle this one small practical thing together first?"',
    sharedMoneyRhythm:
      'Automate boring household basics first so shared finances never trip up your natural generosity or creative horizons. Setting aside a dedicated creative or community-giving line lets your values breathe inside realistic numbers.',
    tenMinuteRitual:
      'Step outside or near an open window for ten minutes every Thursday night to trade one sincere encouragement for something the other person is quietly crafting this week.',
    longTermHorizon:
      'Across long years, this union keeps an unmistakably youthful clarity — partners who remain each other’s favorite sounding board and quiet sanctuary. Grounding bright curiosity in tactile weekly tenderness turns hope into an enduring home.',
  },
  18: {
    number: 18,
    unionTitle: 'The Tide Keepers',
    gift: 'Tenderness, poetic intuition, and vivid shared imagination weave deep emotional texture here. Moments of quiet beauty register strongly for both partners.',
    friction:
      'Sensitive reading of tone can occasionally spin ambiguous silences into worry or unspoken assumptions. Gently verifying facts keeps tenderness steady.',
    communicationCue:
      'Try the clarifying habit: "The story my mind sketched is X—can you tell me what is actually true on your side?"',
    sharedMoneyStyle:
      'Clear visible numbers and written shared goals steady creative seasons and reduce quiet financial guesswork.',
    dateNightPrompt:
      'Wander near water, evening lamps, or moody photography together, noticing atmosphere while staying light and candid.',
    reflectionQuestion:
      'Which recurring assumption dissolves the moment we check facts kindly instead of guessing in silence?',
    whyYouMet:
      'Your two charts share an uncommon emotional depth — attuned to nuance, art, dreams, and the tender unspoken undercurrents most people rush past. Together you practice pairing that poetic intuition with plain, kind daylight verification.',
    emotionalSafety:
      'Trust feels luminous when subtle feelings are received gently without dismissal and when ambiguous moments are clarified swiftly with warm facts. Fog thickens whenever quiet hurt turns into mind-reading instead of one simple checking-in question.',
    conflictRepairScript:
      'Say this instead: "The story my imagination just spun is that you are upset with me — can you tell me simply what is actually going on on your side?"',
    sharedMoneyRhythm:
      'Keep shared finances visible on one plain, calm sheet reviewed gently every month so money never hides in vague shadows. Concrete clarity actually frees your shared creative imagination to bloom without background worry.',
    tenMinuteRitual:
      'Spend ten calm minutes every Sunday evening clearing any foggy assumptions from the week with one warm question: "Was there any quiet moment this week that felt unclear between us?"',
    longTermHorizon:
      'Across multi-year chapters, this partnership becomes deeply poetic and empathetic — a shared sanctuary of music, story, and quiet intuitive care. Its steadiness grows extraordinary once morning-light honesty becomes second nature.',
  },
  19: {
    number: 19,
    unionTitle: 'The Sunlit Table',
    gift: 'Warmth, generous laughter, and unforced goodwill make your connection unmistakably inviting. Joy comes easily through simple shared rituals and genuine pride in each other.',
    friction:
      'High expectations of brightness can crowd out quieter moods, tiredness, or private space when one partner feels low. Making room for shade preserves real warmth.',
    communicationCue:
      'Ask openly: "Do you want encouragement right now, or just permission to sit quietly without cheering up?"',
    sharedMoneyStyle:
      'Optimistic plans shine brightest when paired with steady savings habits and transparent celebration budgets.',
    dateNightPrompt:
      'Plan a bright afternoon outing—a market, garden, or sunlit patio—and share three unhurried appreciations from ordinary weeks.',
    reflectionQuestion:
      'How can we welcome tired or quiet moods into the room with the same warmth we bring to joyful ones?',
    whyYouMet:
      'Your charts illuminate one another like an open courtyard in morning light — multiplying laughter, visible generosity, and proud companionship. Together you also learn the quiet tenderness of holding shade for each other whenever ordinary clouds pass overhead.',
    emotionalSafety:
      'Safety shines through open affection, celebrating each other’s wins wholeheartedly, and welcoming tired or tearful days without rushing to polish them bright. Quiet strain creeps in when either partner feels pressured to stay cheerful even while exhausted.',
    conflictRepairScript:
      'Say this instead: "I jumped into cheering you up because I hate seeing you heavy — let me sit quietly beside you instead and just listen."',
    sharedMoneyRhythm:
      'Pair your natural generosity and love of joyful gatherings with automatic steady reserves so celebratory seasons always rest on calm ground. Agreeing on shared hospitality and travel caps keeps abundance relaxed and guilt-free.',
    tenMinuteRitual:
      'Take ten sunlit minutes every Saturday morning over coffee or breakfast to share three ordinary appreciations — plus an honest check on who needs extra rest this weekend.',
    longTermHorizon:
      'Over decades, this pairing becomes the warm table friends and family instinctively gather around — generous, candid, and genuinely glad to be alive together. Its deepest richness arrives when quiet, unguarded softness feels just as cherished as bright celebration.',
  },
  20: {
    number: 20,
    unionTitle: 'The Kinship Bridge',
    gift: 'Depth of perspective, mutual reconciliation, and appreciation for personal history strengthen this partnership. You often grow wiser together by integrating what earlier chapters taught.',
    friction:
      'Extended-family expectations or old habits can quietly echo inside present conversations. Avoiding harsh verdicts helps new patterns take root comfortably.',
    communicationCue:
      'Check together: "Are we responding to today’s moment, or to an older story from one of our families?"',
    sharedMoneyStyle:
      'Examining inherited money scripts openly helps craft shared habits that fit your actual household calmly.',
    dateNightPrompt:
      'Trade one favorite candid story from childhood—not a polished highlight, just a vivid ordinary memory that shaped you.',
    reflectionQuestion:
      'Which inherited pattern are we grateful to keep, and which one are we gently thanking and setting down together?',
    whyYouMet:
      'Your two charts meet at a generational crossroads — carrying the wisdom of two distinct family histories while consciously authoring a freer, kinder chapter of your own. Together you turn inherited echoes into compassionate self-understanding.',
    emotionalSafety:
      'Trust deepens when family backgrounds are spoken about without mockery or blame, and when both partners stand united in protecting your own household boundaries. Tension rises whenever old grievances or relatives’ unspoken expectations quietly take a seat at your dinner table.',
    conflictRepairScript:
      'Say this instead: "I think part of my reaction right now belongs to an older family script, not strictly to you — can we slow down and respond to today’s moment?"',
    sharedMoneyRhythm:
      'Talk candidly once a season about the unspoken money messages each of you absorbed growing up — scarcity, silence, or duty — and design practical household rules that fit your real adult life instead. Honest awareness dissolves old financial tension quickly.',
    tenMinuteRitual:
      'Once a week for ten minutes, share one brief memory or family phrase you noticed echoing this week, deciding warmly together whether to keep it or retire it.',
    longTermHorizon:
      'Across multi-year chapters, this union heals forward — creating a grounded, forgiving home that honors its roots without repeating outdated burdens. Wisdom compounds into a calm, enduring sense of chosen kinship.',
  },
  21: {
    number: 21,
    unionTitle: 'The Wide Horizon',
    gift: 'Broad curiosity, respect for differing views, and joy in finishing meaningful ventures together define this union. Your partnership comfortably bridges local warmth and wide scale.',
    friction:
      'Big dreams can scatter attention across too many plans, leaving small daily commitments or quiet completion loops waiting too long. Local grounding keeps wide horizons warm.',
    communicationCue:
      'Close one open loop together before sketching the next major trip, project, or season.',
    sharedMoneyStyle:
      'Long-view planning and modest global curiosity thrive when grounded by calm monthly basics.',
    dateNightPrompt:
      'Cook a dish from a place neither of you has visited yet and trade notes on one culture, craft, or language that intrigues you.',
    reflectionQuestion:
      'Which small home ritual keeps us deeply connected even during expansive, busy chapters?',
    whyYouMet:
      'Your two charts widen each other’s atlas — pairing curiosity across cultures, disciplines, and long horizons with the satisfaction of bringing shared chapters cleanly to completion. You remind one another that the widest journeys begin from a well-tended home.',
    emotionalSafety:
      'Trust flourishes when differing viewpoints are met with generous curiosity and when wide personal ambitions stay anchored in reliable everyday care. Drift creeps in only when busy horizons leave small domestic loops half-closed for weeks on end.',
    conflictRepairScript:
      'Say this instead: "We have been juggling ten big horizons at once — let us pause the grand map for tonight and close one small thing cleanly right here at home."',
    sharedMoneyRhythm:
      'Long-horizon goals, travel funds, and cross-border flexibility thrive once ordinary monthly bills and savings run quietly on autopilot. Finishing one financial commitment cleanly before starting another keeps expansion serene.',
    tenMinuteRitual:
      'Spend ten minutes every Sunday evening closing one tiny shared household loose end together, then trading one intriguing idea, book, or place from the wider world.',
    longTermHorizon:
      'Over decades, this partnership builds an expansive, richly textured life — broad friendships, meaningful finished work, and a home open to ideas from everywhere. Grounding grand scope in affectionate daily habits keeps the center effortlessly close.',
  },
  22: {
    number: 22,
    unionTitle: 'The Open Trail',
    gift: 'Playfulness, resilient humor, and refreshing lightness make everyday life feel spacious together. Letting go of unnecessary rules helps both stay genuinely curious about each other.',
    friction:
      'Keeping everything breezy can occasionally dodge practical follow-through or clear agreements around time and commitment. Lightness feels safest on sturdy footing.',
    communicationCue:
      'Anchor open-ended weeks with two explicit promises you both enjoy keeping reliably.',
    sharedMoneyStyle:
      'Keeping fixed overhead modest creates genuine breathing room for flexible, creative living.',
    dateNightPrompt:
      'Take a spontaneous low-stakes detour—try a new bakery, park bench, or board game—keeping perfection firmly off the schedule.',
    reflectionQuestion:
      'Which two simple agreements actually give our playful freedom the safest room to grow?',
    whyYouMet:
      'Your charts cross paths to lift unnecessary heaviness off everyday living — restoring humor, beginner’s curiosity, and spacious delight to partnership. Together you discover that a handful of rock-solid promises actually makes real freedom infinitely lighter.',
    emotionalSafety:
      'Trust blooms when both partners feel genuinely unpoliced, laughed with warmly, and reliably met on the few practical agreements that truly matter. Anxiety sneaks in only when playful dodging leaves bills, timelines, or tender talks floating unresolved.',
    conflictRepairScript:
      'Say this instead: "I made a joke to lighten the mood because this felt heavy — I am staying right here, and let us pick one simple concrete promise we can both keep."',
    sharedMoneyRhythm:
      'Keep fixed overhead lean and uncluttered so shared finances preserve your beloved spaciousness and spontaneity. Automating one boring savings buffer and recurring essentials leaves playful weekends genuinely carefree.',
    tenMinuteRitual:
      'Every Friday evening, spend ten minutes clearing two small mundane chores side by side with music on, then choosing one unscripted low-stakes surprise for the weekend.',
    longTermHorizon:
      'Across multi-year chapters, this union stays astonishingly fresh — partners who still surprise one another and meet changing seasons with resilient humor. Depth deepens joyfully when open-air wonder rests on steady, chosen loyalty.',
  },
};

export function getCompatibilityArchetype(
  n: number,
): CompatibilityArchetypeEntry {
  if (!Number.isInteger(n) || n < 1 || n > 22) {
    throw new RangeError(
      `Compatibility archetype number must be an integer between 1 and 22 (received ${String(n)}).`,
    );
  }
  return COMPATIBILITY_DATA[n as ArcanaNumber];
}

export interface LoveMoneyCue {
  loveCue: string;
  moneyCue: string;
  bridgeCue: string;
}

export const LOVE_MONEY_DYNAMIC_NOTES: Record<number, LoveMoneyCue> = {
  1: {
    loveCue: 'active listening alongside independent space',
    moneyCue: 'visible initiative and clearly named offers',
    bridgeCue: 'starting one honest small conversation before over-planning',
  },
  2: {
    loveCue: 'patient candor and unhurried presence',
    moneyCue: 'calm research and thoughtful financial margin',
    bridgeCue: 'honoring quiet intuition while voicing practical needs early',
  },
  3: {
    loveCue: 'warm hospitality and tangible care',
    moneyCue: 'quality stewardship and durable comfort',
    bridgeCue: 'tending shared routines without taking over another’s agency',
  },
  4: {
    loveCue: 'dependable follow-through and clear ground',
    moneyCue: 'structured budgets and written agreements',
    bridgeCue: 'letting clear structures shelter warmth rather than stiffness',
  },
  5: {
    loveCue: 'shared values and respectful rituals',
    moneyCue: 'transparent terms and earned credibility',
    bridgeCue: 'bridging inherited wisdom with present-day fairness',
  },
  6: {
    loveCue: 'intentional choice and mutual admiration',
    moneyCue: 'aligned aesthetics and value-based spending',
    bridgeCue: 'choosing openly rather than hovering to stay agreeable',
  },
  7: {
    loveCue: 'shared horizons and negotiated tempo',
    moneyCue: 'milestone focus and coordinated energy',
    bridgeCue: 'pairing forward movement with agreed pauses',
  },
  8: {
    loveCue: 'clean reciprocity and timely repair',
    moneyCue: 'balanced books and explicit trade-offs',
    bridgeCue: 'trading unspoken ledgers for calm direct clarity',
  },
  9: {
    loveCue: 'depth that still welcomes brief check-ins',
    moneyCue: 'patient specialization and prudent reserves',
    bridgeCue: 'letting quiet mastery step into daylight periodically',
  },
  10: {
    loveCue: 'buoyant adaptability beside simple anchors',
    moneyCue: 'steady buffers across seasonal shifts',
    bridgeCue: 'keeping small habits intact while staying light about timing',
  },
  11: {
    loveCue: 'passionate stamina tempered by gentleness',
    moneyCue: 'sustained craft paced for longevity',
    bridgeCue: 'stopping while warmth and reserve energy still remain',
  },
  12: {
    loveCue: 'compassion paired with honest boundaries',
    moneyCue: 'clear scope and fair valuation of effort',
    bridgeCue: 'making generosity sustainable rather than silent obligation',
  },
  13: {
    loveCue: 'allowing habits and chapters to evolve cleanly',
    moneyCue: 'pruning outdated overhead thoughtfully',
    bridgeCue: 'simplifying what has finished so fresh ease can take root',
  },
  14: {
    loveCue: 'gentle proportion and steady warmth',
    moneyCue: 'gradual habits and measured poise',
    bridgeCue: 'blending calm routine with honest room for contrast',
  },
  15: {
    loveCue: 'unembarrassed candor and playful humor',
    moneyCue: 'clear eyes around appetite and leverage',
    bridgeCue: 'naming real wants plainly so power plays dissolve',
  },
  16: {
    loveCue: 'honest repair of small cracks early',
    moneyCue: 'resilient foundations and clear contingency plans',
    bridgeCue: 'speaking candidly before frustration builds structural strain',
  },
  17: {
    loveCue: 'friendship and cheerful encouragement',
    moneyCue: 'sincere, visible craft over loud haste',
    bridgeCue: 'linking wide ideals to one tangible weekly step',
  },
  18: {
    loveCue: 'checking quiet assumptions gently',
    moneyCue: 'grounded written numbers beside imagination',
    bridgeCue: 'testing midnight narratives calmly in morning light',
  },
  19: {
    loveCue: 'open warmth that still honors quiet days',
    moneyCue: 'transparent goodwill with measured reserves',
    bridgeCue: 'sharing light generously without masking ordinary fatigue',
  },
  20: {
    loveCue: 'compassion for the history beneath habits',
    moneyCue: 'candid audits of inherited scripts',
    bridgeCue: 'updating family patterns with gratitude and calm boundaries',
  },
  21: {
    loveCue: 'curious breadth anchored by home rituals',
    moneyCue: 'finished bodies of work and long horizons',
    bridgeCue: 'completing open loops before stepping wider',
  },
  22: {
    loveCue: 'playful levity resting on clear agreements',
    moneyCue: 'resourceful simplicity and low clutter',
    bridgeCue: 'anchoring spontaneous joy with modest dependable footing',
  },
};

export interface BalanceBridgeNote {
  headline: string;
  tensionNote: string;
  integrationCue: string;
}

export function describeBalanceBridge(
  loveArcana: number,
  moneyArcana: number,
  bridgeArcana: number,
): BalanceBridgeNote {
  const love = getArcana(loveArcana);
  const money = getArcana(moneyArcana);
  const bridge = getArcana(bridgeArcana);
  const loveNote = LOVE_MONEY_DYNAMIC_NOTES[loveArcana];
  const moneyNote = LOVE_MONEY_DYNAMIC_NOTES[moneyArcana];
  const bridgeNote = LOVE_MONEY_DYNAMIC_NOTES[bridgeArcana];

  if (loveArcana === moneyArcana) {
    return {
      headline: `Unified rhythm through ${love.roman} ${love.title} (bridged by ${bridge.roman} ${bridge.title})`,
      tensionNote: `Because both affection and practical livelihood echo ${love.title}, strengths and blind spots amplify together: what steadies closeness—${loveNote.loveCue}—also shapes how work and money move.`,
      integrationCue: `Lean deliberately on ${bridge.title} as the balancing hinge: ${bridgeNote.bridgeCue}. ${bridge.firstAction}`,
    };
  }

  if (bridgeArcana === loveArcana || bridgeArcana === moneyArcana) {
    const lead = bridgeArcana === loveArcana ? love : money;
    const counterpart = bridgeArcana === loveArcana ? money : love;
    const sideLabel = bridgeArcana === loveArcana ? 'relational' : 'material';
    return {
      headline: `${lead.roman} ${lead.title} holds the hinge beside ${counterpart.roman} ${counterpart.title}`,
      tensionNote: `Your ${sideLabel} arcana doubles as the central bridge here, so habits around ${lead.keyword.toLowerCase()} tend to set the tone for both spheres—sometimes overshadowing ${counterpart.title}’s quieter need for ${counterpart === love ? loveNote.loveCue : moneyNote.moneyCue}.`,
      integrationCue: `Protect dedicated time for ${counterpart.title} so the balance stays spacious: ${counterpart.firstAction}`,
    };
  }

  return {
    headline: `From ${love.roman} ${love.title} to ${money.roman} ${money.title}, steadied by ${bridge.roman} ${bridge.title}`,
    tensionNote: `Closeness asks for ${loveNote.loveCue}, whereas practical resources respond best to ${moneyNote.moneyCue}. Strain typically surfaces when one sphere borrows the pacing of the other without noticing.`,
    integrationCue: `Use ${bridge.title} as the practical translator between them: ${bridgeNote.bridgeCue}. Reflective step: ${bridge.firstAction}`,
  };
}
