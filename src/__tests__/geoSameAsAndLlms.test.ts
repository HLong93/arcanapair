import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import llmsFullTxt from '../../public/llms-full.txt?raw';
import pricingMd from '../../public/pricing.md?raw';
import {
  FOUNDER_SAME_AS,
  ORGANIZATION_JSONLD,
  ORGANIZATION_SAME_AS,
  SITE_ORIGIN,
  getRouteSeo,
} from '../lib/seo';
import { KARMIC_TAIL_GUIDE_CODES } from '../lib/routes';

const EXPECTED_FOUNDER_SAME_AS = [
  'https://www.youtube.com/@jamiehubuilds',
  'https://bsky.app/profile/jamiehubuilds.bsky.social',
  'https://x.com/jamiehubuilds',
  'https://dev.to/jamiehubuilds',
  'https://www.pinterest.com/jamiehubuilds/',
  'https://github.com/HLong93',
];

const EXPECTED_ORG_SAME_AS = [
  ...EXPECTED_FOUNDER_SAME_AS,
  'https://hlongstudio.hashnode.dev/',
];

describe('HLO-1404 GEO sameAs JSON-LD, llms-full.txt, and pricing.md', () => {
  it('embeds unified Organization + Person (@jamiehubuilds) sameAs in getRouteSeo("/")', () => {
    const meta = getRouteSeo('/');
    const orgs = meta.jsonLd.filter((item) => item['@type'] === 'Organization');
    expect(orgs).toHaveLength(1);

    const org = orgs[0];
    expect(org).toEqual(ORGANIZATION_JSONLD);
    expect(org['@context']).toBe('https://schema.org');
    expect(org['@type']).toBe('Organization');
    expect(org['@id']).toBe(`${SITE_ORIGIN}/#organization`);
    expect(org.name).toBe('ArcanaPair');
    expect(org.url).toBe(`${SITE_ORIGIN}/`);
    expect(org.logo).toBe(`${SITE_ORIGIN}/favicon.svg`);
    expect(String(org.description)).toContain('for reflection only');
    expect(org.sameAs).toEqual(EXPECTED_ORG_SAME_AS);
    expect(FOUNDER_SAME_AS).toEqual(EXPECTED_FOUNDER_SAME_AS);
    expect(ORGANIZATION_SAME_AS).toEqual(EXPECTED_ORG_SAME_AS);

    expect(org.founder).toEqual({
      '@type': 'Person',
      '@id': `${SITE_ORIGIN}/#founder`,
      name: 'Jamie Hu',
      alternateName: '@jamiehubuilds',
      sameAs: EXPECTED_FOUNDER_SAME_AS,
    });
    expect(org.parentOrganization).toEqual({
      '@type': 'Organization',
      name: 'HLong Studio',
      alternateName: '@jamiehubuilds',
      sameAs: EXPECTED_ORG_SAME_AS,
    });

    const serialized = JSON.stringify(meta.jsonLd);
    expect(serialized.toLowerCase()).not.toContain('hlongwebstudio');
    expect(serialized.toLowerCase()).not.toContain('aggregaterating');
    for (const item of meta.jsonLd) {
      expect(item['@context']).toBe('https://schema.org');
      expect(typeof item['@type']).toBe('string');
    }
  });

  it('keeps index.html static #ap-base-jsonld Organization payload in sync with getRouteSeo("/")', () => {
    const match = indexHtml.match(
      /<script id="ap-base-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    expect(match).not.toBeNull();
    const parsed = JSON.parse(match![1]) as Record<string, unknown>[];
    expect(Array.isArray(parsed)).toBe(true);

    const org = parsed.find((item) => item['@type'] === 'Organization');
    expect(org).toEqual(ORGANIZATION_JSONLD);

    const webApp = parsed.find((item) => item['@type'] === 'WebApplication');
    expect(webApp).toBeDefined();
    expect(webApp?.url).toBe(`${SITE_ORIGIN}/`);

    const serialized = JSON.stringify(parsed);
    expect(serialized.toLowerCase()).not.toContain('hlongwebstudio');
    expect(serialized.toLowerCase()).not.toContain('aggregaterating');
  });

  it('ships complete public/llms-full.txt with entity block, new routes, pricing truth, and reflection-only disclaimer', () => {
    expect(new TextEncoder().encode(llmsFullTxt).byteLength).toBeGreaterThanOrEqual(9000);
    expect(llmsFullTxt.startsWith('# ArcanaPair')).toBe(true);
    expect(llmsFullTxt).toContain('for personal reflection only');
    expect(llmsFullTxt).toContain('Jamie Hu');
    expect(llmsFullTxt).toContain('@jamiehubuilds');
    for (const url of EXPECTED_ORG_SAME_AS) {
      expect(llmsFullTxt).toContain(url);
    }
    expect(llmsFullTxt.toLowerCase()).not.toContain('hlongwebstudio');

    expect(llmsFullTxt).toContain('https://arcanapair.com/matrix-destiny-alternative/');
    expect(llmsFullTxt).toContain('https://arcanapair.com/destiny-matrix-money-line-calculator/');
    expect(llmsFullTxt).toContain('https://arcanapair.com/destiny-matrix-vs-four-pillars/');
    expect(llmsFullTxt).toContain('https://arcanapair.com/pricing.md');
    for (const code of KARMIC_TAIL_GUIDE_CODES) {
      expect(llmsFullTxt).toContain(`https://arcanapair.com/karmic-tail/${code}/`);
    }
    for (let num = 1; num <= 22; num++) {
      expect(llmsFullTxt).toContain(`https://arcanapair.com/arcana/${num}`);
    }

    expect(llmsFullTxt).toContain('$9.99');
    expect(llmsFullTxt).toContain('$19.99');
    expect(llmsFullTxt).toContain('$29.99');
    expect(llmsFullTxt).not.toMatch(/\$[1-8]\.\d{2}/);
  });

  it('ships compliant public/pricing.md with exact one-time tiers and reflection-only disclaimer', () => {
    expect(pricingMd.startsWith('# Pricing')).toBe(true);
    expect(pricingMd).toContain('$9.99 USD one-time');
    expect(pricingMd).toContain('$19.99 USD one-time');
    expect(pricingMd).toContain('$29.99 USD one-time');
    expect(pricingMd).toContain('7-Day Full Refund');
    expect(pricingMd).toContain('for personal reflection only');
    expect(pricingMd).toContain('@jamiehubuilds');
    expect(pricingMd).toContain('https://www.pinterest.com/jamiehubuilds/');
    expect(pricingMd.toLowerCase()).not.toContain('hlongwebstudio');
    expect(pricingMd).not.toMatch(/\$[1-8]\.\d{2}/);
  });
});
