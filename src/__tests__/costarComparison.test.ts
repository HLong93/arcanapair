import { describe, expect, it } from 'vitest';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { getRouteSeo } from '../lib/seo';

describe('ArcanaPair vs Co-Star', () => {
  it('keeps a single directory canonical across navigation variants', () => {
    for (const input of ['/vs-costar', '/vs-costar/', '/vs-costar/?utm_source=test#justice']) {
      const meta = getRouteSeo(input);
      expect(meta.path).toBe('/vs-costar/');
      expect(meta.canonical).toBe('https://arcanapair.com/vs-costar/');
      expect(meta.ogType).toBe('article');
      expect(meta.jsonLd).toContainEqual(expect.objectContaining({ '@type': 'Article', mainEntityOfPage: meta.canonical }));
      expect(meta.jsonLd.find(schema => schema['@type'] === 'FAQPage')?.mainEntity).toHaveLength(6);
    }
  });

  it('uses the calculator’s real sample centers for the Justice example', () => {
    const a = computeSoloMatrix(SAMPLE_PERSONAS.partnerA);
    const b = computeSoloMatrix(SAMPLE_PERSONAS.partnerB);
    const pair = computeCompatibilityFromCharts(a, b);
    expect([a.nodes.E.value, b.nodes.E.value, pair.nodes.E.value]).toEqual([10, 7, 8]);
  });
});

describe('Matrix-Destiny Alternative', () => {
  it('keeps a single directory canonical and 5-item FAQPage schema across navigation variants', () => {
    for (const input of ['/matrix-destiny-alternative', '/matrix-destiny-alternative/', '/matrix-destiny-alternative/?utm_source=test#merge-math']) {
      const meta = getRouteSeo(input);
      expect(meta.path).toBe('/matrix-destiny-alternative/');
      expect(meta.canonical).toBe('https://arcanapair.com/matrix-destiny-alternative/');
      expect(meta.ogType).toBe('article');
      expect(meta.description).toMatch(/for reflection only/i);
      expect(meta.jsonLd).toContainEqual(expect.objectContaining({ '@type': 'Article', mainEntityOfPage: meta.canonical }));
      expect(meta.jsonLd.find(schema => schema['@type'] === 'FAQPage')?.mainEntity).toHaveLength(5);
    }
  });
});
