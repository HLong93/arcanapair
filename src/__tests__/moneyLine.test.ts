import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { computePersonalYear, computeSoloMatrix } from '../lib/matrix';
import {
  CORE_MONEY_MATRIX,
  MONEY_LINE_CANONICAL,
  MONEY_LINE_FAQ,
  MONEY_LINE_PATH,
  MONEY_LINE_PRESETS,
  MONEY_QUADRANT_META,
  computeMoneyLineReading,
  decodeMoneyLineInput,
  decodeMoneyLineIso,
  formatMoneyLineShareText,
} from '../lib/moneyLine';
import { resolveRoute } from '../lib/routes';
import { getRouteSeo } from '../lib/seo';
import { MoneyLinePage } from '../pages/MoneyLinePage';
import type { ArcanaQuadrant } from '../types/matrix';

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

const ALL_QUADRANTS: readonly ArcanaQuadrant[] = ['architect', 'catalyst', 'luminance', 'depth'];

describe('Money Line calculator engine parity & math traces', () => {
  it('matches computeSoloMatrix and computePersonalYear exactly across diverse Gregorian dates', () => {
    for (const birthDate of PARITY_DATES) {
      const full = computeSoloMatrix(birthDate);
      const reading = computeMoneyLineReading(birthDate);
      const py2027 = computePersonalYear(full, 2027, birthDate);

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

      // Personal Folio dynamic preview parity
      expect(reading.personalFolioPreview.loveMoneyBridgeCode).toBe(
        `${full.nodes.L.value}-${full.nodes.M.value}-${full.nodes.K.value}`
      );
      expect(reading.personalFolioPreview.karmicTailCode).toBe(full.karmicTail.key);
      expect(reading.personalFolioPreview.personalYear2027.personalYearArcana).toBe(
        py2027.personalYearArcana
      );
      expect(reading.personalFolioPreview.modules).toHaveLength(4);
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

  it('covers all 16 Core (E) x Money (K) 4-quadrant contradiction mappings cleanly', () => {
    for (const coreQ of ALL_QUADRANTS) {
      expect(MONEY_QUADRANT_META[coreQ].title.length).toBeGreaterThan(5);
      for (const moneyQ of ALL_QUADRANTS) {
        const entry = CORE_MONEY_MATRIX[coreQ][moneyQ];
        expect(entry).toBeDefined();
        expect(entry.hasTension).toBe(coreQ !== moneyQ);
        expect(entry.headline.length).toBeGreaterThan(12);
        expect(entry.inTheMinus.length).toBeGreaterThan(40);
        expect(entry.inThePlus.length).toBeGreaterThan(40);
        expect(entry.tensionReason.length).toBeGreaterThan(40);
      }
    }

    // Verify real charts produce both tension and aligned outputs with Hinge M bridge
    const kahlo = computeMoneyLineReading({ year: 1907, month: 7, day: 6, label: 'Frida Kahlo' });
    expect(kahlo.contradiction.coreArcana.number).toBe(6);
    expect(kahlo.contradiction.coreQuadrant).toBe('luminance');
    expect(kahlo.contradiction.hingeBridge).toContain(String(kahlo.chart.nodes.M.value));

    const preview = computeMoneyLineReading({ year: 1988, month: 7, day: 14, label: 'Preview Plate' });
    expect(preview.contradiction.coreQuadrant).toBe('architect');
    expect(preview.contradiction.moneyQuadrant).toBe('architect');
    expect(preview.contradiction.hasTension).toBe(false);
    expect(preview.contradiction.entryShiftNote).toBeTruthy();

    // Ensure at least one parity date triggers cross-quadrant tension
    const tensionDates = PARITY_DATES.map((d) => computeMoneyLineReading(d)).filter(
      (r) => r.contradiction.hasTension
    );
    expect(tensionDates.length).toBeGreaterThanOrEqual(4);
  });

  it('decodes all presets, forgiving date formats, and rejects invalid dates', () => {
    expect(MONEY_LINE_PRESETS).toHaveLength(3);
    for (const preset of MONEY_LINE_PRESETS) {
      const decoded = decodeMoneyLineIso(preset.iso, preset.birthDate.label);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.reading.isoDate).toBe(preset.iso);
      }
    }

    for (const forgiving of ['1988-07-14', '07/14/1988', '14 Jul 1988', 'July 14, 1988']) {
      const decoded = decodeMoneyLineInput(forgiving);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.reading.isoDate).toBe('1988-07-14');
        expect(decoded.reading.triadCode).toBe('9-21-12');
      }
    }

    for (const bad of ['', 'not-a-date', '2023-02-29', '1899-05-01', '2101-01-01', '1989-11-31']) {
      const decoded = decodeMoneyLineIso(bad);
      expect(decoded.ok).toBe(false);
    }
  });

  it('formats zero-PII share summaries without birth date, year, or name', () => {
    const reading = computeMoneyLineReading({ year: 1988, month: 7, day: 14, label: 'Private Name' });
    const text = formatMoneyLineShareText(reading);

    expect(text).toContain('9-21-12');
    expect(text).toContain(reading.contradiction.headline);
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

  it('renders cleanly in SSR with contradiction decoder, privacy mask, $9.99 bridge, real prices, and full FAQ parity', () => {
    const html = renderToStaticMarkup(
      createElement(MoneyLinePage, {
        onNavigate: vi.fn(),
        onInspectNode: vi.fn(),
        onOpenCheckout: vi.fn(),
      })
    );

    expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
    expect(html).toContain('type="date"');
    expect(html).toContain('Privacy Mask');
    expect(html).toContain('In the Minus');
    expect(html).toContain('In the Plus');
    expect(html).toContain('Core (E) vs. Money Axis (K) Contradiction Decoder');
    expect(html).toContain('One-time $9.99 (vs $19–$29/mo subscriptions elsewhere)');
    expect(html).toContain('Opens instantly in browser for A4 PDF');
    expect(html).toContain('7-day refund policy');
    expect(html).toContain('data-shipsite-cta="money-line-personal-folio"');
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
