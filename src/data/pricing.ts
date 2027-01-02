export const PRICING_PATH = '/pricing/' as const;

export interface PricingFaqItem {
  q: string;
  a: string;
}

export interface PricingComparisonRow {
  feature: string;
  free: string;
  personal: string;
  couples: string;
  family: string;
}

export const PRICING_COMPARISON_ROWS: readonly PricingComparisonRow[] = [
  {
    feature: '39-node Destiny Matrix calculator (Rule v1.1)',
    free: 'Included forever',
    personal: 'Included',
    couples: 'Included',
    family: 'Included',
  },
  {
    feature: '26 Karmic Tail lookups and 5-step prompts',
    free: 'Included forever',
    personal: 'Included',
    couples: 'Included',
    family: 'Included',
  },
  {
    feature: '2027 Personal Year Card and SVG export',
    free: 'Included forever',
    personal: 'Included',
    couples: 'Included',
    family: 'Included',
  },
  {
    feature: '12-chapter Personal Monograph Folio (PDF-ready)',
    free: 'Chapter 1 preview',
    personal: '1 full folio',
    couples: '2 full folios (A & B)',
    family: 'Up to 5 charts',
  },
  {
    feature: 'Couples compatibility chapters and repair scripts',
    free: 'Shared vertices preview',
    personal: 'Preview only',
    couples: '5 full chapters + poster kit',
    family: 'Compare any 2 from Vault',
  },
  {
    feature: 'Non-clinical Child Matrix and gift certificate',
    free: 'Core calculator preview',
    personal: 'Not included',
    couples: 'Not included',
    family: 'Included (printable)',
  },
  {
    feature: 'Account required before checkout',
    free: 'None',
    personal: 'None (guest checkout)',
    couples: 'None (guest checkout)',
    family: 'None (guest checkout)',
  },
  {
    feature: 'Payment model and refund window',
    free: '$0 always',
    personal: '$9.99 once, 7-day refund',
    couples: '$19.99 once, 7-day refund',
    family: '$29.99 once, 7-day refund',
  },
];

export const PRICING_FAQ: readonly PricingFaqItem[] = [
  {
    q: 'Are ArcanaPair editions one-time purchases or subscriptions?',
    a: 'Every paid edition is a single one-time payment in USD: $9.99 for Personal Folio, $19.99 for Couples Edition, and $29.99 for Family & Circle Pass. There is no subscription, no auto-renewal, and no recurring charge.',
  },
  {
    q: 'Do I need to sign in with Google before paying?',
    a: 'No. You can pay directly as a guest through Waffo without creating an account first. After payment, your access unlocks immediately in this browser via a signed HttpOnly cookie. You can also enter an optional backup email at checkout or afterward to receive a recovery link and AP-XXXX-XXXX-XXXX code for other devices.',
  },
  {
    q: 'How do I restore a purchase on another phone or computer?',
    a: 'Open the Restore section on this page and enter your AP-XXXX-XXXX-XXXX recovery code, or click the private #claim link sent to your backup email. If you purchased earlier using Google Sign-In, the secondary Google restore option remains available below the code form.',
  },
  {
    q: 'What is included in the 7-day refund policy?',
    a: 'Every one-time purchase is covered by a 7-day full refund policy. If a written edition is not helpful, email hello@arcanapair.com within 7 days of checkout with your receipt reference and we will issue a full refund.',
  },
  {
    q: 'Are my birth dates sent to Waffo or stored on your servers?',
    a: 'No. All Rule v1.1 Destiny Matrix calculations and Saved Vault records stay locally in your browser. Waffo receives only the edition SKU you selected ($9.99 Personal, $19.99 Couples, or $29.99 Family) and never sees your birth dates or names.',
  },
  {
    q: 'What does "For symbolic reflection only" mean?',
    a: 'ArcanaPair builds cultural numerology and self-reflection guides from date-based arithmetic. Readings are designed as journaling and conversation prompts only — they are never predictive, medical, legal, financial, or relationship-crisis advice.',
  },
];

export const PRICING_SAMPLE_HIGHLIGHTS: ReadonlyArray<{ title: string; detail: string }> = [
  {
    title: 'Chapter 01 — Core Temperament & Outer Impression',
    detail: 'Reads your day (A), month (B), year (C), outer D, and center E nodes together in plain English with exact Rule v1.1 derivations.',
  },
  {
    title: 'Chapter 04 — Karmic Tail 5-Step Reflection Reset',
    detail: 'Turns your inward-to-outward triad into five concrete daily habit experiments instead of abstract labels or guilt language.',
  },
  {
    title: 'Chapter 07 — Money & Love Line Practical Rhythm',
    detail: 'Explores how your core center interacts with communication, trust, and resource pacing without financial or predictive claims.',
  },
  {
    title: 'Appendix — Print-Ready A4 Folio & Verification Ledger',
    detail: 'Every node value and formula sum is listed explicitly so you can audit every number offline or print directly to PDF from your browser.',
  },
];
