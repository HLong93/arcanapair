import type { CompatibilityArchetypeEntry } from '../types/matrix';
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
  },
};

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
