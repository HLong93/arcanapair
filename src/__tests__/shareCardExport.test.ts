import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { calculateForecast } from '../lib/forecast';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { ARCANA_DATA } from '../data/arcana';
import {
  buildCompatibilityShareSummary,
  renderForecastShareCardDataUrl,
  renderPosterDataUrl,
  resolveShareCardHeading,
  type PosterEdition,
} from '../lib/posterCanvas';
import { buildForecastShareSvg, buildStandaloneMatrixSvg } from '../lib/svgExport';

const VALID_PNG_DATA_URL = `data:image/png;base64,${'A'.repeat(160)}`;

function stubMockCanvas(options?: {
  nullContext?: boolean;
  dataUrl?: string;
  throwOnToDataUrl?: Error;
}) {
  const drawnTexts: string[] = [];
  const canvasSizes: Array<{ width: number; height: number }> = [];

  const mockGradient = { addColorStop: vi.fn() };
  const mockCtx = {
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
    createLinearGradient: vi.fn(() => mockGradient),
    createRadialGradient: vi.fn(() => mockGradient),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
    fillText: vi.fn((text: string) => {
      drawnTexts.push(String(text));
    }),
  };

  vi.stubGlobal('document', {
    fonts: { ready: Promise.resolve() },
    createElement: vi.fn((tag: string) => {
      if (tag !== 'canvas') return {};
      const canvas = {
        width: 0,
        height: 0,
        getContext: vi.fn(() => {
          canvasSizes.push({ width: canvas.width, height: canvas.height });
          return options?.nullContext ? null : mockCtx;
        }),
        toDataURL: vi.fn(() => {
          if (options?.throwOnToDataUrl) throw options.throwOnToDataUrl;
          return options?.dataUrl ?? VALID_PNG_DATA_URL;
        }),
      };
      return canvas;
    }),
  });

  return { drawnTexts, canvasSizes };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('9:16 Share Card Privacy Defaults & Renderers (HLO-621)', () => {
  const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'Claire Bennett' });
  const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'Julian Hayes' });
  const compat = computeCompatibilityFromCharts(chartA, chartB);
  const forecast = calculateForecast(7, 14)!;

  it('excludes names and ISO birth dates by default in resolveShareCardHeading', () => {
    expect(
      resolveShareCardHeading({
        fallback: 'Couples Matrix',
        displayName: 'Claire Bennett & Julian Hayes',
      })
    ).toBe('Couples Matrix');

    expect(
      resolveShareCardHeading({
        fallback: 'Destiny Matrix',
        displayName: '1993-05-14',
        includeNameLabel: true,
        includeDateLabel: false,
        birthDateSummary: '1993-05-14',
      })
    ).toBe('Destiny Matrix');

    expect(
      resolveShareCardHeading({
        fallback: 'Couples Matrix',
        displayName: 'C & J',
        includeNameLabel: true,
      })
    ).toBe('C & J');
  });

  it('renders 1080x1920 (9:16) Couples Compatibility PNG without names, birth info, or paid private copy by default', async () => {
    const union = COMPATIBILITY_DATA[compat.nodes.E.value];
    for (const edition of ['midnight', 'linen', 'crimson'] as PosterEdition[]) {
      const { drawnTexts, canvasSizes } = stubMockCanvas();
      const url = await renderPosterDataUrl({
        chart: compat,
        edition,
        partnerCores: { a: chartA.nodes.E.value, b: chartB.nodes.E.value },
      });

      expect(url).toBe(VALID_PNG_DATA_URL);
      expect(canvasSizes[0]).toEqual({ width: 1080, height: 1920 });

      const joined = drawnTexts.join(' ');
      expect(joined).toContain('Couples Matrix');
      expect(joined).toContain(union.unionTitle);
      expect(joined).toContain(compat.karmicTail.key);

      // Privacy & paywall boundaries: zero names, zero birth years/dates, zero paid monograph prose
      expect(joined).not.toContain('Claire');
      expect(joined).not.toContain('Julian');
      expect(joined).not.toContain('1993');
      expect(joined).not.toContain('1991');
      expect(joined).not.toContain(union.conflictRepairScript);
      expect(joined).not.toContain(union.whyYouMet);
      expect(joined).not.toContain(union.emotionalSafety);
      expect(joined).not.toContain(union.sharedMoneyRhythm);
    }
  });

  it('includes optional initials on Couples PNG only when includeNameLabel is explicitly opted in', async () => {
    const { drawnTexts } = stubMockCanvas();
    await renderPosterDataUrl({
      chart: compat,
      displayName: 'C & J',
      includeNameLabel: true,
      edition: 'midnight',
    });
    expect(drawnTexts).toContain('C & J');
  });

  it('renders 1080x1920 (9:16) 2027 Forecast PNG without birthday, names, or paid private copy across all editions', async () => {
    const feb29 = calculateForecast(2, 29)!;
    const cardEntry = ARCANA_DATA[feb29.card.number];

    for (const edition of ['midnight', 'linen', 'crimson'] as PosterEdition[]) {
      const { drawnTexts, canvasSizes } = stubMockCanvas();
      const url = await renderForecastShareCardDataUrl({
        reading: feb29,
        edition,
      });

      expect(url).toBe(VALID_PNG_DATA_URL);
      expect(canvasSizes[0]).toEqual({ width: 1080, height: 1920 });

      const joined = drawnTexts.join(' ');
      expect(joined).toContain('2027 Personal Year');
      expect(joined).toContain(feb29.card.title);
      expect(joined).toContain(feb29.months[0].title);
      expect(joined).toContain(feb29.months[6].title);

      // Privacy & paywall boundaries: zero birthday details, zero paid personal dossier prose
      expect(joined).not.toContain('February');
      expect(joined).not.toContain('29');
      expect(joined).not.toContain(cardEntry.shadowSabotage);
      expect(joined).not.toContain(cardEntry.moneyUnlocker);
      expect(joined).not.toContain(cardEntry.partnerNeeds);
    }
  });

  it('rejects cleanly when Canvas 2D context is unavailable or returns an empty image so fallback activates', async () => {
    stubMockCanvas({ nullContext: true });
    await expect(renderPosterDataUrl({ chart: compat })).rejects.toThrow(/Canvas 2D/i);
    await expect(renderForecastShareCardDataUrl({ reading: forecast })).rejects.toThrow(/Canvas 2D/i);

    stubMockCanvas({ dataUrl: 'data:,' });
    await expect(renderPosterDataUrl({ chart: compat })).rejects.toThrow(/empty image/i);
    await expect(renderForecastShareCardDataUrl({ reading: forecast })).rejects.toThrow(/empty image/i);

    stubMockCanvas({ throwOnToDataUrl: new Error('SecurityError: tainted canvas') });
    await expect(renderForecastShareCardDataUrl({ reading: forecast })).rejects.toThrow(/SecurityError/i);
  });

  it('builds privacy-safe Vector SVG fallbacks for both Couples Matrix and 2027 Forecast without Canvas', () => {
    for (const theme of ['obsidian', 'parchment'] as const) {
      const compatSvg = buildStandaloneMatrixSvg(compat, theme);
      expect(compatSvg).toContain('<svg ');
      expect(compatSvg).toContain(`data-theme="${theme}"`);
      expect(compatSvg).toContain(theme === 'obsidian' ? '#060B0A' : '#FAF6EC');
      expect(compatSvg).toContain('Couples Matrix');
      expect(compatSvg).not.toContain('Claire');
      expect(compatSvg).not.toContain('Julian');
      expect(compatSvg).not.toContain('1993');
      expect(compatSvg).not.toContain('1991');
    }

    for (const theme of ['obsidian', 'parchment'] as const) {
      const forecastSvg = buildForecastShareSvg(forecast, theme);
      expect(forecastSvg).toContain('viewBox="0 0 1080 1920"');
      expect(forecastSvg).toContain(`data-theme="${theme}"`);
      expect(forecastSvg).toContain(theme === 'obsidian' ? '#060C0A' : '#F8F3E8');
      expect(forecastSvg).toContain(forecast.card.title);
      expect(forecastSvg).toContain(forecast.months[0].title);
      expect(forecastSvg).toContain(forecast.months[6].title);
      expect(forecastSvg).not.toContain('July 14');
      expect(forecastSvg).not.toContain('07-14');
      expect(forecastSvg).not.toContain('1988');
    }
  });

  it('builds a privacy-safe Couples text fallback excluding names, birth dates, and paid report sections', () => {
    const union = COMPATIBILITY_DATA[compat.nodes.E.value];
    const summary = buildCompatibilityShareSummary(compat, {
      a: chartA.nodes.E.value,
      b: chartB.nodes.E.value,
    });
    expect(summary).toContain(union.unionTitle);
    expect(summary).toContain(compat.karmicTail.key);
    expect(summary).toContain('https://arcanapair.com/compatibility');
    expect(summary).not.toContain('Claire');
    expect(summary).not.toContain('Julian');
    expect(summary).not.toContain('1993');
    expect(summary).not.toContain('1991');
    expect(summary).not.toContain(union.conflictRepairScript);
    expect(summary).not.toContain(union.whyYouMet);
  });
});
