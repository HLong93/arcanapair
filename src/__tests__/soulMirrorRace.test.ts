// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { SoulMirrorSection } from '../components/SoulMirrorSection';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { composeDeterministicSoulMirrorDossier } from '../lib/soulMirrorEngine';

vi.mock('../lib/atelierAudio', () => ({ playPlateReveal: vi.fn(), playSwitchDetent: vi.fn() }));
vi.mock('../lib/telemetry', () => ({ trackTelemetryEvent: vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); });

it.each(['success', 'network failure', 'http failure'])('ignores late Romantic Bond %s after New Spark is ready', async outcome => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const chartA = computeSoloMatrix({ year: 1993, month: 5, day: 14, label: 'A' });
  const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'B' });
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
      chartA, chartB, compatChart: computeCompatibilityFromCharts(chartA, chartB), sharedArcanaNumbers: [],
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
