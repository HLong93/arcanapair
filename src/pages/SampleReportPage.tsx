import { useEffect, useMemo } from 'react';
import '../styles/monograph-sheet.css';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { getCheckoutConfig } from '../lib/checkout';
import { trackEvent } from '../lib/analytics';
import { emitSampleOpenOnce } from '../lib/pricingMicroscope';
import { ReportView } from '../components/ReportView';
import type { MatrixChart, NodeId } from '../types/matrix';
import type { PosterEdition } from '../lib/posterCanvas';

export interface SampleReportPageProps {
  selectedNodeId: NodeId | null;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenPoster: (chart: MatrixChart, edition?: PosterEdition) => void;
}

export function SampleReportPage({
  selectedNodeId,
  onInspectNode,
  onOpenPoster,
}: SampleReportPageProps) {
  const config = getCheckoutConfig();

  useEffect(() => {
    trackEvent('sample_viewed', { page: 'sample_report' });
    emitSampleOpenOnce(
      { surface: 'sample_report', source: 'sample_cta' },
      { path: '/sample-report' },
    );
  }, []);

  const { chartA, chartB, compat } = useMemo(() => {
    const a = computeSoloMatrix({
      year: SAMPLE_PERSONAS.partnerA.year,
      month: SAMPLE_PERSONAS.partnerA.month,
      day: SAMPLE_PERSONAS.partnerA.day,
      label: SAMPLE_PERSONAS.partnerA.name,
    });
    const b = computeSoloMatrix({
      year: SAMPLE_PERSONAS.partnerB.year,
      month: SAMPLE_PERSONAS.partnerB.month,
      day: SAMPLE_PERSONAS.partnerB.day,
      label: SAMPLE_PERSONAS.partnerB.name,
    });
    return {
      chartA: a,
      chartB: b,
      compat: computeCompatibilityFromCharts(a, b),
    };
  }, []);

  return (
    <div className="ap-page-stage">
      <div className="ap-editorial-shell">
        <div className="no-print ap-specimen-banner">
          Unedited Rule v1.1 Couples Edition specimen (<strong style={{ color: 'var(--ivory)' }}>{SAMPLE_PERSONAS.partnerA.name}</strong> &amp;{' '}
          <strong style={{ color: 'var(--ivory)' }}>{SAMPLE_PERSONAS.partnerB.name}</strong>). Inspect 39-node proofs, cross-synthesized Mask vs. Core essays, ancestral triads, 2026 / 2027 Personal Years, and the checkable 21-Day Reflection Checklist — or print to preview the light-paper A4 monograph.
        </div>

        <div className="ap-monograph-sheet">
          <ReportView
            soloChartA={chartA}
            soloChartB={chartB}
            compatibilityChart={compat}
            editionLabel="Sample Couples Edition monograph — Rule v1.1"
            selectedNodeId={selectedNodeId}
            onSelectNode={onInspectNode}
            onOpenPoster={(c) => onOpenPoster(c, 'midnight')}
            supportEmail={config.supportEmail}
          />
        </div>
      </div>
    </div>
  );
}
