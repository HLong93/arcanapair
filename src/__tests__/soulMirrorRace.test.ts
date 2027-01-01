// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoulMirrorSection } from '../components/SoulMirrorSection';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { composeDeterministicSoulMirrorDossier } from '../lib/soulMirrorEngine';

vi.mock('../lib/atelierAudio', () => ({ playPlateReveal: vi.fn(), playSwitchDetent: vi.fn() }));
vi.mock('../lib/telemetry', () => ({ trackTelemetryEvent: vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); });

function createFixtureCharts() {
  const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'A' });
  const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'B' });
  return {
    chartA,
    chartB,
    compatChart: computeCompatibilityFromCharts(chartA, chartB),
  };
}

describe('SoulMirrorSection out-of-order response guards', () => {
  it.each(['success', 'network failure', 'http failure'])('ignores late Romantic Bond %s after switching to New Spark without recomposing', async outcome => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const { chartA, chartB, compatChart } = createFixtureCharts();
    const container = document.createElement('div');
    const root = createRoot(container);
    let release!: () => void;
    const delayed = new Promise<void>(resolve => { release = resolve; });
    vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
      const input = JSON.parse(String(options.body));
      await delayed;
      if (outcome === 'network failure') throw new Error('offline');
      if (outcome === 'http failure') return new Response(null, { status: 503 });
      return Response.json({ ok: true, dossier: { ...composeDeterministicSoulMirrorDossier(input), headline: 'STALE_ROMANTIC_HEADLINE' } });
    });
    try {
      await act(async () => root.render(createElement(SoulMirrorSection, {
        chartA, chartB, compatChart, sharedArcanaNumbers: [],
        targetYear: 2026, readingReady: true, unlockedCouples: false, onUnlockCouples: vi.fn(), onOpenSample: vi.fn(),
      })));
      const compose = container.querySelector<HTMLButtonElement>('[data-soul-mirror-generate]')!;
      await act(async () => compose.click());
      const spark = Array.from(container.querySelectorAll<HTMLButtonElement>('[role=radio]')).find(b => b.textContent?.includes('New Spark'))!;
      await act(async () => spark.click());
      const previewBeforeRelease = container.innerHTML;
      expect(container.querySelector('[data-soul-mirror-dossier]')).toBeNull();
      await act(async () => release());
      expect(container.querySelector('[data-soul-mirror-dossier]')).toBeNull();
      expect(container.textContent).not.toContain('STALE_ROMANTIC_HEADLINE');
      expect(container.innerHTML).toBe(previewBeforeRelease);
    } finally {
      await act(async () => root.unmount());
    }
  });

  it.each(['success', 'network failure', 'http failure'])('ignores late Romantic Bond %s after New Spark is ready', async outcome => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const { chartA, chartB, compatChart } = createFixtureCharts();
    const container = document.createElement('div');
    const root = createRoot(container);
    let release!: () => void;
    const delayed = new Promise<void>(resolve => { release = resolve; });
    const lenses: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
      const input = JSON.parse(String(options.body));
      lenses.push(input.lens);
      if (input.lens === 'romantic') {
        await delayed; // Intentionally ignore cancellation, as a late JSON decoder might.
        if (outcome === 'network failure') throw new Error('offline');
        if (outcome === 'http failure') return new Response(null, { status: 503 });
      }
      return Response.json({ ok: true, dossier: { ...composeDeterministicSoulMirrorDossier(input), headline: input.lens } });
    });
    try {
      await act(async () => root.render(createElement(SoulMirrorSection, {
        chartA, chartB, compatChart, sharedArcanaNumbers: [],
        targetYear: 2026, readingReady: true, unlockedCouples: false, onUnlockCouples: vi.fn(), onOpenSample: vi.fn(),
      })));
      const compose = container.querySelector<HTMLButtonElement>('[data-soul-mirror-generate]')!;
      await act(async () => compose.click());
      const spark = Array.from(container.querySelectorAll<HTMLButtonElement>('[role=radio]')).find(b => b.textContent?.includes('New Spark'))!;
      await act(async () => spark.click());
      await act(async () => compose.click());
      expect(lenses).toEqual(['romantic', 'new_spark']);
      expect(container.querySelector('.ap-mirror-title')?.textContent).toBe('new_spark');
      const current = container.innerHTML;
      await act(async () => release());
      expect(container.querySelector('.ap-mirror-title')?.textContent).toBe('new_spark');
      expect(container.innerHTML).toBe(current);
    } finally {
      await act(async () => root.unmount());
    }
  });

  it.each(['targetYear', 'birthDate'] as const)('ignores late response after %s changes', async changedInput => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const { chartA, chartB, compatChart } = createFixtureCharts();
    const nextChartA = computeSoloMatrix({ year: 1989, month: 8, day: 19, label: 'A2' });
    const nextCompat = computeCompatibilityFromCharts(nextChartA, chartB);
    const container = document.createElement('div');
    const root = createRoot(container);
    let release!: () => void;
    const delayed = new Promise<void>(resolve => { release = resolve; });
    vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
      const input = JSON.parse(String(options.body));
      await delayed;
      return Response.json({ ok: true, dossier: { ...composeDeterministicSoulMirrorDossier(input), headline: 'STALE_INPUT_HEADLINE' } });
    });
    try {
      await act(async () => root.render(createElement(SoulMirrorSection, {
        chartA, chartB, compatChart, sharedArcanaNumbers: [],
        targetYear: 2026, readingReady: true, unlockedCouples: false, onUnlockCouples: vi.fn(), onOpenSample: vi.fn(),
      })));
      const compose = container.querySelector<HTMLButtonElement>('[data-soul-mirror-generate]')!;
      await act(async () => compose.click());
      await act(async () => root.render(createElement(SoulMirrorSection, {
        chartA: changedInput === 'birthDate' ? nextChartA : chartA,
        chartB,
        compatChart: changedInput === 'birthDate' ? nextCompat : compatChart,
        sharedArcanaNumbers: [],
        targetYear: changedInput === 'targetYear' ? 2027 : 2026,
        readingReady: true,
        unlockedCouples: false,
        onUnlockCouples: vi.fn(),
        onOpenSample: vi.fn(),
      })));
      const beforeRelease = container.innerHTML;
      await act(async () => release());
      expect(container.querySelector('[data-soul-mirror-dossier]')).toBeNull();
      expect(container.textContent).not.toContain('STALE_INPUT_HEADLINE');
      expect(container.innerHTML).toBe(beforeRelease);
    } finally {
      await act(async () => root.unmount());
    }
  });
});
