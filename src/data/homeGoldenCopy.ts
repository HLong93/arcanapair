import type { CheckoutSku } from '../types/matrix';
import type { AppRoute } from '../lib/routes';

export interface HomeFreeFeature {
  readonly title: string;
  readonly detail: string;
}

export interface HomeEditionRow {
  readonly id: 'free' | CheckoutSku;
  readonly edition: string;
  readonly badge?: string;
  readonly priceLabel: string;
  readonly bestFor: string;
  readonly deliverables: string;
  readonly ctaLabel: string;
}

export interface HomeToolLink {
  readonly label: string;
  readonly href: AppRoute;
  readonly note: string;
}

export const HOME_TRUST_STRIP = [
  'Raw birth dates stay on your device',
  'Every reduction step shown (Rule v1.1)',
  'Optional one-time PDFs, no subscriptions',
] as const;

export const HOME_FREE_ITEMS: readonly HomeFreeFeature[] = [
  {
    title: '39-node Rule v1.1 octagon',
    detail:
      'Outer corners, Core Center, Love and Money bridge, Talents, and Ancestral Triads with clickable step-by-step arithmetic.',
  },
  {
    title: '64-point 1.25-year age ring',
    detail: 'Decimal age timeline around the octagon without rounding away transition years.',
  },
  {
    title: 'All 26 solo Karmic Tails',
    detail: 'Full pattern readout, relationship echo, and 5-step practice free on the Karmic Tail decoder.',
  },
  {
    title: '2027 Personal Year card',
    detail:
      'Month, day, and 2027 year energy (2 + 0 + 2 + 7 = 11) with two half-year themes and three journal prompts.',
  },
  {
    title: 'Couples Compatibility & wax-sealed invites',
    detail:
      'Merge two birth dates locally, or send an invite link carrying only four derived vertex numbers (never a raw birthday).',
  },
  {
    title: 'Local Vault & clean exports',
    detail: 'Save charts in your own browser storage and download free SVG/PNG plates.',
  },
];

export const HOME_ANTI_SUB_STRIP = [
  'One-time payment only',
  'No recurring billing',
  'Instant browser print-to-PDF',
  '7-day full refund',
] as const;

export const HOME_EDITION_ROWS: readonly HomeEditionRow[] = [
  {
    id: 'free',
    edition: 'Free Calculator',
    priceLabel: '$0',
    bestFor: 'Checking your chart, open math, and sample pages',
    deliverables:
      '39-node chart, 64-point timeline, all 26 Karmic Tails, Money Line, 2027 Personal Year, Couples preview, SVG/PNG export',
    ctaLabel: 'Use calculator above',
  },
  {
    id: 'personal',
    edition: 'Personal Folio',
    priceLabel: '$9.99 once',
    bestFor: 'One person who wants the full 12-chapter guide & workbook',
    deliverables:
      'All 12 chapters tailored to your chart, all 39 positions explained with Rule v1.1 math, Outer Mask vs. Core Self, Repeating Arcana, 5-Step Karmic Tail Reset, 2026 & 2027 Personal Year chapters, checkable 21-Day Reflection Workbook, browser print-to-PDF & vector SVG',
    ctaLabel: 'Get Personal Folio ($9.99 once)',
  },
  {
    id: 'couples',
    edition: 'Couples Edition',
    badge: 'Recommended for Couples',
    priceLabel: '$19.99 once',
    bestFor: 'Two partners comparing charts and communication habits',
    deliverables:
      'Both full 12-chapter Personal Folios (2 complete readings) + merged Rule v1.1 Compatibility Matrix + 5 relationship chapters (Why You Met, Emotional Safety, Money Rhythm, word-for-word Conflict Repair Scripts, Weekly 10-Minute Couple Ritual) + 2026/2027 shared pace + printable poster kit + combined PDF',
    ctaLabel: 'Get Couples Edition ($19.99 once)',
  },
  {
    id: 'family',
    edition: 'Family & Circle Pass',
    badge: '5-Chart Pass',
    priceLabel: '$29.99 once',
    bestFor: 'Parents, families, or close friends mapping up to 5 people',
    deliverables:
      'Everything in Personal Folio & Couples Edition + gentle, non-clinical Child Matrix & Parent-Child Communication Bridge + up to 5 full printable readings in your local Vault + 1-click Compare Any 2 + printable Gift Keepsake Certificate',
    ctaLabel: 'Get Family Pass ($29.99 once)',
  },
];

export const HOME_TOOL_CLUSTER: readonly HomeToolLink[] = [
  {
    label: 'Decode your 3-number Karmic Tail',
    href: '/karmic-tail',
    note: 'Birth date or direct 3-number lookup across all 26 solo triads.',
  },
  {
    label: 'Map your Money & Career Line',
    href: '/destiny-matrix-money-line-calculator/',
    note: 'Core vs. Money contradictions with open Rule v1.1 arithmetic.',
  },
  {
    label: 'Check your 2027 Personal Year Card',
    href: '/2027-forecast/',
    note: 'Month and day only, with two half-year themes and three prompts.',
  },
  {
    label: 'Compare two charts with a wax-sealed invite',
    href: '/compatibility',
    note: 'Merged compatibility matrix without sharing raw birth dates.',
  },
  {
    label: 'Compare Destiny Matrix vs. Four Pillars (BaZi)',
    href: '/destiny-matrix-vs-four-pillars/',
    note: 'Honest side-by-side boundary between Chinese BaZi and 22-Arcana charts.',
  },
  {
    label: 'Compare ArcanaPair vs. Matrix-Destiny.com',
    href: '/matrix-destiny-alternative/',
    note: 'Open Rule v1.1 math, local privacy, and one-time editions compared.',
  },
];

export const HOME_GOLDEN_FAQ = [
  {
    q: 'Why do two Destiny Matrix calculators sometimes give different center or Karmic Tail numbers?',
    a: 'Some sites pre-reduce pairs of corners before summing the core center E, while ArcanaPair Rule v1.1 sums A + B + C + D in one pass before reducing to 1-22. Both share the same modulo-9 root. Clicking any node on ArcanaPair shows the exact step-by-step formula so you can check the arithmetic yourself.',
  },
  {
    q: 'Do I need my birth time or birthplace to use the Destiny Matrix calculator?',
    a: 'No. Unlike natal astrology or Chinese Four Pillars (BaZi), a Destiny Matrix uses only your calendar day, month, and year. Your birth date stays inside your browser tab and is never sent to our servers.',
  },
  {
    q: 'Is the $9.99, $19.99, or $29.99 report a monthly subscription?',
    a: 'No. Every paid ArcanaPair edition is a single one-time payment that never auto-renews. You open and print your PDF straight from your browser right after unlock, and every purchase includes a 7-day full refund policy.',
  },
  {
    q: 'Can a Destiny Matrix chart predict my future income or whether a relationship will last?',
    a: 'No. ArcanaPair is for symbolic reflection only. Use the numbers as structured journaling and conversation prompts rather than predictions or pass-or-fail verdicts.',
  },
] as const;

export const HOME_REFLECTION_DISCLAIMER =
  'Disclaimer: ArcanaPair charts and digital folios are symbolic frameworks for self-reflection and conversation only. They are not predictions, clinical or psychological assessments, medical advice, legal guidance, or financial forecasts.';
