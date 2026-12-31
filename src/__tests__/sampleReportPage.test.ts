// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SampleReportPage, SAMPLE_SECTION_IDS } from '../pages/SampleReportPage';
import { ReportView } from '../components/ReportView';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { synthesizePersonalDossier } from '../lib/synthesis';
import { parseInviteHash } from '../lib/invite';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const claireChart = computeSoloMatrix({
  year: SAMPLE_PERSONAS.partnerA.year,
  month: SAMPLE_PERSONAS.partnerA.month,
  day: SAMPLE_PERSONAS.partnerA.day,
  label: SAMPLE_PERSONAS.partnerA.name,
});
const julianChart = computeSoloMatrix({
  year: SAMPLE_PERSONAS.partnerB.year,
  month: SAMPLE_PERSONAS.partnerB.month,
  day: SAMPLE_PERSONAS.partnerB.day,
  label: SAMPLE_PERSONAS.partnerB.name,
});
const compatChart = computeCompatibilityFromCharts(claireChart, julianChart);
const claireDossier = synthesizePersonalDossier(claireChart, { targetYear: 2026 });
const julianDossier = synthesizePersonalDossier(julianChart, { targetYear: 2026 });

let container: HTMLDivElement;
let root: Root;
let reducedMotion = false;
let scrollCalls: Array<{ id: string; behavior: ScrollBehavior | undefined }> = [];

function stubMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  });
}

describe('SampleReportPage Explore this sample directory & person-targeted navigation (HLO-772)', () => {
  beforeEach(() => {
    reducedMotion = false;
    scrollCalls = [];
    window.localStorage.clear();
    window.history.replaceState(null, '', '/sample-report');
    stubMatchMedia();

    Element.prototype.scrollIntoView = vi.fn(function (
      this: Element,
      arg?: boolean | ScrollIntoViewOptions
    ) {
      const behavior = typeof arg === 'object' && arg ? arg.behavior : undefined;
      scrollCalls.push({ id: this.id, behavior });
    });

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('prerenders non-print directory, all 4 target anchors, and free compatibility handoff without inputs or invite hash', () => {
    const html = renderToStaticMarkup(
      createElement(SampleReportPage, {
        selectedNodeId: null,
        onInspectNode: () => undefined,
        onOpenPoster: () => undefined,
      })
    );

    expect(html).toContain('class="no-print ap-sample-index"');
    expect(html).toContain('Explore this sample');
    expect(html).toContain(`href="#${SAMPLE_SECTION_IDS.sharedReading}"`);
    expect(html).toContain('Shared reading');
    expect(html).toContain(`href="#${SAMPLE_SECTION_IDS.claireChecklist}"`);
    expect(html).toContain('Claire’s checklist');
    expect(html).toContain(`href="#${SAMPLE_SECTION_IDS.julianChecklist}"`);
    expect(html).toContain('Julian’s checklist');
    expect(html).toContain(`href="#${SAMPLE_SECTION_IDS.appendix}"`);
    expect(html).toContain('How the 39 nodes are calculated');

    expect(html).toContain(`id="${SAMPLE_SECTION_IDS.sharedReading}"`);
    expect(html).toContain(`id="${SAMPLE_SECTION_IDS.claireChecklist}"`);
    expect(html).toContain(`id="${SAMPLE_SECTION_IDS.julianChecklist}"`);
    expect(html).toContain(`id="${SAMPLE_SECTION_IDS.appendix}"`);

    expect(html).toContain('href="/compatibility"');
    expect(html).toContain('Compare our charts');
    expect(html).toContain('The calculator opens with example dates.');
    expect(html).toContain('Replace both dates with your own to compare for free');
    expect(html).toContain('no checkout or purchase prompt');
    expect(html).toContain('For cultural self-reflection only; no outcomes are promised.');
    expect(html).not.toContain('enter your own dates fresh');
    expect(html).not.toContain('carry over');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('invite=');

    const sampleDoc = new DOMParser().parseFromString(html, 'text/html');
    const compareCta = sampleDoc.querySelector<HTMLAnchorElement>('a.ap-sample-compare-cta');
    expect(compareCta).not.toBeNull();
    expect(compareCta!.getAttribute('href')).toBe('/compatibility');
    expect(compareCta!.textContent?.trim()).toBe('Compare our charts');

    const sampleCompatTag = Array.from(sampleDoc.querySelectorAll('span.ap-tag-copper')).find(
      (el) => el.textContent?.trim() === 'Merged-vertices compatibility'
    );
    expect(sampleCompatTag?.parentElement?.tagName).toBe('DIV');
    expect(sampleCompatTag?.parentElement?.getAttribute('style')).toBe('min-width:0;flex:1');
  });

  it('leaves real ReportView untouched when sampleNavigation is omitted', () => {
    const html = renderToStaticMarkup(
      createElement(ReportView, {
        soloChartA: claireChart,
        soloChartB: julianChart,
        compatibilityChart: compatChart,
        editionLabel: 'Couples Edition monograph',
      })
    );

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const compatTag = Array.from(doc.querySelectorAll('span.ap-tag-copper')).find(
      (el) => el.textContent?.trim() === 'Merged-vertices compatibility'
    );
    expect(compatTag).toBeDefined();

    const compatWrapper = compatTag!.parentElement!;
    expect(compatWrapper.tagName).toBe('DIV');
    expect(Array.from(compatWrapper.attributes).map((attr) => attr.name)).toEqual([]);
    expect(compatWrapper.getAttribute('style')).toBeNull();
    expect(compatWrapper.parentElement?.getAttribute('style')).toBe(
      'display:flex;align-items:center;gap:0.9rem;margin-bottom:0.85rem'
    );

    const unionHeading = compatWrapper.querySelector('h2');
    expect(unionHeading?.textContent?.trim()).toBe('The Clear Accord');
    expect(Array.from(unionHeading!.attributes).map((attr) => attr.name)).toEqual(['style']);
    expect(html).toContain(
      '<div><span class="ap-tag ap-tag-copper">Merged-vertices compatibility</span><h2 style="margin-top:0.32rem;color:var(--etch-ink)">The Clear Accord</h2></div>'
    );

    const checklistHeadings = Array.from(doc.querySelectorAll('h3')).filter(
      (el) => el.textContent?.trim() === '21-Day Self-Reflection Checklist'
    );
    expect(checklistHeadings).toHaveLength(2);
    for (const heading of checklistHeadings) {
      expect(Array.from(heading.attributes).map((attr) => attr.name)).toEqual(['style']);
      expect(heading.closest('.ap-monograph-section')?.hasAttribute('data-sample-checklist-owner')).toBe(false);
    }

    const appendixHeading = Array.from(doc.querySelectorAll('h2')).find(
      (el) => el.textContent?.trim() === 'Rule v1.1 39-node calculation appendix'
    );
    expect(appendixHeading).toBeDefined();
    expect(Array.from(appendixHeading!.attributes).map((attr) => attr.name)).toEqual(['style']);

    expect(html).not.toContain(SAMPLE_SECTION_IDS.directory);
    expect(html).not.toContain(SAMPLE_SECTION_IDS.sharedReading);
    expect(html).not.toContain(SAMPLE_SECTION_IDS.claireChecklist);
    expect(html).not.toContain(SAMPLE_SECTION_IDS.julianChecklist);
    expect(html).not.toContain(SAMPLE_SECTION_IDS.appendix);
    expect(html).not.toContain('data-sample-');
    expect(html).not.toContain('ap-sample-');
    expect(html).not.toContain('Back to Explore this sample');
    expect(html).not.toContain('Sample shared reading');
    expect(html).not.toContain('Sample calculation proof');
    expect(html).not.toContain('(Partner A sample)');
    expect(html).not.toContain('(Partner B sample)');
  });

  it('jumps to all 4 headings without mixing up Claire and Julian, moves focus, returns to directory, and honors reduced motion', () => {
    const onOpenPoster = vi.fn();

    act(() => {
      root.render(
        createElement(SampleReportPage, {
          selectedNodeId: null,
          onInspectNode: () => undefined,
          onOpenPoster,
        })
      );
    });

    const nav = container.querySelector('nav[aria-labelledby="explore-this-sample"]');
    expect(nav).not.toBeNull();
    const links = Array.from(nav!.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    expect(links.map((a) => a.textContent?.trim())).toEqual([
      'Shared reading',
      'Claire’s checklist',
      'Julian’s checklist',
      'How the 39 nodes are calculated',
    ]);

    // 1. Shared reading
    act(() => {
      links[0].click();
    });
    expect(document.activeElement?.id).toBe(SAMPLE_SECTION_IDS.sharedReading);
    expect(document.activeElement?.tagName).toBe('H2');
    expect(document.activeElement?.textContent).toBe('The Clear Accord');
    expect(scrollCalls.at(-1)).toEqual({
      id: SAMPLE_SECTION_IDS.sharedReading,
      behavior: 'smooth',
    });

    // 2. Claire's checklist (Partner A) — must never point to Julian's checklist
    act(() => {
      links[1].click();
    });
    const claireHeading = document.activeElement as HTMLElement;
    expect(claireHeading.id).toBe(SAMPLE_SECTION_IDS.claireChecklist);
    expect(claireHeading.tagName).toBe('H3');
    expect(claireHeading.textContent).toBe('21-Day Self-Reflection Checklist');
    expect(claireHeading.dataset.samplePerson).toBe('Claire Bennett');
    const claireSection = claireHeading.closest('.ap-monograph-section')!;
    expect(claireSection.textContent).toContain('Claire Bennett (Partner A sample)');
    expect(claireSection.textContent).toContain(claireDossier.checklist21Day[0].title);
    expect(claireSection.textContent).not.toContain('Julian Hayes (Partner B sample)');

    // 3. Julian's checklist (Partner B) with prefers-reduced-motion: reduce
    reducedMotion = true;
    act(() => {
      links[2].click();
    });
    const julianHeading = document.activeElement as HTMLElement;
    expect(julianHeading.id).toBe(SAMPLE_SECTION_IDS.julianChecklist);
    expect(julianHeading.tagName).toBe('H3');
    expect(julianHeading.textContent).toBe('21-Day Self-Reflection Checklist');
    expect(julianHeading.dataset.samplePerson).toBe('Julian Hayes');
    expect(scrollCalls.at(-1)).toEqual({
      id: SAMPLE_SECTION_IDS.julianChecklist,
      behavior: 'auto',
    });
    const julianSection = julianHeading.closest('.ap-monograph-section')!;
    expect(julianSection.textContent).toContain('Julian Hayes (Partner B sample)');
    expect(julianSection.textContent).toContain(julianDossier.checklist21Day[0].title);
    expect(julianSection.textContent).not.toContain('Claire Bennett (Partner A sample)');
    expect(claireSection).not.toBe(julianSection);

    // 4. 39-node calculation appendix
    act(() => {
      links[3].click();
    });
    expect(document.activeElement?.id).toBe(SAMPLE_SECTION_IDS.appendix);
    expect(document.activeElement?.tagName).toBe('H2');
    expect(document.activeElement?.textContent).toBe('Rule v1.1 39-node calculation appendix');
    expect(container.querySelectorAll('.ap-appendix-table tbody tr')).toHaveLength(39);

    // Hash state never triggers invite parsing
    expect(parseInviteHash(window.location.hash)).toEqual({ status: 'none' });

    // Return to directory from all 4 back links
    const backLinks = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('a.ap-sample-back-link')
    );
    expect(backLinks).toHaveLength(4);
    for (const backLink of backLinks) {
      expect(backLink.classList.contains('no-print')).toBe(true);
      expect(backLink.getAttribute('href')).toBe(`#${SAMPLE_SECTION_IDS.directory}`);
      act(() => {
        backLink.click();
      });
      expect(document.activeElement?.id).toBe(SAMPLE_SECTION_IDS.directory);
      expect(document.activeElement?.textContent).toBe('Explore this sample');
    }

    // Both 21-day checklists remain independently interactive
    const claireDay1 = claireSection.querySelector<HTMLButtonElement>('button[role="checkbox"]')!;
    const julianDay1 = julianSection.querySelector<HTMLButtonElement>('button[role="checkbox"]')!;
    expect(claireDay1.getAttribute('aria-checked')).toBe('false');
    expect(julianDay1.getAttribute('aria-checked')).toBe('false');

    act(() => {
      claireDay1.click();
    });
    expect(claireDay1.getAttribute('aria-checked')).toBe('true');
    expect(julianDay1.getAttribute('aria-checked')).toBe('false');
    expect(claireSection.textContent).toContain('1 / 21 completed');
    expect(julianSection.textContent).toContain('0 / 21 completed');

    // Original Export Atelier button still works
    const exportBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Export Atelier')
    );
    expect(exportBtn).toBeDefined();
    act(() => {
      exportBtn!.click();
    });
    expect(onOpenPoster).toHaveBeenCalledTimes(1);
  });

  it('honors cold-start sample hash and ignores invite hashes cleanly', () => {
    window.history.replaceState(
      null,
      '',
      `/sample-report#${SAMPLE_SECTION_IDS.julianChecklist}`
    );

    act(() => {
      root.render(
        createElement(SampleReportPage, {
          selectedNodeId: null,
          onInspectNode: () => undefined,
          onOpenPoster: () => undefined,
        })
      );
    });

    expect(document.activeElement?.id).toBe(SAMPLE_SECTION_IDS.julianChecklist);
    expect((document.activeElement as HTMLElement).dataset.samplePerson).toBe('Julian Hayes');

    act(() => {
      root.unmount();
    });
    root = createRoot(container);
    scrollCalls = [];
    (document.activeElement as HTMLElement | null)?.blur?.();
    window.history.replaceState(null, '', '/sample-report#invite=ap1.testtoken123.opaque');

    act(() => {
      root.render(
        createElement(SampleReportPage, {
          selectedNodeId: null,
          onInspectNode: () => undefined,
          onOpenPoster: () => undefined,
        })
      );
    });

    expect(scrollCalls).toEqual([]);
    expect(document.activeElement?.id).not.toBe(SAMPLE_SECTION_IDS.julianChecklist);
  });
});
