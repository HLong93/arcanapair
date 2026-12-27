import type { ArcanaQuadrant, QuadrantPairInsight } from '../types/matrix';

export const CHILD_MATRIX_DISCLAIMER =
  'ArcanaPair’s Child Matrix is a warm cultural self-reflection and creative family journaling lens — not a substitute for pediatric, educational, behavioral, or healthcare guidance from qualified professionals. Every child’s temperament unfolds freely beyond any symbolic chart.';

export const CHILD_MATRIX_INTRO: {
  heading: string;
  lead: string;
  pillars: { title: string; body: string }[];
} = {
  heading: 'A Gentle Lens for Curiosity, Play & Calm Communication',
  lead: 'Rather than sorting a young person into fixed boxes, the Child Matrix uses the classical 22-arcana octagon as an imaginative promptbook — helping parents and caregivers notice how a child plays, rests, asks questions, and feels met during ordinary days.',
  pillars: [
    {
      title: 'Play & Curiosity First',
      body: 'Read the Talent axis (B-B1-B2) as a palette of textures, games, stories, and hands-on invitations to try at the kitchen table — never as a rigid career track.',
    },
    {
      title: 'Calm Caregiver Language',
      body: 'Each archetype pairs a child’s natural temperament with one practical everyday communication shift that lowers friction during transitions, meals, and bedtime.',
    },
    {
      title: 'Zero Labels or Forecasts',
      body: 'Children change rapidly across every season. Treat every card here as an open-ended question to observe beside the real child in front of you, never as a fixed destiny.',
    },
    {
      title: 'Parent-Child Harmony Bridge',
      body: 'When you add a parent or caregiver birth date, the bridge highlights where your two daily rhythms naturally click — and where calm pacing prevents avoidable tug-of-war.',
    },
  ],
};

/**
 * 16 early-season reflective prompts keyed 0..15 matching the first 16 points
 * of the 64-point 1.25-year Rule v1.1 timeline (ages 0 through 20).
 */
export const CHILD_EARLY_SEASON_PROMPTS: Record<number, string> = {
  0: 'Ages 0 to 1.25 — Sensory sanctuary: notice which soothing rhythms, soft voices, textures, and gentle light help this little one settle most easily into the world.',
  1: 'Ages 1.25 to 2.5 — First explorations: celebrate safe tactile discovery, simple naming games, and predictable warm handoffs as curious footsteps widen their map.',
  2: 'Ages 2.5 to 3.75 — Imagination awakens: follow their lead inside make-believe play, keeping everyday choices small, concrete, and calm while big feelings learn simple words.',
  3: 'Ages 3.75 to 5 — Storytelling & early agency: invite them into modest real-life helper jobs — pouring water, choosing a story, setting spoons — so competence feels joyful.',
  4: 'Ages 5 to 6.25 — Crossing into wider circles: pair new group environments with unhurried decompression time at home so social curiosity stays bright rather than overstretched.',
  5: 'Ages 6.25 to 7.5 — Hands-on craft & wonder: feed budding fascinations with real materials — sketchbooks, simple tools, nature walks, or music — without rushing toward polished performance.',
  6: 'Ages 7.5 to 8.75 — Friendship & fairness: talk gently through ordinary playground puzzles, modeling kind turn-taking, honest apologies, and how to stand up warmly for oneself.',
  7: 'Ages 8.75 to 10 — Deepening hobbies: protect unstructured afternoons where one absorbing project, collection, or book series can unfold purely for the love of learning.',
  8: 'Ages 10 to 11.25 — Expanding perspective: welcome sharper questions about how the world works, inviting them into age-appropriate family planning and honest curiosity.',
  9: 'Ages 11.25 to 12.5 — Threshold of privacy: honor their growing need for personal space and quiet journals while keeping warm, low-pressure conversation windows open.',
  10: 'Ages 12.5 to 13.75 — Voice & belonging: listen longer than you advise during social shifts, anchoring home as a steady room where mistakes are met with calm respect.',
  11: 'Ages 13.75 to 15 — Tasting independent craft: encourage real-world creative or community experiments where effort, follow-through, and curiosity belong increasingly to them.',
  12: 'Ages 15 to 16.25 — Values taking shape: treat their evolving opinions as genuine dialogue — asking thoughtful questions that help sharpen discernment rather than forcing agreement.',
  13: 'Ages 16.25 to 17.5 — Practical stewardship: share transparent everyday life skills — budgeting pocket money, planning time, cooking favorite dishes — with warm trust.',
  14: 'Ages 17.5 to 18.75 — Stepping toward wider horizons: walk beside big choices with calm perspective, reminding them that early directions are living experiments rather than irreversible locks.',
  15: 'Ages 18.75 to 20 — Young-adult footing: shift gracefully from daily steering toward steady mentorship — keeping the hearth warm while cheering their emerging independence.',
};

/**
 * 16-cell Parent Core Quadrant × Child Core Quadrant communication bridge.
 * Outer key = Parent Core Quadrant; Inner key = Child Core Quadrant.
 */
export const PARENT_CHILD_BRIDGE: Record<
  ArcanaQuadrant,
  Record<ArcanaQuadrant, QuadrantPairInsight>
> = {
  architect: {
    architect: {
      headline: 'Two Careful Builders Sharing One Blueprint',
      body: 'You and your child share a quiet love for order, fairness, and knowing how things work. The subtle friction appears when both dig in over the exact "right" sequence — keep essential boundaries crisp, and gladly hand them full ownership over how they organize their own desk or play.',
      prompt:
        'Where can you explain the simple goal once and let your child design their own method for getting there?',
    },
    catalyst: {
      headline: 'Steady Frame Meeting Kinetic Curiosity',
      body: 'Your calm structure offers a wonderful safety rail for a fast-moving, energetic child — provided rules feel like launchpads rather than tight fences. Pair predictable anchor routines with generous active outdoor outlets so their vitality feels welcomed instead of constantly slowed down.',
      prompt:
        'Which household expectation could be turned into a brisk, playful challenge instead of a slow lecture?',
    },
    luminance: {
      headline: 'Quiet Standards Softening Around a Radiant Heart',
      body: 'Your dependability makes a warm, expressive child feel deeply secure, while their laughter and aesthetic delight invite color into your orderly days. Remember to pause practical errands long enough to admire their drawing or story wholeheartedly — enthusiastic presence means more to them than flawless tidiness.',
      prompt:
        'What ten-minute unhurried play moment today could celebrate joy without tidying up a single edge first?',
    },
    depth: {
      headline: 'Clear Ground Sheltering a Perceptive Inner World',
      body: 'Your predictable rhythm is deeply soothing to an intuitive, observant child who absorbs subtle moods from every room. Resist rushing their slower answers with logical checklists; sitting calmly beside them while they draw or take a quiet walk opens honest conversation naturally.',
      prompt:
        'How can you offer five extra minutes of unhurried transition time before asking this child to explain how they feel?',
    },
  },
  catalyst: {
    architect: {
      headline: 'Brisk Tempo Slowing Down for Careful Craft',
      body: 'Your natural momentum inspires courage, yet a methodical child needs clear warnings before sudden pivots and unhurried time to finish building properly. Give them a five-minute heads-up before leaving the house and watch cooperation bloom effortlessly.',
      prompt:
        'Where would slowing your transition tempo by five calm minutes prevent an unnecessary tug-of-war today?',
    },
    catalyst: {
      headline: 'Two High-Energy Engines Navigating One Trail',
      body: 'Adventure, courage, and lively games come naturally between you — and volume can climb quickly when both wills collide at the same doorway. Keep your voice intentionally low and steady during tense moments; calm physical movement and clear team goals turn friction straight back into camaraderie.',
      prompt:
        'What simple shared cool-down cue — a glass of water, a brief step outside, or three slow breaths — can you practice together before tempers rise?',
    },
    luminance: {
      headline: 'Bold Drive Cheering a Warm, Expressive Spirit',
      body: 'Your upbeat energy pairs wonderfully with a joyful, sociable child, turning ordinary weekends into vivid adventures. Watch only that brisk efficiency never brushes past tender feelings — slowing down for warm eye contact and gentle encouragement keeps their confidence glowing.',
      prompt:
        'When your day speeds up, what small affectionate pause reminds this child they are enjoyed, not just hurried along?',
    },
    depth: {
      headline: 'Active Energy Giving Quiet Waters Room to Breathe',
      body: 'Your decisive style helps an imaginative, watchful child feel protected in new spaces, as long as you never push them onto the stage before they feel ready. Let them observe quietly from beside your knee until curiosity pulls them forward on their own clock.',
      prompt:
        'Where can you protect quiet stillness after busy outings so your child’s rich imagination can recharge peacefully?',
    },
  },
  luminance: {
    architect: {
      headline: 'Warm Hospitality Pairing With Clear Structure',
      body: 'Your affectionate encouragement softens the perfectionism of a conscientious, order-loving child who can be surprisingly hard on themselves. Back up your warmth with consistent, plain routines — predictable follow-through makes their thoughtful mind relax deeply.',
      prompt:
        'Which simple everyday promise kept right on time will help this conscientious child feel extra secure this week?',
    },
    catalyst: {
      headline: 'Generous Warmth Guiding Vigorous Momentum',
      body: 'Your playful spirit delights an energetic, bold child and keeps daily life buoyant and affectionate. Hold two or three rock-solid safety limits with calm firmness instead of negotiating endlessly — crisp, cheerful boundaries actually help spirited kids settle faster.',
      prompt:
        'Where can one brief, cheerful boundary replace three rounds of gentle persuasion?',
    },
    luminance: {
      headline: 'A Bright, Expressive Household Learning Quiet Rest',
      body: 'Warmth, stories, music, and lively affection fill your home effortlessly when both parent and child shine through expression. Guard regular screen-free quiet corners and welcome tired, grumpy moods with calm acceptance so nobody feels pressured to stay endlessly sunny.',
      prompt:
        'What cozy, low-stimulation evening ritual helps both of you unwind comfortably after bright, busy days?',
    },
    depth: {
      headline: 'Sunlit Affection Meeting Subtle Sensitivity',
      body: 'Your gentle warmth creates a welcoming harbor for a deeply perceptive, imaginative child. When they feel heavy or quiet, resist rushing to cheer them up immediately — simply sitting beside them in soft light and listening quietly builds extraordinary trust.',
      prompt:
        'Next time this child looks quietly thoughtful, can you sit beside them for two calm minutes before offering a bright distraction?',
    },
  },
  depth: {
    architect: {
      headline: 'Perceptive Calm Supporting Concrete Craft',
      body: 'Your thoughtful listening and unhurried presence pair gracefully with a structured, practical child. Translate big nuanced impressions into crisp, clear steps and visible daily agreements so they know exactly what is expected without having to read between the lines.',
      prompt:
        'Which household routine could you state in two simple, concrete sentences so this child feels unmistakably clear?',
    },
    catalyst: {
      headline: 'Quiet Composure Grounding Bold Motion',
      body: 'Your steady inner calm is an extraordinary gift for a vigorous, fast-moving child — you rarely get rattled by loud enthusiasm or sudden bursts of determination. Remember to celebrate their bold, active leaps aloud in daylight so quiet approval feels unmistakably warm and visible.',
      prompt:
        'What active outdoor moment or hands-on project can you join enthusiastically on their energetic tempo this week?',
    },
    luminance: {
      headline: 'Thoughtful Depth Opening Into Playful Delight',
      body: 'Your attentive presence notices every nuance of an expressive, warm-hearted child, while their buoyant curiosity gently invites you into silly games and daylight laughter. Voice simple praise out loud freely — what feels quietly felt inside you needs spoken warmth to land for them.',
      prompt:
        'What three small, ordinary joys can you praise aloud today purely to watch this child light up?',
    },
    depth: {
      headline: 'Two Intuitive Minds Anchored by Simple Daylight',
      body: 'You understand each other’s unspoken moods with uncanny ease — creating a tender, deeply creative household rich in books, art, and empathy. Anchor that poetic closeness in playful outdoor movement, clear bedtime anchors, and cheerful daylight facts so sensitive feelings stay light and clear.',
      prompt:
        'What simple tactile routine — baking bread, walking in morning sun, or tending plants — keeps both of your intuitive worlds happily grounded?',
    },
  },
};
