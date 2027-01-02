import { useMemo } from 'react';
import '../styles/home-below-fold.css';
import { Sparkles } from 'lucide-react';
import type { MatrixChart } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { synthesizeHomeSummary } from '../lib/homeSynthesis';
import { PrintButton } from './Print';
import { PersonalSoulMirrorCard } from './PersonalSoulMirrorCard';
import type { AppRoute } from './Header';

export interface HomeMirrorSectionProps {
  displayedChart: MatrixChart;
  soloChart?: MatrixChart;
  targetYear?: 2026 | 2027;
  printingReport: boolean;
  readingReady: boolean;
  unlockedPersonal?: boolean;
  onUnlockPersonal?: () => void;
  onOpenSample?: () => void;
  onNavigate: (path: AppRoute) => void;
}

export function HomeMirrorSection({
  displayedChart,
  soloChart,
  targetYear = 2026,
  printingReport,
  readingReady,
  unlockedPersonal = false,
  onUnlockPersonal,
  onOpenSample,
  onNavigate,
}: HomeMirrorSectionProps) {
  const coreEntry = getArcana(displayedChart.nodes.E.value);
  const personalDossier = useMemo(
    () => synthesizeHomeSummary(displayedChart),
    [displayedChart]
  );

  return (
    <>
    <div className="ap-mirror-callout">
      <div className="ap-mirror-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <span className="ap-act-eyebrow" style={{ marginBottom: 0 }}>
            Live cross-synthesis — Outer Mask A ({getArcana(displayedChart.nodes.A.value).roman}) vs. Private Center E ({coreEntry.roman})
          </span>
          <h2 id="mirror-insight-heading" style={{ fontSize: 'clamp(1.55rem, 2.4vw, 2.1rem)', color: 'var(--ivory)' }}>
            Why Others Misread You: {personalDossier.maskVsCore.headline}
          </h2>
          <p style={{ fontSize: '0.96rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
            {personalDossier.maskVsCore.body}
          </p>
          <p style={{ fontSize: '0.88rem', fontStyle: 'italic', color: 'var(--gold-bright)' }}>
            Mirror question: {personalDossier.maskVsCore.prompt}
          </p>
          {!printingReport && <div><PrintButton disabled={!readingReady} /></div>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {personalDossier.repeatingArcana.length > 0 && (
            <div className="ap-v3-inlay">
              <strong style={{ fontSize: '0.82rem', color: 'var(--gold-bright)', display: 'block', marginBottom: '0.45rem' }}>
                Repeating Arcana Signatures Detected
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {personalDossier.repeatingArcana.slice(0, 4).map((rep) => {
                  const arc = getArcana(rep.arcana);
                  return (
                    <button
                      key={rep.arcana}
                      type="button"
                      className={rep.tier === 'dominant-signature' ? 'ap-repeat-pill is-dominant' : 'ap-repeat-pill'}
                      onClick={() => onNavigate(`/arcana/${rep.arcana}`)}
                    >
                      <span className="tabular">{arc.roman} {arc.title}</span>
                      <strong className="tabular">{rep.count}x</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="ap-v3-inlay is-emerald">
            <strong style={{ fontSize: '0.82rem', color: 'var(--emerald-glow)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={13} strokeWidth={1.8} />
              Try This in the Next 7 Days
            </strong>
            <p style={{ fontSize: '0.89rem', color: 'var(--ivory)', marginTop: '0.26rem', lineHeight: 1.56 }}>
              {personalDossier.weeklyMicroPractice}
            </p>
          </div>
        </div>
      </div>
    </div>
    {!printingReport && onUnlockPersonal && (
      <PersonalSoulMirrorCard
        chart={soloChart ?? displayedChart}
        targetYear={targetYear}
        readingReady={readingReady}
        unlockedPersonal={unlockedPersonal}
        onUnlockPersonal={onUnlockPersonal}
        onOpenSample={onOpenSample ?? (() => onNavigate('/sample-report'))}
      />
    )}
    </>
  );
}
