// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PersonalTocPreview } from '../components/PersonalTocPreview';
import { MonographDossierPreview } from '../components/MonographDossierPreview';
import { KarmicTailPage } from '../pages/KarmicTailPage';
import { findCanonicalKarmicTail } from '../data/karmicTails';
import { getArcana } from '../data/arcana';
import {
  computeCompatibilityFromCharts,
  computePersonalYear,
  computeSoloMatrix,
} from '../lib/matrix';
import { calculateForecast } from '../lib/forecast';
import { synthesizePairDossier } from '../lib/synthesis';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

function setNativeValue(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function clickButtonByText(text: string) {
  const btn = Array.from(container.querySelectorAll('button')).find((b) =>
    b.textContent?.includes(text)
  );
  if (!btn) {
    throw new Error(`Button containing "${text}" not found`);
  }
  btn.click();
  return btn;
}

describe('PersonalTocPreview & AntiSubscriptionTrustBar', () => {
  it('renders 5 real-number chapter rows and 3 anti-subscription guarantees for a computed chart', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Self' });
    const py2027 = getArcana(computePersonalYear(chart, 2027).personalYearArcana);
    const onSelectChapter = vi.fn();

    act(() => {
      root.render(
        createElement(PersonalTocPreview, {
          chart,
          onSelectChapter,
        })
      );
    });

    const text = container.textContent ?? '';
    expect(text).toContain(`Vertex A (${chart.nodes.A.value}) vs. Center E (${chart.nodes.E.value})`);
    expect(text).toContain('Karmic Tail 15-8-11');
    expect(text).toContain(
      `Love (${chart.nodes.L.value}) × Hinge (${chart.nodes.M.value}) × Money (${chart.nodes.K.value})`
    );
    expect(text).toContain(`Lineage Center S = ${chart.nodes.S.value}`);
    expect(text).toContain(`2027 Year Card ${py2027.roman} ${py2027.title}`);

    expect(container.querySelectorAll('.ap-ptoc-lock')).toHaveLength(5);
    expect(container.querySelectorAll('.ap-ptoc-example-badge')).toHaveLength(0);

    expect(text).toContain('Zero subscriptions');
    expect(text).toContain('Instant in-browser A4 PDF');
    expect(text).toContain('Open Rule v1.1 math + 7-day refund');

    const firstRow = container.querySelector('.ap-ptoc-row') as HTMLButtonElement;
    act(() => firstRow.click());
    expect(onSelectChapter).toHaveBeenCalledWith('Ch. 01');
  });

  it('badges non-tail chapters as Example in numbers-only mode without fabricating personal nodes', () => {
    const tail = findCanonicalKarmicTail('15-8-11')!;
    const onSelectChapter = vi.fn();

    act(() => {
      root.render(
        createElement(PersonalTocPreview, {
          chart: null,
          tail,
          onSelectChapter,
        })
      );
    });

    const rows = Array.from(container.querySelectorAll('.ap-ptoc-row'));
    expect(rows).toHaveLength(5);
    expect(rows[1].textContent).toContain('15-8-11');
    expect(rows[1].querySelector('.ap-ptoc-example-badge')).toBeNull();

    for (const idx of [0, 2, 3, 4]) {
      expect(rows[idx].querySelector('.ap-ptoc-example-badge')?.textContent).toBe('Example');
    }

    expect(container.textContent).toContain('Rows marked Example use a sample chart');
    act(() => (rows[2] as HTMLButtonElement).click());
    expect(onSelectChapter).toHaveBeenCalledWith('Ch. 05');
  });
});

describe('KarmicTailPage checkout bridge & privacy invariants', () => {
  it('date mode renders personalized cross-insights, focuses CTA on TOC click, passes FolioDraft, and clears cleanly', () => {
    const onOpenCheckout = vi.fn();
    const onNavigate = vi.fn();
    const onInspectNode = vi.fn();
    const onOpenPoster = vi.fn();

    act(() => {
      root.render(
        createElement(KarmicTailPage, {
          onNavigate,
          onInspectNode,
          onOpenPoster,
          onOpenCheckout,
        })
      );
    });

    const dateInput = container.querySelector('#tail-input') as HTMLInputElement;
    const form = dateInput.closest('form')!;
    act(() => {
      setNativeValue(dateInput, '1988-07-14');
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Your Karmic Tail × Full Matrix Bridge');
    expect(text).toContain('IV The Emperor');
    expect(text).toContain('15-8-11');
    expect(text).toContain('Center E (4)');
    expect(text).toContain('2027 Year Card');
    expect(text).toContain('Zero subscriptions');
    expect(text).toContain('Instant in-browser A4 PDF');
    expect(container.querySelectorAll('.tail-cross-insights li')).toHaveLength(2);
    expect(container.querySelectorAll('.ap-ptoc-example-badge')).toHaveLength(0);

    // Clicking a TOC row focuses and highlights the $9.99 CTA button
    const tocRow = container.querySelector('.ap-ptoc-row') as HTMLButtonElement;
    act(() => tocRow.click());
    const ctaBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Unlock Full 12-Chapter Personal Folio — $9.99 one-time')
    ) as HTMLButtonElement;
    expect(ctaBtn).toBeTruthy();
    expect(document.activeElement).toBe(ctaBtn);
    expect(ctaBtn.className).toContain('is-highlighted');

    // Primary CTA passes exact FolioDraft into onOpenCheckout
    act(() => ctaBtn.click());
    expect(onOpenCheckout).toHaveBeenCalledTimes(1);
    expect(onOpenCheckout).toHaveBeenCalledWith(
      'personal',
      expect.stringContaining('15-8-11'),
      {
        dateA: { name: '', year: '1988', month: '7', day: '14' },
        view: 'personal',
        confirmedA: true,
        confirmedB: false,
      }
    );

    // Clear my data removes decoded bridge and resets input
    act(() => clickButtonByText('Clear my data'));
    expect((container.querySelector('#tail-input') as HTMLInputElement).value).toBe('');
    expect(container.querySelector('.tail-matrix-bridge')).toBeNull();

    // Re-decode and verify pagehide also clears decoded privacy state
    const dateInput2 = container.querySelector('#tail-input') as HTMLInputElement;
    act(() => {
      setNativeValue(dateInput2, '1988-07-14');
      dateInput2.closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(container.querySelector('.tail-matrix-bridge')).not.toBeNull();
    act(() => window.dispatchEvent(new Event('pagehide')));
    expect((container.querySelector('#tail-input') as HTMLInputElement).value).toBe('');
    expect(container.querySelector('.tail-matrix-bridge')).toBeNull();
  });

  it('numbers mode keeps zero-PII promise, labels non-tail rows Example, and switches to date mode on CTA click', () => {
    vi.useFakeTimers();
    const onOpenCheckout = vi.fn();

    act(() => {
      root.render(
        createElement(KarmicTailPage, {
          onNavigate: vi.fn(),
          onInspectNode: vi.fn(),
          onOpenPoster: vi.fn(),
          onOpenCheckout,
        })
      );
    });

    act(() => clickButtonByText('I know my numbers'));
    const codeInput = container.querySelector('#tail-input') as HTMLInputElement;
    act(() => {
      setNativeValue(codeInput, '9-9-18');
      codeInput.closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(container.querySelector('.tail-cross-insights')).toBeNull();
    expect(container.textContent).toContain('9-9-18');
    expect(container.querySelectorAll('.ap-ptoc-example-badge')).toHaveLength(4);
    expect(onOpenCheckout).not.toHaveBeenCalled();

    act(() => clickButtonByText('Enter birth date to unlock Personal Folio — $9.99 one-time'));
    act(() => {
      vi.runAllTimers();
    });
    const switchedInput = container.querySelector('#tail-input') as HTMLInputElement;
    expect(switchedInput.type).toBe('date');
    expect(document.activeElement).toBe(switchedInput);
    expect(onOpenCheckout).not.toHaveBeenCalled();
  });
});

describe('MonographDossierPreview reuse', () => {
  it('renders AntiSubscriptionTrustBar and switches to real PersonalTocPreview on couples mode', () => {
    const chartA = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Alex' });
    const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'Sam' });
    const compatChart = computeCompatibilityFromCharts(chartA, chartB);
    const pairDossier = synthesizePairDossier(chartA, chartB, compatChart, 2027);

    act(() => {
      root.render(
        createElement(MonographDossierPreview, {
          mode: 'couples',
          chartA,
          chartB,
          compatChart,
          pairDossier,
          targetYear: 2027,
          unlockedSkus: [],
          onUnlock: vi.fn(),
          onOpenSample: vi.fn(),
        })
      );
    });

    expect(container.querySelector('.ap-trust-bar-3')).not.toBeNull();
    expect(container.querySelector('.ap-ptoc')).toBeNull();

    const personalRadio = Array.from(container.querySelectorAll('[role="radio"]')).find((el) =>
      el.textContent?.includes('Personal')
    ) as HTMLButtonElement;
    act(() => personalRadio.click());

    expect(container.querySelector('.ap-ptoc')).not.toBeNull();
    expect(container.querySelectorAll('.ap-ptoc-example-badge')).toHaveLength(0);
    expect(container.textContent).toContain('Karmic Tail 15-8-11');
  });

  it('renders PersonalTocPreview with live 2027 Year Card in forecast mode', () => {
    const reading = calculateForecast(7, 14)!;
    const exampleReading = calculateForecast(7, 14)!;

    act(() => {
      root.render(
        createElement(MonographDossierPreview, {
          mode: 'forecast',
          reading,
          exampleReading,
          unlockedSkus: [],
          onUnlock: vi.fn(),
          onOpenSample: vi.fn(),
          onOpenCompatibility: vi.fn(),
        })
      );
    });

    expect(container.querySelector('.ap-trust-bar-3')).not.toBeNull();
    expect(container.querySelector('.ap-ptoc')).not.toBeNull();
    expect(container.textContent).toContain(`2027 Year Card ${reading.card.roman} ${reading.card.title}`);
  });
});
