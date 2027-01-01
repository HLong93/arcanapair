import type { ArcanaEntry, ArcanaNumber, ArcanaQuadrant } from '../types/matrix';

export const ARCANA_NUMBERING_NOTE =
  'Uses the classic continental Major Arcana sequence common to 22-arcana numerology charts, placing Justice at VIII and Strength at XI. All descriptions are offered as cultural symbolism and prompts for personal reflection rather than predictions or clinical advice.';

export const ARCANA_QUADRANTS: Record<
  ArcanaQuadrant,
  { label: string; subtitle: string; arcana: ArcanaNumber[] }
> = {
  architect: {
    label: 'Architect',
    subtitle: 'Structure, Stewardship & Craft',
    arcana: [4, 5, 8, 9, 14, 21],
  },
  catalyst: {
    label: 'Catalyst',
    subtitle: 'Momentum, Will & Turning Points',
    arcana: [1, 7, 10, 11, 16],
  },
  luminance: {
    label: 'Luminance',
    subtitle: 'Warmth, Expression & Radiance',
    arcana: [3, 6, 17, 19, 22],
  },
  depth: {
    label: 'Depth',
    subtitle: 'Intuition, Thresholds & Shadow Truth',
    arcana: [2, 12, 13, 15, 18, 20],
  },
};

export const ARCANA_DATA: Record<number, ArcanaEntry> = {
  1: {
    number: 1,
    roman: 'I',
    title: 'The Magician',
    keyword: 'Deliberate agency',
    element: 'Mercury / Breath',
    essence:
      'The Magician speaks to the quiet moment when an idea acquires tools, timing, and a willing hand. It frames creativity not as waiting for permission, but as noticing what already rests on the table and arranging it with intention.',
    upright:
      'Resourceful, articulate, and willing to test a sketch in daylight before insisting on perfection. At its best, this archetype starts small, speaks plainly, and keeps curiosity paired with follow-through.',
    shadow:
      'When tense, initiative can tighten into doing everything alone or polishing a plan to avoid letting others see an early draft. Over-functioning and impatience with slower collaborators often mask a fear of misstep.',
    loveTheme:
      'Connection tends to stay vivid when both partners maintain room for independent projects and direct requests. Clear words about curiosity and expectation usually land far better than hints left to be guessed.',
    moneyTheme:
      'Work and earning often flourish around visible skill, clear offers, and self-directed craft rather than passive waiting. Naming the value of a concrete piece of work is typically the steadier habit than chasing volume.',
    purposeTheme:
      'Calling here leans toward translating thought into tangible prototypes: writing the page, drafting the outline, opening the conversation. Momentum grows when learning happens in dialogue with real effort.',
    reflectionPrompt:
      'Which small beginning have you kept on the shelf because you wanted every condition settled in advance?',
    firstAction:
      'Spend thirty uninterrupted minutes producing a rough, unedited version of one idea you have been describing aloud.',
    chakraCue:
      'A cue to notice alignment between spoken intent and the next physical step you actually take.',
    quadrant: 'catalyst',
    shadowSabotage:
      'Under pressure, you quietly rewrite everyone else’s draft in your head, decide it is faster to carry the whole table yourself, and then resent feeling outnumbered by unfinished tasks. You also keep bright beginnings permanently in the notebook stage so no imperfect first version can bruise your pride.',
    moneyUnlocker:
      'Income stalls when you treat every paid project like a private audition that has to look effortless from day one, or undercharge because the craft comes quickly to your hands. Turn one repeatable skill into a plainly scoped, clearly priced offer and put it in front of real people before polishing the borders.',
    partnerNeeds:
      'You feel genuinely met when a partner treats your curiosity as oxygen rather than competition and speaks requests plainly instead of expecting you to read a mood across the room. Having an unguarded space to share half-formed ideas without being immediately corrected keeps closeness alive.',
    childGiftLens:
      'This temperament shows up in a child who turns cardboard boxes, tape, and three stray buttons into an entire workshop before breakfast. They learn fastest with their hands moving and their voice narrating what happens if they rearrange the pieces.',
    childCareCue:
      'Give them real child-safe tools, a clear beginning boundary, and the dignity of testing their own attempt before stepping in to tidy the result. When frustration spikes, praise the specific problem-solving step they tried rather than rushing to fix it for them.',
    annualTheme:
      'When Arcana I governs your Personal Year, the season rewards crisp first drafts, direct conversations, and claiming authorship over one craft you have long rehearsed quietly. Notice where waiting for an outside green light has become a polite delay, and let small visible prototypes teach you the rest.',
    weeklyMicroPractice:
      'In the next 7 days, ship or speak one unfinished draft at eighty percent polish to a real person instead of tinkering with it privately for another week.',
  },
  2: {
    number: 2,
    roman: 'II',
    title: 'The High Priestess',
    keyword: 'Patient discernment',
    element: 'Moon / Still water',
    essence:
      'The High Priestess honors knowledge that arrives only after the room grows quiet enough to hear it. It reflects the discipline of observing patterns, holding nuance, and declining to rush ambiguity into premature certainty.',
    upright:
      'Perceptive, composed, and respectful of timing, this archetype hears what lies beneath hurried conversation. People leaning into its steadiness often become trusted sounding boards precisely because they do not force answers.',
    shadow:
      'In strain, stillness can slip into withholding, prolonged hesitation, or assuming others should already intuit what feels obvious internally. Retreating behind polite silence keeps real needs unaddressed.',
    loveTheme:
      'Trust deepens through unhurried candor and private rituals that shelter the bond from outside noise. Gentle invitations to share unfinished thoughts prevent quiet distance from hardening into guesswork.',
    moneyTheme:
      'Financial clarity benefits from calm documentation, patient research, and resisting urgency manufactured by others. Reading terms slowly and keeping a private margin for deliberation supports sound choices.',
    purposeTheme:
      'Meaningful contribution often involves listening deeply, synthesizing complex material, or guiding thoughtful transitions. Research, archival care, design nuance, and quiet counsel suit this contemplative rhythm.',
    reflectionPrompt:
      'Where are you withholding a simple truth in hopes that time or observation will deliver it on your behalf?',
    firstAction:
      'Write two honest paragraphs about an open question in your life without trying to resolve it before putting the pen down.',
    chakraCue:
      'An invitation to pause before replying and notice whether calm observation or guarded caution is steering your tone.',
    quadrant: 'depth',
    shadowSabotage:
      'When uneasy, you read the tiniest shift in someone’s tone, silently file away a complete verdict, and grow politely opaque rather than asking a single clarifying question. What feels like dignified restraint from the inside often leaves the other person locked outside a door they never knew they closed.',
    moneyUnlocker:
      'Earning stays quieter than your actual capability when you wait to be discovered by perceptive people instead of writing down what your insight actually solves. Package your pattern recognition into written frameworks, crisp retainers, or clearly articulated advisory work rather than giving away your sharpest counsel informally.',
    partnerNeeds:
      'Emotional safety grows when a partner honors your slower processing pace without demanding an instant verdict during heated moments, and never broadcasts private conversations to an audience. You soften deepest beside someone who notices subtle care and asks gentle follow-up questions instead of filling every pause.',
    childGiftLens:
      'This energy often appears in a watchful child who prefers studying a new room from the doorway before deciding where to sit, then astonishes adults with a razor-sharp observation twenty minutes later. Imaginative solitary play, books, and quiet noticing nourish their inner world deeply.',
    childCareCue:
      'Give transitions an unhurried five-minute heads-up and resist pressuring them to perform instant warmth for strangers on command. Ask open, low-pressure questions at bedtime or during car rides when direct eye contact feels softer and their reflections flow freely.',
    annualTheme:
      'A Personal Year under Arcana II favors deep study, quiet editing, and trusting what holds up under patient scrutiny rather than chasing loud announcements. Treat unhurried pauses as active listening, and let your most thoughtful decisions ripen until both instinct and plain facts agree.',
    weeklyMicroPractice:
      'In the next 7 days, voice one quiet observation or preference out loud within twenty-four hours of noticing it instead of waiting for someone else to guess.',
  },
  3: {
    number: 3,
    roman: 'III',
    title: 'The Empress',
    keyword: 'Cultivated abundance',
    element: 'Venus / Living soil',
    essence:
      'The Empress embodies care that builds lasting warmth: meals cooked without hurry, rooms shaped for ease, and projects tended across seasons. It reminds us that stewardship is an active, generous craft.',
    upright:
      'Warm, tactile, and attuned to what helps people and undertakings flourish over time. This archetype combines practical comfort with creative fertility, turning raw ingredients into places others want to linger.',
    shadow:
      'Out of balance, caretaking can blur into managing outcomes for everyone else or tying self-worth to being indispensable. Comfort can also become a soft shield against honest friction or overdue change.',
    loveTheme:
      'Affection is often expressed through hospitality, sensory presence, and reliable attention to small routines. Relationships thrive when generosity stays reciprocal and space is left for each person to grow unassisted.',
    moneyTheme:
      'Resources respond well to stewardship, quality over haste, and environments that reflect genuine craft. Building steady reserves and honoring the true cost of labor matter more than sporadic bursts of effort.',
    purposeTheme:
      'Contribution often centers on nurturing sustainable systems—whether in family life, community spaces, visual aesthetics, or patient product care. Growth comes from pruning excess as thoughtfully as planting.',
    reflectionPrompt:
      'Where does your generosity leave room for the other person to rise, and where does it quietly take over their work?',
    firstAction:
      'Tend one shared space or ongoing project for twenty minutes purely for durability and calm ease rather than display.',
    chakraCue:
      'A reminder to check physical pace and warmth—whether you are genuinely rested or simply continuing to host.',
    quadrant: 'luminance',
    shadowSabotage:
      'When depleted, you keep refilling everyone else’s glass, secretly hoping someone will finally notice your own is dry, and then turn subtly controlling over small domestic details when no one reads the cue. You can also cushion hard conversations with comfort until quiet resentment outgrows the room.',
    moneyUnlocker:
      'Resources leak when you conflate generosity with discounting your labor or absorbing invisible caretaking work without naming its value. Charge honestly for the tactile quality and stewardship you bring, and protect a clean margin for rest so abundance never relies on over-giving.',
    partnerNeeds:
      'You feel deeply cherished when affection arrives through tangible presence — a cooked meal, an unhurried touch, a remembered household burden — not only spoken compliments. Safety settles in the moment your partner lets you drop the host role and be genuinely looked after too.',
    childGiftLens:
      'This signature glows in a child drawn to texture, color, cooking spoons, garden soil, and arranging cozy corners for stuffed animals or younger siblings. They notice beauty and comfort instinctively and take real pride in helping make ordinary rooms feel alive.',
    childCareCue:
      'Invite them into tactile daily rituals like kneading dough, watering plants, or choosing colors, while reminding them that their worth is never tied to pleasing everyone around them. Model asking for rest openly so they learn that warmth includes healthy limits.',
    annualTheme:
      'When Arcana III shapes your Personal Year, patient cultivation outperforms hurried sprints: tend existing relationships, refine the sensory quality of your workspace, and build things meant to last across seasons. Harvest grows steadiest when you prune one draining obligation for every new seed you plant.',
    weeklyMicroPractice:
      'In the next 7 days, let someone else handle one shared meal, errand, or detail from start to finish without hovering, correcting, or tidying behind them.',
  },
  4: {
    number: 4,
    roman: 'IV',
    title: 'The Emperor',
    keyword: 'Grounded structure',
    element: 'Aries / Cut stone',
    essence:
      'The Emperor reflects the relief of clear walls, kept promises, and responsibilities placed squarely where they belong. Good order here is not rigidity; it is the sturdy frame that lets softer life unfold safely.',
    upright:
      'Dependable, decisive, and capable of holding calm ground during logistical tangle. When balanced, this archetype protects shared commitments, delegates fairly, and defines standards without raising its voice.',
    shadow:
      'Under pressure, responsibility hardens into micromanagement, emotional reserve, or equating compromise with defeat. Holding every rein tightly exhausts both the builder and everyone living inside the plan.',
    loveTheme:
      'Devotion often arrives as reliability: showing up on time, remembering practical burdens, and safeguarding peace at home. Softening into visible warmth and asking for help invite deeper reciprocity.',
    moneyTheme:
      'Stewarding money favors written budgets, defined roles, and durable agreements rather than improvisation. Long-horizon building and measured risk-taking keep foundations sound across changing seasons.',
    purposeTheme:
      'Work that benefits from architecture, governance, operations, or calm leadership tends to resonate here. Mastery includes knowing when a rule serves the people inside it and when it needs revision.',
    reflectionPrompt:
      'Which responsibility are you holding out of habit that could become stronger if structured clearly and shared?',
    firstAction:
      'Put one recurring obligation in writing with a clear scope, owner, and realistic finish date instead of carrying it in memory.',
    chakraCue:
      'Notice tension in the jaw or shoulders as a quiet signal to distinguish firm clarity from needless control.',
    quadrant: 'architect',
    shadowSabotage:
      'When uncertainty rises, you tighten your grip on logistics, speak in clipped executive verdicts, and mistake handing over a task for losing safety. Beneath the steady exterior sits an exhausting habit of carrying silent burdens alone rather than admitting you are tired.',
    moneyUnlocker:
      'Your earning ceiling often comes from acting as the sole load-bearing pillar who insists on approving every brick personally. Systematize what you already do well, document clear delegation standards, and let durable structure carry weight that used to rest solely on your own hours.',
    partnerNeeds:
      'You relax with a partner who keeps their word on practical basics, speaks directly without passive tests, and recognizes the quiet devotion woven into how you protect shared stability. Emotional safety blooms when vulnerability is received with steady respect rather than turned into drama.',
    childGiftLens:
      'This archetype shows up in a child who loves building tall blocks with crisp symmetry, inventing clear game rules, and taking proud ownership of an important family job. They thrive when they understand how things work and where their real agency begins.',
    childCareCue:
      'Offer structured choices within calm, predictable boundaries rather than top-down power struggles that trigger immediate stubbornness. Explain the simple reason behind a household rule once, then let them experience the dignity of keeping an agreement.',
    annualTheme:
      'Under an Arcana IV Personal Year, the invitation is architectural: simplify loose agreements, build dependable weekly systems, and lay solid stone beneath one long-horizon ambition. Authority feels cleanest this year when it shelters calm ease rather than rigid perfection.',
    weeklyMicroPractice:
      'In the next 7 days, delegate or share one recurring responsibility clearly in writing — naming the outcome you want while letting the other person choose their own method.',
  },
  5: {
    number: 5,
    roman: 'V',
    title: 'The Hierophant',
    keyword: 'Living tradition',
    element: 'Taurus / Library archive',
    essence:
      'The Hierophant sits at the meeting point of inherited wisdom and present-day conscience. It honors mentors, lineages, and tested frameworks while asking which teachings still breathe and which merely repeat.',
    upright:
      'Thoughtful, articulate, and committed to coherent principles rather than passing noise. At its best, this archetype bridges generations—explaining complex ideas simply and keeping study connected to everyday conduct.',
    shadow:
      'When anxious, respect for order can tilt toward lecturing, rigid orthodoxy, or waiting for an external credential before trusting lived insight. Quiet superiority distances the teacher from the people in front of them.',
    loveTheme:
      'Shared values, family stories, and agreed rituals give the relationship reassuring weight. Making room for differing backgrounds without scoring who is right turns conversation into genuine curiosity.',
    moneyTheme:
      'Earning and learning often reinforce one another through craft lineage, transparent contracts, and steady specialization. Keeping accounts above board and valuing earned reputation fosters durable stability.',
    purposeTheme:
      'Translation, teaching, editorial curation, and principled stewardship fit this signature closely. The deepest gift is turning dry doctrine into approachable guidance that leaves listeners freer to think for themselves.',
    reflectionPrompt:
      'Which inherited rule in your life deserves to be thanked and renewed, and which one quietly asks to be retired?',
    firstAction:
      'Explain one principle you care about in plain everyday language to someone outside your usual field—and listen for their questions.',
    chakraCue:
      'Observe whether your voice grows lighter when sharing what you know as an open dialogue rather than a verdict.',
    quadrant: 'architect',
    shadowSabotage:
      'Under stress, you quietly reach for the rulebook — correcting minor inaccuracies in the middle of a tender conversation or postponing action until you collect one more certificate to prove you are allowed to speak. Certainty becomes an armor that keeps warm, messy dialogue at arm’s length.',
    moneyUnlocker:
      'Material momentum slows when you keep studying inside the library long after you already know enough to teach, advise, or build something deeply useful. Translate your accumulated standards into clear playbooks, mentoring, or transparent craft where people pay for distilled clarity rather than credentials alone.',
    partnerNeeds:
      'Trust deepens when a partner respects shared rituals, keeps promises made in daylight, and discusses values honestly instead of shrugging them off as trivial. You feel met when disagreements stay curious about each other’s histories rather than turning into a courtroom.',
    childGiftLens:
      'This energy shines in a child who asks endlessly why a tradition exists, remembers family stories down to the smallest detail, and delights in showing a younger child how a puzzle works step by step. They blossom around books, mentors, and meaningful household rhythms.',
    childCareCue:
      'Answer their thoughtful questions honestly — including admitting when you do not know and looking it up together — so learning stays humble and alive. Gently encourage flexible curiosity when they grow overly strict with themselves or peers about doing things the "right" way.',
    annualTheme:
      'An Arcana V Personal Year centers on deepening real mastery, honoring mentors or lineages that genuinely nourish you, and translating hard-won principles into plain living practice. Review which inherited commitments still fit your conscience and quietly retire any rule you follow out of habit alone.',
    weeklyMicroPractice:
      'In the next 7 days, catch yourself once before correcting a minor factual detail in conversation and ask a curious question about the other person’s lived perspective instead.',
  },
  6: {
    number: 6,
    roman: 'VI',
    title: 'The Lovers',
    keyword: 'Conscious choice',
    element: 'Gemini / Crossroads',
    essence:
      'The Lovers is less about effortless romance than about the clarity of choosing what genuinely reflects your values. It honors aesthetic sensitivity, reciprocity, and the courage to stand behind a heartfelt yes.',
    upright:
      'Attentive, gracious, and skilled at creating harmony between distinct perspectives. When grounded, this archetype listens for beauty and integrity together, forging bonds rooted in mutual respect rather than mere approval.',
    shadow:
      'Under strain, harmony-seeking can drift into chronic indecision, idealizing people from afar, or reshaping opinions to prevent displeasure. Trying to remain universally liked quietly erodes self-trust.',
    loveTheme:
      'Intimacy deepens when admiration rests on the real, ordinary person rather than a polished image. Naming preferences kindly and choosing one another deliberately in small daily moments keeps warmth resilient.',
    moneyTheme:
      'Satisfying work generally aligns craft with genuine interest, collaborative rapport, and tasteful presentation. Avoiding impulse purchases meant to soothe passing unease supports long-term steadiness.',
    purposeTheme:
      'This archetype thrives where connection, beauty, and ethical alignment overlap—curation, mediation, design, partnership work, and community building. Clarity begins the moment you pick one path honestly.',
    reflectionPrompt:
      'Where are you postponing a straightforward preference simply to stay agreeable in the short term?',
    firstAction:
      'Make one modest personal choice today based strictly on what fits your values, and express it kindly without over-explaining.',
    chakraCue:
      'Pause at the center of the chest before saying yes, checking whether the response feels open or merely obliging.',
    quadrant: 'luminance',
    shadowSabotage:
      'When two options both hold charm, you stall at the crossroads hoping circumstances will decide for you so nobody feels disappointed — quietly exhausting everyone, yourself most of all. You can also mirror the room’s taste so seamlessly that you forget what you actually wanted before you walked in.',
    moneyUnlocker:
      'Work loses traction when you chase broad approval instead of committing wholeheartedly to one distinctive craft or collaborative niche you genuinely love. Choose one clear lane for ninety days and let taste, warmth, and honest positioning attract the exact clients or peers who value it.',
    partnerNeeds:
      'You thrive with a partner who chooses you visibly in small everyday gestures — remembering what lights you up, noticing thoughtful details, and voicing warm appreciation unprompted. Safety grows when you know a candid disagreement will not threaten belonging.',
    childGiftLens:
      'This temperament appears in a warm, socially attuned child who notices how everyone in the room is feeling, cares deeply about fairness among friends, and lights up around art, music, or beautiful stories. They learn joyfully in partnership and affectionate collaboration.',
    childCareCue:
      'Reassure them often that they are loved even when someone disagrees with their choice, so harmony never turns into people-pleasing. Practice low-stakes decision-making — picking between two books or routes — and celebrate standing calmly by their pick without second-guessing.',
    annualTheme:
      'A Personal Year shaped by Arcana VI brings decisions of alignment: choosing the work, collaborations, and daily habits that match your actual values rather than your most agreeable mask. One honest, wholehearted commitment will carry far more ease this year than keeping five half-open doors ajar.',
    weeklyMicroPractice:
      'In the next 7 days, state one genuine personal preference — where to eat, how to spend Saturday, or what you actually think — kindly and cleanly on the first ask.',
  },
  7: {
    number: 7,
    roman: 'VII',
    title: 'The Chariot',
    keyword: 'Directed momentum',
    element: 'Tidal arc / Open road',
    essence:
      'The Chariot depicts two distinct impulses guided toward a single horizon by steady attention. It reflects disciplined movement—knowing where you are headed, checking your bearings, and honoring pauses along the route.',
    upright:
      'Focused, energetic, and able to rally competing priorities around a clear milestone. In balance, this archetype moves decisively while staying receptive to terrain, adjusting pace without abandoning direction.',
    shadow:
      'When pushed too hard, momentum becomes restlessness, combative urgency, or mistaking constant motion for progress. Treating every delay as an obstacle drains joy out of the journey and strains allies.',
    loveTheme:
      'Partnerships often thrive on shared adventures, clear team goals, and honest negotiation of tempo. Respecting each person’s need to wander solo occasionally prevents travel together from feeling cramped.',
    moneyTheme:
      'Clear targets, measurable milestones, and periodic reviews tend to sharpen resource decisions. Separating healthy ambition from comparison keeps financial choices grounded and repeatable.',
    purposeTheme:
      'Work involving logistics, independent leadership, travel, project launches, or turning scattered effort into coordinated delivery resonates naturally here. Sustainable victory always includes scheduled rest.',
    reflectionPrompt:
      'Is your current speed carrying you toward something meaningful, or mostly keeping quiet doubts out of sight?',
    firstAction:
      'Choose one clear destination for this week and deliberately set aside two secondary errands that only add motion.',
    chakraCue:
      'Check your breathing while in motion—unhurried exhale signals steering, whereas shallow breath hints at rushing.',
    quadrant: 'catalyst',
    shadowSabotage:
      'Under stress, you mistake velocity for peace — cramming your calendar with errands, accelerating past gentle warning signs, and snapping at anyone moving at human speed because stopping might force you to feel an unresolved doubt. Arriving at a goal then feels hollow because your mind already left for the next mile marker.',
    moneyUnlocker:
      'Earning fragments when high drive scatters across five simultaneous races instead of finishing one high-leverage milestone with clean follow-through. Pick a single concrete quarterly destination, define two measurable weekly benchmarks, and protect real recovery days so momentum compounds instead of burning out.',
    partnerNeeds:
      'You feel deeply supported beside a partner who cheers your ambition without competing against it, agrees openly on shared pace, and welcomes occasional solo roaming without reading it as distance. Honesty delivered briskly and warmly earns far more trust than lingering hints.',
    childGiftLens:
      'This vitality shows up in a child who loves bicycles, maps, obstacle courses, and any game with a vivid finish line or quest to organize. Their curiosity moves through action — exploring a trail, building a ramp, or leading friends on an imaginative expedition.',
    childCareCue:
      'Channel their drive into clear, active missions with visible milestones rather than asking for endless passive sitting. Build short, calm decompression rituals after big outings so their nervous rhythm learns that pausing is part of steering well.',
    annualTheme:
      'When Arcana VII leads your Personal Year, movement clarifies what stillness alone could not: choose one worthy horizon, pack light, and steer steadily through shifting weather. True progress this year comes from disciplined focus and honored pit stops rather than sheer speed.',
    weeklyMicroPractice:
      'In the next 7 days, celebrate one completed milestone for a full quiet evening before opening a new tab or drafting the next ambition.',
  },
  8: {
    number: 8,
    roman: 'VIII',
    title: 'Justice',
    keyword: 'Clear reciprocity',
    element: 'Libra / Brass scale',
    essence:
      'In the continental numbering tradition, VIII is Justice: the quiet discipline of seeing cause and consequence without exaggeration. It encourages fairness toward others and equal clarity toward oneself.',
    upright:
      'Lucid, even-handed, and attentive to agreements before tension arises. Balanced expression brings calm accountability, recognizing patterns cleanly so adjustments happen early rather than in regret.',
    shadow:
      'When taut, discernment can harden into relentless self-critique, keeping informal scorecards, or arguing over principle after the human moment has moved on. Perfectionism turns fairness into a chilly courtroom.',
    loveTheme:
      'Trust grows through explicit agreements, repaired missteps, and generous benefit of the doubt. Replacing silent ledgers with plain check-ins about workload and fairness preserves tenderness.',
    moneyTheme:
      'Written terms, balanced books, honest pricing, and timely obligations anchor material peace. Understanding the exact trade-offs behind commitments prevents resentment down the road.',
    purposeTheme:
      'Roles calling for analysis, mediation, ethics, editing, systems clarity, or stewardship of shared standards sit well here. Wisdom means pairing clear truth with proportionate compassion.',
    reflectionPrompt:
      'Where have you held yourself or someone close to an unspoken rule that was never actually agreed upon?',
    firstAction:
      'Review one recurring commitment and bring its terms—time, expectation, or effort—out into calm, explicit daylight.',
    chakraCue:
      'Notice the feeling of equilibrium when you state a fact neutrally, without adding either blame or apology.',
    quadrant: 'architect',
    shadowSabotage:
      'When hurt or overwhelmed, you quietly open a mental ledger of who gave more, who interrupted first, and who missed an unspoken standard — then turn courteously cool rather than admitting you felt uncared for. You also cross-examine your own ordinary mistakes long after everyone else has forgiven them.',
    moneyUnlocker:
      'Financial friction lingers wherever scope, pricing, or shared expectations stay informal out of politeness, leaving you over-delivering while quietly feeling shortchanged. Put clear written terms, clean invoicing, and honest rates at the front door of every commitment so fairness fuels generosity rather than resentment.',
    partnerNeeds:
      'Emotional security arrives through reliable follow-through, candid accountability when mistakes happen, and agreements spoken cleanly in daylight rather than assumed. You soften immediately when a partner meets a misunderstanding with plain honesty instead of defensiveness.',
    childGiftLens:
      'This signature appears in a child with a remarkably sharp radar for fairness, turn-taking, and how cause leads to effect. They love sorting collections, noticing patterns in stories, and making sure every friend at the table receives an honest share.',
    childCareCue:
      'Keep household promises visibly consistent and explain decisions calmly without exaggeration, because arbitrary rules rattle their sense of order deeply. When they become harsh on themselves over a small slip, model warm repair — showing that making things right matters far more than being spotless.',
    annualTheme:
      'An Arcana VIII Personal Year calls for clean books, honest contracts, and bringing unspoken expectations out into calm daylight. Wherever you align your daily habits with the fairness you already expect from the world, quiet steadiness replaces lingering friction.',
    weeklyMicroPractice:
      'In the next 7 days, close one silent scorecard by stating a practical fairness adjustment aloud in two calm, blame-free sentences.',
  },
  9: {
    number: 9,
    roman: 'IX',
    title: 'The Hermit',
    keyword: 'Earned solitude',
    element: 'Virgo / Lantern light',
    essence:
      'The Hermit values depth cultivated away from applause: the lamp held low enough to inspect the next stone honestly. Solitude here is not exile; it is the study that makes eventual company richer.',
    upright:
      'Self-possessed, reflective, and faithful to genuine craft rather than spectacle. At ease in stillness, this archetype distills long observation into calm, practical wisdom shared only when it helps.',
    shadow:
      'Under strain, privacy turns into self-enclosure, over-polishing ideas out of sight, or believing no one else could understand the nuance. Excess frugality with warmth or praise can feel like distance.',
    loveTheme:
      'Close relationships flourish when quiet time is framed as restorative rather than withdrawal. Sharing a glimpse of what you are reading or thinking invites intimacy without crowding your inner room.',
    moneyTheme:
      'Thoughtful, unhurried work—deep specialization, careful quality control, prudent reserves—usually outperforms noisy trends. Remembering to let good work be visible ensures depth receives fair return.',
    purposeTheme:
      'Independent study, craftsmanship, research, writing, mentoring one-on-one, and careful problem solving suit this cadence. Your lantern reaches furthest when carried out onto the shared path periodically.',
    reflectionPrompt:
      'What quiet insight have you refined for months that would now benefit from a single trusted reader or listener?',
    firstAction:
      'Share one modest piece of work or unfinished thought with a friend whose judgment you respect, without disclaimers.',
    chakraCue:
      'Notice the difference between restorative quiet that leaves you softer and hiding that leaves you tight.',
    quadrant: 'architect',
    shadowSabotage:
      'When tired or uncertain, you pull up the drawbridge, tell yourself nobody would quite grasp the nuance anyway, and disappear into endless private preparation while real opportunities walk quietly past the gate. You can withhold simple praise or warmth simply because it feels obvious inside your own head.',
    moneyUnlocker:
      'Under-earning happens when deep mastery stays tucked inside private notebooks because self-promotion feels noisy or vulgar. Let quiet proof speak for itself: publish clear case notes, write thoughtful essays, and name a fair fee for the rare depth it took you years to distill.',
    partnerNeeds:
      'You feel deeply safe with someone who respects your restorative solitude as nourishment rather than rejection, and who treasures unhurried one-on-one conversation over crowded social obligations. Small signals that your inner life is genuinely welcome invite you out of the study naturally.',
    childGiftLens:
      'This temperament shows up in an old-soul child who loses an entire afternoon inside one absorbing Lego build, magnifying glass, or stack of books. They prefer one or two deep friendships over noisy crowds and surprise adults with quietly original insights.',
    childCareCue:
      'Protect unscheduled quiet windows after busy school days so their attention can settle without constant chatter or activities. Show genuine interest in their niche fascinations — listening patiently as they explain their current world builds lifelong trust.',
    annualTheme:
      'When Arcana IX guides your Personal Year, depth outweighs volume: clear away noisy distractions, refine one signature body of craft, and let honest reflection sort what truly belongs in your next chapter. Carry the lantern out occasionally so one or two trusted allies can share what you have distilled.',
    weeklyMicroPractice:
      'In the next 7 days, send one unvarnished insight, note, or piece of work to a trusted peer without prefacing it with an apology.',
  },
  10: {
    number: 10,
    roman: 'X',
    title: 'Wheel of Fortune',
    keyword: 'Attentive rhythm',
    element: 'Jupiter / Turning cycle',
    essence:
      'The Wheel of Fortune observes that timing arrives in seasons, and ease rarely looks identical twice. Rather than promising windfalls, it invites lightness, preparedness, and grace across shifting cycles.',
    upright:
      'Adaptable, buoyantly curious, and attentive to openings as they emerge naturally. In balance, this archetype relaxes into collaboration with change—preparing quietly during slow turns and responding cleanly to live moments.',
    shadow:
      'When tense, trust can tip into passivity, drifting without commitments, or swinging between strained hustling and sudden disengagement. Waiting for the perfect turn can replace small consistent habits.',
    loveTheme:
      'Relationships breathe best when spontaneity and dependable anchors coexist. Enjoying imperfect, unscripted moments alongside simple recurring plans keeps affection fresh through ordinary weeks.',
    moneyTheme:
      'Cycles feel less jarring when backed by steady cash buffers and diversified sources of modest effort. Staying flexible without neglecting bookkeeping lets good openings compound responsibly.',
    purposeTheme:
      'Connecting people, adapting projects across phases, seasonal creative work, and thoughtful timing shine here. Treat every quiet interval as workshop time rather than failure.',
    reflectionPrompt:
      'Which daily habit stays steadier—and kinder—regardless of whether this season feels fast or quiet?',
    firstAction:
      'Keep one modest anchor routine intact for the next seven days while loosening your grip on one outcome you cannot force.',
    chakraCue:
      'Let the shoulders drop on the exhale as a physical reminder that not every turning needs to be pushed by hand.',
    quadrant: 'catalyst',
    shadowSabotage:
      'Under strain, you swing between white-knuckling a plan that already lost its wind and abandoning simple daily habits altogether to wait for a lucky break. You can mistake a natural quiet trough for failure and walk away right before steady effort would have matured.',
    moneyUnlocker:
      'Financial unease arrives when lively seasons get spent freely while slower quarters feel personal, or when great introductions go unfollowed because basic bookkeeping stayed messy. Build one boring, automatic reserve and keep two dependable weekly outreach habits alive regardless of how brisk the weather feels.',
    partnerNeeds:
      'You blossom beside a partner who brings humor to changing plans, enjoys unscripted detours, and still holds one or two calm weekly anchors so life feels playfully spacious rather than chaotic. Warm curiosity about new chapters keeps devotion buoyant.',
    childGiftLens:
      'This spirit sparkles in a child who adapts effortlessly to new games, invents clever twists when a plan rains out, and brings easy laughter to any circle of peers. They read timing and social energy naturally and delight in variety and seasonal surprises.',
    childCareCue:
      'Keep a couple of gentle, predictable anchor routines — meals, storytime, sleep — so their adaptable nature always has a steady home base to bounce from. When an outing changes unexpectedly, narrate the pivot with calm humor to strengthen their natural poise.',
    annualTheme:
      'An Arcana X Personal Year highlights turning seasons, unexpected introductions, and the quiet craft of staying nimble without losing your anchor habits. Notice which doorway opens with natural ease rather than forced friction, and keep simple weekly routines steady beneath the movement.',
    weeklyMicroPractice:
      'In the next 7 days, follow up warmly on one dormant conversation or serendipitous introduction while keeping your core morning routine completely unchanged.',
  },
  11: {
    number: 11,
    roman: 'XI',
    title: 'Strength',
    keyword: 'Gentle endurance',
    element: 'Leo / Quiet sinew',
    essence:
      'Placed at XI in continental numerology, Strength portrays vigor held in open hands rather than clenched fists. It honors sustained vitality, patient composure, and firmness offered without cruelty.',
    upright:
      'Resilient, generous with energy, and reassuring in demanding seasons. When centered, this archetype channels strong drive into constructive craft, meeting friction steadily without escalating it.',
    shadow:
      'When pushed past margin, vitality flares into brusque impatience, pride that refuses pause, or absorbing heavy strain until sudden exhaustion hits. Measuring worth solely by output erodes tenderness.',
    loveTheme:
      'Passion and patience reinforce each other when strong feelings are given room to cool before big conversations. Respecting different energy rhythms makes shared life spacious rather than competitive.',
    moneyTheme:
      'Capacity for substantial effort pairs best with realistic pacing, delegation, and clean boundaries around workload. Sustainable earnings come from steady stewardship rather than perpetual sprints.',
    purposeTheme:
      'Hands-on building, physical stewardship, mentoring resilience, leadership under complexity, and long-horizon projects fit well. True poise includes stopping while energy still remains in the reserve.',
    reflectionPrompt:
      'Where would gentler pacing today preserve more lasting strength than pushing through on willpower alone?',
    firstAction:
      'Schedule a deliberate stop thirty minutes earlier than usual on one demanding task and observe what remains clear tomorrow.',
    chakraCue:
      'Check the back of the neck and hands to sense whether effort is steady or needlessly braced.',
    quadrant: 'catalyst',
    shadowSabotage:
      'When capacity gets tested, you treat exhaustion as a personal insult — clenching your jaw, taking on twice the load to prove you can carry it, and snapping sharply at loved ones the moment a small extra request lands on an already full tray. Softening feels dangerously close to quitting until your body forces a full stop.',
    moneyUnlocker:
      'Income plateaus when you sell raw stamina and overtime hours rather than the rare steadiness you bring to complex problems. Protect recovery margin deliberately, price for impact and reliability rather than sheer sweat, and let calmer systems replace heroic last-minute pushes.',
    partnerNeeds:
      'Emotional safety settles in when a partner meets your passion with calm steadiness instead of shrinking back or escalating the heat, and appreciates your fierce loyalty without piling unspoken expectations onto your shoulders. Permission to be tired and held — not always the strong one — unlocks deep tenderness.',
    childGiftLens:
      'This vitality radiates in a vigorous, big-hearted child who climbs high, plays passionately, and stands up fiercely for younger friends or animals. They carry remarkable physical stamina and learn deeply through movement, hands-on building, and courageous trying.',
    childCareCue:
      'Honor their big energy with daily physical outlets and firm, unruffled calm whenever tempers flare — matching loudness only builds a tug-of-war. Praise moments of gentle restraint and patience just as warmly as moments of bold achievement.',
    annualTheme:
      'When Arcana XI governs your Personal Year, sustainable power becomes the central craft: direct your considerable stamina toward work that genuinely merits it, and practice firmness without needless force. Quiet composure and scheduled rest will carry you further this year than white-knuckle willpower.',
    weeklyMicroPractice:
      'In the next 7 days, end one demanding workday thirty minutes before depletion hits and spend that reclaimed half hour moving gently or resting without a screen.',
  },
  12: {
    number: 12,
    roman: 'XII',
    title: 'The Hanged One',
    keyword: 'Reframed perspective',
    element: 'Neptune / Inverted view',
    essence:
      'The Hanged One pauses the familiar angle so something overlooked can come into focus. It reflects creative empathy, voluntary patience, and the wisdom of seeing service as mutual rather than self-erasing.',
    upright:
      'Imaginative, compassionate, and unusually willing to examine a question from another vantage point. Balanced expression fosters original insight, gentle humor during delays, and thoughtful support for others.',
    shadow:
      'Out of balance, care drifts into over-giving, silent martyrdom, or staying stuck inside stalled arrangements out of guilt. Saying yes while quietly keeping score burdens every connection involved.',
    loveTheme:
      'Deep listening is a gift when paired with honest limits about time, energy, and preference. Mutual care feels clean only when declining a request remains genuinely safe for both people.',
    moneyTheme:
      'Charging fairly for skill and reviewing unpaid favors prevents quiet burnout. Creative or service-oriented work benefits enormously from clear scope documents agreed upon before beginning.',
    purposeTheme:
      'Non-obvious viewpoints serve art, reflective writing, social design, hospitality, and problem re-framing. Value grows clearest when empathy begins with respectful stewardship of your own bandwidth.',
    reflectionPrompt:
      'Which ongoing favor or habit could be reshaped so it feels freely chosen rather than quietly obligatory?',
    firstAction:
      'Practice one courteous, unqualified no—or counter-proposal with realistic timing—on a non-urgent request this week.',
    chakraCue:
      'Notice if your chest softens when you honor your own limit as calmly as you honor someone else’s.',
    quadrant: 'depth',
    shadowSabotage:
      'When asked for help, you say yes before checking your actual calendar or energy, absorb other people’s urgency as your own emergency, and quietly grow bitter inside an arrangement you volunteered for. You can also linger in stalled rooms out of loyalty long after the lesson has ended.',
    moneyUnlocker:
      'Your craft loses fair return whenever empathy blurs into unpaid extras, vague scopes, or apologizing for standard invoices. Define crisp boundaries before work begins and recognize that sustainable fees are what keep your uncommon perspective generous over the long run.',
    partnerNeeds:
      'You feel genuinely met when a partner notices what you give quietly, actively checks on your bandwidth before asking for more, and receives an honest "no" with warmth rather than guilt. Reciprocity becomes deeply restorative the moment care flows both ways without reminders.',
    childGiftLens:
      'This signature shows up in a wonderfully inventive, compassionate child who notices the quiet kid on the edge of the playground and invents sideways, surprising ways to draw or solve a riddle. Their empathy and original angles turn ordinary afternoons into rich stories.',
    childCareCue:
      'Validate their unconventional approach before nudging them toward standard steps, and explicitly teach them that kindness to others never requires erasing their own comfort. Practice polite, clear boundary phrases together in playful everyday moments.',
    annualTheme:
      'An Arcana XII Personal Year invites a deliberate change of vantage point: pause rushing long enough to notice which old obligation has quietly expired, and approach stubborn puzzles from a fresh angle. Saying a clean, unhurried no to one draining pattern opens space for genuinely original work.',
    weeklyMicroPractice:
      'In the next 7 days, decline one non-essential request politely in a single clear sentence without inventing an elaborate excuse.',
  },
  13: {
    number: 13,
    roman: 'XIII',
    title: 'Transformation',
    keyword: 'Clean renewal',
    element: 'Scorpio / Pruned branch',
    essence:
      'Often titled Death in traditional decks, this archetype symbolizes editing rather than doom: closing finished chapters cleanly so fresh growth has room and daylight. It respects honesty about what has outlived its form.',
    upright:
      'Decisive, unsentimental in the kindest sense, and clear-eyed during transitions. At its best, this archetype composts outdated routines, simplifies clutter, and brings calm steadiness when seasons shift.',
    shadow:
      'When anxious, clarity turns abrupt—discarding too hastily, living in perpetual crisis mode, or clinging tightly to old structures long after they stop working. Restlessness can mistake disruption for renewal.',
    loveTheme:
      'Bonds deepen when both partners allow earlier versions of each other to evolve without holding onto old grievances. Honest endings of outdated habits often revive tenderness without losing the relationship.',
    moneyTheme:
      'Periodic pruning of unused commitments, outdated roles, and stagnant overhead restores surprising room to breathe. Navigating shifts methodically keeps renewal constructive rather than impulsive.',
    purposeTheme:
      'Revitalization, editing, turnarounds, transition support, and clearing away accumulated complexity align naturally here. Leave something clean and well-marked behind each chapter you close.',
    reflectionPrompt:
      'What small habit, object, or unspoken expectation already feels finished—and only remains out of inertia?',
    firstAction:
      'Retire one small clutter source, expired task, or stale commitment today and notice the quiet space it frees.',
    chakraCue:
      'Feel a complete, slow exhale to mark the simple relief of setting down what is no longer yours to carry.',
    quadrant: 'depth',
    shadowSabotage:
      'Under strain, you either cling to a depleted routine far past its expiration date out of quiet dread, or wake up one morning and burn the entire bridge cleanly without giving the people beside you a moment to pack. Mistaking upheaval for honesty can discard living roots alongside dead wood.',
    moneyUnlocker:
      'Resources stagnate inside half-alive projects, outdated pricing tiers, and cluttered commitments that absorb attention without giving anything back. Run a calm quarterly edit — retiring stale work cleanly and focusing your sharpest craft on reinvention, editing, or renewal work where crisp clarity commands respect.',
    partnerNeeds:
      'Trust runs deepest with a partner who welcomes honest evolution instead of freezing you into who you were three years ago, and who faces necessary changes calmly alongside you. Reassurance that naming a needed shift does not mean abandoning the bond softens every tough talk.',
    childGiftLens:
      'This archetype shows up in a deeply curious child fascinated by how caterpillars turn into butterflies, how old clocks come apart, and how finished drawings can be remade into something completely new. They handle big creative leaps bravely when transitions are explained plainly.',
    childCareCue:
      'Mark everyday endings with small, warm rituals — waving goodbye to outgrown shoes or old seasons — rather than sneaking changes past them. Give honest, age-appropriate language for transitions so they learn that change can be steady and kind.',
    annualTheme:
      'When Arcana XIII governs your Personal Year, graceful editing creates more momentum than frantic adding: clear outgrown commitments, simplify cluttered spaces, and honor finished seasons cleanly. Give yourself quiet breathing room between endings and new beginnings so what grows next has genuine daylight.',
    weeklyMicroPractice:
      'In the next 7 days, cancel, archive, or clear one lingering obligation or cluttered shelf that belongs to a chapter you have already outgrown.',
  },
  14: {
    number: 14,
    roman: 'XIV',
    title: 'Temperance',
    keyword: 'Measured synthesis',
    element: 'Sagittarius / Mixed vessel',
    essence:
      'Temperance pours slowly between two cups so neither spills nor overwhelms the other. It represents proportion, patience, and the refined craft of blending contrasting needs into a livable rhythm.',
    upright:
      'Even-tempered, nuanced, and gifted at finding workable middle ground without flattening either side. This archetype values gradual improvement, understated taste, and inner coherence over dramatic swings.',
    shadow:
      'In strain, balance can flatten into emotional dampening, postponing hard truths to preserve mild weather, or getting absorbed in endless fine-tuning. Quiet discontent builds when moderation hides genuine appetite.',
    loveTheme:
      'Warmth ripens gently through everyday kindness, shared quiet rituals, and unhurried repair after disagreement. Leaving space for spirited contrast keeps gentle harmony from drifting into routine.',
    moneyTheme:
      'Consistent saving, modest recurring habits, and measured decisions create enduring ease. Blending creative work with dependable structure typically suits this temperament better than all-or-nothing bets.',
    purposeTheme:
      'Curation, craft mastery, editorial balance, diplomacy, and thoughtful blending of disciplines reflect this essence. Let patience remain purposeful rather than indefinite.',
    reflectionPrompt:
      'Between two competing instincts right now, what small adjustment would let both stay honest without crowding the other?',
    firstAction:
      'Adjust one daily proportion—work to rest, screen to paper, speaking to listening—by fifteen intentional minutes.',
    chakraCue:
      'Observe the steady tempo of your breath as a baseline for pacing conversations and decisions alike.',
    quadrant: 'architect',
    shadowSabotage:
      'When tension stirs, you pour calm water over your own genuine hunger or frustration to keep the room pleasant, then wonder months later why life tastes oddly muted. You can also tinker endlessly with proportions and preparation so you never have to commit to a bold, slightly uneven leap.',
    moneyUnlocker:
      'Earning stays artificially modest when you undersell subtle, high-craft synthesis or wait for a flawlessly balanced week before pitching ambitious work. Let steady compounding rhythms work alongside one decisive visibility step — clients deeply value the rare calm you bring to complex, discordant moving parts.',
    partnerNeeds:
      'You feel safest beside someone who prizes gentle tone, unhurried repair after friction, and shared everyday grace over theatrical highs and lows. Inviting your genuine appetites — not only your diplomatic side — keeps the bond warm and deeply alive.',
    childGiftLens:
      'This gentle rhythm appears in a thoughtful child who enjoys mixing watercolors patiently, balancing stones, listening to music, and helping tense playgroups settle back into calm. They notice subtle tones and flourish inside unhurried, peaceful spaces.',
    childCareCue:
      'Avoid rushing them between loud environments without brief quiet transitions, and gently invite them to name strong feelings like anger or excitement out loud so politeness never hides what matters to them. Celebrate small patient craft alongside playful boldness.',
    annualTheme:
      'A Personal Year under Arcana XIV rewards steady craft, thoughtful integration, and blending two parts of life that used to compete for your energy. Resist extremes in either direction, yet allow honest appetite to guide where your patient daily habits accumulate.',
    weeklyMicroPractice:
      'In the next 7 days, voice one honest enthusiasm or mild irritation at full clarity instead of toning it down to keep the room completely mild.',
  },
  15: {
    number: 15,
    roman: 'XV',
    title: 'The Devil',
    keyword: 'Lucid desire',
    element: 'Capricorn / Unlit mirror',
    essence:
      'Viewed without theatrics, The Devil acts as a candid mirror for appetite, charisma, attachment, and hidden leverage. It asks us to look plainly at what compels us so choice remains conscious rather than automatic.',
    upright:
      'Astute, magnetic, and refreshingly unafraid of honest human complexity. In balance, this archetype sees motives clearly—including its own—channeling intensity into frank dialogue, bold craft, and earthy humor.',
    shadow:
      'Unexamined, intensity tightens into compulsive habits, power struggles, envy, or mistaking friction for closeness. Harsh judgment—directed inward or outward—often conceals a craving to stay shielded and in control.',
    loveTheme:
      'Chemistry becomes trustworthy when paired with plain transparency about boundaries, jealousy, and unspoken bargains. Laughing gently at mutual blind spots diffuses tension far quicker than testing loyalty.',
    moneyTheme:
      'Sharp instinct for leverage and market realities thrives when anchored by clean ethics and transparent incentives. Noticing when spending or chasing status soothes an inner itch restores genuine freedom.',
    purposeTheme:
      'Deep observation of human motivation supports negotiation, storytelling, psychology-informed design, and candid editing. Honesty with your own shadow is the surest antidote to cynicism.',
    reflectionPrompt:
      'Which recurring habit or irritation holds a mirror up to a wish you have not yet named directly?',
    firstAction:
      'Write down one craving, complaint, or trigger plainly—without judgment—and name the simpler need sitting underneath it.',
    chakraCue:
      'Pause when urgency spikes in the gut; space between impulse and action is where agency quietly returns.',
    quadrant: 'depth',
    shadowSabotage:
      'Under pressure, you spot everyone’s hidden motive in three seconds flat, quietly test loyalty instead of asking for reassurance directly, and keep yourself armored behind wry skepticism so nobody holds leverage over you. You can also reach for work, shopping, or control to quiet a simple longing for genuine warmth.',
    moneyUnlocker:
      'Your sharp eye for value and human incentive stalls only when cynicism makes you distrust solid partnerships or when status spending quietly drains the freedom you built. Anchor your natural commercial candor to clean, win-win agreements and transparent standards that stand proud in bright daylight.',
    partnerNeeds:
      'Emotional safety comes from unmistakable candor, playful earthy humor, and a partner strong enough not to flinch when honest human jealousy, ambition, or desire gets named out loud. Zero hidden scorekeeping and clean mutual boundaries turn intense chemistry into rock-solid trust.',
    childGiftLens:
      'This magnetic energy shows up in an observant, witty child with unmistakable charisma who reads grown-up dynamics immediately and loves negotiating clever bargains. They thrive with intense creative passions, theater, games of strategy, and honest conversation.',
    childCareCue:
      'Skip hollow lectures and speak to them with calm, straightforward truthfulness — they respect fairness and spot hypocrisy instantly. Channel their strong will into earned autonomy and creative leadership while keeping clear, unemotional boundaries.',
    annualTheme:
      'When Arcana XV governs your Personal Year, lucid self-honesty becomes your sharpest compass: inspect which habit, bargain, or ambition actually serves you and which merely feeds an old craving for control. Naming what you truly want without shame clears away unnecessary power plays and unlocks clean creative vigor.',
    weeklyMicroPractice:
      'In the next 7 days, catch one moment of sly testing or ironic sarcasm and replace it with the plain, direct human wish sitting underneath.',
  },
  16: {
    number: 16,
    roman: 'XVI',
    title: 'The Tower',
    keyword: 'Honest foundation',
    element: 'Mars / Lightning line',
    essence:
      'The Tower speaks to moments when fragile assumptions fall away so sturdier ground can be rebuilt. Rather than predicting misfortune, it honors candor, structural integrity, and courage during unscheduled resets.',
    upright:
      'Candid, clear-minded, and willing to simplify what has grown needlessly brittle. Balanced expression embraces healthy reinvention—rebuilding on bedrock, welcoming frank feedback, and cutting through polite pretense.',
    shadow:
      'When reactive, impatience turns constructive questioning into abrupt demolition, sharp outbursts, or bracing constantly for collapse. Holding tightly to an image long past its truth only heightens the eventual rattle.',
    loveTheme:
      'Openness about small cracks keeps them from dictating the whole room. Rebuilding shared plans calmly after a candid disagreement can make the foundation noticeably more durable than before.',
    moneyTheme:
      'Stress-testing assumptions, maintaining real reserves, and valuing tangible durability over glossy appearances align well here. Careful documentation ensures sudden shifts remain manageable logistics rather than alarms.',
    purposeTheme:
      'Architecture, renewal, redesign, candid critique, and helping institutions drop decorative baggage suit this clarity. Let honesty dismantle the false wall gently while preserving what still shelters.',
    reflectionPrompt:
      'What small piece of honesty today could quietly reinforce a foundation before pressure builds around it?',
    firstAction:
      'Name one minor crack—in a schedule, habit, or expectation—and repair its simplest moving part calmly.',
    chakraCue:
      'Feel both feet resting firmly on the floor whenever plans shift abruptly, anchoring attention in immediate fact.',
    quadrant: 'catalyst',
    shadowSabotage:
      'When you endure an unworkable setup quietly for too long, frustration builds until you tear down the whole arrangement in one blunt afternoon — mistaking sudden demolition for courage. Between storms, bracing for the next crack can stop you from relaxing inside genuinely sturdy peace.',
    moneyUnlocker:
      'Material stability wobbles when pride keeps you propping up a brittle business model or unviable schedule instead of redesigning it early while reserves are calm. Use your natural structural clarity for clean rebuilding, practical buffers, and stripping away decorative overhead before friction compounds.',
    partnerNeeds:
      'You feel deeply secure beside someone who can handle direct truth without collapsing or pretending everything is fine, and who repairs small hairline cracks on Tuesday rather than saving them for a crisis. Grounded calm during sudden shifts earns your enduring loyalty.',
    childGiftLens:
      'This vivid spark appears in a bold, curious child who loves knocking down a tower just to see how a stronger bridge might stand next time, and speaks with refreshingly unfiltered candor. Hands-on construction, science experiments, and physical play channel their energy wonderfully.',
    childCareCue:
      'Keep your own voice steady and low during sudden bursts of frustration, teaching them how to name a sharp feeling without breaking the room around them. Celebrate rebuilding and honest do-overs so mistakes feel like sturdy engineering rather than shame.',
    annualTheme:
      'An Arcana XVI Personal Year invites voluntary simplification: inspect every wall in your work and routine, keep the bedrock that genuinely shelters you, and retire brittle pretenses cleanly before pressure does it for you. Candid small repairs made early turn this season into remarkably solid ground.',
    weeklyMicroPractice:
      'In the next 7 days, address one small recurring friction calmly at level two instead of ignoring it until it reaches level ten.',
  },
  17: {
    number: 17,
    roman: 'XVII',
    title: 'The Star',
    keyword: 'Unforced clarity',
    element: 'Aquarius / Clear sky',
    essence:
      'The Star represents calm visibility after noise settles—a modest, trustworthy light by which real work can be seen across distance. It prizes sincerity, generosity of craft, and quiet hope divorced from exaggeration.',
    upright:
      'Open-hearted, inventive, and naturally encouraging without over-promising. At its best, this archetype shares work faithfully, lets talent stay approachable, and reminds rooms of larger perspective.',
    shadow:
      'Under strain, ideals can drift into detachment, longing for recognition while remaining shy of ordinary critique, or postponing visible action until inspiration feels spotless. Keeping distance protects pride at the expense of warmth.',
    loveTheme:
      'Affection grows lighter through friendship, playful curiosity, and cheering one another’s long horizons. Balancing dreamy conversation with grounded weekly presence keeps closeness tangible.',
    moneyTheme:
      'Work that stands up in open daylight—clear portfolios, generous teaching, durable creative goods—builds steady patronage. Quiet consistency outlasts brief bursts of spectacle.',
    purposeTheme:
      'Art, writing, public education, thoughtful design, and uplifting community projects feel natural here. Treat visibility as simple usefulness rather than a verdict on personal worth.',
    reflectionPrompt:
      'What small, genuine light—a skill, observation, or kind word—have you held back waiting for a grander stage?',
    firstAction:
      'Put one simple, well-made thing into daylight this week purely to share what you notice, without checking applause.',
    chakraCue:
      'Notice the ease of looking slightly upward and softening the gaze when tunnel vision creeps in.',
    quadrant: 'luminance',
    shadowSabotage:
      'Under pressure, you retreat into a high, cool ideal — quietly hoping your talent will be recognized without having to risk ordinary, slightly awkward visibility or plain human critique. Comparing your living, messy craft against an imaginary flawless standard keeps real work locked in the drawer.',
    moneyUnlocker:
      'Income lags behind your gift when you treat visibility as vanity or keep waiting for an inspired masterpiece before sharing steady, helpful craft. Publish consistently in daylight, build a clean body of accessible work, and price sincerity fairly so patronage can actually find your door.',
    partnerNeeds:
      'You blossom beside a partner who is also a genuine friend — someone curious about your long horizons who still anchors love in warm, unhurried weekly presence. Gentle honesty that respects your sensitivity without tiptoeing around you builds lasting ease.',
    childGiftLens:
      'This luminous energy shines in an imaginative, gentle child drawn to night skies, drawing, music, and compassionate curiosity about how to make the world kinder. They brighten groups effortlessly when given room to create without rigid comparison.',
    childCareCue:
      'Encourage their original voice without putting them on a fragile pedestal of perfection, praising sincere effort and playful experimentation equally. Help connect their bright ideas to one simple tactile step — a sketch, a letter, a finished small project.',
    annualTheme:
      'When Arcana XVII shapes your Personal Year, sincere visibility and calm steadiness carry farthest: share your craft simply, tend meaningful friendships, and trust gradual progress over dramatic noise. Let your standards guide quality without withholding unfinished human generosity.',
    weeklyMicroPractice:
      'In the next 7 days, share one genuine piece of work, appreciation, or creative observation openly without checking how many people applaud it.',
  },
  18: {
    number: 18,
    roman: 'XVIII',
    title: 'The Moon',
    keyword: 'Nuanced imagination',
    element: 'Pisces / Tidal shore',
    essence:
      'The Moon illuminates what daylight flattens: dream life, subtle mood, metaphor, and the stories the mind sketches in dim corners. It encourages curiosity paired with calm fact-checking.',
    upright:
      'Imaginative, evocative, and attuned to unspoken atmosphere and symbolic resonance. In balance, this archetype writes, designs, and listens with extraordinary nuance while staying willing to verify assumptions.',
    shadow:
      'When unanchored, vivid imagination turns into rumination, assuming the worst from ambiguous silence, or staying suspended inside wishful haze. Treating every passing mood as solid fact exhausts confidence.',
    loveTheme:
      'Tenderness flourishes when feelings are named plainly as interpretations rather than accusations. Replacing mind-reading with simple clarifying questions turns subtle sensitivity into a genuine gift.',
    moneyTheme:
      'Clear written numbers, grounded timelines, and realistic estimates keep creative projects well-supported. Separating intuition about craft from verified financial facts fosters calm choices.',
    purposeTheme:
      'Narrative arts, photography, music, reflective writing, hospitality, and symbolic research welcome this depth. Let imagination propose bold imagery while daylight habits give it dependable form.',
    reflectionPrompt:
      'Which uneasy story you are currently rehearsing rests on an unspoken assumption you could gently verify?',
    firstAction:
      'Write a two-column note separating what is directly observable from the interpretation your mind added around it.',
    chakraCue:
      'Return attention to concrete texture, light, and sound in the room whenever circular thought gathers speed.',
    quadrant: 'depth',
    shadowSabotage:
      'When someone sends a brief text or grows quiet for an afternoon, your vivid mind writes an entire three-act screenplay of rejection before dinner — and then reacts to the script as though it already happened. Staying inside vague worry feels strangely safer than asking one plain daylight question.',
    moneyUnlocker:
      'Financial fog lifts the moment you stop avoiding exact bank numbers or underpricing imaginative work because it feels dreamy rather than solid. Put concrete weekly numbers on a single calm page and channel your rare narrative intuition into tangible deliverables with clear timelines.',
    partnerNeeds:
      'You exhale deeply beside a partner who offers straightforward verbal reassurance during ambiguous moments and welcomes sensitive check-ins without mocking them as "too much." Clear, kind facts spoken gently dissolve midnight spirals faster than anything else.',
    childGiftLens:
      'This evocative temperament shines in a child with a vivid storytelling world, deep sensitivity to music and evening atmosphere, and tender intuition for animals and subtle moods. Creative make-believe, painting, and bedtime stories light them up from within.',
    childCareCue:
      'Take their nighttime worries or big imaginative feelings seriously without amplifying them, pairing warm listening with simple sensory grounding like a glass of water or a soft lamp. Encourage expressing complex feelings through drawing, clay, or story rather than pressing for tidy logic.',
    annualTheme:
      'An Arcana XVIII Personal Year deepens creative intuition, reflection, and emotional honesty — provided you keep one foot planted firmly in daylight facts. Verify ambiguous assumptions kindly before acting on them, and turn vivid inner imagery into tangible writing, design, or craft.',
    weeklyMicroPractice:
      'In the next 7 days, catch one anxious story you invented around an ambiguous silence and verify the actual fact in one brief, warm question.',
  },
  19: {
    number: 19,
    roman: 'XIX',
    title: 'The Sun',
    keyword: 'Generous warmth',
    element: 'Sun / Open courtyard',
    essence:
      'The Sun symbolizes straightforward warmth, vitality, and the quiet confidence of being uncomplicatedly visible. It invites joy in simple craft and generosity that lights the whole table rather than one corner.',
    upright:
      'Candid, buoyant, and generous with encouragement and energy. Balanced expression warms collaborations effortlessly, celebrates others’ wins honestly, and pairs optimism with practical daylight effort.',
    shadow:
      'In excess, bright focus narrows into wanting every beam centered on oneself, over-promising during high spirits, or feeling drained when quiet seasons arrive. Harsh self-expectation can disguise itself as cheerfulness.',
    loveTheme:
      'Playfulness, shared laughter, and open appreciation keep the bond luminous. Making space for a partner’s quieter moods—without rushing to brighten them—deepens real trust.',
    moneyTheme:
      'Visible goodwill, straightforward value, and transparent collaborations support healthy growth. Pacing enthusiasm with steady bookkeeping helps abundant seasons leave lasting reserves.',
    purposeTheme:
      'Community hosting, clear leadership, teaching, performance, creative direction, and generous public craft flourish here. True radiance includes enjoying ordinary shadow and rest without apology.',
    reflectionPrompt:
      'Where could your warmth today illuminate someone else’s effort quietly, without needing to steer the scene?',
    firstAction:
      'Offer one specific, unhurried word of appreciation for something practical someone did well this week.',
    chakraCue:
      'Feel gentle warmth across the ribcage when candor replaces performance.',
    quadrant: 'luminance',
    shadowSabotage:
      'When depleted or privately insecure, you turn the brightness up two notches — performing relentless cheer, over-promising favors while spirits are high, and feeling quietly deflated if nobody reflects the same enthusiasm back. You can also unintentionally crowd a quieter room by trying too hard to fix a low mood.',
    moneyUnlocker:
      'Resources grow steadiest when generous warmth stops leaking into unbudgeted treats or unpriced enthusiasm, and instead powers clear leadership, hosting, or visible craft backed by calm numbers. Let realistic capacity set your commitments so high-energy seasons leave lasting reserves behind.',
    partnerNeeds:
      'You feel deeply cherished when a partner celebrates wins joyfully beside you, meets your openness with genuine warmth, and still holds safe, quiet shade on days when your battery runs low. Knowing you are loved without having to perform brightness is profound relief.',
    childGiftLens:
      'This radiant signature shows up in an exuberant, open-hearted child who greets neighbors warmly, loves sunlight, laughter, and group games, and naturally brings shy peers into the circle. They learn joyfully through play, encouragement, and proud sharing.',
    childCareCue:
      'Delight genuinely in their enthusiasm while gently teaching turn-taking and quiet listening so warmth shines across the whole table. Make sure tired, grumpy, or tearful days receive just as much steady welcome as sunny ones.',
    annualTheme:
      'When Arcana XIX illuminates your Personal Year, candid visibility, generous collaboration, and straightforward joy move to center stage. Pace high spirits with ordinary rest and clear follow-through so what you build in bright weather holds firm all year.',
    weeklyMicroPractice:
      'In the next 7 days, sit quietly beside someone who is having a low day for ten minutes without offering advice or trying to cheer them up.',
  },
  20: {
    number: 20,
    roman: 'XX',
    title: 'Judgement',
    keyword: 'Honest reckoning',
    element: 'Pluto / Brass bell',
    essence:
      'Judgement rings like a clear bell across an old courtyard, inviting honest review without bitterness. It honors reconciliation with history, waking to renewed priorities, and answering what matters now.',
    upright:
      'Reflective, accountable, and able to see long family and personal patterns with compassion. Balanced expression integrates past chapters gracefully, letting gratitude and clean boundaries sit side by side.',
    shadow:
      'Under strain, reckoning hardens into harsh verdicts, relitigating old hurts, or carrying inherited family burdens as though repetition were loyalty. Judging others’ choices rarely softens one’s own.',
    loveTheme:
      'Healing conversations emerge when both people listen for history beneath present habits. Honoring what shaped each partner—without excusing unhelpful patterns—opens room for real renewal.',
    moneyTheme:
      'Candid audits of past spending, family scripts around money, and lingering obligations clear the air. Stepping into current financial reality honestly frees energy for calmer plans.',
    purposeTheme:
      'Synthesis, mentoring, archival storytelling, family stewardship, and guiding thoughtful transitions suit this call. Answer the chapter you actually inhabit rather than an old expectation.',
    reflectionPrompt:
      'Which chapter of your own history is ready to be thanked for what it taught and released from steering today?',
    firstAction:
      'Write a brief letter you do not need to send acknowledging one lesson learned from an earlier season.',
    chakraCue:
      'Listen to the tone of your internal commentary—clarity sounds calm, whereas guilt sounds insistent.',
    quadrant: 'depth',
    shadowSabotage:
      'Under pressure, you replay old chapters like a harsh magistrate — either judging family members for repeating patterns you outgrew, or silently shrinking your own adult choices to stay loyal to an unspoken household script. Confusing guilt with responsibility keeps yesterday seated at the head of today’s table.',
    moneyUnlocker:
      'Financial clarity accelerates the moment you look calmly at inherited family money beliefs — whether scarcity dread or silent over-responsibility — and separate them from your current craft. Stepping openly into work that truly reflects who you have become outperforms staying small to keep old echoes comfortable.',
    partnerNeeds:
      'Trust deepens with a partner who listens curiously to the family stories behind your habits without using them as ammunition during conflict. Clean repair that forgives old versions of each other lets real renewal breathe in the room.',
    childGiftLens:
      'This perceptive energy shows up in a child who is captivated by family photo albums, stories of grandparents, music with resonance, and questions about how past events connect to today. They carry an unusual sense of continuity, empathy, and moral curiosity.',
    childCareCue:
      'Share age-appropriate family stories honestly — including ordinary mistakes and how people grew wiser — without placing adult worries onto their shoulders. Remind them clearly that they are free to build their own fresh path while still belonging warmly to the family.',
    annualTheme:
      'An Arcana XX Personal Year acts as a clear bell of renewal: review what earlier seasons genuinely taught you, release lingering self-reproach, and answer the calling that fits who you are now. Honest conversations with family or personal history bring unexpected lightness when met without blame.',
    weeklyMicroPractice:
      'In the next 7 days, write down one inherited family phrase about work or love, thank it for its earlier context, and replace it with a plain sentence of your own.',
  },
  21: {
    number: 21,
    roman: 'XXI',
    title: 'The World',
    keyword: 'Expansive completion',
    element: 'Saturn / Open atlas',
    essence:
      'The World gathers scattered threads into a coherent horizon without erasing their differences. It honors finishing well, curiosity across cultures and disciplines, and feeling at home within a larger shared fabric.',
    upright:
      'Broad-minded, integrative, and gracious about closing loops cleanly. At its best, this archetype bridges local care with wide perspective, welcoming varied viewpoints and bringing projects across the finish line.',
    shadow:
      'When unsettled, wide vision scatters into perpetual tinkering, reluctance to call anything complete, or feeling boxed in by small everyday duties. Restless horizons can eclipse the room right in front of you.',
    loveTheme:
      'Relationships flourish when shared life leaves breathing room for wide curiosity, cultural exploration, and evolving plans. Enjoying small home rituals keeps expansive dreams warmly grounded.',
    moneyTheme:
      'Long-view planning, cross-disciplinary skill, and finishing signature bodies of work build enduring value. Closing loose invoices and unfinished tasks often unlocks quiet ease.',
    purposeTheme:
      'Global collaboration, publishing, language, synthesis across fields, and capstone stewardship align closely here. Remember that modest completions anchor ambitious journeys.',
    reflectionPrompt:
      'Which nearly finished undertaking deserves one calm hour to be closed properly and honored for what it is?',
    firstAction:
      'Complete one lingering final ten percent of a project this week and mark it finished before beginning anything new.',
    chakraCue:
      'Let attention widen to the edges of the room, pairing local grounding with an unhurried sense of scale.',
    quadrant: 'architect',
    shadowSabotage:
      'When anxious about narrowing your options, you leave three ambitious undertakings sitting at ninety percent finished while already sketching a grander project across the ocean. Treating ordinary local routines as too small quietly disconnects you from the very ground that lets wide work succeed.',
    moneyUnlocker:
      'Your widest material lift comes from crossing borders — across disciplines, languages, or markets — AND actually crossing the finish line on signature bodies of work. Close lingering loose ends and invoices first; finished capstones build far greater trust than sprawling half-built sketches.',
    partnerNeeds:
      'You feel deeply met beside someone who welcomes wide horizons, curious conversation, and evolving seasons without feeling threatened by your need for spaciousness. Anchoring big curiosity in one beloved weekly home ritual keeps closeness warm and unmistakable.',
    childGiftLens:
      'This expansive spirit shines in a child enchanted by globes, different languages, encyclopedias, museum rooms, and connecting ideas from completely separate subjects. They feel at home in diverse groups and blossom when curiosity can roam freely across topics.',
    childCareCue:
      'Feed their broad curiosity through books, neighborhood walks, and cultural cooking while gently helping them savor finishing one project before jumping to the next. Small, cozy home anchors give their wide imagination a safe harbor to return to.',
    annualTheme:
      'When Arcana XXI frames your Personal Year, chapters round cleanly into harvest: complete long-running work with care, step beyond familiar edges, and weave disparate skills into one coherent offering. Honor what is genuinely finished before drafting the next horizon.',
    weeklyMicroPractice:
      'In the next 7 days, pick one project sitting at ninety percent done, spend one focused hour closing its final details, and explicitly declare it complete.',
  },
  22: {
    number: 22,
    roman: 'XXII',
    title: 'The Fool',
    keyword: 'Open trust',
    element: 'Uranus / Morning air',
    essence:
      'Placed at XXII in this 22-arcana framework, The Fool represents unburdened curiosity at the edge of the map. It values levity, beginner’s wonder, and the wisdom of traveling lightly without losing good sense.',
    upright:
      'Playful, inventive, and refreshingly unattached to rigid scripts. Balanced expression meets uncertainty with humor and readiness to learn, turning fresh chapters into genuine discovery.',
    shadow:
      'When drifting, lightness becomes avoidance of commitment, repeating fresh starts to escape deeper follow-through, or mistaking impulse for freedom. Refusing every map leaves simple logistics unattended.',
    loveTheme:
      'Joy enters easily through curiosity, shared laughter, and releasing heavy perfectionism. Pairing playful spontaneity with a few explicit agreements turns freedom into trustworthy partnership.',
    moneyTheme:
      'Resourcefulness and low-clutter living suit this temperament naturally. Keeping one modest safety buffer and tracking recurring basics prevents carefree seasons from creating avoidable stress.',
    purposeTheme:
      'Exploration, prototyping, accessible humor, fresh educational paths, and unsticking stale rooms fit closely here. True liberty includes choosing where to stay long enough to grow deep roots.',
    reflectionPrompt:
      'Where could beginner’s curiosity lighten a rule you have begun treating as heavier than it truly is?',
    firstAction:
      'Approach one familiar task with a playful fresh experiment today—while keeping one practical promise firmly intact.',
    chakraCue:
      'Notice the spring in posture when curiosity replaces bracing; ground it gently with one steady exhale.',
    quadrant: 'luminance',
    shadowSabotage:
      'When a commitment begins asking for unglamorous maintenance, you suddenly feel claustrophobic, crack a joke to deflect the weight, and daydream about starting fresh somewhere cleaner. Confusing looseness with liberty quietly keeps you circling the same beginner’s loop instead of tasting mastery.',
    moneyUnlocker:
      'Earning steadies the moment you pair your enviable inventiveness with two non-negotiable administrative habits — automated savings and simple weekly tracking of bills and promises. Low fixed overhead protects your creative freedom far better than ignoring spreadsheets ever could.',
    partnerNeeds:
      'You thrive with a partner who brings humor, trusts your honesty without policing your calendar, and keeps shared agreements light, explicit, and few. Feeling uncornered actually makes you eager to choose depth and stay wholeheartedly.',
    childGiftLens:
      'This bright curiosity dances in a playful, spontaneous child who invents silly songs, turns ordinary errands into treasure hunts, and approaches unfamiliar places with open-eyed delight. They learn effortlessly through humor, movement, and hands-on discovery.',
    childCareCue:
      'Keep rules few, vivid, and rock-solid around safety so everyday curiosity has generous room to breathe without constant "careful!" warnings. Turn simple tidy-up or bedtime basics into playful games so follow-through feels light rather than heavy.',
    annualTheme:
      'An Arcana XXII Personal Year invites beginner’s eyes, lighter baggage, and brave creative experiments unburdened by stale expectations. Let playful curiosity open fresh trails while keeping two grounded weekly promises intact beneath your feet.',
    weeklyMicroPractice:
      'In the next 7 days, try one playful beginner’s experiment outside your usual routine while completing one mundane administrative promise ahead of schedule.',
  },
};

export const ARCANA_LIST: ArcanaEntry[] = Array.from(
  { length: 22 },
  (_, index) => ARCANA_DATA[index + 1],
);

export function getArcana(n: number): ArcanaEntry {
  if (!Number.isInteger(n) || n < 1 || n > 22) {
    throw new RangeError(
      `Arcana number must be an integer between 1 and 22 (received ${String(n)}).`,
    );
  }
  return ARCANA_DATA[n as ArcanaNumber];
}
