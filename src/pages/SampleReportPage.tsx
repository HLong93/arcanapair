import { useCallback, useEffect, useMemo, type MouseEvent } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { getCheckoutConfig } from '../lib/checkout';
import { trackEvent } from '../lib/analytics';
import { ReportView, type ReportSampleNavigation } from '../components/ReportView';
import type { MatrixChart, NodeId } from '../types/matrix';
import type { PosterEdition } from '../lib/posterCanvas';

export const SAMPLE_SECTION_IDS = {
  directory: 'explore-this-sample',
  sharedReading: 'sample-shared-reading',
  claireChecklist: 'sample-claire-checklist',
  julianChecklist: 'sample-julian-checklist',
  appendix: 'sample-39-nodes',
} as const;

const VALID_SAMPLE_ANCHORS = new Set<string>(Object.values(SAMPLE_SECTION_IDS));

const SAMPLE_DIRECTORY_ITEMS = [
  {
    id: SAMPLE_SECTION_IDS.sharedReading,
    label: 'Shared reading',
    note: 'Merged union reading, repair script, and shared horizon',
  },
  {
    id: SAMPLE_SECTION_IDS.claireChecklist,
    label: 'Claire\u2019s checklist',
    note: 'Partner A (Claire Bennett) 21-day self-reflection list',
  },
  {
    id: SAMPLE_SECTION_IDS.julianChecklist,
    label: 'Julian\u2019s checklist',
    note: 'Partner B (Julian Hayes) 21-day self-reflection list',
  },
  {
    id: SAMPLE_SECTION_IDS.appendix,
    label: 'How the 39 nodes are calculated',
    note: 'Rule v1.1 node codes, values, and deterministic formulas',
  },
] as const;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
  );
}

function focusSampleAnchor(
  targetId: string,
  options?: { instant?: boolean; updateHash?: boolean }
): boolean {
  if (typeof document === 'undefined') return false;
  const target = document.getElementById(targetId);
  if (!target) return false;

  if (options?.updateHash && typeof window !== 'undefined') {
    const nextHash = `#${targetId}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}${nextHash}`
      );
    }
  }

  const behavior: ScrollBehavior =
    options?.instant || prefersReducedMotion() ? 'auto' : 'smooth';
  if (typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ behavior, block: 'start' });
  }
  target.focus({ preventScroll: true });
  return true;
}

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
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    let userScrolled = false;
    let raf1 = 0;
    let raf2 = 0;

    const markUserScroll = () => {
      userScrolled = true;
    };

    const syncFromHash = (instant: boolean) => {
      if (cancelled) return;
      const id = window.location.hash.replace(/^#/, '');
      if (!VALID_SAMPLE_ANCHORS.has(id)) return;
      focusSampleAnchor(id, { instant, updateHash: false });
    };

    const alignIfIdle = () => {
      if (!userScrolled) syncFromHash(true);
    };

    const initialId = window.location.hash.replace(/^#/, '');
    if (VALID_SAMPLE_ANCHORS.has(initialId)) {
      syncFromHash(true);
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(alignIfIdle);
      });
      void document.fonts?.ready.then(alignIfIdle);
    }

    const onHashChange = () => {
      userScrolled = false;
      syncFromHash(false);
    };

    window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
    window.addEventListener('hashchange', onHashChange);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener('wheel', markUserScroll);
      window.removeEventListener('touchstart', markUserScroll);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const handleAnchorJump = useCallback(
    (targetId: string, event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      event.preventDefault();
      focusSampleAnchor(targetId, { updateHash: true });
    },
    []
  );

  const handleReturnToDirectory = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      handleAnchorJump(SAMPLE_SECTION_IDS.directory, event);
    },
    [handleAnchorJump]
  );

  const sampleNavigation = useMemo<ReportSampleNavigation>(
    () => ({
      directoryId: SAMPLE_SECTION_IDS.directory,
      sharedReadingId: SAMPLE_SECTION_IDS.sharedReading,
      partnerAChecklistId: SAMPLE_SECTION_IDS.claireChecklist,
      partnerBChecklistId: SAMPLE_SECTION_IDS.julianChecklist,
      appendixId: SAMPLE_SECTION_IDS.appendix,
      onReturnToDirectory: handleReturnToDirectory,
    }),
    [handleReturnToDirectory]
  );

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

        <div className="no-print ap-sample-index">
          <nav
            className="ap-sample-index-nav"
            aria-labelledby={SAMPLE_SECTION_IDS.directory}
          >
            <h2
              id={SAMPLE_SECTION_IDS.directory}
              tabIndex={-1}
              className="ap-sample-index-title"
            >
              Explore this sample
            </h2>
            <p className="ap-sample-index-lead">
              Fictional editorial specimen for cultural self-reflection, not a personal analysis. Jump directly to either person&rsquo;s checklist or the calculation table.
            </p>
            <ul className="ap-sample-index-list">
              {SAMPLE_DIRECTORY_ITEMS.map((item) => (
                <li key={item.id} className="ap-sample-index-item">
                  <a
                    href={`#${item.id}`}
                    className="ap-sample-index-link"
                    onClick={(event) => handleAnchorJump(item.id, event)}
                  >
                    <span>{item.label}</span>
                    <ArrowDownRight
                      size={15}
                      strokeWidth={1.7}
                      className="ap-sample-index-icon"
                      aria-hidden="true"
                    />
                  </a>
                  <span className="ap-sample-index-note">{item.note}</span>
                </li>
              ))}
            </ul>
          </nav>

          <aside className="ap-sample-compare" aria-labelledby="sample-compare-heading">
            <h3 id="sample-compare-heading" className="ap-sample-compare-title">
              Ready to try two real birth dates?
            </h3>
            <p className="ap-sample-compare-copy">
              Open the free compatibility calculator to enter your own dates fresh. None of Claire &amp; Julian&rsquo;s sample details carry over, and clicking opens no checkout or purchase prompt. For cultural self-reflection only; no outcomes are promised.
            </p>
            <a className="ap-btn ap-btn-gold ap-sample-compare-cta" href="/compatibility">
              Compare our charts
            </a>
          </aside>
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
            sampleNavigation={sampleNavigation}
          />
        </div>
      </div>
    </div>
  );
}
