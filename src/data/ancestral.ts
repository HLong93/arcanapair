import type {
  AncestralLineEntry,
  ArcanaNumber,
  ArcanaQuadrant,
  QuadrantPairInsight,
  UniversalYearBackdrop,
} from '../types/matrix';
import { getArcana } from './arcana';

/**
 * Cultural self-reflection lens for the Paternal (male) and Maternal (female)
 * ancestral lines across all 22 Major Arcana. Framed strictly around inherited
 * household rhythms, unspoken stories, and durable strengths carried forward.
 */
export const ANCESTRAL_PROGRAMS: Record<number, AncestralLineEntry> = {
  1: {
    arcana: 1,
    paternalGift:
      'A paternal memory of self-starting resourcefulness — elders who repaired what broke by hand, spoke crisply in uncertain rooms, and improvised workable beginnings out of modest tools.',
    paternalTask:
      'Release the inherited habit of insisting on carrying every initiative solo or masking quiet vulnerability behind relentless competence.',
    maternalGift:
      'A maternal lineage of articulate wit, nimble problem-solving, and the quiet confidence to start fresh projects without waiting for permission.',
    maternalTask:
      'Notice where earlier generations kept bright personal ideas tucked in notebooks to stay agreeable, and allow your own first drafts into full daylight.',
  },
  2: {
    arcana: 2,
    paternalGift:
      'A father-line poise rooted in careful observation — ancestors who listened twice before speaking and kept private counsel calm when rooms grew loud.',
    paternalTask:
      'Soften the household reflex of withholding affection or plain facts behind dignified silence until others have to guess what is felt.',
    maternalGift:
      'Deep maternal discernment, quiet memory for nuance, and the comforting steadiness of someone who notices what unspoken needs sit in the corner of a room.',
    maternalTask:
      'Step gently out of inherited secrecy or behind-the-scenes worry; plain, gentle words clear air far faster than patient endurance alone.',
  },
  3: {
    arcana: 3,
    paternalGift:
      'A paternal legacy of tactile stewardship — providing warmth through well-kept homes, generous meals, practical comfort, and pride in things built to last.',
    paternalTask:
      'Untangle generosity from quietly controlling how everyone else lives; true provision leaves loved ones free to find their own rhythm.',
    maternalGift:
      'Abundant maternal hospitality, eye for everyday beauty, and the knack for turning ordinary seasons into tables people remember warmly decades later.',
    maternalTask:
      'Retire the unspoken family rule that worth must be earned by staying endlessly indispensable; rest is allowed even when chores remain.',
  },
  4: {
    arcana: 4,
    paternalGift:
      'Cut-stone dependability carried down the paternal line — promises honored in plain weather and storm, clear accountability, and steady protection of the household.',
    paternalTask:
      'Distinguish sturdy shelter from rigid command so authority in your own home feels calm and collaborative rather than tense or guarded.',
    maternalGift:
      'Quiet maternal organizational grit — women who held logistics, ledgers, and household foundations upright with remarkable composure under pressure.',
    maternalTask:
      'Set down the inherited exhaustion of acting as the lone load-bearing pillar when sharing weight honestly would strengthen everyone involved.',
  },
  5: {
    arcana: 5,
    paternalGift:
      'Respect for craft lineage, thoughtful study, and principled conduct — a paternal archive of mentors, books, and tested standards worth preserving.',
    paternalTask:
      'Keep living integrity while retiring inherited dogmatism; listening curiously to younger or different perspectives honors tradition more deeply than lecturing.',
    maternalGift:
      'Maternal stewardship of family stories, shared rituals, and plain ethical memory that anchored households across changing eras.',
    maternalTask:
      'Examine which unspoken household rule still genuinely serves your conscience today, and thank and release any custom kept strictly out of guilt.',
  },
  6: {
    arcana: 6,
    paternalGift:
      'A paternal thread of graciousness, loyalty to chosen companions, and appreciation for tasteful craftsmanship and civil dialogue.',
    paternalTask:
      'Break the inherited habit of postponing straightforward choices to preserve surface approval; clear commitments honor love far better than hedging.',
    maternalGift:
      'Maternal sensitivity to aesthetic warmth, heartfelt hospitality, and the quiet art of helping distinct personalities feel genuinely welcomed at one table.',
    maternalTask:
      'Release the generational pattern of smoothing over honest discomfort to remain universally liked; real belonging survives candid preference.',
  },
  7: {
    arcana: 7,
    paternalGift:
      'Forward-moving paternal enterprise — relatives who crossed distances, learned new trades, and met uncharted terrain with crisp determination.',
    paternalTask:
      'Notice when inherited urgency treats pausing as laziness; sustainable progress includes unhurried arrival and genuine presence at home.',
    maternalGift:
      'Maternal resilience in motion — navigating transitions, relocations, and shifting seasons with practical energy and clear eyes on the horizon.',
    maternalTask:
      'Let go of the quiet reflex to brace for the next race before savoring what you have already built right here.',
  },
  8: {
    arcana: 8,
    paternalGift:
      'Even-handed paternal accountability — a deep family respect for keeping one’s word, honoring fair contracts, and looking squarely at facts without drama.',
    paternalTask:
      'Soften inherited harshness and silent scorekeeping; clear standards live far more comfortably beside proportionate compassion.',
    maternalGift:
      'Lucid maternal discernment and careful stewardship of fairness — noticing quiet imbalances early and keeping household affairs cleanly ordered.',
    maternalTask:
      'Step out of an ancestral habit of cross-examining yourself over small ordinary mistakes; honest repair matters far more than spotless perfection.',
  },
  9: {
    arcana: 9,
    paternalGift:
      'Paternal depth of study, quiet patience, and dignified self-sufficiency — elders who prized genuine craftsmanship over loud applause.',
    paternalTask:
      'Warm the inherited distance that kept feelings tucked privately inside the study; sharing plain affection aloud strengthens the lantern’s reach.',
    maternalGift:
      'Contemplative maternal wisdom, careful stewardship of resources, and an unhurried gaze that read deeper currents beneath daily noise.',
    maternalTask:
      'Release any generational shyness about letting earned craft be visible and fairly rewarded rather than kept quietly behind closed doors.',
  },
  10: {
    arcana: 10,
    paternalGift:
      'Agile paternal adaptability — relatives who kept humor alive through shifting economic seasons and turned unexpected detours into fresh opportunities.',
    paternalTask:
      'Balance inherited improvisation with simple steady anchors so everyday security never feels dependent on lucky timing alone.',
    maternalGift:
      'Buoyant maternal timing and social grace — a gift for welcoming change without bitterness and finding warmth inside ordinary turning seasons.',
    maternalTask:
      'Notice where family narratives equated ease with fleeting luck, and trust calm, repeatable daily habits to hold steady across every season.',
  },
  11: {
    arcana: 11,
    paternalGift:
      'Remarkable paternal stamina and physical courage — ancestors who shouldered demanding work quietly and stood firm when loved ones needed shelter.',
    paternalTask:
      'Transform inherited endurance from silent white-knuckle strain into calm pacing where asking for help is recognized as strength, not defeat.',
    maternalGift:
      'Fierce maternal vitality, warm protectiveness, and practical tenacity capable of carrying a household calmly through steep seasons.',
    maternalTask:
      'Retire the household badge of honor around chronic exhaustion; gentle boundaries preserve your fire far better than pushing past depletion.',
  },
  12: {
    arcana: 12,
    paternalGift:
      'Unconventional paternal empathy and inventive lateral thinking — elders who saw humane solutions where rigid rules reached a dead end.',
    paternalTask:
      'Release inherited quiet martyrdom or lingering inside unworkable bargains out of misplaced loyalty; healthy service always includes mutual respect.',
    maternalGift:
      'Deep maternal compassion, creative patience, and a tender ability to witness people from a charitable, unhurried vantage point.',
    maternalTask:
      'Break the generational script that equates loving someone with erasing your own limits; clear, courteous boundaries keep kindness clean.',
  },
  13: {
    arcana: 13,
    paternalGift:
      'Clear-eyed paternal courage during major resets — relatives who closed obsolete chapters decisively and rebuilt ordinary life from fresh bedrock.',
    paternalTask:
      'Practice unhurried transitions rather than inheriting abrupt all-or-nothing cutoffs; gentle closure preserves what still carries living roots.',
    maternalGift:
      'Maternal editing grace — the quiet realism to simplify clutter, honor finished seasons, and keep living households nimble across upheaval.',
    maternalTask:
      'Let go of bracing constantly for sudden loss; calm renewal can arrive through small deliberate adjustments long before crisis knocks.',
  },
  14: {
    arcana: 14,
    paternalGift:
      'Measured paternal craftsmanship, patience, and diplomatic poise — an ancestral gift for blending contrasting personalities without unnecessary friction.',
    paternalTask:
      'Ensure inherited moderation never flattens honest desire or postpones necessary candor just to preserve quiet surface weather.',
    maternalGift:
      'Maternal grace in proportion — steady daily habits, soothing hospitality, and quiet artistic taste that brought calm order to busy homes.',
    maternalTask:
      'Give yourself permission to want bold, vivid things aloud rather than editing appetite down to what felt safely modest in earlier generations.',
  },
  15: {
    arcana: 15,
    paternalGift:
      'Astute paternal instinct for real-world leverage, earthy humor, and unmistakable personal magnetism that refused to shrink in competitive rooms.',
    paternalTask:
      'Unwind inherited power struggles or guarded cynicism by anchoring ambition cleanly to transparent agreements and unarmored honesty.',
    maternalGift:
      'Sharp maternal perceptiveness, vibrant presence, and clear sight into human motives that kept households resilient and unsentimental.',
    maternalTask:
      'Notice where earlier generations used silent leverage or status armor for safety, and choose plain warmth and clean boundaries instead.',
  },
  16: {
    arcana: 16,
    paternalGift:
      'Unflinching paternal candor and bedrock resilience — elders who told plain truth when facades cracked and rebuilt sturdier foundations afterward.',
    paternalTask:
      'Replace inherited all-at-once explosions with calm early honesty so small structural adjustments never need to wait for a storm.',
    maternalGift:
      'Maternal clarity under sudden disruption — rapid practical presence, brave simplification, and refusal to cling to hollow appearances.',
    maternalTask:
      'Let the shoulders drop inside genuinely calm seasons instead of staying quietly on guard for the next unscheduled rattle.',
  },
  17: {
    arcana: 17,
    paternalGift:
      'Paternal idealism paired with sincere craftsmanship — ancestors who kept long-view hope alive and shared skill generously with their community.',
    paternalTask:
      'Bring inherited high standards gently down to earth so unfinished real work sees daylight instead of waiting for spotless recognition.',
    maternalGift:
      'Luminous maternal encouragement, artistic curiosity, and natural friendliness that left rooms brighter and more hopeful after every visit.',
    maternalTask:
      'Pair bright aspirations with steady weekly grounding so generous dreams stay anchored in concrete everyday care.',
  },
  18: {
    arcana: 18,
    paternalGift:
      'Evocative paternal imagination, storytelling memory, and subtle sensitivity to atmosphere, music, and unspoken emotional undercurrents.',
    paternalTask:
      'Step calmly out of inherited unspoken moods or late-night worry by pairing rich intuition with direct, daylight verification.',
    maternalGift:
      'Poetic maternal intuition, vivid dream life, and tender empathy for subtle feelings that louder households rushed straight past.',
    maternalTask:
      'Release any generational habit of keeping uneasy assumptions tucked in silence; kind, plain questions clear midnight mist rapidly.',
  },
  19: {
    arcana: 19,
    paternalGift:
      'Open-hearted paternal warmth, generous laughter, and visible pride in celebrating family milestones openly around a bright table.',
    paternalTask:
      'Ensure inherited brightness leaves relaxed room for ordinary fatigue and quiet moods without pressuring anyone to perform cheer.',
    maternalGift:
      'Radiant maternal hospitality, buoyant encouragement, and straightforward goodwill that made home feel spacious and welcoming.',
    maternalTask:
      'Balance generous giving with honest personal margin so your warmth shines from real rest rather than polite over-extension.',
  },
  20: {
    arcana: 20,
    paternalGift:
      'Strong paternal memory for history, reconciliation, and stepping up faithfully when pivotal family chapters called for mature stewardship.',
    paternalTask:
      'Release inherited harsh verdicts or the weight of settling old family grievances; forgiving history frees today’s energy cleanly.',
    maternalGift:
      'Maternal sense of continuity — weaving generations together through remembered stories, thoughtful perspective, and compassionate renewal.',
    maternalTask:
      'Honor where you came from without mistaking loyalty for repeating older struggles; answering your own present calling is the deepest tribute.',
  },
  21: {
    arcana: 21,
    paternalGift:
      'Expansive paternal curiosity across borders, languages, and disciplines — a family horizon comfortable with wide maps and finished capstones.',
    paternalTask:
      'Pair inherited breadth with patient completion of small everyday duties so grand horizons always rest on warm local footing.',
    maternalGift:
      'Integrative maternal open-mindedness, welcoming hospitality toward diverse guests, and graceful closure of long family undertakings.',
    maternalTask:
      'Notice when restlessness pulls attention constantly toward distant chapters, and savor the rich completeness already living in your present room.',
  },
  22: {
    arcana: 22,
    paternalGift:
      'Refreshingly light-footed paternal humor, inventive spirit, and willingness to greet unfamiliar beginnings without heavy cynicism.',
    paternalTask:
      'Ground inherited spontaneity inside two or three dependable practical promises so lightness feels trustworthy rather than elusive.',
    maternalGift:
      'Playful maternal curiosity, unhurried wonder, and the resilient knack for keeping hearts agile through unpredictable seasons.',
    maternalTask:
      'Release any ancestral habit of dodging mundane follow-through when commitments grow serious; simple anchors protect true freedom.',
  },
};

export function getAncestralProgram(n: number): AncestralLineEntry {
  if (!Number.isInteger(n) || n < 1 || n > 22) {
    throw new RangeError(
      `Ancestral program number must be an integer between 1 and 22 (received ${String(n)}).`,
    );
  }
  return ANCESTRAL_PROGRAMS[n as ArcanaNumber];
}

/**
 * Chapter 1 Cross-Synthesis Bank: "Why Others Misread You"
 * Outer Mask (Node A quadrant) vs. Private Center (Node E quadrant).
 * Same-quadrant cells illuminate the subtle shadow of over-indexing.
 */
export const MASK_CORE_TENSION: Record<
  ArcanaQuadrant,
  Record<ArcanaQuadrant, QuadrantPairInsight>
> = {
  architect: {
    architect: {
      headline: 'So Composed They Forget You Still Have a Pulse Underneath',
      body: 'Both your first impression and your inner center speak the grammar of order, restraint, and craftsmanship. People lean on you automatically in a crisis and assume nothing rattles you — rarely noticing how heavy it feels to be treated like reliable furniture when you are quietly hoping someone will simply ask how your week actually felt.',
      prompt:
        'Where did you last hide ordinary fatigue behind crisp competence instead of letting someone close witness the unedited version?',
    },
    catalyst: {
      headline: 'A Quiet Marble Exterior Hiding a Restless Engine Inside',
      body: 'Strangers read you first as measured, patient, and methodical — then look surprised when you make a decisive leap or outpace the whole room overnight. The friction lives in editing your own bold appetite to stay polite until frustration bursts through the frame all at once.',
      prompt:
        'Which bold move are you currently disguising inside a careful spreadsheet because it feels safer to look measured than eager?',
    },
    luminance: {
      headline: 'Warmer on the Inside Than Your Careful Doorway Lets On',
      body: 'Your outer bearing projects thoughtful standards and reserve, so newcomers sometimes assume you are hard to impress — when privately you crave playful warmth, beauty, and uncomplicated affection. Once trust softens the formal threshold, friends are delighted by how buoyant and generous you truly are.',
      prompt:
        'What small unguarded warmth could you offer five minutes earlier in a conversation instead of waiting for the room to prove safe?',
    },
    depth: {
      headline: 'Crisp Practicality Sheltering an Unusually Deep Inner Sea',
      body: 'You walk into rooms looking structured, lucid, and neatly organized, which leads people to bring you logistical puzzles while overlooking how vividly you absorb mood, metaphor, and unspoken undercurrents. Your private need for quiet reflection and emotional candor runs far deeper than your crisp exterior advertises.',
      prompt:
        'Who in your life only knows your capable executive self and has never been invited a step closer to your real inner weather?',
    },
  },
  catalyst: {
    architect: {
      headline: 'Fast at the Gate, Surprisingly Methodical Once the Dust Settles',
      body: 'People meet your decisive stride and assume you thrive on perpetual adrenaline and improvisation — missing the quiet builder at your core who actually prizes craftsmanship, clear rules, and unhurried completion. Over-committing during an enthusiastic first impression leaves your inner architect quietly exhausted by Thursday.',
      prompt:
        'Where has your brisk first impression signed you up for a pace that your quieter core actually wants to slow down and build properly?',
    },
    catalyst: {
      headline: 'Perpetual Motion That Makes Standing Still Feel Suspicious',
      body: 'When both your outward presence and your private center belong to momentum, rooms instantly look to you to break deadlocks and set the tempo. The quiet blind spot is treating ordinary rest or gentle uncertainty like a stalled engine — accelerating past subtle feelings just to keep the wind in your face.',
      prompt:
        'If you dropped your pace by thirty percent for forty-eight hours, which honest thought would finally catch up with you?',
    },
    luminance: {
      headline: 'Bold Energy Guarding a Tender, Playful Heart',
      body: 'At first glance you read as fearless, kinetic, and fiercely self-sufficient, so people speak to you bluntly and forget how deeply warmth, praise, and aesthetic ease nourish your core. You rarely ask for reassurance directly, yet one sincere, unhurried appreciation softens your whole week.',
      prompt:
        'Where do you pretend a sharp tone bounced right off your armor when plain kindness would have meant the world to you?',
    },
    depth: {
      headline: 'Decisive Stride Outpacing a Quietly Processing Soul',
      body: 'You enter a room with unmistakable momentum and clear answers, leading others to assume you move on quickly from emotional ripples. Underneath, however, your center replays subtle shifts and unspoken meanings long after the meeting ends — needing real solitude to integrate what your outer self already acted on.',
      prompt:
        'Which recent quick decision still asks for twenty quiet minutes of private honesty so your deeper self can actually agree with it?',
    },
  },
  luminance: {
    architect: {
      headline: 'Effortless Charm Concealing Quietly Exacting Standards',
      body: 'Because your first impression feels warm, inviting, and disarmingly easygoing, people often underestimate how crisp, structured, and principled your private center truly is. Friction sneaks in when someone mistakes your gracious hospitality for loose boundaries and discovers the cut-stone frame underneath.',
      prompt:
        'Where could you state a firm, calm standard right up front so warmth never gets mistaken for unlimited flexibility?',
    },
    catalyst: {
      headline: 'Gracious Smile Housing an Unexpectedly Fierce Drive',
      body: 'Others meet your warmth and charm and expect polite consensus, only to feel startled when your inner willpower moves decisively toward a bold horizon. Softening your real ambition to stay likable quietly drains your vitality until you claim both radiance and clean resolve in the same breath.',
      prompt:
        'Which clear ambition have you been wrapping in charming understatement so nobody in the room feels crowded by your drive?',
    },
    luminance: {
      headline: 'So Easy to Be Around That Your Own Gravity Gets Overlooked',
      body: 'When both your doorway and your center radiate warmth and expression, rooms brighten when you arrive — and people quietly appoint you host of everyone’s mood. The subtle trap is polishing ordinary sadness or frustration into charm so reliably that even close friends forget to ask what you truly need.',
      prompt:
        'When was the last time you let an ordinary, unbrightened mood sit calmly beside someone you love without apologizing for it?',
    },
    depth: {
      headline: 'Sunlit Conversation Floating Above Deep, Quiet Waters',
      body: 'You greet the world with genuine grace, humor, and social warmth, so acquaintances assume your life is breezy and uncomplicated. Only a small inner circle realizes how intensely you feel, how acutely you read subtle shadow tones, and how much private quiet you require after hosting a bright evening.',
      prompt:
        'Which thoughtful truth sitting in your deeper waters deserves one honest conversation instead of another charming deflection?',
    },
  },
  depth: {
    architect: {
      headline: 'Enigmatic First Impression Backed by Rock-Solid Craft',
      body: 'Newcomers sense your quiet intensity and assume you live wholly in intuition or mood — missing the remarkably lucid, dependable architect at your center who builds enduring order once committed. Letting others glimpse your clear practical footing earlier turns polite intrigue into lasting trust.',
      prompt:
        'Where would showing your plain, practical roadmap aloud invite stronger allies than keeping the full architecture behind the curtain?',
    },
    catalyst: {
      headline: 'Watchful Calm Before an Unmistakably Decisive Strike',
      body: 'People see your measured, perceptive exterior and underestimate how much coiled drive and courage live inside your center. You observe ten steps quietly while others talk, then move so swiftly that onlookers mistake long private preparation for sudden impulse.',
      prompt:
        'Which quiet inner conviction has finished incubating and is ready for one plain, unmistakable step in daylight this week?',
    },
    luminance: {
      headline: 'Guarded Threshold Protecting an Unexpectedly Bright Table',
      body: 'Your first impression carries dignified mystery and careful discernment, which can make people hesitate at your door — unaware that your inner center longs for laughter, warmth, tactile comfort, and generous companionship. Lowering the drawbridge one notch sooner lets the exact people you enjoy actually find you.',
      prompt:
        'What simple, warm invitation could you extend this week without testing the room’s temperature three times first?',
    },
    depth: {
      headline: 'Twofold Depth That Sees Everything — Sometimes Too Quietly',
      body: 'When both your outer manner and private core belong to intuition and thresholds, very little escapes your radar — motives, tone shifts, and unfinished grief register instantly. The shadow of over-indexing here is living entirely inside subtle subtext, letting unspoken interpretations grow heavier than a five-minute daylight check-in ever would.',
      prompt:
        'Which heavy assumption you have been decoding in quiet solitude could be cleared cleanly by one simple daylight question today?',
    },
  },
};

/**
 * Core Center (E quadrant) × Karmic Tail Middle Bridge (D1 quadrant)
 * Illuminates how your core comfort zone interacts with your recurring friction loop.
 */
export const CORE_TAIL_SYNTHESIS: Record<
  ArcanaQuadrant,
  Record<ArcanaQuadrant, QuadrantPairInsight>
> = {
  architect: {
    architect: {
      headline: 'When High Craft Tightens Into Private Rigidity',
      body: 'Your core seeks order and your tail friction reacts to stress by tightening the rules even further — turning healthy stewardship into silent perfectionism or cool self-critique. Relief begins the instant you leave one deliberate margin of human imperfection inside your standards.',
      prompt:
        'Which rule in your daily life would become sturdier — and far kinder — if you loosened it by fifteen percent?',
    },
    catalyst: {
      headline: 'Steady Blueprints Tested by Impatient Turns',
      body: 'Your center longs for careful sequence while your tail loop pulls you into abrupt bursts of urgency or premature resets whenever progress slows. Integration arrives when you treat crisp momentum as fuel inside a sturdy schedule rather than an enemy of planning.',
      prompt:
        'Where are you trying to rush a seasonal change that actually asks for two calm, repeatable weekly steps?',
    },
    luminance: {
      headline: 'Quiet Standards Challenged by the Hunger for Warmth',
      body: 'At your core you trust structure and clarity, yet your recurring friction revolves around approval, harmony, or smoothing over real boundaries to stay appreciated. Growth clicks when you discover that honest, clearly spoken limits actually deepen affection rather than cooling it.',
      prompt:
        'Where did keeping the peace recently cost you the clear agreement your grounded core genuinely needed?',
    },
    depth: {
      headline: 'Daylight Order Meeting Unspoken Emotional Undercurrents',
      body: 'You naturally reach for logical structure to steady yourself, while your tail loop repeatedly hands you ambiguous feelings, family echoes, or unspoken subtext that spreadsheets cannot tidy. Naming subtle moods plainly without rushing to fix them unlocks remarkable poise.',
      prompt:
        'Which tender, slightly messy feeling have you been trying to out-organize instead of sitting with calmly for ten minutes?',
    },
  },
  catalyst: {
    architect: {
      headline: 'High Drive Learning the Quiet Power of Structure',
      body: 'Your center runs on forward motion and initiative, while your recurring friction asks for patient systems, clean follow-through, and honoring rules you did not improvise on the spot. Once simple structure carries routine logistics, your natural momentum doubles without burnout.',
      prompt:
        'Which one boring weekly routine, kept faithfully, would free your boldest energy from constant firefighting?',
    },
    catalyst: {
      headline: 'Double Velocity Seeking the Wisdom of the Brake',
      body: 'Both your core and your tail bridge carry kinetic charge — meaning stress rarely slows you down; it makes you push harder, talk faster, and treat exhaustion as an obstacle to conquer. True mastery arrives when deliberate pauses feel just as decisive as forward launches.',
      prompt:
        'Where would choosing an intentional stop today accomplish far more than muscling through on pure adrenaline?',
    },
    luminance: {
      headline: 'Unfiltered Drive Softening Into Relational Grace',
      body: 'Your core moves cleanly toward action, whereas your tail loop surfaces around warmth, hospitality, and pausing long enough for people beside you to feel genuinely chosen rather than managed. Blending brisk courage with unhurried tenderness makes leadership magnetic.',
      prompt:
        'Who in your circle would light up if you slowed down for ten unscheduled minutes purely to enjoy their company?',
    },
    depth: {
      headline: 'Forward Action Pausing to Hear What Lies Beneath',
      body: 'Your instinct is to move through friction decisively, yet your tail friction pulls you toward inner honesty, shadow motives, and chapters that cannot simply be outrun. Stopping long enough to listen to quiet resistance turns sudden leaps into deeply grounded breakthroughs.',
      prompt:
        'What quiet discomfort have you been outrunning with busy projects that shrinks the moment you name it plainly?',
    },
  },
  luminance: {
    architect: {
      headline: 'Radiant Warmth Anchored by Honest Architecture',
      body: 'Your center thrives on beauty, generosity, and human connection, while your tail friction repeatedly nudges you to write down fair terms, protect clear boundaries, and finish unglamorous details. Clean structure never dims your warmth — it protects it from quiet fatigue.',
      prompt:
        'Which warm commitment would feel noticeably lighter once its scope, schedule, or fairness sits clearly on paper?',
    },
    catalyst: {
      headline: 'Gracious Harmony Learning Clean, Courageous Action',
      body: 'Your core prefers inviting rooms and mutual delight, yet your tail pattern pushes you past hesitation into direct initiative, clean boundaries, and bold visibility. Choosing one honest path cleanly — even when someone briefly disagrees — brings immediate inner ease.',
      prompt:
        'Which straightforward move have you delayed while waiting for every person in the room to smile at once?',
    },
    luminance: {
      headline: 'Abundant Heart Learning Not to Over-Host the Room',
      body: 'With both center and tail bridge rooted in warmth and expression, your instinct under stress is giving more, smiling brighter, or polishing appearances to keep connection glowing. True maturity settles in when you let ordinary, unpolished honesty carry the relationship too.',
      prompt:
        'Where could you stop performing ease today and simply say what would genuinely feel restful for you?',
    },
    depth: {
      headline: 'Bright Presence Welcoming Quiet Truth and Shadow',
      body: 'Your core loves daylight warmth and encouragement, while your recurring friction draws you into deep empathy, family memory, or subtle truths that refuse cheerful shortcuts. Holding both kindness and unflinching candor in the same hand gives your warmth unforgettable depth.',
      prompt:
        'Which complex truth becomes gentler — not heavier — once you stop trying to paint a bright frame around it?',
    },
  },
  depth: {
    architect: {
      headline: 'Deep Intuition Grounded in Visible Craft',
      body: 'Your center lives richly inside nuance and observation, while your tail loop asks you to translate subtle insight into concrete structures, clear agreements, and finished daylight artifacts. Putting solid edges around deep intuition turns quiet sensitivity into unmistakable authority.',
      prompt:
        'What refined private insight is ready to become one plain, written structure or finished offering this week?',
    },
    catalyst: {
      headline: 'Contemplative Depth Stepping Boldly Into Motion',
      body: 'Your core naturally pauses to read the water beneath the surface, whereas your tail pattern challenges over-analysis by asking for crisp testing, honest friction, and decisive movement. Action taken at eighty percent clarity teaches far faster than endless private decoding.',
      prompt:
        'Where has careful observation quietly tipped into stalling, and what tiny concrete test could break the spell today?',
    },
    luminance: {
      headline: 'Private Waters Opening Into Simple Warmth',
      body: 'Your center treasures stillness and candor beneath the surface, while your tail friction invites you out of protective reserve into playfulness, gratitude, and uncomplicated human warmth. Letting ordinary joy share space with deep reflection keeps depth luminous rather than heavy.',
      prompt:
        'What light, uncomplicated pleasure could you welcome today without analyzing why it feels good?',
    },
    depth: {
      headline: 'Layered Perception Anchored by Daylight Verification',
      body: 'Both your core and your tail bridge move through deep intuition, shadow truth, and emotional subtlety — giving you uncanny perceptiveness alongside a tendency to spin heavy stories inside silence. Regular morning-light fact checks and grounded physical anchors keep your depth crystal clear.',
      prompt:
        'Which unspoken interpretation circling in your mind right now could be settled gently with one direct, factual check-in?',
    },
  },
};

/**
 * Core Center (E quadrant) × Love/Money Hinge (M quadrant)
 * Illuminates how your identity translates into sustainable intimacy and livelihood.
 */
export const CORE_BRIDGE_SYNTHESIS: Record<
  ArcanaQuadrant,
  Record<ArcanaQuadrant, QuadrantPairInsight>
> = {
  architect: {
    architect: {
      headline: 'Prosperity and Trust Built on Transparent Craft',
      body: 'Both your core and your love-money hinge reward precision, clean agreements, and durable mastery. The sole watch-out is letting efficiency crowd out playfulness at home or pricing your deep craft too modestly because solid work feels ordinary to you.',
      prompt:
        'Where can clear written standards protect both a fairer income and an unhurried, agenda-free evening together?',
    },
    catalyst: {
      headline: 'Durable Craft Unlocked by Bold, Visible Offers',
      body: 'Your core builds things that genuinely endure, and your bridge M asks you to pair that craftsmanship with crisp momentum, decisive launches, and plain-spoken asking in love and work alike. Waiting quietly to be noticed leaves both tenderness and livelihood under-expressed.',
      prompt:
        'Which well-built capability or honest romantic wish simply needs a direct, courageous first move this week?',
    },
    luminance: {
      headline: 'Solid Foundations Warmed by Hospitality and Taste',
      body: 'Your center creates dependable structure, while your love-money hinge opens widest through aesthetic care, warm collaboration, and letting genuine joy shine through what you build. People trust your rigor immediately — and fall in love with your work the moment warmth joins precision.',
      prompt:
        'How could you add a touch of genuine hospitality or personal warmth to a routine work or home commitment this week?',
    },
    depth: {
      headline: 'Clear Structure Serving Deep Insight and Candor',
      body: 'Your grounded core meets a love-money hinge rooted in discernment, psychology, and honest boundaries. Both intimate bonds and livelihood thrive when you stop hiding sensitive truths behind logistics and instead charge fairly for the rare depth you perceive.',
      prompt:
        'What unspoken boundary around time, fees, or emotional candor would immediately clear space in both work and closeness?',
    },
  },
  catalyst: {
    architect: {
      headline: 'Bold Initiative Multiplied by Repeatable Systems',
      body: 'Your energetic core sparks momentum effortlessly, and your hinge M reveals that lasting abundance and calm intimacy arrive through simple written structures, steady pacing, and finishing what you start. One reliable container multiplies your natural fire without draining your reserves.',
      prompt:
        'Which single repeatable habit in money or partnership would let your drive compound instead of starting from zero each month?',
    },
    catalyst: {
      headline: 'Dynamic Partnership and Self-Directed Craft',
      body: 'Both your center and your bridge thrive on agency, clean milestones, and lively shared horizons. To avoid burning through earnings or patience during steep weeks, pair ambitious launches with explicit rest stops and plain agreements about pace.',
      prompt:
        'What concrete milestone excites you most right now — and where is the deliberate recovery stop built right behind it?',
    },
    luminance: {
      headline: 'Courageous Momentum Guided by Heart and Alignment',
      body: 'Your core moves decisively, while your love-money hinge rewards aligning that drive with work you genuinely adore and relationships nourished by warm daily presence. Ambition feels lighter — and attracts far steadier return — when enthusiasm serves real delight rather than sheer competition.',
      prompt:
        'Which obligation runs purely on stubbornness right now, and which joyful craft deserves that exact same fierce energy?',
    },
    depth: {
      headline: 'Decisive Action Sharpened by Honest Intuition',
      body: 'Your active center bridges into love and livelihood through candid self-knowledge, strategic patience, and refusing shallow compromises. Listening closely before you leap turns bold energy into deeply trustworthy leadership and unmistakable emotional presence.',
      prompt:
        'Where would pausing to name the deeper human motive underneath a negotiation or disagreement dissolve friction immediately?',
    },
  },
  luminance: {
    architect: {
      headline: 'Generous Talent Protected by Clean Economics',
      body: 'Your warm core attracts people naturally, while your bridge M shows that sustainable livelihood and steady romance blossom once clear pricing, clean schedules, and fair reciprocity sit calmly underneath your generosity. Structure is what keeps your bright light effortless across years.',
      prompt:
        'Which recurring act of generosity needs a clear boundary or honest rate so it stays joyful rather than quietly tiring?',
    },
    catalyst: {
      headline: 'Visible Warmth Backed by Crisp Execution',
      body: 'Your center brings charm, beauty, and care, and your love-money hinge turns those gifts into tangible prosperity and vivid closeness through bold follow-through and unhesitating initiative. Stop apologizing for standing in daylight; clear offers honor the value you bring.',
      prompt:
        'What bright idea have you shared warmly in conversation that is ready for a concrete price, date, or invitation today?',
    },
    luminance: {
      headline: 'Curated Beauty and Wholehearted Reciprocity',
      body: 'Both core and bridge vibrate with hospitality, creative expression, and delight in chosen company. Livelihood and love expand effortlessly when you commit wholeheartedly to your genuine taste — while keeping one steady reserve so seasonal whims never shake your peace.',
      prompt:
        'Where does choosing honestly from your real taste — rather than broad approval — make both work and affection noticeably truer?',
    },
    depth: {
      headline: 'Radiant Presence Deepened by Honest Boundaries',
      body: 'Your warm center meets a hinge asking for emotional candor, discerning selectivity, and clear margins around your energy. Saying a calm "no" to misaligned work or polite half-commitments creates room for profoundly nourishing craft and unmasked intimacy.',
      prompt:
        'Which polite half-yes in your calendar is quietly crowding out the deeper craft or bond you actually want?',
    },
  },
  depth: {
    architect: {
      headline: 'Subtle Mastery Translated Into Durable Value',
      body: 'Your perceptive core pairs with an architectural love-money hinge: the clearest bridge to steady livelihood and secure attachment is writing down what you notice, naming explicit agreements, and building calm repeatable containers for your rare insight.',
      prompt:
        'How could you turn one complex pattern you understand instinctively into a clear, structured offering or household agreement?',
    },
    catalyst: {
      headline: 'Quiet Insight Entering Daylight Through Bold Action',
      body: 'Your reflective core connects to love and earning via a catalytic hinge — proving that deep observation matures only when tested in motion. Making the first plain ask, shipping the real prototype, or voicing desire directly unlocks startling momentum.',
      prompt:
        'Which private realization has been clear inside your mind for months and simply awaits one bold fifteen-minute action?',
    },
    luminance: {
      headline: 'Deep Nuance Made Approachable Through Warmth',
      body: 'Your core reads profound undercurrents, while your bridge M flourishes when you translate that depth into warm hospitality, inviting storytelling, and generous everyday encouragement. People treasure insight most when it arrives beside human kindness.',
      prompt:
        'How could you express one sharp truth you noticed lately in a way that leaves the room feeling warmer and freer?',
    },
    depth: {
      headline: 'Unflinching Integrity and High-Trust Craft',
      body: 'Both your center and your hinge belong to depth — thriving in high-trust, honest niches, intimate candor, and work that transforms complex human puzzles cleanly. Keep numbers written in plain ink and check quiet assumptions aloud so depth remains serene and prosperous.',
      prompt:
        'Where would bringing plain daylight numbers or candid expectations to the table immediately calm background tension?',
    },
  },
};

export const UNIVERSAL_YEAR_BACKDROPS: Record<number, UniversalYearBackdrop> = {
  2025: {
    year: 2025,
    arcana: 9,
    title: 'IX The Hermit — Quiet Audit & Craft Distillation',
    collectiveTone:
      'A reflective collective backdrop emphasizing depth over clamor, patient finishing of multi-year threads, and pruning noisy obligations to see what genuinely endures.',
    reflectionCue:
      'Ask what quiet skill or sincere commitment deserves uninterrupted focus rather than chasing every fresh distraction.',
  },
  2026: {
    year: 2026,
    arcana: 10,
    title: 'X Wheel of Fortune — Turning Seasons & Nimble Anchors',
    collectiveTone:
      'A pivotal, brisk collective rhythm where timing shifts quickly, dormant conversations re-open unexpectedly, and calm anchor habits matter far more than rigid control.',
    reflectionCue:
      'Notice which door opens with natural ease this year, and keep two dependable weekly routines intact while adapting gracefully to fresh terrain.',
  },
  2027: {
    year: 2027,
    arcana: 11,
    title: 'XI Strength — Gentle Endurance & Poised Stewardship',
    collectiveTone:
      'A grounded, high-vitality backdrop rewarding sustained craft, composed leadership under pressure, and protecting real recovery so effort compounds without strain.',
    reflectionCue:
      'Direct your steady stamina toward commitments that genuinely warrant it, practicing firm clarity without needless force.',
  },
  2028: {
    year: 2028,
    arcana: 12,
    title: 'XII The Hanged One — Reframed Perspective & Clean Limits',
    collectiveTone:
      'A contemplative hinge year inviting creative reconsideration, releasing expired habits gracefully, and trading automatic over-giving for sustainable reciprocity.',
    reflectionCue:
      'Examine one familiar puzzle from an unfamiliar vantage point before rushing to push harder along the old route.',
  },
};

export function getUniversalYearBackdrop(
  year: number,
  arcana: ArcanaNumber,
): UniversalYearBackdrop {
  const known = UNIVERSAL_YEAR_BACKDROPS[year];
  if (known && known.arcana === arcana) {
    return known;
  }

  const entry = getArcana(arcana);
  return {
    year,
    arcana,
    title: `${entry.roman} ${entry.title} — ${entry.keyword}`,
    collectiveTone: entry.essence,
    reflectionCue: entry.reflectionPrompt,
  };
}
