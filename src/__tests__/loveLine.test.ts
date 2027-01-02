// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FormulaDrawer } from '../components/FormulaDrawer';
import { SKU_CATALOG } from '../lib/checkout';
import { computeSoloMatrix } from '../lib/matrix';
import type { MatrixChart, NodeId } from '../types/matrix';
import {
  LOVE_LINE_CANONICAL,
  LOVE_LINE_FAQ,
  LOVE_LINE_PATH,
  LOVE_LINE_PRESETS,
  PRIVACY_MASKED_ISO,
  computeLoveLineReading,
  decodeLoveLineIso,
  formatLoveLineShareText,
  maskIsoDateForPrivacy,
} from '../lib/loveLine';
import { resolveRoute } from '../lib/routes';
import { getRouteSeo } from '../lib/seo';
import { LoveLinePage } from '../pages/LoveLinePage';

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
  { year: 1994, month: 3, day: 27 },
];

let activeRoot: Root | null = null;
let activeContainer: HTMLDivElement | null = null;

afterEach(async () => {
  if (activeRoot) {
    await act(async () => activeRoot?.unmount());
    activeRoot = null;
  }
  if (activeContainer) {
    activeContainer.remove();
    activeContainer = null;
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function mountLoveLinePage(overrides?: {
  onNavigate?: ReturnType<typeof vi.fn>;
  onInspectNode?: ReturnType<typeof vi.fn>;
  onOpenCheckout?: ReturnType<typeof vi.fn>;
}) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const onNavigate = overrides?.onNavigate ?? vi.fn();
  const onInspectNode = overrides?.onInspectNode ?? vi.fn();
  const onOpenCheckout = overrides?.onOpenCheckout ?? vi.fn();

  activeContainer = document.createElement('div');
  document.body.appendChild(activeContainer);
  activeRoot = createRoot(activeContainer);

  await act(async () => {
    activeRoot!.render(
      createElement(LoveLinePage, {
        onNavigate,
        onInspectNode,
        onOpenCheckout,
      })
    );
  });

  return { container: activeContainer, onNavigate, onInspectNode, onOpenCheckout };
}

describe('Personal Love Line engine parity, presets & math traces (Rule v1.1)', () => {
  it('matches computeSoloMatrix 39-node chart exactly across 14 diverse Gregorian dates', () => {
    for (const birthDate of PARITY_DATES) {
      const full = computeSoloMatrix(birthDate);
      const reading = computeLoveLineReading(birthDate);

      expect(reading.triad).toEqual(full.loveLine);
      expect(reading.triadCode).toBe(full.loveLine.join('-'));
      expect(reading.crossCheck.matchesFullMatrix).toBe(true);
      expect(reading.crossCheck.coreCenter).toBe(full.nodes.E.value);
      expect(reading.crossCheck.karmicRoot).toBe(full.nodes.D.value);
      expect(reading.crossCheck.karmicTailKey).toBe(full.karmicTail.key);
      expect(reading.crossCheck.moneyLineCode).toBe(full.moneyLine.join('-'));

      expect(reading.derivationSteps).toHaveLength(9);
      for (const step of reading.derivationSteps) {
        expect(step.value).toBe(full.nodes[step.id].value);
        expect(step.formula).toBe(full.nodes[step.id].formula);
      }

      const [entry, heart, hinge] = reading.cards;
      expect(entry.nodeId).toBe('D2');
      expect(heart.nodeId).toBe('L');
      expect(hinge.nodeId).toBe('M');
      expect([entry.node.value, heart.node.value, hinge.node.value]).toEqual(full.loveLine);
    }
  });

  it('produces exact benchmark triad 15-6-9 and 9-step traces for Preview Plate (1988-07-14)', () => {
    const reading = computeLoveLineReading({ year: 1988, month: 7, day: 14, label: 'Preview Plate' });
    const byId = Object.fromEntries(reading.derivationSteps.map((s) => [s.id, s]));

    expect(byId.A.value).toBe(14);
    expect(byId.B.value).toBe(7);
    expect(byId.C.value).toBe(8);
    expect(byId.C.steps).toEqual([
      { from: 1988, expression: '1 + 9 + 8 + 8', to: 26 },
      { from: 26, expression: '2 + 6', to: 8 },
    ]);
    expect(byId.D.value).toBe(11);
    expect(byId.E.value).toBe(4);
    expect(byId.D2.value).toBe(15);
    expect(byId.C2.value).toBe(12);
    expect(byId.M.value).toBe(9);
    expect(byId.M.steps).toEqual([{ from: 27, expression: '2 + 7', to: 9 }]);
    expect(byId.L.value).toBe(6);
    expect(byId.L.steps).toEqual([{ from: 24, expression: '2 + 4', to: 6 }]);

    expect(reading.triad).toEqual([15, 6, 9]);
    expect(reading.triadCode).toBe('15-6-9');
    expect(reading.cards[0].arcana.title).toBe('The Devil');
    expect(reading.cards[1].arcana.title).toBe('The Lovers');
    expect(reading.cards[2].arcana.title).toBe('The Hermit');
    expect(reading.crossCheck.moneyLineCode).toBe('9-21-12');
    expect(reading.crossCheck.karmicTailKey).toBe('15-8-11');
  });

  it('produces exact benchmark triad 9-16-7 for Alan Turing (1912-06-23)', () => {
    const reading = computeLoveLineReading({ year: 1912, month: 6, day: 23, label: 'Alan Turing' });
    const byId = Object.fromEntries(reading.derivationSteps.map((s) => [s.id, s]));

    expect([byId.A.value, byId.B.value, byId.C.value, byId.D.value, byId.E.value]).toEqual([5, 6, 13, 6, 3]);
    expect([byId.D2.value, byId.C2.value]).toEqual([9, 16]);
    expect(reading.triad).toEqual([9, 16, 7]);
    expect(reading.triadCode).toBe('9-16-7');
    expect(reading.cards[0].arcana.title).toBe('The Hermit');
    expect(reading.cards[1].arcana.title).toBe('The Tower');
    expect(reading.cards[2].arcana.title).toBe('The Chariot');
    expect(reading.crossCheck.moneyLineCode).toBe('7-5-16');
    expect(reading.crossCheck.karmicTailKey).toBe('9-15-6');
  });

  it('produces exact benchmark triad 9-5-14 for Frida Kahlo (1907-07-06)', () => {
    const reading = computeLoveLineReading({ year: 1907, month: 7, day: 6, label: 'Frida Kahlo' });
    const byId = Object.fromEntries(reading.derivationSteps.map((s) => [s.id, s]));

    expect([byId.A.value, byId.B.value, byId.C.value, byId.D.value, byId.E.value]).toEqual([6, 7, 17, 3, 6]);
    expect([byId.D2.value, byId.C2.value]).toEqual([9, 5]);
    expect(reading.triad).toEqual([9, 5, 14]);
    expect(reading.triadCode).toBe('9-5-14');
    expect(reading.cards[0].arcana.title).toBe('The Hermit');
    expect(reading.cards[1].arcana.title).toBe('The Hierophant');
    expect(reading.cards[2].arcana.title).toBe('Temperance');
    expect(reading.crossCheck.moneyLineCode).toBe('14-19-5');
    expect(reading.crossCheck.karmicTailKey).toBe('9-12-3');
  });

  it('verifies D2 is shared identically with Karmic Tail inner node and M with Money Line hinge', () => {
    for (const preset of LOVE_LINE_PRESETS) {
      const reading = computeLoveLineReading(preset.birthDate);
      const tailParts = reading.crossCheck.karmicTailKey.split('-').map(Number);
      const moneyParts = reading.crossCheck.moneyLineCode.split('-').map(Number);
      expect(reading.triad[0]).toBe(tailParts[0]); // shared D2
      expect(reading.triad[2]).toBe(moneyParts[0]); // shared M
    }
  });

  it('handles leap day (2000-02-29) and boundary years (1900 and 2100) cleanly', () => {
    for (const iso of ['2000-02-29', '1900-01-01', '2100-12-31']) {
      const decoded = decodeLoveLineIso(iso);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.reading.isoDate).toBe(iso);
        expect(decoded.reading.crossCheck.matchesFullMatrix).toBe(true);
      }
    }
  });

  it('decodes all 3 benchmark presets cleanly and rejects invalid dates with clear messages', () => {
    expect(LOVE_LINE_PRESETS).toHaveLength(3);
    for (const preset of LOVE_LINE_PRESETS) {
      const decoded = decodeLoveLineIso(preset.iso, preset.name);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.reading.isoDate).toBe(preset.iso);
        expect(decoded.reading.triadCode).toBe(preset.triadPreview);
      }
    }

    for (const bad of ['', 'not-a-date', '2023-02-29', '1899-05-01', '2101-01-01', '1989-11-31']) {
      const decoded = decodeLoveLineIso(bad);
      expect(decoded.ok).toBe(false);
    }
  });

  it('assigns exact foil finishes and distinct role metadata to D2, L, and M cards', () => {
    const reading = computeLoveLineReading(LOVE_LINE_PRESETS[0].birthDate);
    expect(reading.cards.map((c) => c.role)).toEqual(['entry', 'heart', 'hinge']);
    expect(reading.cards.map((c) => c.finish)).toEqual([
      'ivory-gold',
      'emerald-gold',
      'copper-espresso',
    ]);
    expect(reading.cards.map((c) => c.derivedFrom)).toEqual(['D + E', 'D2 + M', 'D2 + C2']);
  });
});

describe('Privacy Mask & zero-PII guarantees', () => {
  it('masks any ISO birth date string into bulleted placeholder without middle dots', () => {
    const masked = maskIsoDateForPrivacy('1988-07-14');
    expect(masked).toBe(PRIVACY_MASKED_ISO);
    expect(masked).toBe('\u2022\u2022\u2022\u2022-\u2022\u2022-\u2022\u2022');
    expect(masked).not.toContain('1988');
    expect(masked).not.toContain('\u00B7');
  });

  it('provides privacy-masked Stage 1 formulas that never expose birth day, month, or year', () => {
    const reading = computeLoveLineReading({ year: 1994, month: 3, day: 27, label: 'Secret User' });
    const stage1 = reading.derivationSteps.filter((s) => s.isBirthDateDerived);
    expect(stage1.map((s) => s.id)).toEqual(['A', 'B', 'C']);

    for (const step of stage1) {
      expect(step.maskedFormula).toContain('(masked)');
      expect(step.maskedFormula).not.toContain('1994');
      expect(step.maskedFormula).not.toContain('27');
      expect(step.maskedFormula).not.toContain('Secret User');
    }
  });

  it('formats zero-PII share text without birth date, birth year, or user name', () => {
    const reading = computeLoveLineReading({ year: 1988, month: 7, day: 14, label: 'Claire Vance' });
    const shareText = formatLoveLineShareText(reading);

    expect(shareText).toContain('15-6-9');
    expect(shareText).toContain('XV The Devil');
    expect(shareText).toContain('VI The Lovers');
    expect(shareText).toContain('IX The Hermit');
    expect(shareText).toContain(LOVE_LINE_CANONICAL);
    expect(shareText).not.toContain('1988-07-14');
    expect(shareText).not.toContain('1988');
    expect(shareText).not.toContain('Claire Vance');
    expect(shareText).not.toContain('\u00B7');
  });

  it('hides all raw birth date strings from visible DOM and Stage 1 ledger when Privacy Mask is toggled on', async () => {
    const { container } = await mountLoveLinePage();

    const toggleBtn = container.querySelector<HTMLButtonElement>('[data-privacy-mask-toggle]');
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn?.getAttribute('aria-pressed')).toBe('false');
    expect(container.textContent).toContain('1988');

    await act(async () => {
      toggleBtn!.click();
    });

    expect(toggleBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('[data-masked-date-plate]')).not.toBeNull();
    expect(container.querySelector('[data-loveline-result-kicker]')?.textContent).toContain(
      'Masked birth date (local only)'
    );

    const visibleText = container.textContent ?? '';
    expect(visibleText).not.toContain('1988-07-14');
    expect(visibleText).not.toContain('July 14, 1988');
    expect(visibleText).not.toContain('1988');
    expect(visibleText).not.toContain('1912');
    expect(visibleText).not.toContain('1907');
    expect(visibleText).toContain('Day (masked) -> A = 14');
    expect(visibleText).toContain('Month (masked) -> B = 7');
    expect(visibleText).toContain('Year (masked) -> C = 8');
    expect(visibleText).toContain('15-6-9');
  });

  it('passes a privacy-masked chart clone when inspecting formulas while Privacy Mask is active', async () => {
    const onInspectNode = vi.fn();
    const { container } = await mountLoveLinePage({ onInspectNode });

    const toggleBtn = container.querySelector<HTMLButtonElement>('[data-privacy-mask-toggle]')!;
    await act(async () => {
      toggleBtn.click();
    });

    const inspectBtn = [...container.querySelectorAll('button')].find(
      (btn) => btn.textContent?.trim() === 'Inspect formula'
    );
    expect(inspectBtn).toBeDefined();

    await act(async () => {
      inspectBtn!.click();
    });

    expect(onInspectNode).toHaveBeenCalledTimes(1);
    const [chartArg, nodeIdArg] = onInspectNode.mock.calls[0];
    expect(nodeIdArg).toBe('D2');
    expect(chartArg.birthDateSummary).toBe(PRIVACY_MASKED_ISO);
    expect(chartArg.birthDateSummary).not.toContain('1988');
    expect(chartArg.nodes.A.formula).toBe('Day (masked) -> A = 14');
    expect(chartArg.nodes.B.formula).toBe('Month (masked) -> B = 7');
    expect(chartArg.nodes.C.formula).toBe('Year (masked) -> C = 8');
    expect(chartArg.nodes.A.steps).toEqual([]);
    expect(chartArg.nodes.B.steps).toEqual([]);
    expect(chartArg.nodes.C.steps).toEqual([]);
  });

  it('prevents FormulaDrawer traversal (Root D -> Year C and Prev/Next to A/B/C) from leaking raw birth date digits while Privacy Mask is active', async () => {
    const onInspectNode = vi.fn();
    const { container } = await mountLoveLinePage({ onInspectNode });

    // Switch to Alan Turing (1912-06-23 -> A=5 from 23, B=6, C=13 from 1912) so both day>22 and year have reduction steps.
    const turingBtn = [...container.querySelectorAll<HTMLButtonElement>('.ll-preset-btn')].find(
      (btn) => btn.textContent?.includes('Alan Turing')
    );
    expect(turingBtn).toBeDefined();
    await act(async () => {
      turingBtn!.click();
    });

    const toggleBtn = container.querySelector<HTMLButtonElement>('[data-privacy-mask-toggle]')!;
    await act(async () => {
      toggleBtn.click();
    });

    const inspectBtn = [...container.querySelectorAll('button')].find(
      (btn) => btn.textContent?.trim() === 'Inspect formula'
    );
    expect(inspectBtn).toBeDefined();
    await act(async () => {
      inspectBtn!.click();
    });

    expect(onInspectNode).toHaveBeenCalledTimes(1);
    const [maskedChart, initialNodeId] = onInspectNode.mock.calls[0] as [MatrixChart, NodeId];
    expect(initialNodeId).toBe('D2');
    expect(maskedChart.label).toBe('Masked plate');
    expect(maskedChart.birthDateSummary).toBe(PRIVACY_MASKED_ISO);
    expect(maskedChart.nodes.A.formula).toBe('Day (masked) -> A = 5');
    expect(maskedChart.nodes.B.formula).toBe('Month (masked) -> B = 6');
    expect(maskedChart.nodes.C.formula).toBe('Year (masked) -> C = 13');
    expect(maskedChart.nodes.A.steps).toEqual([]);
    expect(maskedChart.nodes.B.steps).toEqual([]);
    expect(maskedChart.nodes.C.steps).toEqual([]);

    for (const birthNode of [maskedChart.nodes.A, maskedChart.nodes.B, maskedChart.nodes.C]) {
      const serializedBirthNode = `${birthNode.formula} ${birthNode.note ?? ''} ${JSON.stringify(birthNode.steps)}`;
      expect(serializedBirthNode).not.toContain('1912');
      expect(serializedBirthNode).not.toContain('1 + 9 + 1 + 2');
      expect(serializedBirthNode).not.toContain('23');
      expect(serializedBirthNode).not.toContain('2 + 3');
      expect(serializedBirthNode).not.toContain('month = 6');
    }

    for (const node of Object.values(maskedChart.nodes)) {
      const serialized = `${node.formula} ${node.note ?? ''} ${JSON.stringify(node.steps)}`;
      expect(serialized).not.toContain('1912');
      expect(serialized).not.toContain('reduce22(1912)');
      expect(serialized).not.toContain('1 + 9 + 1 + 2');
      expect(serialized).not.toContain('reduce22(23)');
      expect(serialized).not.toContain('day =');
      expect(serialized).not.toContain('month = 6');
    }

    // Mount real FormulaDrawer and trace D2 -> Root D -> Year C -> Prev (B) -> Prev (A)
    const drawerHost = document.createElement('div');
    document.body.appendChild(drawerHost);
    const drawerRoot = createRoot(drawerHost);

    function DrawerHarness() {
      const [currentId, setCurrentId] = useState<NodeId | null>(initialNodeId);
      return createElement(FormulaDrawer, {
        chart: maskedChart,
        nodeId: currentId,
        onClose: () => setCurrentId(null),
        onSelectNode: setCurrentId,
      });
    }

    try {
      await act(async () => {
        drawerRoot.render(createElement(DrawerHarness));
      });

      const clickButtonMatching = async (matcher: (btn: HTMLButtonElement) => boolean) => {
        const target = [...drawerHost.querySelectorAll<HTMLButtonElement>('button')].find(matcher);
        expect(target).toBeDefined();
        await act(async () => {
          target!.click();
        });
      };

      // D2 -> Root D -> Year C
      await clickButtonMatching((btn) => btn.textContent?.includes('Root D') ?? false);
      await clickButtonMatching((btn) => btn.textContent?.includes('Year C') ?? false);

      const yearText = drawerHost.textContent ?? '';
      expect(yearText).toContain('Year (masked) -> C = 13');
      expect(yearText).not.toContain('1912');
      expect(yearText).not.toContain('1 + 9 + 1 + 2');
      expect(yearText).not.toContain('reduce22(1912)');

      // Prev (B)
      await clickButtonMatching((btn) => btn.getAttribute('aria-label') === 'Previous vertex B');
      const monthText = drawerHost.textContent ?? '';
      expect(monthText).toContain('Month (masked) -> B = 6');
      expect(monthText).not.toContain('month = 6');

      // Prev (A)
      await clickButtonMatching((btn) => btn.getAttribute('aria-label') === 'Previous vertex A');
      const dayText = drawerHost.textContent ?? '';
      expect(dayText).toContain('Day (masked) -> A = 5');
      expect(dayText).not.toContain('reduce22(23)');
      expect(dayText).not.toContain('2 + 3');
    } finally {
      await act(async () => drawerRoot.unmount());
      drawerHost.remove();
    }

    // Toggling Privacy Mask back off restores intact unmasked formulas and steps (no chart mutation)
    await act(async () => {
      toggleBtn.click();
    });
    await act(async () => {
      inspectBtn!.click();
    });

    expect(onInspectNode).toHaveBeenCalledTimes(2);
    const [unmaskedChart] = onInspectNode.mock.calls[1] as [MatrixChart, NodeId];
    expect(unmaskedChart.nodes.A.formula).toContain('reduce22(23)');
    expect(unmaskedChart.nodes.A.steps).toEqual([{ from: 23, expression: '2 + 3', to: 5 }]);
    expect(unmaskedChart.nodes.B.formula).toBe('month = 6');
    expect(unmaskedChart.nodes.C.formula).toContain('reduce22(1912)');
    expect(unmaskedChart.nodes.C.steps.length).toBeGreaterThan(0);
  });
});

describe('Interactive conversion bridge, routing, SEO metadata & SSR compliance', () => {
  it('opens $9.99 Personal Folio checkout with current dateA draft and personal SKU', async () => {
    const onOpenCheckout = vi.fn();
    const { container } = await mountLoveLinePage({ onOpenCheckout });

    const unlockBtn = container.querySelector<HTMLButtonElement>('[data-unlock-personal-cta]');
    expect(unlockBtn).not.toBeNull();
    expect(unlockBtn?.textContent).toContain(SKU_CATALOG.personal.formattedPrice);

    await act(async () => {
      unlockBtn!.click();
    });

    expect(onOpenCheckout).toHaveBeenCalledTimes(1);
    expect(onOpenCheckout).toHaveBeenCalledWith('personal', 'Love Line 15-6-9', {
      dateA: { name: 'Preview Plate', year: '1988', month: '7', day: '14' },
      view: 'personal',
      confirmedA: true,
      confirmedB: false,
    });
  });

  it('switches presets interactively and updates the displayed Love Line triad live', async () => {
    const { container } = await mountLoveLinePage();
    expect(container.querySelector('[data-loveline-triad]')?.textContent).toBe('15-6-9');

    const turingBtn = [...container.querySelectorAll<HTMLButtonElement>('.ll-preset-btn')].find(
      (b) => b.textContent?.includes('Alan Turing')
    );
    expect(turingBtn).toBeDefined();

    await act(async () => {
      turingBtn!.click();
    });

    expect(container.querySelector('[data-loveline-triad]')?.textContent).toBe('9-16-7');
  });

  it('resolves trailing and non-trailing URLs and emits valid WebApplication, FAQPage & BreadcrumbList SEO metadata', () => {
    expect(resolveRoute('/destiny-matrix-love-line-calculator/')).toBe(LOVE_LINE_PATH);
    expect(resolveRoute('/destiny-matrix-love-line-calculator')).toBe(LOVE_LINE_PATH);

    const seo = getRouteSeo(LOVE_LINE_PATH);
    expect(seo.canonical).toBe(LOVE_LINE_CANONICAL);
    expect(seo.title).toBe('Destiny Matrix Love Line Calculator — Free Rule v1.1 Math | ArcanaPair');
    expect(seo.title.length).toBeGreaterThanOrEqual(15);
    expect(seo.title.length).toBeLessThanOrEqual(80);
    expect(seo.title).not.toContain('\u00B7');
    expect(seo.description.length).toBeGreaterThanOrEqual(50);
    expect(seo.description.length).toBeLessThanOrEqual(200);
    expect(seo.jsonLd.some((item) => item['@type'] === 'WebApplication')).toBe(true);
    expect(seo.jsonLd.some((item) => item['@type'] === 'BreadcrumbList')).toBe(true);
    const faqSchema = seo.jsonLd.find((item) => item['@type'] === 'FAQPage');
    expect(faqSchema?.mainEntity).toHaveLength(5);
  });

  it('renders cleanly in SSR with one h1, forgiving inputs, real transparent prices, zero select/middle-dot/fake prices, and 5 verbatim FAQs', () => {
    const html = renderToStaticMarkup(
      createElement(LoveLinePage, {
        onNavigate: vi.fn(),
        onInspectNode: vi.fn(),
        onOpenCheckout: vi.fn(),
      })
    );

    expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
    expect(html).toContain('<input');
    expect(html).not.toContain('<select');
    expect(html).not.toContain('\u00B7');
    expect(html).toContain('15-6-9');
    expect(html).toContain('Personal Love Line vs. Couples Compatibility');
    expect(html).toContain('href="/compatibility"');
    expect(html).toContain('href="/sample-report"');
    expect(html).toContain('href="/karmic-tail"');
    expect(html).toContain('href="/destiny-matrix-money-line-calculator/"');
    expect(html).toContain('$9.99');
    expect(html).toContain('$19.99');
    expect(html).toContain('$29.99');
    expect(html).not.toContain(['$', '4.99'].join(''));
    expect(html).not.toContain('<del');
    expect(html).not.toContain('line-through');
    expect(html).toContain('For symbolic reflection only');
    for (const item of LOVE_LINE_FAQ) {
      expect(html).toContain(item.q);
      expect(html).toContain(item.a);
    }
  });
});
