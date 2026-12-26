import { describe, expect, it } from 'vitest';
import { ARCANA_DATA } from '../data/arcana';
import { KARMIC_TAILS } from '../data/karmicTails';
import { COMPATIBILITY_DATA, SAMPLE_PERSONAS } from '../data/compatibility';
import { SKU_CATALOG, getCheckoutConfig } from '../lib/checkout';
import { reduce22 } from '../lib/matrix';

const RAW_PROJECT_FILES = import.meta.glob<string>(
  [
    '../**/*.{ts,tsx,css}',
    '!../__tests__/compliance.test.ts',
    '../../index.html',
    '../../wrangler.toml',
    '../../public/_redirects',
    '../../public/robots.txt',
    '../../public/sitemap.xml',
  ],
  { query: '?raw', import: 'default', eager: true }
);

describe('ArcanaPair compliance & data integrity audit', () => {
  it('loads all core project files for static compliance scanning', () => {
    expect(Object.keys(RAW_PROJECT_FILES).length).toBeGreaterThanOrEqual(25);
  });

  it('contains zero references to banned payment platforms anywhere in the repo', () => {
    const bannedPatterns = [/paddle/i, /lemon\s*squeezy/i, /lemonsqueezy/i];
    const hits: string[] = [];

    for (const [file, content] of Object.entries(RAW_PROJECT_FILES)) {
      for (const pattern of bannedPatterns) {
        if (pattern.test(content)) {
          hits.push(`${file} matched ${pattern}`);
        }
      }
    }

    expect(hits).toEqual([]);
  });

  it('avoids predictive, doom, medical, financial, anti-refund, and $4.99 red-line claims', () => {
    const hardRedLines = [
      /guaranteed\s+divorce/i,
      /will\s+cheat/i,
      /will\s+become\s+rich/i,
      /predict\s+your\s+future/i,
      /\bcures\s/i,
      /prescription/i,
      /investment\s+advice/i,
      /all\s+sales\s+are\s+final/i,
      /no\s+refunds/i,
      /\$4\.99/,
    ];
    const hits: string[] = [];

    for (const [file, content] of Object.entries(RAW_PROJECT_FILES)) {
      for (const pattern of hardRedLines) {
        if (pattern.test(content)) {
          hits.push(`${file} matched ${pattern}`);
        }
      }
    }

    expect(hits).toEqual([]);
  });

  it('contains zero middle-dot meta separators across UI and config strings', () => {
    const hits: string[] = [];
    for (const [file, content] of Object.entries(RAW_PROJECT_FILES)) {
      if (content.includes('·')) {
        hits.push(file);
      }
    }
    expect(hits).toEqual([]);
  });

  it('defines all 22 unique Major Arcana with continental numbering (VIII = Justice, XI = Strength)', () => {
    const keys = Object.keys(ARCANA_DATA).map(Number).sort((a, b) => a - b);
    expect(keys).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));

    const titles = new Set(keys.map((k) => ARCANA_DATA[k].title));
    expect(titles.size).toBe(22);

    expect(ARCANA_DATA[8].roman).toBe('VIII');
    expect(ARCANA_DATA[8].title.toLowerCase()).toContain('justice');
    expect(ARCANA_DATA[11].roman).toBe('XI');
    expect(ARCANA_DATA[11].title.toLowerCase()).toContain('strength');
  });

  it('defines 26 unique verified Karmic Tails satisfying both Rule v1.0 invariants', () => {
    expect(KARMIC_TAILS).toHaveLength(26);

    const uniqueKeys = new Set(KARMIC_TAILS.map((t) => t.key));
    expect(uniqueKeys.size).toBe(26);

    for (const tail of KARMIC_TAILS) {
      expect(tail.key).toBe(`${tail.inner}-${tail.middle}-${tail.outer}`);
      expect(tail.middle).toBe(reduce22(tail.inner + tail.outer));
      expect(tail.inner % 9).toBe((3 * tail.outer) % 9);
      expect(tail.inner % 3).toBe(0);
    }
  });

  it('defines all 22 compatibility archetypes and valid sample personas', () => {
    const keys = Object.keys(COMPATIBILITY_DATA).map(Number).sort((a, b) => a - b);
    expect(keys).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
    expect(SAMPLE_PERSONAS.partnerA.name).toBeTruthy();
    expect(SAMPLE_PERSONAS.partnerB.name).toBeTruthy();
  });

  it('configures Personal ($9.99) and Couples ($19.99) SKUs cleanly', () => {
    expect(SKU_CATALOG.personal.priceUsd).toBe(9.99);
    expect(SKU_CATALOG.personal.formattedPrice).toBe('$9.99');
    expect(SKU_CATALOG.couples.priceUsd).toBe(19.99);
    expect(SKU_CATALOG.couples.formattedPrice).toBe('$19.99');
    expect(['waffo', 'paypal', 'creem', 'demo']).toContain(getCheckoutConfig().provider);
  });

  it('ships required Cloudflare Pages, SEO, and Google Fonts config files', () => {
    expect(RAW_PROJECT_FILES['../../public/_redirects']).toContain('/* /index.html 200');
    expect(RAW_PROJECT_FILES['../../wrangler.toml']).toContain('pages_build_output_dir = "dist"');
    expect(RAW_PROJECT_FILES['../../public/robots.txt']).toContain('Sitemap:');
    const sitemap = RAW_PROJECT_FILES['../../public/sitemap.xml'] ?? '';
    for (const route of ['/sample-report', '/methodology', '/legal']) {
      expect(sitemap).toContain(route);
    }
    const indexHtml = RAW_PROJECT_FILES['../../index.html'] ?? '';
    expect(indexHtml).toContain('Cinzel');
    expect(indexHtml).toContain('Cormorant+Garamond');
    expect(indexHtml).toContain('Source+Sans+3');
    expect(indexHtml).toContain('#101A17');
    expect(indexHtml).toContain('#F5F0E6');
  });

  it('contains zero native <select> elements in React UI components or pages', () => {
    const hits: string[] = [];
    for (const [file, content] of Object.entries(RAW_PROJECT_FILES)) {
      if (!file.endsWith('.tsx')) continue;
      // Strip block & line comments before checking for JSX <select> elements
      const stripped = content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      if (/<select[\s>]/i.test(stripped)) {
        hits.push(file);
      }
    }
    expect(hits).toEqual([]);
  });
});
