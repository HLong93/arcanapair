import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { computeSoloMatrix } from '../lib/matrix';
import {
  MONEY_LINE_CANONICAL,
  MONEY_LINE_FAQ,
  MONEY_LINE_PATH,
  MONEY_LINE_PRESETS,
  computeMoneyLineReading,
  decodeMoneyLineIso,
  formatMoneyLineShareText,
} from '../lib/moneyLine';
import { resolveRoute } from '../lib/routes';
import { getRouteSeo } from '../lib/seo';
import { MoneyLinePage } from '../pages/MoneyLinePage';

const PARITY_DATES = [
  { year: 1988, month: 7, day: 14 },
  { year: 1912, month: 6, day: 23 },
  { year: 1907, month: 7, day: 6 },
  { year: 1934, month: 11, day: 9 },
  { year: 1991, month: 11, day: 22 },
  { year: 2000, month: 2, day: 29 },
  { year: 1900, month: 1, day: 1 },
  { year: 2100, month: 12, day: 31 },
  { year: 1999, month: 12, day: 29 },
  { year: 1975, month: 5, day: 30 },
  { year: 1984, month: 9, day: 28 },
  { year: 2002, month: 10, day: 22 },
  { year: 1969, month: 4, day: 17 },
];

describe('Money Line calculator engine parity & math traces', () => {
  it('matches computeSoloMatrix exactly across diverse Gregorian dates', () => {
    for (const birthDate of PARITY_DATES) {
      const full = computeSoloMatrix(birthDate);
      const reading = computeMoneyLineReading(birthDate);

      expect(reading.triad).toEqual(full.moneyLine);
      expect(reading.triadCode).toBe(full.moneyLine.join('-'));
      expect(reading.crossCheck.matchesFullMatrix).toBe(true);
      expect(reading.crossCheck.coreCenter).toBe(full.nodes.E.value);
      expect(reading.crossCheck.materialVertex).toBe(full.nodes.C.value);
      expect(reading.crossCheck.karmicTailKey).toBe(full.karmicTail.key);
      expect(reading.crossCheck.loveLineCode).toBe(full.loveLine.join('-'));

      for (const step of reading.derivationSteps) {
        expect(step.value).toBe(full.nodes[step.id].value);
        expect(step.formula).toBe(full.nodes[step.id].formula);
      }

      const [entry, hinge, amplifier] = reading.cards;
      expect(entry.nodeId).toBe('C2');
      expect(hinge.nodeId).toBe('M');
      expect(amplifier.nodeId).toBe('K');
      expect([hinge.node.value, amplifier.node.value, entry.node.value]).toEqual(full.moneyLine);
    }
  });

  it('produces exact <22 reduction traces for July 14, 1988 (preview plate)', () => {
    const reading = computeMoneyLineReading({ year: 1988, month: 7, day: 14, label: 'Preview Plate' });
    const byId = Object.fromEntries(reading.derivationSteps.map((s) => [s.id, s]));

    expect(byId.A.value).toBe(14);
    expect(byId.B.value).toBe(7);
    expect(byId.C.value).toBe(8);
    expect(byId.C.steps).toEqual([
      { from: 1988, expression: '1 + 9 + 8 + 8', to: 26 },
      { from: 26, expression: '2 + 6', to: 8 },
    ]);
    expect(byId.D.value).toBe(11);
    expect(byId.D.steps).toEqual([{ from: 29, expression: '2 + 9', to: 11 }]);
    expect(byId.E.value).toBe(4);
    expect(byId.E.steps).toEqual([{ from: 40, expression: '4 + 0', to: 4 }]);
    expect(byId.C2.value).toBe(12);
    expect(byId.D2.value).toBe(15);
    expect(byId.M.value).toBe(9);
    expect(byId.M.steps).toEqual([{ from: 27, expression: '2 + 7', to: 9 }]);
    expect(byId.K.value).toBe(21);
    expect(reading.triadCode).toBe('9-21-12');
  });

  it('reduces days above 22 accurately (June 23, 1912 -> A = 5)', () => {
    const reading = computeMoneyLineReading({ year: 1912, month: 6, day: 23, label: 'Alan Turing' });
    const nodeA = reading.derivationSteps.find((s) => s.id === 'A');
    expect(nodeA?.value).toBe(5);
    expect(nodeA?.steps).toEqual([{ from: 23, expression: '2 + 3', to: 5 }]);
  });

  it('decodes all presets cleanly and rejects invalid dates', () => {
    expect(MONEY_LINE_PRESETS).toHaveLength(3);
    for (const preset of MONEY_LINE_PRESETS) {
      const decoded = decodeMoneyLineIso(preset.iso, preset.birthDate.label);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.reading.isoDate).toBe(preset.iso);
      }
    }

    for (const bad of ['', 'not-a-date', '2023-02-29', '1899-05-01', '2101-01-01', '1989-11-31']) {
      const decoded = decodeMoneyLineIso(bad);
      expect(decoded.ok).toBe(false);
    }
  });

  it('formats zero-PII share summaries without the birth date', () => {
    const reading = computeMoneyLineReading({ year: 1988, month: 7, day: 14, label: 'Private Name' });
    const text = formatMoneyLineShareText(reading);

    expect(text).toContain('9-21-12');
    expect(text).toContain(MONEY_LINE_CANONICAL);
    expect(text).not.toContain('1988-07-14');
    expect(text).not.toContain('1988');
    expect(text).not.toContain('Private Name');
  });
});

describe('Money Line routing, SEO metadata & SSR smoke checks', () => {
  it('resolves trailing and non-trailing URLs and emits valid SEO schema', () => {
    expect(resolveRoute('/destiny-matrix-money-line-calculator/')).toBe(MONEY_LINE_PATH);
    expect(resolveRoute('/destiny-matrix-money-line-calculator')).toBe(MONEY_LINE_PATH);

    const seo = getRouteSeo(MONEY_LINE_PATH);
    expect(seo.canonical).toBe(MONEY_LINE_CANONICAL);
    expect(seo.title.length).toBeGreaterThanOrEqual(15);
    expect(seo.title.length).toBeLessThanOrEqual(80);
    expect(seo.description.length).toBeGreaterThanOrEqual(50);
    expect(seo.description.length).toBeLessThanOrEqual(200);
    expect(seo.jsonLd.some((item) => item['@type'] === 'WebApplication')).toBe(true);
    expect(seo.jsonLd.some((item) => item['@type'] === 'BreadcrumbList')).toBe(true);
    const faqSchema = seo.jsonLd.find((item) => item['@type'] === 'FAQPage');
    expect(faqSchema?.mainEntity).toHaveLength(MONEY_LINE_FAQ.length);
  });

  it('renders cleanly in SSR with one h1, date input, real prices, no select, and full FAQ parity', () => {
    const html = renderToStaticMarkup(
      createElement(MoneyLinePage, {
        onNavigate: vi.fn(),
        onInspectNode: vi.fn(),
        onOpenCheckout: vi.fn(),
      })
    );

    expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
    expect(html).toContain('type="date"');
    expect(html).not.toContain('<select');
    expect(html).not.toContain('\u00B7');
    expect(html).toContain('9-21-12');
    expect(html).toContain('$9.99');
    expect(html).toContain('$19.99');
    expect(html).toContain('$29.99');
    expect(html).not.toContain(['$', '4.99'].join(''));
    expect(html).not.toContain('<del');
    expect(html).not.toContain('line-through');
    for (const item of MONEY_LINE_FAQ) {
      expect(html).toContain(item.q);
      expect(html).toContain(item.a);
    }
  });
});
