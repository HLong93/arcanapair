import { describe, expect, it } from 'vitest';
import { ARCANA_DATA } from '../data/arcana';
import { KARMIC_TAILS } from '../data/karmicTails';
import { COMPATIBILITY_DATA, SAMPLE_PERSONAS } from '../data/compatibility';
import { SKU_CATALOG, getCheckoutConfig } from '../lib/checkout';
import { reduce22 } from '../lib/matrix';

const RAW_PROJECT_FILES = import.meta.glob<string>(
  [
    '../**/*.{ts,tsx,css}',
    '../../edge/**/*.{ts,tsx}',
    '!../__tests__/compliance.test.ts',
    '../../index.html',
    '../../wrangler.toml',
    '../../public/_redirects',
    '../../public/_routes.json',
    '../../public/404.html',
    '../../public/robots.txt',
    '../../public/llms.txt',
    '../../public/llms-full.txt',
    '../../public/pricing.md',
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

  it('avoids predictive, doom, medical, clinical, financial, anti-refund, and $4.99 red-line claims', () => {
    const hardRedLines = [
      /guaranteed\s+divorce/i,
      /will\s+cheat/i,
      /will\s+become\s+rich/i,
      /predict\s+your\s+future/i,
      /will\s+happen/i,
      /best\s+time\s+to\s+negotiate/i,
      /cosmic\s+window/i,
      /\bcures\s/i,
      /prescription/i,
      /investment\s+advice/i,
      /\bADHD\b/i,
      /\bautism\b/i,
      /trauma\s+therapy/i,
      /body\s+karma/i,
      /\bdiagnose\b/i,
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

  it('ensures childMatrix.ts (when present) contains zero clinical or diagnostic wording', () => {
    const childFile = RAW_PROJECT_FILES['../data/childMatrix.ts'];
    expect(childFile).toBeDefined();
    const clinicalPatterns = [
      /\bADHD\b/i,
      /\bautism\b/i,
      /trauma\s+therapy/i,
      /\bdiagnose\b/i,
      /body\s+karma/i,
      /disorder/i,
      /psychiatric/i,
    ];
    const hits: string[] = [];
    for (const pattern of clinicalPatterns) {
      if (childFile && pattern.test(childFile)) {
        hits.push(`childMatrix.ts matched ${pattern}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('reserves middle dots for approved UI strings only', () => {
    const allowed: Record<string, string> = {
      '../components/UnlockTrust.tsx': 'One-Time Unlock \u00B7 No Subscription \u00B7 100% Local Calculation',
      '../lib/arcanaLookup.ts': "export const ARCANA_LABEL_SEPARATOR = ' \u00B7 ';",
    };
    for (const [file, approved] of Object.entries(allowed)) {
      expect(RAW_PROJECT_FILES[file]).toContain(approved);
    }
    const hits: string[] = [];
    for (const [file, content] of Object.entries(RAW_PROJECT_FILES)) {
      const approved = allowed[file];
      const rest = approved ? content.replace(approved, '') : content;
      if (rest.includes('\u00B7')) {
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

  it('defines 26 unique verified Karmic Tails satisfying both Rule v1.1 invariants', () => {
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

  it('configures Personal ($9.99), Couples ($19.99), and Family ($29.99) SKUs cleanly', () => {
    expect(SKU_CATALOG.personal.priceUsd).toBe(9.99);
    expect(SKU_CATALOG.personal.formattedPrice).toBe('$9.99');
    expect(SKU_CATALOG.couples.priceUsd).toBe(19.99);
    expect(SKU_CATALOG.couples.formattedPrice).toBe('$19.99');
    expect(SKU_CATALOG.family.priceUsd).toBe(29.99);
    expect(SKU_CATALOG.family.formattedPrice).toBe('$29.99');
    expect(['waffo', 'paypal', 'creem', 'demo']).toContain(getCheckoutConfig().provider);
  });

  it('ships required Cloudflare Pages, full 56-URL sitemap with 100% lastmod, SEO, and Google Fonts config files', () => {
    // A root 404 disables the implicit Pages SPA fallback. No wildcard rewrite may mask it.
    expect(RAW_PROJECT_FILES['../../public/_redirects']).not.toMatch(/^\s*\/\*\s+\S+\s+200/m);
    const notFound = RAW_PROJECT_FILES['../../public/404.html'];
    expect(notFound).toContain('noindex');
    expect(notFound).toContain('Page not found');
    expect(notFound).not.toMatch(/canonical|<script\b|http-equiv="refresh"/i);
    expect(JSON.parse(RAW_PROJECT_FILES['../../public/_routes.json'])).toEqual({
      version: 1, include: ['/*'], exclude: [],
    });
    expect(RAW_PROJECT_FILES['../../wrangler.toml']).toContain('pages_build_output_dir = "dist"');
    expect(RAW_PROJECT_FILES['../../public/robots.txt']).toContain('Sitemap:');

    const sitemap = RAW_PROJECT_FILES['../../public/sitemap.xml'] ?? '';
    const locs = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
    const lastmods = Array.from(sitemap.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g), (m) => m[1]);
    expect(locs).toHaveLength(56);
    expect(new Set(locs).size).toBe(56);
    expect(lastmods).toHaveLength(56);
    expect(sitemap).not.toContain('/widgets/');
    expect(sitemap).not.toContain('/embed/');
    const llms = RAW_PROJECT_FILES['../../public/llms.txt'];
    expect(llms).toContain('(https://arcanapair.com/vs-costar/)');
    expect(llms).toContain('(https://arcanapair.com/destiny-matrix-vs-four-pillars/)');
    expect(llms).toContain('(https://arcanapair.com/matrix-destiny-alternative/)');
    expect(llms).toContain('(https://arcanapair.com/vs-thematrixofdestiny/)');
    expect(llms).toContain('(https://arcanapair.com/destiny-matrix-love-line-calculator/)');
    for (const [, url] of llms.matchAll(/\]\(([^)]+)\)/g)) expect(locs).toContain(url);

    for (const route of [
      'https://arcanapair.com/',
      'https://arcanapair.com/es/',
      'https://arcanapair.com/de/',
      'https://arcanapair.com/fr/',
      'https://arcanapair.com/ja/',
      'https://arcanapair.com/pt/',
      'https://arcanapair.com/es/compatibilidad/',
      'https://arcanapair.com/pt/compatibilidade/',
      'https://arcanapair.com/es/cola-karmica/',
      'https://arcanapair.com/pt/cauda-carmica/',
      'https://arcanapair.com/es/linea-del-dinero/',
      'https://arcanapair.com/pt/linha-do-dinheiro/',
      'https://arcanapair.com/compatibility',
      'https://arcanapair.com/2027-forecast/',
      'https://arcanapair.com/vs-costar/',
      'https://arcanapair.com/destiny-matrix-vs-four-pillars/',
      'https://arcanapair.com/matrix-destiny-alternative/',
      'https://arcanapair.com/vs-thematrixofdestiny/',
      'https://arcanapair.com/help/',
      'https://arcanapair.com/for-couples/',
      'https://arcanapair.com/karmic-tail',
      'https://arcanapair.com/karmic-tail/9-9-18/',
      'https://arcanapair.com/karmic-tail/18-9-9/',
      'https://arcanapair.com/karmic-tail/18-6-6/',
      'https://arcanapair.com/karmic-tail/9-21-12/',
      'https://arcanapair.com/karmic-tail/15-20-5/',
      'https://arcanapair.com/karmic-tail/6-17-11/',
      'https://arcanapair.com/destiny-matrix-money-line-calculator/',
      'https://arcanapair.com/destiny-matrix-love-line-calculator/',
      'https://arcanapair.com/child-matrix',
      'https://arcanapair.com/arcana',
      'https://arcanapair.com/sample-report',
      'https://arcanapair.com/methodology',
      'https://arcanapair.com/legal',
    ]) {
      expect(locs).toContain(route);
    }
    for (let num = 1; num <= 22; num++) {
      expect(locs).toContain(`https://arcanapair.com/arcana/${num}`);
    }

    const indexHtml = RAW_PROJECT_FILES['../../index.html'] ?? '';
    expect(indexHtml).toContain('Cinzel');
    expect(indexHtml).toContain('Cormorant+Garamond');
    expect(indexHtml).toContain('Source+Sans+3');
    expect(indexHtml).toMatch(/#(?:060B0A|101A17)/);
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
