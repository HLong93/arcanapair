import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArcanaDetailPage } from '../pages/ArcanaDetailPage';
import { KarmicTailPage } from '../pages/KarmicTailPage';
import { KarmicTailGuidePage } from '../pages/KarmicTailGuidePage';
import { FourPillarsComparisonPage } from '../pages/FourPillarsComparisonPage';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { decodeTail } from '../lib/karmicDecoder';
import { FOUR_PILLARS_PATH, KARMIC_TAIL_GUIDE_CODES, resolveRoute } from '../lib/routes';
import { getRouteSeo, KARMIC_FAQ, SITE_ORIGIN } from '../lib/seo';
import type { ArcanaNumber } from '../types/matrix';

const noop = () => undefined;

describe('HLO-1251 Arcana backlinks, Karmic Tail pSEO guides, and Four Pillars comparison', () => {
  it('renders contextual /karmic-tail and / backlinks on all 22 /arcana/* pages, plus Top 2 bridges on 9 & 15', () => {
    for (let n = 1; n <= 22; n++) {
      const html = renderToStaticMarkup(
        createElement(ArcanaDetailPage, {
          arcanaNumber: n as ArcanaNumber,
          onNavigate: noop,
          onInspectNode: noop,
        })
      );
      expect(html, `/arcana/${n} missing /karmic-tail link`).toContain('href="/karmic-tail"');
      expect(html, `/arcana/${n} missing / link`).toContain('href="/"');
      expect(html.toLowerCase(), `/arcana/${n} missing reflection-only note`).toContain('for reflection only');

      if (n === 9 || n === 15) {
        expect(html, `/arcana/${n} missing Four Pillars bridge`).toContain(
          `href="${FOUR_PILLARS_PATH}"`
        );
      }
    }
  });

  it('updates /karmic-tail SEO metadata, reading-order guidance, 6 featured guide links, $9.99 bridge, and 5 FAQs', () => {
    const meta = getRouteSeo('/karmic-tail');
    expect(meta.canonical).toBe(`${SITE_ORIGIN}/karmic-tail`);
    expect(meta.title).toBe('Karmic Tail Calculator: Free 3-Number Lookup | ArcanaPair');
    expect(meta.description).toContain('for reflection only');
    expect(KARMIC_FAQ).toHaveLength(5);

    const html = renderToStaticMarkup(
      createElement(KarmicTailPage, {
        onNavigate: noop,
        onInspectNode: noop,
        onOpenPoster: noop,
      })
    );
    expect(html).toContain('Free Karmic Tail Calculator &amp; 3-Number Decoder');
    expect(html).toContain('Reading order:');
    expect(html).toContain('$9.99');
    expect(html).toContain('$19.99');
    expect(html).toContain('$29.99');
    expect(html).toContain('for reflection only');
    expect(html).toContain('href="/sample-report"');
    for (const code of KARMIC_TAIL_GUIDE_CODES) {
      expect(html).toContain(`href="/karmic-tail/${code}/"`);
    }

    const lookup92112 = decodeTail('numbers', '9-21-12');
    expect(lookup92112.status).toBe('unmatched');
    if (lookup92112.status === 'unmatched') {
      expect(lookup92112.variantGuide).toBe('9-21-12');
    }
  });

  it('verifies all 6 karmic tail pSEO guides have unique SEO metadata, Article + FAQPage + BreadcrumbList, and exact math', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const headings = new Set<string>();

    for (const code of KARMIC_TAIL_GUIDE_CODES) {
      const path = `/karmic-tail/${code}/`;
      expect(resolveRoute(`/karmic-tail/${code}`)).toBe(path);
      expect(resolveRoute(path)).toBe(path);

      const meta = getRouteSeo(path);
      expect(meta.canonical).toBe(`${SITE_ORIGIN}${path}`);
      expect(meta.ogType).toBe('article');
      titles.add(meta.title);
      descriptions.add(meta.description);

      const types = meta.jsonLd.map((s) => s['@type']);
      expect(types).toEqual(expect.arrayContaining(['Article', 'FAQPage', 'BreadcrumbList']));

      const html = renderToStaticMarkup(
        createElement(KarmicTailGuidePage, { code, onNavigate: noop })
      );
      const h1Match = /<h1[^>]*>(.*?)<\/h1>/.exec(html);
      expect(h1Match?.[1]).toBeTruthy();
      headings.add(h1Match![1]);
      expect(html).toContain('href="/karmic-tail"');
      expect(html).toContain('href="/"');
      expect(html).toContain('href="/compatibility"');
      expect(html.toLowerCase()).toContain('for reflection only');
    }

    expect(titles.size).toBe(6);
    expect(descriptions.size).toBe(6);
    expect(headings.size).toBe(6);

    // Verify Rule v1.1 worked examples published on the 6 guide pages
    expect(computeSoloMatrix({ year: 1995, month: 11, day: 1 }).karmicTail.key).toBe('9-9-18');
    expect(computeSoloMatrix({ year: 1995, month: 12, day: 27 }).karmicTail.key).toBe('18-9-9');
    expect(computeSoloMatrix({ year: 1995, month: 12, day: 15 }).karmicTail.key).toBe('18-6-6');
    expect(computeSoloMatrix({ year: 1995, month: 12, day: 23 }).karmicTail.key).toBe('15-20-5');
    expect(computeSoloMatrix({ year: 1995, month: 12, day: 20 }).karmicTail.key).toBe('6-17-11');

    // Verify 9-21-12 merged Couples Compatibility worked example
    const partnerA = computeSoloMatrix({ year: 1988, month: 8, day: 7 });
    const partnerB = computeSoloMatrix({ year: 1989, month: 12, day: 13 });
    const pair = computeCompatibilityFromCharts(partnerA, partnerB);
    expect(pair.karmicTail.key).toBe('9-21-12');
    expect(computeSoloMatrix({ year: 1981, month: 7, day: 22 }).karmicTail.key).toBe('18-3-12');
  });

  it('verifies /destiny-matrix-vs-four-pillars/ SEO metadata, honest BaZi comparison, and bidirectional links', () => {
    expect(resolveRoute('/destiny-matrix-vs-four-pillars')).toBe(FOUR_PILLARS_PATH);
    const meta = getRouteSeo(FOUR_PILLARS_PATH);
    expect(meta.canonical).toBe(`${SITE_ORIGIN}${FOUR_PILLARS_PATH}`);
    expect(meta.ogType).toBe('article');
    expect(meta.title).toBe('Destiny Matrix vs Four Pillars of Destiny | ArcanaPair');
    expect(meta.jsonLd.map((s) => s['@type'])).toEqual(
      expect.arrayContaining(['Article', 'FAQPage', 'BreadcrumbList'])
    );
    expect(meta.jsonLd.find((s) => s['@type'] === 'FAQPage')?.mainEntity).toHaveLength(6);

    const html = renderToStaticMarkup(createElement(FourPillarsComparisonPage, { onNavigate: noop }));
    expect(html).toContain('Destiny Matrix vs. Four Pillars of Destiny (BaZi)');
    expect(html).toContain('does not calculate Chinese BaZi');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/arcana/15"');
    expect(html).toContain('href="/arcana/9"');
    expect(html).toContain('href="/karmic-tail"');
    expect(html).toContain('href="/vs-costar/"');
    expect(html).toContain('$9.99 Personal');
    expect(html).toContain('$19.99 Couples');
    expect(html).toContain('$29.99 Family');
    expect(html.toLowerCase()).toContain('for reflection only');
  });
});
