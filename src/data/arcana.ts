import type { ArcanaEntry, ArcanaNumber } from '../types/matrix';

export const ARCANA_NUMBERING_NOTE =
  'Uses the classic continental Major Arcana sequence common to 22-arcana numerology charts, placing Justice at VIII and Strength at XI. All descriptions are offered as cultural symbolism and prompts for personal reflection rather than predictions or clinical advice.';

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
  },
};

export function getArcana(n: number): ArcanaEntry {
  if (!Number.isInteger(n) || n < 1 || n > 22) {
    throw new RangeError(
      `Arcana number must be an integer between 1 and 22 (received ${String(n)}).`,
    );
  }
  return ARCANA_DATA[n as ArcanaNumber];
}
