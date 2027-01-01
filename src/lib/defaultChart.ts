import { computeSoloMatrix } from './matrix';
import type { MatrixChart } from '../types/matrix';

let cachedPreviewChart: MatrixChart | null = null;

/**
 * Shared immutable default preview plate (1988-07-14) computed once per runtime
 * so App and HomePage never re-run 39-node + 64-point matrix reductions during hydration.
 */
export function getDefaultPreviewChart(): MatrixChart {
  if (!cachedPreviewChart) {
    cachedPreviewChart = computeSoloMatrix({
      year: 1988,
      month: 7,
      day: 14,
      label: 'Preview plate',
    });
  }
  return cachedPreviewChart;
}
