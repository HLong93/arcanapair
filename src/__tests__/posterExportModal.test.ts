// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PosterExport, type ExportFormat } from '../components/PosterExport';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { calculateForecast } from '../lib/forecast';
import { clearTrackedEvents, getTrackedEvents } from '../lib/analytics';
import { getFocusableElements, trapModalTab } from '../lib/modalFocus';
import type { PosterEdition } from '../lib/posterCanvas';

const VALID_PNG_DATA_URL = `data:image/png;base64,${'A'.repeat(160)}`;

interface CapturedDownload {
  filename: string;
  href: string;
  blobText: string | null;
}

const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'Claire Bennett' });
const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'Julian Hayes' });
const compatChart = computeCompatibilityFromCharts(chartA, chartB);
const forecastReading = calculateForecast(7, 14)!;

let container: HTMLDivElement;
let root: Root;
let canvasMode: 'valid' | 'empty' | 'null-ctx' = 'valid';
let canvasRenderCalls = 0;
let showModalCalls = 0;
let closeDialogCalls = 0;
let capturedDownloads: CapturedDownload[] = [];
const blobRegistry = new Map<string, Blob>();

function createMockCanvasContext() {
  const grad = { addColorStop: vi.fn() };
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    font: '',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetY: 0,
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    arcTo: vi.fn(),
    ellipse: vi.fn(),
    quadraticCurveTo: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    setLineDash: vi.fn(),
    createLinearGradient: vi.fn(() => grad),
    createRadialGradient: vi.fn(() => grad),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
    fillText: vi.fn(),
  };
}

async function flushRender(ticks = 5) {
  for (let i = 0; i < ticks; i += 1) {
    await act(async () => {
      await Promise.resolve();
    });
  }
}

function clickElement(el: Element) {
  act(() => {
    (el as HTMLElement).click();
  });
}

function dispatchTab(shiftKey = false) {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  act(() => {
    (document.activeElement ?? document.body).dispatchEvent(event);
  });
  return event;
}

function dispatchEscape() {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  act(() => {
    (document.activeElement ?? document.body).dispatchEvent(event);
  });
  return event;
}

function findButtonByText(rootEl: ParentNode, text: string | RegExp): HTMLButtonElement {
  const buttons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button'));
  const match = buttons.find((btn) => {
    const content = (btn.textContent ?? '').replace(/\s+/g, ' ').trim();
    return typeof text === 'string' ? content.includes(text) : text.test(content);
  });
  if (!match) {
    throw new Error(
      `Button matching ${String(text)} not found. Available: ${buttons
        .map((b) => (b.textContent ?? '').trim() || b.getAttribute('aria-label'))
        .join(' | ')}`
    );
  }
  return match;
}

function decodeSvgDataUrl(dataUrl: string): string {
  const prefix = 'data:image/svg+xml;charset=utf-8,';
  expect(dataUrl.startsWith(prefix)).toBe(true);
  return decodeURIComponent(dataUrl.slice(prefix.length));
}

function readBlobAsText(blob: Blob): Promise<string> {
  if (typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

function Harness({
  mode,
  initialEdition = 'midnight',
  initialFormat = 'poster',
}: {
  mode: 'compatibility' | 'forecast';
  initialEdition?: PosterEdition;
  initialFormat?: ExportFormat;
}) {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  return createElement(
    'div',
    null,
    createElement(
      'main',
      { id: 'bg-region' },
      createElement('button', { id: 'bg-before', type: 'button' }, 'Background before'),
      createElement(
        'button',
        {
          id: 'open-studio-btn',
          type: 'button',
          onClick: (e: MouseEvent) => {
            setTrigger(e.currentTarget as HTMLElement);
            setOpen(true);
          },
        },
        'Open Share Card Studio'
      ),
      createElement('button', { id: 'bg-after', type: 'button' }, 'Background after')
    ),
    open
      ? createElement(PosterExport, {
          chart: mode === 'compatibility' ? compatChart : undefined,
          forecast: mode === 'forecast' ? forecastReading : undefined,
          partnerCores:
            mode === 'compatibility'
              ? { a: chartA.nodes.E.value, b: chartB.nodes.E.value }
              : undefined,
          open,
          initialEdition,
          initialFormat,
          returnFocusTo: trigger,
          onClose: () => setOpen(false),
        })
      : null
  );
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  canvasMode = 'valid';
  canvasRenderCalls = 0;
  showModalCalls = 0;
  closeDialogCalls = 0;
  capturedDownloads = [];
  blobRegistry.clear();
  clearTrackedEvents();

  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
    canvasRenderCalls += 1;
    if (canvasMode === 'null-ctx') return null;
    return createMockCanvasContext() as unknown as CanvasRenderingContext2D;
  });

  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(() => {
    if (canvasMode === 'empty') return 'data:,';
    return VALID_PNG_DATA_URL;
  });

  let blobSeq = 0;
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: vi.fn((obj: Blob | MediaSource) => {
      const id = `blob:test-${++blobSeq}`;
      if (obj instanceof Blob) blobRegistry.set(id, obj);
      return id;
    }),
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: vi.fn(() => undefined),
  });

  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    const blob = blobRegistry.get(this.href);
    capturedDownloads.push({
      filename: this.download,
      href: this.href,
      blobText: blob ? '__PENDING_BLOB__' : null,
    });
  });

  const DialogProto =
    typeof HTMLDialogElement !== 'undefined'
      ? HTMLDialogElement.prototype
      : HTMLElement.prototype;
  Object.defineProperty(DialogProto, 'open', {
    configurable: true,
    get(this: HTMLElement) {
      return this.hasAttribute('open');
    },
    set(this: HTMLElement, value: boolean) {
      if (value) this.setAttribute('open', '');
      else this.removeAttribute('open');
    },
  });
  Object.defineProperty(DialogProto, 'showModal', {
    configurable: true,
    value(this: HTMLElement) {
      showModalCalls += 1;
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(DialogProto, 'close', {
    configurable: true,
    value(this: HTMLElement) {
      closeDialogCalls += 1;
      this.removeAttribute('open');
    },
  });
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  document.body.style.overflow = '';
  vi.restoreAllMocks();
});

async function resolveCapturedBlobs() {
  for (const item of capturedDownloads) {
    if (item.blobText === '__PENDING_BLOB__') {
      const blob = blobRegistry.get(item.href);
      item.blobText = blob ? await readBlobAsText(blob) : null;
    }
  }
}

describe('HLO-696 Defect 1: SVG theme consistency across all PNG editions & both SVG themes', () => {
  it('keeps preview, button, filename, SVG artifact, and analytics event aligned on Couples page from every PNG format & edition', async () => {
    await act(async () => {
      root.render(createElement(Harness, { mode: 'compatibility' }));
    });
    const openBtn = container.querySelector<HTMLButtonElement>('#open-studio-btn')!;
    openBtn.focus();
    clickElement(openBtn);
    await flushRender();

    const dialog = container.querySelector<HTMLDialogElement>('dialog[role="dialog"]')!;
    expect(dialog).toBeTruthy();

    const pngFormats: Array<{ label: string }> = [
      { label: '9:16 Share PNG' },
      { label: 'Foil Card PNG' },
      { label: 'Karmic Tail PNG' },
    ];
    const editions: Array<{ label: string; id: PosterEdition }> = [
      { label: 'Edition I — Midnight Celestial Gold', id: 'midnight' },
      { label: 'Edition II — Archival Linen & Copperplate', id: 'linen' },
      { label: 'Edition III — Obsidian Crimson Tarot', id: 'crimson' },
    ];
    const svgTargets: Array<{
      id: 'obsidian' | 'parchment';
      radioLabel: string;
      buttonLabel: string;
      expectedFill: string;
    }> = [
      {
        id: 'obsidian',
        radioLabel: 'Obsidian & Brushed Gold',
        buttonLabel: 'Download Vector SVG (Obsidian)',
        expectedFill: '#060B0A',
      },
      {
        id: 'parchment',
        radioLabel: 'Linen Parchment & Ink',
        buttonLabel: 'Download Vector SVG (Parchment)',
        expectedFill: '#FAF6EC',
      },
    ];

    for (const fmt of pngFormats) {
      for (const ed of editions) {
        clickElement(findButtonByText(dialog, fmt.label));
        await flushRender();
        clickElement(findButtonByText(dialog, ed.label));
        await flushRender();

        clickElement(findButtonByText(dialog, 'Clean Vector SVG'));
        await flushRender();

        for (const target of svgTargets) {
          clearTrackedEvents();
          capturedDownloads = [];

          clickElement(findButtonByText(dialog, target.radioLabel));
          await flushRender();

          const radioBtn = findButtonByText(dialog, target.radioLabel);
          expect(radioBtn.getAttribute('aria-checked')).toBe('true');

          const img = dialog.querySelector<HTMLImageElement>('img.ap-export-preview-img')!;
          expect(img).toBeTruthy();
          expect(img.getAttribute('data-export-theme')).toBe(target.id);
          const previewSvg = decodeSvgDataUrl(img.src);
          expect(previewSvg).toContain(`data-theme="${target.id}"`);
          expect(previewSvg).toContain(target.expectedFill);

          const downloadBtn = findButtonByText(dialog, target.buttonLabel);
          expect(downloadBtn.disabled).toBe(false);

          clickElement(downloadBtn);
          await resolveCapturedBlobs();

          expect(capturedDownloads).toHaveLength(1);
          expect(capturedDownloads[0].filename).toContain(`-compatibility-${target.id}-`);
          expect(capturedDownloads[0].filename.endsWith('.svg')).toBe(true);

          expect(capturedDownloads[0].blobText).toContain(`data-theme="${target.id}"`);
          expect(capturedDownloads[0].blobText).toContain(target.expectedFill);
          expect(capturedDownloads[0].blobText).not.toContain('Claire');
          expect(capturedDownloads[0].blobText).not.toContain('Julian');

          const events = getTrackedEvents();
          expect(events).toHaveLength(1);
          expect(events[0].event).toBe('poster_exported');
          expect(events[0].props).toMatchObject({
            kind: 'compatibility',
            edition: target.id,
            format: 'vector-svg',
          });
        }
      }
    }
  });

  it('keeps preview, button, filename, SVG artifact, and analytics event aligned on 2027 Forecast page from every PNG edition', async () => {
    await act(async () => {
      root.render(createElement(Harness, { mode: 'forecast' }));
    });
    const openBtn = container.querySelector<HTMLButtonElement>('#open-studio-btn')!;
    openBtn.focus();
    clickElement(openBtn);
    await flushRender();

    const dialog = container.querySelector<HTMLDialogElement>('dialog[role="dialog"]')!;
    const editions = [
      'Edition I — Midnight Celestial Gold',
      'Edition II — Archival Linen & Copperplate',
      'Edition III — Obsidian Crimson Tarot',
    ];
    const svgTargets = [
      {
        id: 'obsidian' as const,
        radioLabel: 'Obsidian & Brushed Gold',
        buttonLabel: 'Download Vector SVG (Obsidian)',
        expectedFill: '#060C0A',
      },
      {
        id: 'parchment' as const,
        radioLabel: 'Linen Parchment & Ink',
        buttonLabel: 'Download Vector SVG (Parchment)',
        expectedFill: '#F8F3E8',
      },
    ];

    for (const edLabel of editions) {
      clickElement(findButtonByText(dialog, '9:16 Share PNG'));
      await flushRender();
      clickElement(findButtonByText(dialog, edLabel));
      await flushRender();

      clickElement(findButtonByText(dialog, '9:16 Vector SVG'));
      await flushRender();

      for (const target of svgTargets) {
        clearTrackedEvents();
        capturedDownloads = [];

        clickElement(findButtonByText(dialog, target.radioLabel));
        await flushRender();

        const img = dialog.querySelector<HTMLImageElement>('img.ap-export-preview-img')!;
        expect(img.getAttribute('data-export-theme')).toBe(target.id);
        const previewSvg = decodeSvgDataUrl(img.src);
        expect(previewSvg).toContain(`data-theme="${target.id}"`);
        expect(previewSvg).toContain(target.expectedFill);

        const downloadBtn = findButtonByText(dialog, target.buttonLabel);
        clickElement(downloadBtn);
        await resolveCapturedBlobs();

        expect(capturedDownloads).toHaveLength(1);
        expect(capturedDownloads[0].filename).toBe(
          `arcanapair-2027-forecast-${forecastReading.card.roman.toLowerCase()}-${target.id}-1080x1920.svg`
        );
        expect(capturedDownloads[0].blobText).toContain(`data-theme="${target.id}"`);
        expect(capturedDownloads[0].blobText).toContain(target.expectedFill);

        const events = getTrackedEvents();
        expect(events).toHaveLength(1);
        expect(events[0].props).toMatchObject({
          kind: 'forecast-2027',
          edition: target.id,
          format: 'year-card-svg',
        });
      }
    }
  });
});

describe('HLO-696 Defect 2: Bidirectional Tab trap, modal background lock, and focus restoration', () => {
  it.each(['compatibility', 'forecast'] as const)(
    'traps Tab/Shift+Tab bidirectionally, opens native modal dialog, and restores trigger focus on close (%s)',
    async (mode) => {
      await act(async () => {
        root.render(createElement(Harness, { mode }));
      });
      const openBtn = container.querySelector<HTMLButtonElement>('#open-studio-btn')!;
      const bgBefore = container.querySelector<HTMLButtonElement>('#bg-before')!;
      const bgAfter = container.querySelector<HTMLButtonElement>('#bg-after')!;

      openBtn.focus();
      expect(document.activeElement).toBe(openBtn);

      clickElement(openBtn);
      await flushRender();

      const dialog = container.querySelector<HTMLDialogElement>('dialog[role="dialog"]')!;
      expect(dialog).toBeTruthy();
      expect(showModalCalls).toBe(1);
      expect(document.body.style.overflow).toBe('hidden');

      const stops = getFocusableElements(dialog);
      expect(stops.length).toBeGreaterThanOrEqual(6);
      const firstStop = stops[0];
      const lastStop = stops[stops.length - 1];
      expect(firstStop.getAttribute('aria-label')).toBe('Close share card studio');
      expect((lastStop.textContent ?? '').trim()).toBe('Close');
      expect(document.activeElement).toBe(firstStop);

      const backWrapEvent = dispatchTab(true);
      expect(backWrapEvent.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(lastStop);

      const fwdWrapEvent = dispatchTab(false);
      expect(fwdWrapEvent.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(firstStop);

      for (let i = 0; i < stops.length + 2; i += 1) {
        dispatchTab(false);
        expect(dialog.contains(document.activeElement)).toBe(true);
        expect(document.activeElement).not.toBe(bgBefore);
        expect(document.activeElement).not.toBe(bgAfter);
      }

      dispatchEscape();
      await flushRender();
      expect(container.querySelector('dialog[role="dialog"]')).toBeNull();
      expect(closeDialogCalls).toBe(1);
      expect(document.body.style.overflow).toBe('');
      expect(document.activeElement).toBe(openBtn);

      clickElement(openBtn);
      await flushRender();
      const dialog2 = container.querySelector<HTMLDialogElement>('dialog[role="dialog"]')!;
      clickElement(findButtonByText(dialog2, /^Close$/));
      await flushRender();
      expect(container.querySelector('dialog[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(openBtn);

      clickElement(openBtn);
      await flushRender();
      const dialog3 = container.querySelector<HTMLDialogElement>('dialog[role="dialog"]')!;
      clickElement(dialog3);
      await flushRender();
      expect(container.querySelector('dialog[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(openBtn);
    }
  );

  it('applies inert and aria-hidden to background siblings when showModal is unavailable and restores them on close', async () => {
    const DialogProto =
      typeof HTMLDialogElement !== 'undefined'
        ? HTMLDialogElement.prototype
        : HTMLElement.prototype;
    Object.defineProperty(DialogProto, 'showModal', {
      configurable: true,
      value: undefined,
    });

    await act(async () => {
      root.render(createElement(Harness, { mode: 'compatibility' }));
    });
    const openBtn = container.querySelector<HTMLButtonElement>('#open-studio-btn')!;
    const bgRegion = container.querySelector<HTMLElement>('#bg-region')!;

    openBtn.focus();
    clickElement(openBtn);
    await flushRender();

    expect(bgRegion.hasAttribute('inert')).toBe(true);
    expect(bgRegion.getAttribute('aria-hidden')).toBe('true');

    dispatchEscape();
    await flushRender();

    expect(bgRegion.hasAttribute('inert')).toBe(false);
    expect(bgRegion.getAttribute('aria-hidden')).toBeNull();
    expect(document.activeElement).toBe(openBtn);
  });

  it('handles trapModalTab directly with checkboxes and text inputs included', () => {
    const box = document.createElement('div');
    box.innerHTML = `
      <button id="b1">First</button>
      <input id="chk" type="checkbox" />
      <input id="txt" type="text" />
      <button id="disabled-btn" disabled>Disabled</button>
      <button id="b2">Last</button>
    `;
    document.body.appendChild(box);
    const b1 = box.querySelector<HTMLElement>('#b1')!;
    const chk = box.querySelector<HTMLElement>('#chk')!;
    const txt = box.querySelector<HTMLElement>('#txt')!;
    const b2 = box.querySelector<HTMLElement>('#b2')!;

    const stops = getFocusableElements(box);
    expect(stops).toEqual([b1, chk, txt, b2]);

    b1.focus();
    const ev1 = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true });
    expect(trapModalTab(ev1, box)).toBe(true);
    expect(document.activeElement).toBe(b2);

    const ev2 = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: false, cancelable: true });
    expect(trapModalTab(ev2, box)).toBe(true);
    expect(document.activeElement).toBe(b1);

    box.remove();
  });
});

describe('HLO-696 Defect 3: Empty-image PNG re-selection keeps Retry/SVG/Text fallback or retries cleanly', () => {
  it.each(['compatibility', 'forecast'] as const)(
    're-triggers render and preserves Retry/SVG/Text fallback when canvas returns empty image on %s',
    async (mode) => {
      canvasMode = 'empty';

      await act(async () => {
        root.render(createElement(Harness, { mode }));
      });
      const openBtn = container.querySelector<HTMLButtonElement>('#open-studio-btn')!;
      clickElement(openBtn);
      await flushRender();

      const dialog = container.querySelector<HTMLDialogElement>('dialog[role="dialog"]')!;
      expect(dialog.querySelector('[data-export-fallback="true"]')).toBeTruthy();
      expect(findButtonByText(dialog, 'Retry PNG render')).toBeTruthy();
      expect(findButtonByText(dialog, /Download Vector SVG/)).toBeTruthy();
      expect(findButtonByText(dialog, 'Copy privacy-safe summary')).toBeTruthy();
      expect(dialog.textContent).not.toContain('Preview unavailable');

      const callsAfterInitial = canvasRenderCalls;
      expect(callsAfterInitial).toBeGreaterThanOrEqual(1);

      // Re-click the ALREADY-SELECTED "9:16 Share PNG" button while canvas still returns empty image
      clickElement(findButtonByText(dialog, '9:16 Share PNG'));
      await flushRender();

      expect(canvasRenderCalls).toBeGreaterThan(callsAfterInitial);
      expect(dialog.querySelector('[data-export-fallback="true"]')).toBeTruthy();
      expect(findButtonByText(dialog, 'Retry PNG render')).toBeTruthy();
      expect(findButtonByText(dialog, /Download Vector SVG/)).toBeTruthy();
      expect(findButtonByText(dialog, 'Copy privacy-safe summary')).toBeTruthy();
      expect(dialog.textContent).not.toContain('Preview unavailable');

      // Switch to Vector SVG (succeeds without Canvas), then re-select 9:16 Share PNG while still empty
      const svgTabLabel = mode === 'forecast' ? '9:16 Vector SVG' : 'Clean Vector SVG';
      clickElement(findButtonByText(dialog, svgTabLabel));
      await flushRender();
      expect(dialog.querySelector('img.ap-export-preview-img')).toBeTruthy();
      expect(dialog.querySelector('[data-export-fallback="true"]')).toBeNull();

      const callsBeforeReturnToPng = canvasRenderCalls;
      clickElement(findButtonByText(dialog, '9:16 Share PNG'));
      await flushRender();

      expect(canvasRenderCalls).toBeGreaterThan(callsBeforeReturnToPng);
      expect(dialog.querySelector('[data-export-fallback="true"]')).toBeTruthy();
      expect(findButtonByText(dialog, 'Retry PNG render')).toBeTruthy();
      expect(findButtonByText(dialog, /Download Vector SVG/)).toBeTruthy();
      expect(findButtonByText(dialog, 'Copy privacy-safe summary')).toBeTruthy();
      expect(dialog.textContent).not.toContain('Preview unavailable');

      // Copy privacy-safe summary falls back to manual readonly textarea when clipboard is unavailable
      clickElement(findButtonByText(dialog, 'Copy privacy-safe summary'));
      await flushRender();
      const textarea = dialog.querySelector<HTMLTextAreaElement>('textarea.ap-export-fallback-textarea');
      expect(textarea).toBeTruthy();
      expect(textarea!.value).not.toContain('Claire');
      expect(textarea!.value).not.toContain('Julian');
      expect(textarea!.value).not.toContain('1993');

      // Canvas recovers -> re-clicking "9:16 Share PNG" performs a valid retry and renders the PNG
      canvasMode = 'valid';
      const callsBeforeRecovery = canvasRenderCalls;
      clickElement(findButtonByText(dialog, '9:16 Share PNG'));
      await flushRender();

      expect(canvasRenderCalls).toBeGreaterThan(callsBeforeRecovery);
      expect(dialog.querySelector('[data-export-fallback="true"]')).toBeNull();
      const recoveredImg = dialog.querySelector<HTMLImageElement>('img.ap-export-preview-img')!;
      expect(recoveredImg).toBeTruthy();
      expect(recoveredImg.src).toBe(VALID_PNG_DATA_URL);

      const primaryPngDownload = findButtonByText(dialog, 'Download 9:16 Share PNG (1080 × 1920)');
      expect(primaryPngDownload.disabled).toBe(false);
    }
  );
});
