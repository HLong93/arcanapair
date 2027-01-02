export const FOUR_PILLARS_SEO = {
  title: 'Four Pillars of Destiny vs Destiny Matrix | ArcanaPair',
  description:
    'Looking for a Four Pillars (BaZi) calculator? Compare Chinese BaZi with 22-Arcana Destiny Matrix, then try a free date-only chart locally. Reflection only.',
  headline: 'Four Pillars of Destiny (BaZi) vs. Destiny Matrix',
} as const;

export interface ComparisonRow {
  readonly dimension: string;
  readonly fourPillars: string;
  readonly destinyMatrix: string;
}

export const FOUR_PILLARS_ROWS: readonly ComparisonRow[] = [
  {
    dimension: 'Historical origin',
    fourPillars:
      'Classical Chinese calendrical metaphysics developed across the Tang and Song dynasties (also known as BaZi, "Eight Characters," or Sizhu).',
    destinyMatrix:
      'Modern 21st-century numerology chart (popularized in 2006) pairing Gregorian date arithmetic with the 22 Major Arcana in continental order.',
  },
  {
    dimension: 'Required birth inputs',
    fourPillars:
      'Year, month, day, and exact birth hour (ideally adjusted for birthplace solar time) mapped against Chinese solar terms (Jieqi), not plain Gregorian months.',
    destinyMatrix:
      'Calendar day, month, and year only (1900-2100). No birth hour, no time-zone conversion, and no birthplace required.',
  },
  {
    dimension: 'Core symbolic system',
    fourPillars:
      'Four time pillars (Year, Month, Day, Hour), each pairing 1 of 10 Heavenly Stems with 1 of 12 Earthly Branches, read through Yin/Yang polarity and Five Phases (Wood, Fire, Earth, Metal, Water).',
    destinyMatrix:
      'A 39-node geometric octagram populated with Major Arcana 1-22 (VIII Justice, XI Strength), covering Core Center, Karmic Tail, Love/Money bridge, Talents, and Ancestral Triads.',
  },
  {
    dimension: 'How time cycles work',
    fourPillars:
      '10-year Luck Pillars (Dayun) shifting by birth gender/polarity and distance to the nearest solar term, layered with annual and monthly stem-branch interactions.',
    destinyMatrix:
      'A 64-point 1.25-year precision age ring around the octagram, paired with a calendar Personal Year card (2026 / 2027) calculated from day + month + year energy.',
  },
  {
    dimension: 'Relationship lens',
    fourPillars:
      'Compares Day Masters, elemental balance, and stem-branch harmonies or clashes between two natal BaZi charts.',
    destinyMatrix:
      'Merges the four outer vertices (A, B, C, D) of two birth dates to form one shared Compatibility Matrix with a Shared Center and couple conversation prompts (no match score).',
  },
  {
    dimension: 'Best reflection use cases',
    fourPillars:
      'Studying classical Chinese elemental balance, seasonal timing, and multi-decade structural pacing when you know your exact birth hour and want traditional BaZi study.',
    destinyMatrix:
      'Exploring everyday habits, creative strengths, recurring relational patterns, and conversation prompts quickly — especially when you do not know your birth time or want transparent arithmetic you can check by hand.',
  },
  {
    dimension: 'Available on ArcanaPair?',
    fourPillars:
      'No. For authentic BaZi pillars, use a dedicated Chinese solar-term BaZi calculator or classical practitioner.',
    destinyMatrix:
      'Yes — free in your browser. Instant 39-node chart, Karmic Tail decoder, and Couples Compatibility calculator, with optional one-time written reports.',
  },
];

export const FOUR_PILLARS_USE_CASES = {
  bazi: [
    'You have your exact birth hour and birthplace and want classical Chinese Five Elements (Wood, Fire, Earth, Metal, Water) analysis.',
    'You want to study 10-year Luck Pillars (Dayun) anchored to traditional Chinese solar terms (Jieqi).',
    'You are specifically looking for East Asian calendrical astrology rather than tarot-numbered numerology.',
  ],
  matrix: [
    'You only know your calendar birth date (or want to compare dates with a partner without hunting down birth times).',
    'You prefer plain-English archetype prompts — like Karmic Tail habit resets and couple conversation starters — over dense elemental terminology.',
    'You want transparent arithmetic (Rule v1.1) that runs 100% locally in your browser with zero account creation.',
  ],
} as const;

export const FOUR_PILLARS_FAQ = [
  {
    q: 'Is Destiny Matrix the same thing as Four Pillars of Destiny (BaZi)?',
    a: 'No. Four Pillars of Destiny (BaZi) is a classical Chinese system using solar terms, Heavenly Stems, Earthly Branches, and Five Elements across Year, Month, Day, and Hour pillars. Destiny Matrix is a modern numerology octagram that reduces your calendar day, month, and year into the 22 Major Arcana.',
  },
  {
    q: 'Does ArcanaPair calculate my BaZi or Four Pillars chart?',
    a: 'No. ArcanaPair only calculates 22-Arcana Destiny Matrix charts, Karmic Tails, Personal Year cards, and merged Couples Compatibility matrices. If you need Heavenly Stems, Earthly Branches, or Five Elements pillars, you will need a dedicated Chinese BaZi calculator.',
  },
  {
    q: 'Why doesn’t Destiny Matrix require a birth time like Four Pillars does?',
    a: 'Four Pillars needs an exact birth hour to establish the fourth pillar (Hour Pillar) and accurate elemental balance. Destiny Matrix arithmetic uses only your Gregorian birth day, month, and year, so it works even if your birth time is unknown.',
  },
  {
    q: 'Can I explore both Four Pillars and Destiny Matrix at the same time?',
    a: 'Yes. Because both are cultural reflection systems rather than competing sciences, many readers explore BaZi for elemental seasonality and use Destiny Matrix for archetype-based journaling and couple conversations. Treat both as reflection tools, not fixed forecasts.',
  },
  {
    q: 'Is ArcanaPair free, or do I need a subscription?',
    a: 'The calculators and public sample readings are free with no sign-in required. Optional written reports are one-time purchases that never auto-renew: $9.99 Personal, $19.99 Couples, and $29.99 Family, all backed by a 7-day refund policy.',
  },
  {
    q: 'Are my birth dates saved on ArcanaPair’s servers?',
    a: 'No. Every calculation runs locally in your browser. Even optional partner invite links carry only four derived vertex integers in the URL fragment, never your raw birth date.',
  },
] as const;
