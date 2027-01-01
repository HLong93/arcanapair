import type { ArcanaQuadrant, QuadrantPairInsight } from '../types/matrix';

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
