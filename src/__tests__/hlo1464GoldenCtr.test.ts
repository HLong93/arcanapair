import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeGoldenLedger } from '../components/HomeGoldenLedger';
import { ArcanaDetailPage } from '../pages/ArcanaDetailPage';
import { KarmicTailPage } from '../pages/KarmicTailPage';
import { FourPillarsComparisonPage } from '../pages/FourPillarsComparisonPage';
import { HOME_GOLDEN_FAQ } from '../data/homeGoldenCopy';
import { FOUR_PILLARS_PATH } from '../lib/routes';
import { getRouteSeo } from '../lib/seo';
import type { ArcanaNumber } from '../types/matrix';

const noop = () => undefined;

describe('HLO-1464 ArcanaPair golden-keyword CTR, diversion strips & one-time folio anchor', () => {
  it('enforces SERP-safe high-CTR Titles (<= 60) and Meta Descriptions (<= 158) across the 3 golden routes', () => {
    const home = getRouteSeo('/');
    expect(home.title).toBe('Destiny Matrix Calculator: Free Chart & Math | ArcanaPair');
    expect(home.title.length).toBeLessThanOrEqual(60);
    expect(home.description.length).toBeLessThanOrEqual(158);
    expect(home.description.toLowerCase()).toContain('for reflection only');

    const karmic = getRouteSeo('/karmic-tail');
    expect(karmic.title).toBe('Karmic Tail Calculator: Free 3-Number Lookup | ArcanaPair');
    expect(karmic.title.length).toBeLessThanOrEqual(60);
    expect(karmic.description.length).toBeLessThanOrEqual(158);
    expect(karmic.description.toLowerCase()).toContain('for reflection only');

    const fp = getRouteSeo(FOUR_PILLARS_PATH);
    expect(fp.title).toBe('Four Pillars of Destiny vs Destiny Matrix | ArcanaPair');
    expect(fp.title.length).toBeLessThanOrEqual(60);
    expect(fp.description.length).toBeLessThanOrEqual(158);
    expect(fp.description.toLowerCase()).toContain('reflection only');

    // Sync homepage FAQPage JSON-LD 1:1 with visible HOME_GOLDEN_FAQ
    const homeFaq = home.jsonLd.find((s) => s['@type'] === 'FAQPage');
    expect(homeFaq?.mainEntity).toHaveLength(HOME_GOLDEN_FAQ.length);
  });

  it('renders HomeGoldenLedger with 4-tier one-time pricing anchor, zero /pricing dead links, and synced FAQs', () => {
    const html = renderToStaticMarkup(
      createElement(HomeGoldenLedger, {
        onFocusCalculator: noop,
        onOpenCheckout: noop,
        onNavigate: noop,
      })
    );
    expect(html).toContain('Check your whole chart free before paying a cent');
    expect(html).toContain('Open math you can verify with pencil and paper');
    expect(html).toContain('Want the full written folio? Pay once, print locally, zero subscriptions.');
    expect(html).toContain('$9.99 once');
    expect(html).toContain('$19.99 once');
    expect(html).toContain('$29.99 once');
    expect(html).toContain('href="/sample-report"');
    expect(html).toContain('href="/methodology"');
    expect(html).toContain('href="/karmic-tail"');
    expect(html).toContain('href="/destiny-matrix-money-line-calculator/"');
    expect(html).toContain('href="/2027-forecast/"');
    expect(html).toContain('href="/compatibility"');
    expect(html).toContain('href="/destiny-matrix-vs-four-pillars/"');
    expect(html).toContain('href="/matrix-destiny-alternative/"');
    expect(html).not.toContain('href="/pricing');
    expect(html).toContain('for self-reflection and conversation only');
    for (const entry of HOME_GOLDEN_FAQ) {
      expect(html).toContain(entry.q);
      expect(html).toContain(entry.a);
    }
  });

  it('places the above-the-fold diversion strip BEFORE <h1> on /arcana/9 and /arcana/15', () => {
    for (const n of [9, 15] as ArcanaNumber[]) {
      const html = renderToStaticMarkup(
        createElement(ArcanaDetailPage, {
          arcanaNumber: n,
          onNavigate: noop,
          onInspectNode: noop,
        })
      );
      const stripIdx = html.indexOf('Want your full chart instead of one card?');
      const h1Idx = html.indexOf('<h1');
      expect(stripIdx, `/arcana/${n} missing top diversion strip`).toBeGreaterThan(-1);
      expect(h1Idx).toBeGreaterThan(stripIdx);
      expect(html).toContain('href="/"');
      expect(html).toContain('href="/karmic-tail"');
      expect(html).toContain(`href="${FOUR_PILLARS_PATH}"`);
    }
  });

  it('renders high-CTR hero actions and trust strips on /karmic-tail and /destiny-matrix-vs-four-pillars/', () => {
    const karmicHtml = renderToStaticMarkup(
      createElement(KarmicTailPage, {
        onNavigate: noop,
        onInspectNode: noop,
        onOpenPoster: noop,
      })
    );
    expect(karmicHtml).toContain('<h1>Karmic Tail Calculator</h1>');
    expect(karmicHtml).toContain('Decode my 3 numbers');
    expect(karmicHtml).toContain('I already know my 3 numbers');
    expect(karmicHtml).toContain('All 26 solo triads decoded free');

    const fpHtml = renderToStaticMarkup(
      createElement(FourPillarsComparisonPage, { onNavigate: noop })
    );
    expect(fpHtml).toContain('<h1>Four Pillars of Destiny (BaZi) vs. Destiny Matrix</h1>');
    expect(fpHtml).toContain('Run the free date-only Destiny Matrix');
    expect(fpHtml).toContain('Compare BaZi vs. Destiny Matrix');
    expect(fpHtml).toContain('Clear boundary: no fake BaZi claims');
  });
});
