import { SKU_CATALOG } from '../lib/checkout';

export const VS_THEMATRIXOFDESTINY_PATH = '/vs-thematrixofdestiny/' as const;

export const vsTheMatrixOfDestinyTitle =
  'ArcanaPair vs TheMatrixOfDestiny: Math, Privacy & Pricing';

export const vsTheMatrixOfDestinyDescription =
  'ArcanaPair vs TheMatrixOfDestiny.com: check why Destiny Matrix numbers differ with open Rule v1.1 math, local privacy, and one-time pricing. Reflection only.';

export const vsTheMatrixOfDestinyHeadline =
  'ArcanaPair vs TheMatrixOfDestiny.com: check the math before you pay';

export interface ComparisonAuditRow {
  readonly dimension: string;
  readonly arcanapair: string;
  readonly competitor: string;
  readonly sampleLink?: boolean;
}

export const COMPARISON_AUDIT_ROWS: readonly ComparisonAuditRow[] = [
  {
    dimension: 'Formula transparency',
    arcanapair:
      'Publishes open Rule v1.1 arithmetic across all 39 nodes and 64 age points, with step-by-step traces and alternate convention notes shown inline.',
    competitor:
      'Generates automated charts quickly; individual reduction formulas and alternate diagonal conventions are not walked through step by step on the free view.',
  },
  {
    dimension: 'Day vs Month input safety',
    arcanapair:
      'Uses separate labeled fields for Month (01 Jan to 12 Dec), Day (1 to 31), and 4-digit Year, plus smart paste parsing to prevent silent MM/DD vs DD/MM swaps.',
    competitor:
      'Standard web date entry; users moving between US (MM/DD/YYYY) and European (DD/MM/YYYY) date formats should double-check the day and month order before reading.',
  },
  {
    dimension: "Parents' / Ancestral lines",
    arcanapair:
      'Anchors the 8 inner ancestral nodes to lineage center S = R(F + G + H + I) and displays the alternate E-anchored numbers right beside them so you can reconcile other sites.',
    competitor:
      'Displays automated ancestral diagonal values under its own internal convention without a side-by-side S vs E proof.',
  },
  {
    dimension: 'Free tier depth',
    arcanapair:
      'Free 39-node calculator, 64-point age timeline, Couples Compatibility, 2027 Personal Year, sample readings, and all 26 Karmic Tails decoded free (even without a birthday).',
    competitor:
      'Free chart calculation with select core personality notes; deeper love, money, karmic, and forecast sections require paid access.',
  },
  {
    dimension: 'Birth-date privacy',
    arcanapair:
      'Free calculations run 100% locally in your browser with zero signup. Partner invite links place only four derived corner integers (A, B, C, D) in the # URL fragment, which browsers never send to servers.',
    competitor:
      'Hosted web calculator and report portal; review their live privacy policy for account and birth-data storage terms.',
  },
  {
    dimension: 'Report delivery and restore',
    arcanapair:
      'Paid folios unlock directly inside your browser with instant Print / Save as PDF, no waiting on email attachments. Restore access via the same Google account and order receipt.',
    competitor:
      'Digital web portal or emailed report access depending on package; verify current delivery format at checkout.',
  },
  {
    dimension: 'Billing and refund policy',
    arcanapair:
      'Strictly one-time payment with no subscription and no auto-renewal. Read the full unedited sample report before buying. Backed by a 7-day full refund via hello@arcanapair.com.',
    competitor:
      'Offers one-time report packages (and similar portals in this space also sell monthly AI add-ons). Published terms treat completed digital orders as final; check their live checkout and terms pages before ordering.',
    sampleLink: true,
  },
  {
    dimension: 'Optional paid pricing (Jan 2027)',
    arcanapair: `${SKU_CATALOG.personal.formattedPrice} Personal, ${SKU_CATALOG.couples.formattedPrice} Couples (2 Personal Folios plus merged reading), ${SKU_CATALOG.family.formattedPrice} Family (up to 5 charts). One-time purchase.`,
    competitor:
      'Publicly listed individual and couples packages have commonly appeared around $19 to $39 depending on active offers; verify live vendor pricing at checkout.',
  },
] as const;

export const DAY_MONTH_SWAP_ROWS = [
  {
    position: 'Left vertex A (Day)',
    actual: '11 (Strength)',
    swapped: '3 (The Empress)',
    reason: 'Flips completely',
    differs: true,
  },
  {
    position: 'Top vertex B (Month)',
    actual: '3 (The Empress)',
    swapped: '11 (Strength)',
    reason: 'Flips completely',
    differs: true,
  },
  {
    position: 'Right vertex C (Year 1995)',
    actual: '6 (1+9+9+5 = 24, 2+4 = 6)',
    swapped: '6',
    reason: 'Unchanged',
    differs: false,
  },
  {
    position: 'Bottom vertex D (A+B+C)',
    actual: '20 (11+3+6)',
    swapped: '20 (3+11+6)',
    reason: 'Identical (A+B is symmetric)',
    differs: false,
  },
  {
    position: 'Core center E (A+B+C+D)',
    actual: '4 (40 -> 4)',
    swapped: '4 (40 -> 4)',
    reason: 'Identical',
    differs: false,
  },
  {
    position: 'Karmic Tail (D2-D1-D)',
    actual: '6-8-20',
    swapped: '6-8-20',
    reason: 'Identical',
    differs: false,
  },
  {
    position: 'Love & Money lines',
    actual: '6-22-16 / 16-8-10',
    swapped: '6-22-16 / 16-8-10',
    reason: 'Identical',
    differs: false,
  },
  {
    position: 'Maternal Spiritual corner G (B+C)',
    actual: '9 (3+6), triad 9-8-17',
    swapped: '17 (11+6), triad 17-6-7',
    reason: 'Silently breaks',
    differs: true,
  },
  {
    position: 'Maternal Material corner I (D+A)',
    actual: '4 (20+11 = 31 -> 4), triad 4-16-12',
    swapped: '5 (20+3 = 23 -> 5), triad 5-18-13',
    reason: 'Silently breaks',
    differs: true,
  },
] as const;

export const ANCESTRAL_PROOF_ROWS = [
  {
    node: 'Paternal Spiritual inner F2 (F = 21)',
    ruleV11: '21 + 8 = 29, 2 + 9 = 11 (triad 21-5-11)',
    alternate: '21 + 4 = 25, 2 + 5 = 7',
  },
  {
    node: 'Maternal Spiritual inner G2 (G = 15)',
    ruleV11: '15 + 8 = 23, 2 + 3 = 5 (triad 15-20-5)',
    alternate: '15 + 4 = 19',
  },
  {
    node: 'Paternal Material inner H2 (H = 19)',
    ruleV11: '19 + 8 = 27, 2 + 7 = 9 (triad 19-10-9)',
    alternate: '19 + 4 = 23, 2 + 3 = 5',
  },
  {
    node: 'Maternal Material inner I2 (I = 7)',
    ruleV11: '7 + 8 = 15 (triad 7-22-15)',
    alternate: '7 + 4 = 11',
  },
] as const;

export const AUDIT_PRESETS = [
  {
    id: 'ancestral',
    label: 'July 14, 1988 (S vs E proof)',
    year: 1988,
    month: 7,
    day: 14,
  },
  {
    id: 'swap',
    label: 'March 11, 1995 (Day/Month swap)',
    year: 1995,
    month: 3,
    day: 11,
  },
  {
    id: 'year2027',
    label: 'July 19, 2000 (2027 + Year 2000)',
    year: 2000,
    month: 7,
    day: 19,
  },
] as const;

// Keep the visible FAQ text and the prerendered FAQPage JSON-LD strictly 1:1 in sync.
export const whyDifferentNumbersFaq = [
  {
    q: 'Why do two Destiny Matrix calculators give me different numbers for the same birthday?',
    a: "Five causes explain almost every mismatch: a silent MM/DD vs DD/MM date swap (especially for days 1 through 12), anchoring the 8 inner ancestral nodes to core center E instead of ancestral center S, merging couple outer corners first versus adding solo centers directly, pre-reducing day plus month before adding the target year, or coding bugs that subtract 22 instead of summing decimal digits. You can verify all five in minutes using ArcanaPair's published Rule v1.1 formulas.",
  },
  {
    q: 'How can I tell if a calculator swapped my birth day and birth month?',
    a: 'Check the leftmost circle (A) and the top circle (B) on your chart. Left vertex A must match your birth day (digit-summed if between 23 and 31), and top vertex B must match your birth month (1 through 12). If you were born on March 11, 1995 and accidentally entered 03/11/1995 into a DD/MM box, your Karmic Tail (6-8-20) and center (4) still match, while A and B flip between 11 and 3 and your Maternal corners shift from 9 and 4 to 17 and 5.',
  },
  {
    q: "Why are my Parents' Line (ancestral diagonal) inner numbers different across websites?",
    a: 'Outer ancestral corners F, G, H, and I are standard across most calculators, but sites split on the center anchor for the 8 inner diagonal nodes. ArcanaPair Rule v1.1 anchors them to the ancestral square center S = R(F + G + H + I), while some sites anchor them to core center E = R(A + B + C + D). On July 14, 1988, E is 4 and S is 8, so S-anchored inner nodes are 11, 5, 9, and 15 while E-anchored nodes are 7, 19, 5, and 11. ArcanaPair prints both so you can reconcile any chart.',
  },
  {
    q: 'Why does my 2027 Destiny Matrix year card differ from another site or a numerology forecast?',
    a: 'Three differences cause this: 22-Arcana systems keep 2027 as 11 (2 + 0 + 2 + 7 = 11) instead of reducing to 2; summing A + B + 11 in one pass can differ by 9 from pre-reducing A + B first (for July 19, single-pass gives 10 while pre-reducing gives 19); and calendar Personal Year readings (January to December) differ from your 64-point perimeter age ring, which shifts on your exact birthday.',
  },
  {
    q: 'Does ArcanaPair upload or store my birth date on a server?',
    a: "No. All 39-node Rule v1.1 calculations, 64 age-ring points, formula traces, and SVG or PNG exports execute locally inside your browser with no account required. Charts you save stay in your browser's localStorage until you delete them, and partner invite links carry only four derived corner values (A, B, C, D) after the # URL fragment, which browsers never send to servers.",
  },
  {
    q: 'What is free on ArcanaPair, and what do the optional paid editions cost?',
    a: `The 39-node calculator, 64-point age timeline, Couples Compatibility matrix, 2027 Personal Year calculator, sample readings, and all 26 Karmic Tail decodings are free with no signup. Optional one-time digital editions cost ${SKU_CATALOG.personal.formattedPrice} for Personal, ${SKU_CATALOG.couples.formattedPrice} for Couples (2 Personal Folios plus merged relationship chapters), and ${SKU_CATALOG.family.formattedPrice} for Family (up to 5 charts in your local Vault).`,
  },
  {
    q: 'Is ArcanaPair a subscription, and what happens if I do not receive a PDF email?',
    a: 'ArcanaPair has no subscriptions and no recurring billing. You also never have to wait on an email attachment: unlocked editions open directly inside your browser for immediate reading and local Print / Save as PDF, and you can restore access with the same Google account and order receipt. If an edition does not fit your expectations, email hello@arcanapair.com within 7 calendar days for a full refund.',
  },
  {
    q: 'Are ArcanaPair readings predictions or clinical assessments?',
    a: 'No. Every chart, Karmic Tail guide, 2027 Year Card, and folio on ArcanaPair consists of symbolic prompts for self-reflection only. Readings are cultural numerology commentary for journaling and conversation, not scientific measurements, diagnoses, financial advice, or predictions of future events.',
  },
] as const;
