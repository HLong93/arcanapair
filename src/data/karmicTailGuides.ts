import type { ArcanaNumber } from '../types/matrix';
import type { AppRoute, KarmicTailGuideCode, KarmicTailGuidePath } from '../lib/routes';

export interface GuidePositionNote {
  readonly slot: 'Inner Number (D2)' | 'Middle Number (D1)' | 'Outer Number (D)';
  readonly roleLabel: string;
  readonly arcanaNumber: ArcanaNumber;
  readonly arcanaLabel: string;
  readonly body: string;
}

export interface GuideFaqItem {
  readonly q: string;
  readonly a: string;
}

export interface GuideCrossLink {
  readonly label: string;
  readonly href: AppRoute;
}

export interface KarmicTailGuideSpec {
  readonly code: KarmicTailGuideCode;
  readonly path: KarmicTailGuidePath;
  readonly title: string;
  readonly metaDescription: string;
  readonly h1: string;
  readonly shortTitle: string;
  readonly hubBadge: string;
  readonly hubSummary: string;
  readonly hubLinkLabel: string;
  readonly eyebrow: string;
  readonly lead: string;
  readonly disclaimer: string;
  readonly primaryCta: { readonly label: string; readonly href: AppRoute };
  readonly secondaryCta: { readonly label: string; readonly href: AppRoute };
  readonly numbers: readonly [ArcanaNumber, ArcanaNumber, ArcanaNumber];
  readonly positions: readonly [GuidePositionNote, GuidePositionNote, GuidePositionNote];
  readonly lookalikeNote?: {
    readonly heading: string;
    readonly compareCode: KarmicTailGuideCode;
    readonly compareHref: KarmicTailGuidePath;
    readonly beforeLink: string;
    readonly afterLink: string;
  };
  readonly workedTrace?: {
    readonly label: string;
    readonly steps: string;
  };
  readonly compatibilityVariantBlock?: {
    readonly heading: string;
    readonly mergedHeading: string;
    readonly mergedBody: string;
    readonly pairExampleLabel: string;
    readonly pairExampleSteps: string;
    readonly soloVariantHeading: string;
    readonly soloVariantBody: string;
  };
  readonly relationships: {
    readonly heading: string;
    readonly frictionLabel: string;
    readonly friction: string;
    readonly helps: string;
    readonly promptForTwo: string;
    readonly ctaPrefix: string;
  };
  readonly career: {
    readonly intro: string;
    readonly habitShift: string;
    readonly footnote: string;
  };
  readonly resetSteps: readonly [string, string, string, string, string];
  readonly tryToday: string;
  readonly faqs: readonly GuideFaqItem[];
  readonly reportBridge: {
    readonly beforeSampleLink: string;
    readonly sampleLinkLabel: string;
    readonly afterSampleLink: string;
  };
  readonly crossLinks: readonly GuideCrossLink[];
}

export const KARMIC_TAIL_GUIDES: Record<KarmicTailGuideCode, KarmicTailGuideSpec> = {
  '9-9-18': {
    code: '9-9-18',
    path: '/karmic-tail/9-9-18/',
    title: '9-9-18 Karmic Tail Meaning & Reflection Guide | ArcanaPair',
    metaDescription:
      'Explore the 9-9-18 karmic tail (Hermit, Hermit, Moon): exact Rule v1.1 math, love and work prompts, and how it differs from 18-9-9. For reflection only.',
    h1: '9-9-18 Karmic Tail: The Lantern in the Mist',
    shortTitle: '9-9-18 Karmic Tail: The Lantern in the Mist',
    hubBadge: '9-9-18 | Solo Triad',
    hubSummary:
      'Doubled Hermit inwardness meets outer Moon ambiguity. Learn how to tell 9-9-18 apart from 18-9-9 and move stalled thoughts into daylight.',
    hubLinkLabel: 'Read the 9-9-18 guide',
    eyebrow: 'Rule v1.1 Solo Triad | Inner 9 - Middle 9 - Outer 18',
    lead: 'In the 9-9-18 karmic tail, doubled Hermit inwardness (9, 9) meets the Moon’s vivid, ambiguous shoreline (18). Rather than dramatizing this code as a warning, ArcanaPair reads it as a grounded reflection prompt: how do you keep deep private thinking connected to plain daylight facts and honest conversation?',
    disclaimer:
      'For reflection only. This guide is cultural numerology for journaling and self-awareness — not evidence of a past life, a clinical assessment, or a forecast.',
    primaryCta: { label: 'Verify your own code in the Karmic Tail calculator', href: '/karmic-tail' },
    secondaryCta: { label: 'Map your full 39-node chart', href: '/' },
    numbers: [9, 9, 18],
    positions: [
      {
        slot: 'Inner Number (D2)',
        roleLabel: 'Private Tendency & Love-Line Entry',
        arcanaNumber: 9,
        arcanaLabel: 'IX The Hermit',
        body: 'D2 is both your innermost habit and the doorway into your Love Line. With 9 here, your default move under stress is to step back, shut the study door, and sort out feelings alone before letting anyone close.',
      },
      {
        slot: 'Middle Number (D1)',
        roleLabel: 'The Friction Point',
        arcanaNumber: 9,
        arcanaLabel: 'IX The Hermit',
        body: 'Repeating 9 in the middle doubles that self-reliance. Instead of asking a clarifying question early, you can run three silent rounds of private analysis until a small ambiguity feels far heavier than it actually is.',
      },
      {
        slot: 'Outer Number (D)',
        roleLabel: 'What Shows Up Outwardly',
        arcanaNumber: 18,
        arcanaLabel: 'XVIII The Moon',
        body: 'Arcana 18 sits on the outside of the triad, coloring how uncertainty lands in daily life. Mixed signals, delayed replies, or half-explained plans trigger vivid mental scenarios. When paired with doubled 9, imagination gets examined in the dark rather than tested in plain light.',
      },
    ],
    lookalikeNote: {
      heading: 'How 9-9-18 Differs from 18-9-9',
      compareCode: '18-9-9',
      compareHref: '/karmic-tail/18-9-9/',
      beforeLink: 'People frequently confuse 9-9-18 with ',
      afterLink:
        '. In 9-9-18, ambiguity sits on the outside (D = 18) and pulls your private Hermit habits (9, 9) into over-analyzing quiet rooms. In 18-9-9, Moon imagination sits inside (D2 = 18) while doubled Hermit reserve (9, 9) keeps unfinished creative work hidden behind a composed exterior.',
    },
    workedTrace: {
      label: 'Worked Rule v1.1 Trace (November 1, 1995)',
      steps:
        'A = 1, B = 11, C = reduce22(1 + 9 + 9 + 5) = 6 -> D = 1 + 11 + 6 = 18 -> E = reduce22(1 + 11 + 6 + 18) = reduce22(36) = 9 -> D2 = reduce22(18 + 9) = 9, D1 = reduce22(18 + 9) = 9 -> 9-9-18',
    },
    relationships: {
      heading: 'Relationships & Compatibility Reflection Prompts',
      frictionLabel: 'Friction to notice',
      friction:
        'When a partner sends a brief text or seems distracted at dinner, doubled 9 retreats into quiet processing while outer 18 writes an entire story about what went wrong. From the outside, your silence can look like coldness even when you simply feel cautious.',
      helps:
        'Name your processing window before stepping away. Saying "I need forty minutes to think clearly, and I will come back to this after dinner" turns silent retreat into visible trust.',
      promptForTwo:
        'When either of us goes quiet after a long day, what one short sentence reassures you that we are still on the same team?',
      ctaPrefix: 'Explore both charts in the',
    },
    career: {
      intro:
        'Because D2 (9) opens your Love and Money bridge (D2 - L - M - K - C2), 9-9-18 often pairs rare research depth, writing craft, or analytical focus with reluctance to put work in front of peers until every edge feels unassailable. Ambiguous briefs or unstated pricing expectations drain far more energy than hard tasks do.',
      habitShift:
        'Replace vague assumptions with one written checkpoint. Ask a client or colleague two plain scope questions by email before spending an extra evening polishing the wrong draft.',
      footnote: 'For reflection only — not career counseling or financial guidance.',
    },
    resetSteps: [
      'Spot the late-evening hour when thoughtful reflection quietly turns into rehearsing worst-case scenarios.',
      'Interrupt the mental loop physically — rinse your wrists with cool water, step outside for five minutes, or open a paper notebook.',
      'Draw two short columns: observed facts on the left, assumptions your mind added on the right.',
      'Bring one plain, low-drama question into morning conversation instead of decoding silence alone.',
      'Keep one steady daytime anchor — a weekly walk, craft class, or call with a grounded friend — so solitude stays refreshing rather than foggy.',
    ],
    tryToday:
      'Write down what you know and what you imagine about one open question before answering a single message.',
    faqs: [
      {
        q: 'Is 9-9-18 called "magical knowledge" or "past-life loneliness" on social media?',
        a: 'Popular blogs give 9-9-18 dramatic labels like "Magical Knowledge" or "Sacrifice." ArcanaPair strips away past-life claims and reads 9-9-18 strictly as a reflection lens on solitude, imagination, and fact-checking ambiguous moments.',
      },
      {
        q: 'Why do I keep getting 18-9-9 on one chart and 9-9-18 on another?',
        a: 'Some sites list the karmic tail from outer to inner (D - D1 - D2) while Rule v1.1 lists it from inner to outer (D2 - D1 - D). Check which node is your bottom outer vertex D: if D = 18, your Rule v1.1 code is 9-9-18; if D = 9, your code is 18-9-9.',
      },
      {
        q: 'Does 9-9-18 mean I am meant to be alone in relationships?',
        a: 'No. A karmic tail never decides relationship outcomes. It simply highlights a useful habit check: letting a partner know when quiet time is restorative rather than a silent shutdown.',
      },
    ],
    reportBridge: {
      beforeSampleLink:
        'Want to trace how your 9-9-18 tail connects to your Love Line, Money Channel, Ancestral Triads, and 2026 / 2027 Personal Year? ',
      sampleLinkLabel: 'Preview the sample report',
      afterSampleLink:
        ' for free. Optional one-time reports: $9.99 Personal, $19.99 Couples, $29.99 Family — no subscription, 7-day refund policy.',
    },
    crossLinks: [
      { label: 'Karmic Tail Calculator', href: '/karmic-tail' },
      { label: 'Destiny Matrix Calculator', href: '/' },
      { label: 'Compare 18-9-9', href: '/karmic-tail/18-9-9/' },
      { label: 'Explore 18-6-6', href: '/karmic-tail/18-6-6/' },
      { label: 'IX The Hermit', href: '/arcana/9' },
      { label: 'XVIII The Moon', href: '/arcana/18' },
    ],
  },

  '18-9-9': {
    code: '18-9-9',
    path: '/karmic-tail/18-9-9/',
    title: '18-9-9 Karmic Tail Meaning: Moon & Dual Hermit | ArcanaPair',
    metaDescription:
      'Read the 18-9-9 karmic tail (Moon, Hermit, Hermit): Rule v1.1 math, love and career prompts, and how it differs from 9-9-18. For reflection only.',
    h1: '18-9-9 Karmic Tail: The Night Lamp',
    shortTitle: '18-9-9 Karmic Tail: The Night Lamp',
    hubBadge: '18-9-9 | Solo Triad',
    hubSummary:
      'Inner Moon imagination carried behind doubled Hermit reserve. Practical prompts for sharing drafts before midnight overthinking takes over.',
    hubLinkLabel: 'Read the 18-9-9 guide',
    eyebrow: 'Rule v1.1 Solo Triad | Inner 18 - Middle 9 - Outer 9',
    lead: 'In the 18-9-9 karmic tail, vivid Moon imagination sits at the inner root (18) while doubled Hermit composure (9, 9) faces outward. People with this pattern often carry rich inner ideas, private sketches, or nuanced feelings that rarely leave the desk until they feel completely bulletproof.',
    disclaimer:
      'For reflection only. ArcanaPair offers cultural numerology prompts for personal clarity — never past-life verdicts, clinical advice, or destiny forecasts.',
    primaryCta: { label: 'Check your own numbers in the Karmic Tail calculator', href: '/karmic-tail' },
    secondaryCta: { label: 'Cast your full 39-node chart', href: '/' },
    numbers: [18, 9, 9],
    positions: [
      {
        slot: 'Inner Number (D2)',
        roleLabel: 'Private Tendency & Love-Line Entry',
        arcanaNumber: 18,
        arcanaLabel: 'XVIII The Moon',
        body: 'With 18 opening your inner root and Love Line, emotional intuition, metaphor, and subtle atmosphere run strong underneath the surface. You sense shifts in mood fast and process experiences through vivid imagery.',
      },
      {
        slot: 'Middle Number (D1)',
        roleLabel: 'The Friction Point',
        arcanaNumber: 9,
        arcanaLabel: 'IX The Hermit',
        body: 'The Hermit in the middle acts as a strict editor. Before an instinct or draft reaches daylight, D1 asks whether anyone will really understand it — often nudging you to tuck half-finished thoughts back in the drawer.',
      },
      {
        slot: 'Outer Number (D)',
        roleLabel: 'What Shows Up Outwardly',
        arcanaNumber: 9,
        arcanaLabel: 'IX The Hermit',
        body: 'Because 9 also anchors your outer vertex D, other people tend to read you as calm, self-contained, and hard to ruffle — even on nights when your inner Moon (18) is wide awake rehearsing unspoken doubts.',
      },
    ],
    lookalikeNote: {
      heading: 'Why 18-9-9 Differs from 9-9-18',
      compareCode: '9-9-18',
      compareHref: '/karmic-tail/9-9-18/',
      beforeLink: 'Compare this with ',
      afterLink:
        '. In 18-9-9, your core challenge is bringing a rich inner world out from behind doubled Hermit privacy (9, 9) into ordinary daylight. In 9-9-18, outer Moon ambiguity (18) pulls an already private mind into circling unanswered questions.',
    },
    workedTrace: {
      label: 'Worked Rule v1.1 Trace (December 27, 1995)',
      steps:
        'A = reduce22(27) = 9, B = 12, C = reduce22(1 + 9 + 9 + 5) = 6 -> D = reduce22(9 + 12 + 6) = 9 -> E = reduce22(9 + 12 + 6 + 9) = 9 -> D2 = 9 + 9 = 18, D1 = reduce22(9 + 18) = 9 -> 18-9-9',
    },
    relationships: {
      heading: 'Relationships & Compatibility Reflection Prompts',
      frictionLabel: 'Friction to notice',
      friction:
        'You feel deeply, yet your doubled Hermit surface (9, 9) makes it look like you need very little reassurance. Loved ones can mistake polished composure for low emotional stakes, while you privately wish they had noticed what you never voiced.',
      helps:
        'Share one unfinished thought before you have solved it completely. Let a partner meet the human draft, not only the edited conclusion.',
      promptForTwo:
        'What is one ordinary thing I could share while it is still half-formed so you feel invited into my week instead of briefed afterward?',
      ctaPrefix: 'Check partner dynamics in the',
    },
    career: {
      intro:
        'Deep independent craft — writing, design, technical research, photography, editing, or quiet advisory work — comes naturally. The bottleneck is visibility: leaving strong work unpublished because it feels 85% ready, or postponing mundane administrative messages until they loom like mountains.',
      habitShift:
        'Ship one small note, proposal, or sketch before noon each week while daylight energy is fresh, and pair deep solo sessions with one trusted peer review.',
      footnote: 'For reflection only — not career or financial guidance.',
    },
    resetSteps: [
      'Catch the reflex that slides a tender message or creative draft back into a private folder before anyone sees it.',
      'Question the midnight assumption that nobody will grasp the nuance; real understanding starts in plain conversation, not solo rehearsal.',
      'Trim the thought down to three ordinary sentences, as if explaining it to a trusted friend over coffee.',
      'Complete one postponed practical call or email before noon so outer momentum breaks inward inertia.',
      'Schedule one recurring weekly check-in with a grounded peer so your quiet craft stays connected to real feedback.',
    ],
    tryToday:
      'End a quiet writing or thinking session with one direct question you will actually ask someone tomorrow.',
    faqs: [
      {
        q: 'Why do some sites call 18-9-9 "The Wizard" or "Hidden Knowledge"?',
        a: 'Traditional online summaries pair 18 (imagination) and 9 (solitary study) with folklore titles like "The Wizard." In ArcanaPair’s grounded reading, 18-9-9 simply mirrors the habit of holding deep insights privately until you feel safe sharing them.',
      },
      {
        q: 'Does having two 9s in 18-9-9 mean I dislike people?',
        a: 'Not at all. Doubled 9 points to restorative focus and depth over noise. Many people with 18-9-9 value warm one-on-one friendships deeply once they drop the pressure to perform in crowds.',
      },
      {
        q: 'How does 18-9-9 affect my Love Line in Rule v1.1?',
        a: 'Because your inner tail node D2 (18) is also the first node of the Love Line, emotional clarity in close relationships starts with naming impressions gently as questions rather than sitting with them in private.',
      },
    ],
    reportBridge: {
      beforeSampleLink:
        'Inspect how 18-9-9 weaves into your full 39-node chart, 64-point age timeline, and 2026 / 2027 Personal Year. ',
      sampleLinkLabel: 'Read the sample report',
      afterSampleLink:
        ' free first. Optional one-time editions: $9.99 Personal, $19.99 Couples, $29.99 Family — never auto-renews, 7-day refund policy.',
    },
    crossLinks: [
      { label: 'Karmic Tail Calculator', href: '/karmic-tail' },
      { label: 'Destiny Matrix Calculator', href: '/' },
      { label: 'Compare 9-9-18', href: '/karmic-tail/9-9-18/' },
      { label: 'Explore 18-6-6', href: '/karmic-tail/18-6-6/' },
      { label: 'XVIII The Moon', href: '/arcana/18' },
      { label: 'IX The Hermit', href: '/arcana/9' },
    ],
  },

  '18-6-6': {
    code: '18-6-6',
    path: '/karmic-tail/18-6-6/',
    title: '18-6-6 Karmic Tail Meaning: Moon & Dual Lovers | ArcanaPair',
    metaDescription:
      'Decode the 18-6-6 karmic tail (Moon, Lovers, Lovers): Rule v1.1 calculation, grounded love and work prompts, and a 5-step reset. For reflection only.',
    h1: '18-6-6 Karmic Tail: The Double Mirror of Affection',
    shortTitle: '18-6-6 Karmic Tail: The Double Mirror of Affection',
    hubBadge: '18-6-6 | Solo Triad',
    hubSummary:
      'Inner Moon longing paired with doubled Lovers focus on belonging. Grounded prompts for asking clearly instead of testing tone.',
    hubLinkLabel: 'Read the 18-6-6 guide',
    eyebrow: 'Rule v1.1 Solo Triad | Inner 18 - Middle 6 - Outer 6',
    lead: 'In the 18-6-6 karmic tail, the Moon’s emotional imagination (18) stands behind doubled Lovers focus on belonging, taste, and choice (6, 6). Stripped of online myths about "love spells," 18-6-6 is a clear reflection lens on idealization, reassurance, and loving real imperfect routines over polished daydreams.',
    disclaimer:
      'For reflection only. This reading is a symbolic exercise for personal reflection and conversation — never a relationship verdict, psychological assessment, or forecast.',
    primaryCta: { label: 'Verify your code in the Karmic Tail calculator', href: '/karmic-tail' },
    secondaryCta: { label: 'Compare two dates in Compatibility', href: '/compatibility' },
    numbers: [18, 6, 6],
    positions: [
      {
        slot: 'Inner Number (D2)',
        roleLabel: 'Private Tendency & Love-Line Entry',
        arcanaNumber: 18,
        arcanaLabel: 'XVIII The Moon',
        body: 'Arcana 18 at the base of the Love Line heightens sensitivity to tone, atmosphere, and subtle shifts in attention. Small hesitations can echo much louder inside your imagination than the other person intended.',
      },
      {
        slot: 'Middle Number (D1)',
        roleLabel: 'The Friction Point',
        arcanaNumber: 6,
        arcanaLabel: 'VI The Lovers',
        body: 'Arcana 6 in the middle spotlight centers on choice and mutual belonging. Tension arises when you compare an ordinary Tuesday against an idealized script, or hesitate to speak your real preference in hopes of staying universally agreeable.',
      },
      {
        slot: 'Outer Number (D)',
        roleLabel: 'What Shows Up Outwardly',
        arcanaNumber: 6,
        arcanaLabel: 'VI The Lovers',
        body: 'Doubling 6 on the outside gives warmth, charm, and strong aesthetic awareness. Others see grace and attentiveness — sometimes without realizing how much silent reassurance you are scanning the room to find.',
      },
    ],
    workedTrace: {
      label: 'Worked Rule v1.1 Trace (December 15, 1995)',
      steps:
        'A = 15, B = 12, C = reduce22(1 + 9 + 9 + 5) = 6 -> D = reduce22(15 + 12 + 6) = 6 -> E = reduce22(15 + 12 + 6 + 6) = 12 -> D2 = 6 + 12 = 18, D1 = reduce22(6 + 18) = 6 -> 18-6-6',
    },
    relationships: {
      heading: 'Relationships & Compatibility Reflection Prompts',
      frictionLabel: 'Friction to notice',
      friction:
        'When affection feels slightly muted — a tired evening, a missed compliment, an unglamorous errand — 18-6-6 can slide into silent testing: pulling back slightly to see whether the other person chases, or re-reading a short message to gauge warmth.',
      helps:
        'Trade subtle tests for plain, warm requests. Asking "I had a rough afternoon — could we take twenty quiet minutes together tonight?" clears the fog in ten seconds flat.',
      promptForTwo:
        'What small, ordinary gesture tells you most clearly that I am choosing you — even on a busy, unpolished weeknight?',
      ctaPrefix: 'Cast a merged chart in the',
    },
    career: {
      intro:
        'Aesthetic judgment, hospitality, curation, design, brand voice, and collaborative roles often feel intuitive. The trap is chasing broad approval across too many options — delaying a clean career or project choice because picking one path means closing another, or underpricing work to keep clients pleased.',
      habitShift:
        'Commit cleanly to one clear creative lane for ninety days, state your scope and rate calmly upfront, and measure success by honest usefulness rather than universal applause.',
      footnote: 'For reflection only — not career or financial guidance.',
    },
    resetSteps: [
      'Notice the exact moment an ordinary dip in tone makes you mentally measure reality against an idealized script.',
      'Pause before running an indirect loyalty test; wanting reassurance is completely ordinary and deserves plain words.',
      'Ask directly for one warm, specific piece of clarity instead of decoding brief pauses as hidden verdicts.',
      'Name two unglamorous, real things you genuinely appreciate about the person or routine right in front of you today.',
      'Keep one modest weekly ritual of ordinary affection that deepens across imperfect weeks.',
    ],
    tryToday: 'Ask what care looks like instead of guessing — then share one specific appreciation aloud.',
    faqs: [
      {
        q: 'Internet guides call 18-6-6 "Love Magic" — is there anything ominous about this code?',
        a: 'No. "Love Magic" is a sensationalized nickname recycled across social media posts. Read practically, 18-6-6 simply reflects deep longing for harmony and beauty paired with heightened sensitivity to mixed signals — completely human habits you can work with in daylight.',
      },
      {
        q: 'Why does Arcana 6 appear twice in 18-6-6?',
        a: 'Under Rule v1.1, whenever outer vertex D = 6 and core center E = 12, D2 equals 6 + 12 = 18 and middle D1 equals reduce22(6 + 18) = 6. The doubled 6 puts everyday choice and relational reciprocity right at the center of the triad.',
      },
      {
        q: 'What should couples look at if one partner has 18-6-6?',
        a: 'Look at your merged Shared Center and how each of you asks for reassurance during busy weeks. Our free Couples Compatibility calculator maps both charts locally in your browser without storing birth dates.',
      },
    ],
    reportBridge: {
      beforeSampleLink: 'Exploring 18-6-6 solo or with a partner? ',
      sampleLinkLabel: 'Inspect our unedited sample monograph',
      afterSampleLink:
        ' before paying a cent. Optional one-time reports: $9.99 Personal, $19.99 Couples (both solo folios plus 5 synastry chapters and repair scripts), $29.99 Family — no subscription, 7-day refund policy.',
    },
    crossLinks: [
      { label: 'Karmic Tail Calculator', href: '/karmic-tail' },
      { label: 'Couples Compatibility', href: '/compatibility' },
      { label: 'Compare 6-17-11', href: '/karmic-tail/6-17-11/' },
      { label: 'Compare 18-9-9', href: '/karmic-tail/18-9-9/' },
      { label: 'XVIII The Moon', href: '/arcana/18' },
      { label: 'VI The Lovers', href: '/arcana/6' },
    ],
  },

  '9-21-12': {
    code: '9-21-12',
    path: '/karmic-tail/9-21-12/',
    title: '9-21-12 Karmic Tail & Compatibility Meaning | ArcanaPair',
    metaDescription:
      'Why 9-21-12 (Hermit, World, Hanged One) appears in couples compatibility charts vs solo 18-3-12, plus love, career and pair prompts. Reflection only.',
    h1: '9-21-12 Karmic Tail: The Unsent Horizon',
    shortTitle: '9-21-12 Karmic Tail: The Unsent Horizon',
    hubBadge: '9-21-12 | Compatibility & Variant',
    hubSummary:
      'Why 9-21-12 shows up in couples compatibility matrices and pairwise-reduced calculators (vs. Rule v1.1 18-3-12), with full pair prompts.',
    hubLinkLabel: 'Read the 9-21-12 guide',
    eyebrow: 'Compatibility Triad & Calculation Variant | Inner 9 - Middle 21 - Outer 12',
    lead: 'If you searched for 9-21-12 karmic tail or 9-21-12 compatibility, here is the clear math most sites skip: under ArcanaPair Rule v1.1, 9-21-12 arises naturally in merged Couples Compatibility charts — and appears in solo charts only on external calculators that pre-reduce vertex pairs before summing center E. Symbolically, it bridges Hermit privacy (9), World horizons (21), and Hanged One self-postponement (12).',
    disclaimer:
      'For reflection only. This guide is cultural numerology for reflection and couple dialogue — never a relationship score, clinical evaluation, or forecast.',
    primaryCta: { label: 'Check your merged chart in Couples Compatibility', href: '/compatibility' },
    secondaryCta: { label: 'Verify your solo code in the Karmic Tail calculator', href: '/karmic-tail' },
    numbers: [9, 21, 12],
    compatibilityVariantBlock: {
      heading: 'Why 9-21-12 Appears in Compatibility Charts (and Differs from Solo 18-3-12)',
      mergedHeading: 'In Merged Couples Compatibility Charts (ArcanaPair Rule v1.1)',
      mergedBody:
        'When two charts merge, each outer vertex (A, B, C, D) is added independently across Partner A and Partner B. That allows merged D = 12 to pair with merged Core Center E = 15, yielding D2 = reduce22(12 + 15) = 9 and D1 = 12 + 9 = 21 -> 9-21-12.',
      pairExampleLabel: 'Verified Pair Example',
      pairExampleSteps:
        'Partner A (August 7, 1988: A=7, B=8, C=8, D=5) + Partner B (December 13, 1989: A=13, B=12, C=9, D=7) -> Merged outer vertices A=20, B=20, C=17, D=12 -> Merged Center E = reduce22(69) = 15 -> D2 = reduce22(12 + 15) = 9, D1 = 12 + 9 = 21, D = 12 -> 9-21-12',
      soloVariantHeading: 'Why Another Solo Calculator Showed You 9-21-12 (vs. Rule v1.1 18-3-12)',
      soloVariantBody:
        'For single birth dates (1900-2100) with outer D = 12, the unreduced sum A + B + C + D never exceeds 68, so single-pass Rule v1.1 always yields Core Center E = 6 and solo karmic tail 18-3-12 (The Tide and the Garden). External calculators that pre-reduce pairs (reduce22(A + B) + reduce22(C + D)) before summing E — for instance on July 22, 1981 (A=22, B=7, C=19, D=12, giving reduce22(29) + reduce22(31) = 11 + 4 = 15) — obtain E = 15 and display 9-21-12. Both 6 and 15 share the same mod-9 root. Read both calmly and keep whichever prompts feel genuinely useful.',
    },
    positions: [
      {
        slot: 'Inner Number (D2)',
        roleLabel: 'Private Tendency & Love-Line Entry',
        arcanaNumber: 9,
        arcanaLabel: 'IX The Hermit',
        body: 'Arcana 9 at the inner root prizes quiet independence and thoughtful processing. In a pair, one or both partners may protect personal space carefully — sometimes holding back ambitious dreams until they feel fully tested.',
      },
      {
        slot: 'Middle Number (D1)',
        roleLabel: 'The Friction Point',
        arcanaNumber: 21,
        arcanaLabel: 'XXI The World',
        body: 'Arcana 21 brings wide horizons: big chapters, travel, cross-cultural plans, or completing a long project cleanly. Tension shows up when big shared possibilities stay stuck at 90% because neither person wants to disrupt everyday calm.',
      },
      {
        slot: 'Outer Number (D)',
        roleLabel: 'What Shows Up Outwardly',
        arcanaNumber: 12,
        arcanaLabel: 'XII The Hanged One',
        body: 'Arcana 12 on the outside reflects patience, unusual vantage points, and — when stretched thin — silently postponing your own wants to keep everyone else comfortable.',
      },
    ],
    relationships: {
      heading: 'Relationships & Compatibility Reflection Prompts (9-21-12 Focus)',
      frictionLabel: 'Friction in 9-21-12 compatibility',
      friction:
        'One partner quietly adjusts their calendar, budget, or long-term goal to keep the peace (12), pulls inward to process the unspoken disappointment (9), and gradually feels boxed out of the bigger life both of you once talked about (21). Nobody meant to create a stalemate — polite self-postponement built it bit by bit.',
      helps:
        'Put big plans and personal limits on the same sheet of paper. When declining a small obligation stays completely safe, neither partner has to disappear to protect their horizon.',
      promptForTwo:
        'Which big hope for the next two years have you quietly shelved so you would not inconvenience me — and what small first step could we test together this month?',
      ctaPrefix: 'Generate your merged chart in the',
    },
    career: {
      intro:
        'High empathy and broad systems thinking (21 + 12) paired with deep solo craft (9) suit cross-disciplinary projects, writing, teaching, and behind-the-scenes problem solving. The friction point is unpaid over-giving: taking on extra invisible work out of loyalty (12) while your own capstone project (21) sits unfinished in a quiet drawer (9).',
      habitShift:
        'Define scope cleanly before saying yes, say one polite unqualified "no" to a non-essential favor this week, and spend two protected hours closing the final 10% of a stalled personal milestone.',
      footnote: 'For reflection only — not career or financial guidance.',
    },
    resetSteps: [
      'Spot the moment you agree to carry an extra obligation out of guilt while quietly shelving a plan that actually excites you.',
      'Pause before withdrawing into Hermit silence; check whether the real issue is an unstated boundary rather than lack of care.',
      'Name one honest limit cleanly — time, budget, or bandwidth — without inventing an elaborate excuse.',
      'Pick one meaningful horizon (a trip, skill, or shared project) and break its next step into a thirty-minute task on this week’s calendar.',
      'Revisit shared workload and long-term plans once a month so mutual care expands both partners’ worlds instead of shrinking them.',
    ],
    tryToday:
      'Decline one low-priority request courteously in a single sentence, then spend that reclaimed hour finishing one lingering personal step.',
    faqs: [
      {
        q: 'Why isn’t 9-21-12 in ArcanaPair’s 26 solo karmic tail list?',
        a: 'Under single-pass Rule v1.1 (E = reduce22(A + B + C + D)), all valid calendar dates from 1900 through 2100 generate exactly 26 solo karmic tails, and dates with D = 12 yield 18-3-12. In ArcanaPair, 9-21-12 is a real merged Couples Compatibility triad, and we document the pairwise solo variant transparently so you can compare both without guesswork.',
      },
      {
        q: 'Social posts call 9-21-12 "Overturned World" or "Suppressed Soul" — is 9-21-12 bad luck for couples?',
        a: 'No. Those dramatic nicknames do not reflect ArcanaPair’s approach. In a compatibility chart, 9-21-12 is simply a prompt to balance quiet solo recharge (9), mutual fairness without quiet martyrdom (12), and shared big-picture curiosity (21).',
      },
      {
        q: 'Should I read 9-21-12 or 18-3-12 if another site gave me 9-21-12 for my solo birthday?',
        a: 'Check how the other calculator summed center E. Under ArcanaPair Rule v1.1, your single-date calculation stays consistent across all 39 nodes (18-3-12). Since both readings are for reflection only, keep whichever questions spark the clearest practical action for you today.',
      },
      {
        q: 'How can my partner and I check if our compatibility chart has 9-21-12 without sharing raw birth dates?',
        a: 'Use ArcanaPair’s wax-sealed partner invite inside the Couples Compatibility calculator. The #invite= fragment shares only four derived integers (A, B, C, D) locally in your browser, never your raw birth date.',
      },
    ],
    reportBridge: {
      beforeSampleLink: 'Checking 9-21-12 for your relationship? ',
      sampleLinkLabel: 'Preview the unedited Couples Monograph',
      afterSampleLink:
        ' for free before deciding. Optional one-time reports: $9.99 Personal, $19.99 Couples (both solo folios plus merged compatibility chart, 5 synastry chapters, and verbatim repair scripts), $29.99 Family — no subscription, 7-day refund policy.',
    },
    crossLinks: [
      { label: 'Couples Compatibility', href: '/compatibility' },
      { label: 'Karmic Tail Calculator', href: '/karmic-tail' },
      { label: 'Rule v1.1 Methodology', href: '/methodology' },
      { label: 'Compare 9-9-18', href: '/karmic-tail/9-9-18/' },
      { label: 'IX The Hermit', href: '/arcana/9' },
      { label: 'XXI The World', href: '/arcana/21' },
      { label: 'XII The Hanged One', href: '/arcana/12' },
    ],
  },

  '15-20-5': {
    code: '15-20-5',
    path: '/karmic-tail/15-20-5/',
    title: '15-20-5 Karmic Tail Meaning: The Family Mirror | ArcanaPair',
    metaDescription:
      'Understand the 15-20-5 karmic tail (Devil, Judgement, Hierophant): Rule v1.1 math, family, love and career prompts, and a 5-step reset. Reflection only.',
    h1: '15-20-5 Karmic Tail: The Family Mirror',
    shortTitle: '15-20-5 Karmic Tail: The Family Mirror',
    hubBadge: '15-20-5 | Solo Triad',
    hubSummary:
      'Devil candor meets Judgement lineage awareness and Hierophant tradition. Separate chosen adult standards from old household scripts.',
    hubLinkLabel: 'Read the 15-20-5 guide',
    eyebrow: 'Rule v1.1 Solo Triad | Inner 15 - Middle 20 - Outer 5',
    lead: 'In the 15-20-5 karmic tail, candid Devil self-awareness (15), Judgement’s generational bell (20), and the Hierophant’s inherited order (5) meet at one table. Far from labeling anyone a "family rebel," this triad invites a calm adult audit: which family values do you still choose freely, and which stale arguments can you retire without trying to convert anyone else?',
    disclaimer:
      'For reflection only. This guide offers cultural numerology prompts for self-reflection — not clinical family counseling, a diagnosis, or a forecast.',
    primaryCta: { label: 'Verify your triad in the Karmic Tail calculator', href: '/karmic-tail' },
    secondaryCta: { label: 'Inspect your Ancestral Triads in the full calculator', href: '/' },
    numbers: [15, 20, 5],
    positions: [
      {
        slot: 'Inner Number (D2)',
        roleLabel: 'Private Tendency & Love-Line Entry',
        arcanaNumber: 15,
        arcanaLabel: 'XV The Devil',
        body: 'Arcana 15 at the inner root spots unspoken motives, subtle control, and hypocrisy in seconds. In close relationships, this sharp radar becomes a real asset once turned inward with humor rather than used to keep armor up.',
      },
      {
        slot: 'Middle Number (D1)',
        roleLabel: 'The Friction Point',
        arcanaNumber: 20,
        arcanaLabel: 'XX Judgement',
        body: 'Arcana 20 brings lineage and family history into sharp focus. Friction flares hottest when a present disagreement feels like a replay of an old household debate over loyalty, approval, or "the right way to live."',
      },
      {
        slot: 'Outer Number (D)',
        roleLabel: 'What Shows Up Outwardly',
        arcanaNumber: 5,
        arcanaLabel: 'V The Hierophant',
        body: 'Arcana 5 on the outside values coherent principles, learning, and clear standards. Under strain, both sides dig into competing rulebooks — mistaking winning an argument over principles for actual peace.',
      },
    ],
    workedTrace: {
      label: 'Worked Rule v1.1 Trace (December 23, 1995)',
      steps:
        'A = reduce22(23) = 5, B = 12, C = reduce22(1 + 9 + 9 + 5) = 6 -> D = reduce22(5 + 12 + 6) = 5 -> E = reduce22(5 + 12 + 6 + 5) = 10 -> D2 = 5 + 10 = 15, D1 = 5 + 15 = 20 -> 15-20-5',
    },
    relationships: {
      heading: 'Relationships & Compatibility Reflection Prompts',
      frictionLabel: 'Friction to notice',
      friction:
        'A minor disagreement with a partner — how holidays are spent, how money is discussed, or how chores are divided — suddenly carries the emotional volume of a twenty-year family debate. You may catch yourself either lecturing from a rigid rulebook (5) or pushing back sharply just to prove nobody controls you (15).',
      helps:
        'Pause and separate the person in your kitchen today from the household script you grew up with. Naming that echo aloud cools tension immediately.',
      promptForTwo:
        'Which unspoken rule from the home you grew up in do you genuinely want us to keep — and which one are we both ready to rewrite on our own terms?',
      ctaPrefix: 'Compare two backgrounds in the',
    },
    career: {
      intro:
        'Sharp commercial candor (15), institutional awareness (20), and clear teaching or standards (5) make people with 15-20-5 strong editors, negotiators, mentors, and independent builders. The friction loop appears around authority and inherited career scripts — either staying inside a respectable track you outgrew out of duty (5), or resisting solid structure just because it feels like someone else’s rule (15).',
      habitShift:
        'Write your own plain working principles on one page — pricing ethics, hours, and standards — so your career choices answer to adult clarity rather than compliance or rebellion.',
      footnote: 'For reflection only — not career or financial guidance.',
    },
    resetSteps: [
      'Recognize the immediate flash of heat when a relative or partner touches an old household nerve.',
      'Drop the urge to win the debate or convert their worldview; winning an ancestral argument rarely brings relief.',
      'Ask privately which trait in the mirror also sits inside your own habits — meeting it with wry honesty rather than shame.',
      'Answer the actual person standing in front of you today with one calm, respectful adult boundary.',
      'Name one genuine strength carried down your lineage while letting outgrown family expectations retire quietly.',
    ],
    tryToday:
      'Ask which inherited expectation you still choose freely — and write one plain sentence replacing one you have outgrown.',
    faqs: [
      {
        q: 'Why do many Destiny Matrix posts call 15-20-5 "The Rebel"?',
        a: 'Traditional summaries highlight friction between strong will (15) and family tradition (20, 5), nicknaming it "The Rebel." ArcanaPair reads 15-20-5 more constructively as "The Family Mirror" — building steady adult boundaries without needing drama or estrangement.',
      },
      {
        q: 'Does 15-20-5 mean family conflict is unavoidable?',
        a: 'No. Symbolic charts never lock in conflict. Many readers find that simply dropping the need to get universal family approval removes 80% of the tension right away.',
      },
      {
        q: 'How does 15-20-5 interact with the Ancestral Triads in my full chart?',
        a: 'Because 20 and 5 highlight lineage and tradition, comparing your 15-20-5 bottom triad with your four Ancestral Triads (F, G, H, I anchored to S under Rule v1.1) offers concrete reflection angles on inherited work and care habits.',
      },
    ],
    reportBridge: {
      beforeSampleLink:
        'Trace 15-20-5 alongside all four Ancestral Triads (F1-I2), your Money Channel, and 2026 / 2027 Personal Year. ',
      sampleLinkLabel: 'Inspect the free sample report',
      afterSampleLink:
        ' first. Optional one-time reports: $9.99 Personal, $19.99 Couples, $29.99 Family (covers up to 5 saved family charts) — no subscription, 7-day refund policy.',
    },
    crossLinks: [
      { label: 'Karmic Tail Calculator', href: '/karmic-tail' },
      { label: 'Destiny Matrix Calculator', href: '/' },
      { label: 'Compare 6-17-11', href: '/karmic-tail/6-17-11/' },
      { label: 'Compare 18-6-6', href: '/karmic-tail/18-6-6/' },
      { label: 'XV The Devil', href: '/arcana/15' },
      { label: 'XX Judgement', href: '/arcana/20' },
      { label: 'V The Hierophant', href: '/arcana/5' },
    ],
  },

  '6-17-11': {
    code: '6-17-11',
    path: '/karmic-tail/6-17-11/',
    title: '6-17-11 Karmic Tail Meaning & 5-Step Reset | ArcanaPair',
    metaDescription:
      'Decode the 6-17-11 karmic tail (Lovers, Star, Strength): Rule v1.1 derivation, visibility, love and career pacing prompts, and FAQ. For reflection only.',
    h1: '6-17-11 Karmic Tail: The Crafted Spotlight',
    shortTitle: '6-17-11 Karmic Tail: The Crafted Spotlight',
    hubBadge: '6-17-11 | Solo Triad',
    hubSummary:
      'Lovers aesthetic devotion meeting Star visibility and Strength stamina. Build honest pacing so demanding creative work stays sustainable.',
    hubLinkLabel: 'Read the 6-17-11 guide',
    eyebrow: 'Rule v1.1 Solo Triad | Inner 6 - Middle 17 - Outer 11',
    lead: 'In the 6-17-11 karmic tail, the Lovers’ devotion to beauty and connection (6) meets the Star’s open visibility (17) and Strength’s sustained stamina (11). Online posts often reduce this code to "wasted talent," but read practically it asks a sharper question: how do you build steady, visible craft without hiding exhaustion behind an effortless facade?',
    disclaimer:
      'For reflection only. This guide is cultural numerology for self-reflection — not a clinical evaluation, medical advice, or destiny forecast.',
    primaryCta: { label: 'Verify your triad in the Karmic Tail calculator', href: '/karmic-tail' },
    secondaryCta: { label: 'Explore your full 39-node chart', href: '/' },
    numbers: [6, 17, 11],
    positions: [
      {
        slot: 'Inner Number (D2)',
        roleLabel: 'Private Tendency & Love-Line Entry',
        arcanaNumber: 6,
        arcanaLabel: 'VI The Lovers',
        body: 'Arcana 6 at the inner root wants both work and love to feel genuinely chosen, warm, and well-crafted. When depleted, that desire for harmony can tilt into saying yes too quickly so nobody leaves disappointed.',
      },
      {
        slot: 'Middle Number (D1)',
        roleLabel: 'The Friction Point',
        arcanaNumber: 17,
        arcanaLabel: 'XVII The Star',
        body: 'Arcana 17 in the middle governs honest visibility and creative standards. Friction appears when high taste turns into stage fright — polishing in secret until work feels spotless, or feeling quietly unrecognized when real dedication goes unnoticed.',
      },
      {
        slot: 'Outer Number (D)',
        roleLabel: 'What Shows Up Outwardly',
        arcanaNumber: 11,
        arcanaLabel: 'XI Strength',
        body: 'Under continental numbering (XI Strength), Arcana 11 brings notable energy and composure on the outside. Because you carry heavy loads without complaining, peers and partners often assume you have endless fuel left.',
      },
    ],
    workedTrace: {
      label: 'Worked Rule v1.1 Trace (December 20, 1995)',
      steps:
        'A = 20, B = 12, C = reduce22(1 + 9 + 9 + 5) = 6 -> D = reduce22(20 + 12 + 6) = 11 -> E = reduce22(20 + 12 + 6 + 11) = 13 -> D2 = reduce22(11 + 13) = 6, D1 = 11 + 6 = 17 -> 6-17-11',
    },
    relationships: {
      heading: 'Relationships & Compatibility Reflection Prompts',
      frictionLabel: 'Friction to notice',
      friction:
        'You work hard to keep shared life warm, polished, and steady (6 + 11), hiding how stretched you feel until fatigue spills out abruptly. Partners can end up admiring your composure from the sidelines instead of sharing the real middle of the week with you.',
      helps:
        'Let trusted people see the unpolished middle before you hit empty. Saying "I am at half capacity tonight — can we keep dinner simple?" invites genuine partnership.',
      promptForTwo:
        'Where am I trying to make things look effortless when you would honestly rather split the workload with me?',
      ctaPrefix: 'Compare daily pacing in the',
    },
    career: {
      intro:
        'Creative direction, design, teaching, writing, client craft, and visible leadership suit this combination well. The burnout loop is twofold: either over-delivering ornamental details nobody requested (6 + 11) or holding back strong work until it feels iconic (17).',
      habitShift:
        'Cut one ornamental extra by 30% while keeping the real core sharp, share a clear draft earlier, and schedule one visible recovery evening right after every demanding push.',
      footnote: 'For reflection only — not career or financial guidance.',
    },
    resetSteps: [
      'Spot the prideful reflex that insists on making heavy effort look completely effortless even when your shoulders are tight.',
      'Check your actual energy reserve before volunteering for one more polished detail nobody asked you to carry.',
      'Give one collaborator or partner a plain update on what your current week genuinely takes.',
      'Simplify one ornamental expectation by 30% without losing the true quality of the work.',
      'Put a visible recovery evening on the calendar right after every big push so sustainable shine replaces heroic sprints.',
    ],
    tryToday: 'Show one honest draft before it feels perfect — and drop one decorative extra from this week’s list.',
    faqs: [
      {
        q: 'Why do some sites call 6-17-11 "Ruined Talent"?',
        a: 'Viral summaries often give 6-17-11 harsh names like "Ruined Talent" to emphasize unused creativity. ArcanaPair avoids fatalistic labels: 6-17-11 simply highlights the practical craft of pairing steady stamina (11) with ordinary, repeatable visibility (17).',
      },
      {
        q: 'Why does ArcanaPair list 11 as Strength instead of Justice?',
        a: 'ArcanaPair follows the continental Major Arcana numbering standard used in 22-Arcana Destiny Matrix charts, placing VIII as Justice and XI as Strength. That numbering stays consistent across all 39 nodes and all 26 karmic tails.',
      },
      {
        q: 'How is 6-17-11 different from 18-6-6?',
        a: 'Both triads feature Arcana 6 (The Lovers), but in different roles. In 6-17-11, Lovers opens your inner root and points outward toward visible craft (17) and stamina (11). In 18-6-6, Moon imagination sits inside while doubled Lovers puts the spotlight on relational reassurance and idealization.',
      },
    ],
    reportBridge: {
      beforeSampleLink:
        'See how 6-17-11 connects to your Talent Triad (B-B1-B2), Money Channel, and 64-point 1.25-year age ring. ',
      sampleLinkLabel: 'Preview the sample report',
      afterSampleLink:
        ' free first. Optional one-time reports: $9.99 Personal, $19.99 Couples, $29.99 Family — no subscription, 7-day refund policy.',
    },
    crossLinks: [
      { label: 'Karmic Tail Calculator', href: '/karmic-tail' },
      { label: 'Destiny Matrix Calculator', href: '/' },
      { label: 'Compare 18-6-6', href: '/karmic-tail/18-6-6/' },
      { label: 'Compare 15-20-5', href: '/karmic-tail/15-20-5/' },
      { label: 'VI The Lovers', href: '/arcana/6' },
      { label: 'XVII The Star', href: '/arcana/17' },
      { label: 'XI Strength', href: '/arcana/11' },
    ],
  },
};

export const KARMIC_TAIL_GUIDE_LIST: readonly KarmicTailGuideSpec[] = [
  KARMIC_TAIL_GUIDES['9-9-18'],
  KARMIC_TAIL_GUIDES['18-9-9'],
  KARMIC_TAIL_GUIDES['18-6-6'],
  KARMIC_TAIL_GUIDES['9-21-12'],
  KARMIC_TAIL_GUIDES['15-20-5'],
  KARMIC_TAIL_GUIDES['6-17-11'],
];
