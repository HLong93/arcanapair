import type { ArcanaNumber } from '../types/matrix';
import type { AppRoute } from '../lib/routes';

export type InlineSegment =
  | string
  | {
      readonly label: string;
      readonly href: AppRoute;
    };

export interface ArcanaBacklinkModule {
  readonly topStrip: readonly InlineSegment[];
  readonly midHeading: string;
  readonly midBody: readonly InlineSegment[];
  readonly priority?: boolean;
}

const DM_CALC = { label: 'Destiny Matrix calculator', href: '/' } as const;
const KT_CALC = { label: 'Karmic Tail calculator', href: '/karmic-tail' } as const;
const FOUR_PILLARS = {
  label: 'Destiny Matrix vs. Four Pillars of Destiny',
  href: '/destiny-matrix-vs-four-pillars/',
} as const;

export const ARCANA_BACKLINKS: Record<ArcanaNumber, ArcanaBacklinkModule> = {
  1: {
    topStrip: [
      'Checking whether Arcana 1 sits in your birth chart? Run the free ',
      DM_CALC,
      ' to map all 39 nodes in your browser, or check your bottom triad with the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Where Arcana 1 (The Magician) Appears in a Destiny Matrix',
    midBody: [
      'Under Rule v1.1 arithmetic, Arcana 1 never appears in the 26 single-date solo karmic tails because inner tail numbers are always multiples of 3 and no valid birth date yields 1 at D1 or D. Instead, The Magician shapes high-visibility nodes like your Personality Vertex (A), Talent Month (B), Core Center (E), Love/Money bridge, or merged partner charts. Map every node where 1 lands in the free ',
      DM_CALC,
      ', or decode your bottom three numbers in the ',
      KT_CALC,
      '.',
    ],
  },
  2: {
    topStrip: [
      'Looking for Arcana 2 in your personal chart? Calculate all 39 positions locally with the free ',
      DM_CALC,
      ', or decode your bottom three-number pattern in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Where Arcana 2 (The High Priestess) Sits Across the Octagram',
    midBody: [
      'Mathematically, Arcana 2 does not appear in any of the 26 canonical solo Rule v1.1 karmic tails. When 2 shows up in your chart, it anchors your birth day (A), February month vertex (B), Core Center (E), ancestral lines, or Love and Money bridge — and can emerge inside merged compatibility triads. Inspect its exact nodes in the ',
      DM_CALC,
      ' and check your own three-number bottom line in the ',
      KT_CALC,
      '.',
    ],
  },
  3: {
    topStrip: [
      'Seeing Arcana 3 in your chart or bottom triad? Map all 39 nodes with the free ',
      DM_CALC,
      ', or look up your three-number bottom line in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 3 in the Karmic Tail (6 Verified Solo Triads)',
    midBody: [
      'The Empress appears in six Rule v1.1 solo karmic tails: as the inner root in 3-7-22, 3-13-10, and 3-22-19, as the middle bridge in 9-3-21 and 18-3-12, and as the outer root in 9-12-3. See which triad matches your birth date in the ',
      KT_CALC,
      ', or trace how Arcana 3 links to your Love and Money lines inside the full ',
      DM_CALC,
      '.',
    ],
  },
  4: {
    topStrip: [
      'Want to see where Arcana 4 lands in your octagram? Open the free ',
      DM_CALC,
      ' for all 39 nodes, or decode your bottom triad in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 4 in the Karmic Tail (2 Verified Solo Triads)',
    midBody: [
      'The Emperor shows up in two canonical Rule v1.1 karmic tails: as the outer root in 12-16-4 (The Compassionate Rebuild) and as the middle bridge in 21-4-10 (The Moving Framework), where sturdy boundaries support empathy or wide ambition. Check your own three numbers with the ',
      KT_CALC,
      ', or inspect your complete 39-node chart in the ',
      DM_CALC,
      '.',
    ],
  },
  5: {
    topStrip: [
      'Tracing Arcana 5 across your birth chart? Use the free ',
      DM_CALC,
      ' for all 39 nodes, or check your bottom three numbers in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 5 in the Karmic Tail (Featured in 15-20-5)',
    midBody: [
      'The Hierophant appears in three Rule v1.1 solo karmic tails: 6-5-17, 15-5-8, and the widely searched ',
      { label: '15-20-5 karmic tail', href: '/karmic-tail/15-20-5/' },
      ' (The Family Mirror), where inherited household rules meet candid adult choices. Decode your personal triad in the ',
      KT_CALC,
      ' or view how Arcana 5 connects to your Ancestral Triads in the ',
      DM_CALC,
      '.',
    ],
  },
  6: {
    topStrip: [
      'Exploring Arcana 6 in love or karmic patterns? Generate your full 39-node chart in the free ',
      DM_CALC,
      ', or decode your bottom three numbers with the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 6 in the Karmic Tail (8 Verified Solo Triads)',
    midBody: [
      'The Lovers is the most frequent Arcana in the bottom triad, appearing in eight canonical solo patterns — including our in-depth guides for the ',
      { label: '18-6-6 karmic tail', href: '/karmic-tail/18-6-6/' },
      ' (The Double Mirror of Affection) and the ',
      { label: '6-17-11 karmic tail', href: '/karmic-tail/6-17-11/' },
      ' (The Crafted Spotlight), alongside 6-5-17, 6-8-20, 6-14-8, 6-20-14, 9-15-6, and 18-6-15. Look up your exact triad in the ',
      KT_CALC,
      ' or map your Love Line in the ',
      DM_CALC,
      '.',
    ],
  },
  7: {
    topStrip: [
      'Checking where Arcana 7 drives momentum in your chart? Run the free ',
      DM_CALC,
      ' for all 39 nodes, or inspect your bottom triad with the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 7 in the Karmic Tail (4 Verified Solo Triads)',
    midBody: [
      'The Chariot appears in four Rule v1.1 solo karmic tails: 3-7-22, 12-19-7, 21-7-13, and 21-10-7 — each pairing forward movement with pacing, rest, or deliberate chapter transitions. Confirm your three numbers in the ',
      KT_CALC,
      ', or check when Arcana 7 activates along your 64-point age ring in the ',
      DM_CALC,
      '.',
    ],
  },
  8: {
    topStrip: [
      'Seeing Arcana 8 (Justice) in your chart? Map all 39 Rule v1.1 nodes locally in the free ',
      DM_CALC,
      ', or decode your three bottom numbers with the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 8 in the Karmic Tail (4 Verified Solo Triads)',
    midBody: [
      'Under continental numbering (VIII Justice), Arcana 8 anchors four solo karmic tails: 6-8-20, 6-14-8, 15-5-8, and 15-8-11 (The Measured Flame) — all centering on clear agreements and calm reciprocity. Calculate your bottom three numbers in the ',
      KT_CALC,
      ', or inspect your complete 39-node arithmetic proof in the ',
      DM_CALC,
      '.',
    ],
  },
  9: {
    priority: true,
    topStrip: [
      'Searching for a calculator rather than a single card guide? Start with our free ',
      DM_CALC,
      ' for your 39-node chart, decode your 3-number triad in the ',
      KT_CALC,
      ', or compare systems in ',
      FOUR_PILLARS,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 9 in High-Search Karmic Tails (9-9-18, 18-9-9, and 9-21-12)',
    midBody: [
      'The Hermit sits at the heart of six canonical solo karmic tails — 9-3-21, ',
      { label: '9-9-18', href: '/karmic-tail/9-9-18/' },
      ', 9-12-3, 9-15-6, 9-18-9, and ',
      { label: '18-9-9', href: '/karmic-tail/18-9-9/' },
      ' — plus the couples compatibility and variant triad ',
      { label: '9-21-12', href: '/karmic-tail/9-21-12/' },
      '. Decode your own code in the ',
      KT_CALC,
      ', cast your full chart in the ',
      DM_CALC,
      ', or see how 22-Arcana numerology differs from Chinese BaZi in ',
      FOUR_PILLARS,
      '.',
    ],
  },
  10: {
    topStrip: [
      'Tracking Arcana 10 across your chart or personal year? Open the free ',
      DM_CALC,
      ' to view all 39 nodes, or decode your bottom triad in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 10 in the Karmic Tail (4 Verified Solo Triads)',
    midBody: [
      'Wheel of Fortune appears in four canonical Rule v1.1 karmic tails: 3-13-10, 21-4-10, 21-10-7, and 21-10-16 — highlighting how flexible daily anchors steady life across shifting seasons. Find your three numbers in the ',
      KT_CALC,
      ', or inspect your 2026 / 2027 timing cycles in the ',
      DM_CALC,
      '.',
    ],
  },
  11: {
    topStrip: [
      'Checking where Arcana 11 (Strength) appears in your chart? Cast all 39 nodes privately in the free ',
      DM_CALC,
      ', or decode your three-number bottom line in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 11 in the Karmic Tail (Featured in 6-17-11)',
    midBody: [
      'Under continental numbering (XI Strength), Arcana 11 sits as the outer root in two solo karmic tails: ',
      { label: '6-17-11', href: '/karmic-tail/6-17-11/' },
      ' (The Crafted Spotlight) and 15-8-11 (The Measured Flame), where steady pacing keeps strong energy sustainable. Run your birth date through the ',
      KT_CALC,
      ' or inspect all 39 positions in the ',
      DM_CALC,
      '.',
    ],
  },
  12: {
    topStrip: [
      'Wondering where Arcana 12 sits in your Destiny Matrix? Run the free ',
      DM_CALC,
      ' for your full 39-node chart, or look up your bottom triad in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 12 in the Karmic Tail (Solo Triads & 9-21-12 Compatibility)',
    midBody: [
      'The Hanged One appears in four canonical solo karmic tails — 9-12-3, 12-16-4, 12-19-7, and 18-3-12 — and serves as the outer root in the merged compatibility and variant triad ',
      { label: '9-21-12', href: '/karmic-tail/9-21-12/' },
      ' (where Rule v1.1 single-date math yields 18-3-12 instead). Check your exact triad in the ',
      KT_CALC,
      ' or cast your full octagram in the ',
      DM_CALC,
      '.',
    ],
  },
  13: {
    topStrip: [
      'Seeing Arcana 13 in your birth date or bottom triad? Build your 39-node chart in the free ',
      DM_CALC,
      ', or decode your three karmic tail numbers in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 13 in the Karmic Tail (2 Verified Solo Triads)',
    midBody: [
      'Transformation appears in two canonical Rule v1.1 karmic tails: 3-13-10 (The Pruning Season) and 21-7-13 (The Crossing) — both focused on closing finished chapters cleanly rather than clinging or rushing. Find out if Arcana 13 anchors your bottom triad in the ',
      KT_CALC,
      ', or trace all 39 nodes in the ',
      DM_CALC,
      '.',
    ],
  },
  14: {
    topStrip: [
      'Mapping where Arcana 14 brings balance in your chart? Cast all 39 positions locally in the free ',
      DM_CALC,
      ', or check your bottom three numbers in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 14 in the Karmic Tail (2 Verified Solo Triads)',
    midBody: [
      'Temperance shows up in two canonical Rule v1.1 karmic tails: 6-14-8 (The Measured Accord) and 6-20-14 (The Reconciled Table), pairing calm proportion with honest household and relational agreements. Verify your triad in the ',
      KT_CALC,
      ' or explore your Love and Money bridge in the ',
      DM_CALC,
      '.',
    ],
  },
  15: {
    priority: true,
    topStrip: [
      'Looking for a full chart calculator instead of a single archetype page? Cast all 39 nodes in the free ',
      DM_CALC,
      ', decode your 3-number triad with the ',
      KT_CALC,
      ', or read ',
      FOUR_PILLARS,
      ' if you searched for Chinese BaZi (for reflection only).',
    ],
    midHeading: 'Arcana 15 in the Karmic Tail (Featured in 15-20-5)',
    midBody: [
      'The Devil anchors five canonical Rule v1.1 karmic tails — ',
      { label: '15-20-5', href: '/karmic-tail/15-20-5/' },
      ' (The Family Mirror), 15-5-8, 15-8-11, 9-15-6, and 18-6-15 — all centered on plain candor around desire, leverage, and inherited rules. Calculate your three-number code in the ',
      KT_CALC,
      ', cast your full 39-node chart in the ',
      DM_CALC,
      ', or compare BaZi and 22-Arcana charts in ',
      FOUR_PILLARS,
      '.',
    ],
  },
  16: {
    topStrip: [
      'Spotting Arcana 16 in your octagram? Calculate all 39 nodes locally in the free ',
      DM_CALC,
      ', or decode your bottom three-number code in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 16 in the Karmic Tail (2 Verified Solo Triads)',
    midBody: [
      'The Tower appears in two canonical Rule v1.1 karmic tails: 12-16-4 (The Compassionate Rebuild) and 21-10-16 (The Open Foundation), both reframing resets around small, honest repairs made early. Look up your exact triad in the ',
      KT_CALC,
      ' or inspect your 64-point age timeline in the ',
      DM_CALC,
      '.',
    ],
  },
  17: {
    topStrip: [
      'Checking where Arcana 17 lights up your birth chart? Map all 39 nodes in the free ',
      DM_CALC,
      ', or decode your bottom triad in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 17 in the Karmic Tail (Featured in 6-17-11)',
    midBody: [
      'The Star sits in two canonical Rule v1.1 karmic tails: ',
      { label: '6-17-11', href: '/karmic-tail/6-17-11/' },
      ' (The Crafted Spotlight) and 6-5-17 (The Quiet Desk and the Open Stage), highlighting sincere visibility and sustainable creative effort. Confirm your bottom three numbers in the ',
      KT_CALC,
      ', or trace your Talent Triad in the ',
      DM_CALC,
      '.',
    ],
  },
  18: {
    topStrip: [
      'Exploring Arcana 18 in your chart or karmic tail? Generate all 39 nodes with the free ',
      DM_CALC,
      ', or decode your 3-number pattern in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 18 in High-Search Karmic Tails (9-9-18, 18-9-9, and 18-6-6)',
    midBody: [
      'The Moon anchors six canonical Rule v1.1 karmic tails, including three of our most-searched guides: ',
      { label: '9-9-18', href: '/karmic-tail/9-9-18/' },
      ' (The Lantern in the Mist), ',
      { label: '18-9-9', href: '/karmic-tail/18-9-9/' },
      ' (The Night Lamp), and ',
      { label: '18-6-6', href: '/karmic-tail/18-6-6/' },
      ' (The Double Mirror of Affection), plus 9-18-9, 18-3-12, and 18-6-15. Decode your exact code in the ',
      KT_CALC,
      ' or view your complete chart in the ',
      DM_CALC,
      '.',
    ],
  },
  19: {
    topStrip: [
      'Looking up Arcana 19 in your birth matrix? Cast all 39 positions locally in the free ',
      DM_CALC,
      ', or check your bottom three numbers in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 19 in the Karmic Tail (2 Verified Solo Triads)',
    midBody: [
      'The Sun appears in two canonical Rule v1.1 karmic tails: 3-22-19 (The Open Courtyard) and 12-19-7 (The Rested Vanguard), balancing generous warmth with honest rest and pacing. Find your three-number bottom triad in the ',
      KT_CALC,
      ', or inspect your complete octagram in the ',
      DM_CALC,
      '.',
    ],
  },
  20: {
    topStrip: [
      'Tracing Arcana 20 across your chart or family line? Run the free ',
      DM_CALC,
      ' for all 39 nodes, or decode your bottom triad in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 20 in the Karmic Tail (Featured in 15-20-5)',
    midBody: [
      'Judgement sits in three canonical Rule v1.1 karmic tails — ',
      { label: '15-20-5', href: '/karmic-tail/15-20-5/' },
      ' (The Family Mirror), 6-8-20 (The Inherited Choice), and 6-20-14 (The Reconciled Table) — each inviting calm discernment around family history and chosen adult values. Calculate your triad in the ',
      KT_CALC,
      ' or inspect your Ancestral Triads in the ',
      DM_CALC,
      '.',
    ],
  },
  21: {
    topStrip: [
      'Checking where Arcana 21 sits in your Destiny Matrix? Open the free ',
      DM_CALC,
      ' to map all 39 nodes, or decode your bottom three numbers with the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 21 in the Karmic Tail (5 Solo Triads & 9-21-12 Compatibility)',
    midBody: [
      'The World anchors five canonical Rule v1.1 solo karmic tails — 9-3-21, 21-4-10, 21-7-13, 21-10-7, and 21-10-16 — and also serves as the middle bridge in the compatibility and variant triad ',
      { label: '9-21-12', href: '/karmic-tail/9-21-12/' },
      '. Verify your bottom triad in the ',
      KT_CALC,
      ' or cast your full octagram in the ',
      DM_CALC,
      '.',
    ],
  },
  22: {
    topStrip: [
      'Finding where Arcana 22 lands in your chart? Cast all 39 nodes privately in the free ',
      DM_CALC,
      ', or decode your bottom three numbers in the ',
      KT_CALC,
      ' (for reflection only).',
    ],
    midHeading: 'Arcana 22 in the Karmic Tail (2 Verified Solo Triads)',
    midBody: [
      'Placed at XXII in continental numerology, The Fool appears in two canonical Rule v1.1 solo karmic tails: 3-7-22 (The Hearth and the Open Road) and 3-22-19 (The Open Courtyard), balancing personal freedom with warm everyday belonging. Decode your three numbers in the ',
      KT_CALC,
      ' or inspect your full chart in the ',
      DM_CALC,
      '.',
    ],
  },
};
