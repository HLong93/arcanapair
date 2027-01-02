import { SKU_CATALOG } from '../lib/checkout';

export const MATRIX_DESTINY_PATH = '/matrix-destiny-alternative/';
export const matrixDestinyHeadline = 'A Transparent Matrix-Destiny Alternative for Couples & Self-Reflection';
export const matrixDestinyTitle = 'Matrix-Destiny Alternative: Free Compatibility & Open Math | ArcanaPair';
export const matrixDestinyDescription =
  'Looking for a free Matrix-Destiny alternative? Check Destiny Matrix compatibility and Karmic Tails in your browser with open Rule v1.1 math and no signup. For reflection only.';

// Keep the visible answers and the prerendered FAQPage JSON-LD strictly in sync.
export const matrixDestinyFaq = [
  {
    q: 'Is ArcanaPair’s Destiny Matrix compatibility calculator really free?',
    a: `Yes. You can run the compatibility matrix, inspect the Rule v1.1 math trace, explore the sample couple, and read all 26 Karmic Tails for free in your browser without creating an account. Paid folios (${SKU_CATALOG.personal.formattedPrice} Personal, ${SKU_CATALOG.couples.formattedPrice} Couples, ${SKU_CATALOG.family.formattedPrice} Family) are strictly optional one-time downloads.`,
  },
  {
    q: 'Why did ArcanaPair give me a different compatibility center than another calculator?',
    a: 'Different sites follow different merge conventions — some simply add the two personal centers, while ArcanaPair’s Rule v1.1 merges the outer corner nodes first and works inward. Neither convention is a scientific measurement; ArcanaPair shows every arithmetic step so you know exactly how your numbers were derived.',
  },
  {
    q: 'Do I need my partner’s birth time or permission?',
    a: 'You never need a birth time — Destiny Matrix calculations only use calendar dates. We do recommend asking your partner before running a chart together, or starting with the built-in fictional sample couple first. You can also share an invite link containing four derived values rather than a raw birthday.',
  },
  {
    q: 'Does a Destiny Matrix compatibility chart predict if a relationship will last?',
    a: 'No. ArcanaPair is strictly for reflection only (and entertainment). Archetype numbers are conversation prompts, not scores, clinical assessments, or predictions of relationship outcomes.',
  },
  {
    q: 'Are the paid reports a recurring subscription?',
    a: `No. Every edition — ${SKU_CATALOG.personal.formattedPrice} Personal, ${SKU_CATALOG.couples.formattedPrice} Couples, and ${SKU_CATALOG.family.formattedPrice} Family — is a one-time purchase with no auto-renewal. Preview the full writing style in our sample report before deciding.`,
  },
] as const;
