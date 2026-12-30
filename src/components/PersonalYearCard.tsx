import { useMemo, useState } from 'react';
import { Calendar, Compass, Sparkles } from 'lucide-react';
import type { BirthDateInput, MatrixChart, NodeId } from '../types/matrix';
import { computePersonalYear } from '../lib/matrix';
import { getArcana } from '../data/arcana';
import { getUniversalYearBackdrop } from '../data/ancestral';
import { playSwitchDetent } from '../lib/atelierAudio';
import { ArcanaSigil } from './ArcanaSigils';

const SELECTABLE_YEARS = [2025, 2026, 2027, 2028] as const;

const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export interface PersonalYearCardProps {
  chart: MatrixChart;
  birthDate?: BirthDateInput;
  defaultYear?: number;
  onInspectNode?: (nodeId: NodeId) => void;
}

export function PersonalYearCard({
  chart,
  birthDate,
  defaultYear = 2026,
  onInspectNode,
}: PersonalYearCardProps) {
  const [targetYear, setTargetYear] = useState<number>(defaultYear);

  const cycle = useMemo(
    () => computePersonalYear(chart, targetYear, birthDate),
    [chart, targetYear, birthDate]
  );

  const personalEntry = getArcana(cycle.personalYearArcana);
  const universalBackdrop = getUniversalYearBackdrop(
    cycle.targetYear,
    cycle.universalYearArcana
  );

  const milestone0 = cycle.ageMilestonesInYear[0];
  const milestone1 = cycle.ageMilestonesInYear[1];

  return (
    <section className="ap-py-card" aria-labelledby="personal-year-heading">
      <div className="ap-py-header">
        <div>
          <span className="ap-act-eyebrow" style={{ marginBottom: '0.2rem' }}>
            Dual-lens annual cadence
          </span>
          <h3 id="personal-year-heading" style={{ fontSize: 'clamp(1.45rem, 2.2vw, 1.95rem)', color: 'var(--ivory)' }}>
            Personal Year Resonance — {targetYear}
          </h3>
        </div>

        <div className="ap-py-year-tabs no-print" role="tablist" aria-label="Select personal year">
          {SELECTABLE_YEARS.map((yr) => {
            const active = yr === targetYear;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'ap-py-year-btn is-active' : 'ap-py-year-btn'}
                onClick={() => {
                  playSwitchDetent();
                  setTargetYear(yr);
                }}
              >
                {yr}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ap-py-grid">
        {/* Lens 1: Calendar Year Resonance */}
        <div className="ap-py-lens">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div className="ap-drawer-sigil" style={{ width: 54, height: 54 }} aria-hidden="true">
              <ArcanaSigil number={personalEntry.number} size={32} tone="brass" decorative />
            </div>
            <div>
              <span className="tabular" style={{ fontSize: '0.78rem', color: 'var(--gold)', letterSpacing: '0.04em' }}>
                CALENDAR YEAR RESONANCE
              </span>
              <h4
                className="font-display"
                style={{ fontSize: '1.42rem', color: 'var(--ivory)', margin: '0.08rem 0 0' }}
              >
                {personalEntry.roman} {personalEntry.title} ({personalEntry.number})
              </h4>
              <span className="tabular" style={{ fontSize: '0.8rem', color: 'var(--ivory-subtle)' }}>
                {cycle.formula}
              </span>
            </div>
          </div>

          <p style={{ fontSize: '0.94rem', color: 'var(--ivory-muted)', lineHeight: 1.62 }}>
            {personalEntry.annualTheme}
          </p>
          <a className="ap-hairline-link no-print" href="/2027-forecast/">
            Explore your 2027 year card and monthly prompts
          </a>

          <div className="ap-v3-inlay" style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
            <strong style={{ fontSize: '0.82rem', color: 'var(--gold-bright)' }}>
              Collective {targetYear} Backdrop — {universalBackdrop.title}
            </strong>
            <p style={{ fontSize: '0.86rem', color: 'var(--ivory-muted)' }}>
              {universalBackdrop.collectiveTone}
            </p>
          </div>

          {cycle.alternateFormulaNote && (
            <p style={{ fontSize: '0.79rem', color: 'var(--ivory-subtle)', lineHeight: 1.5 }}>
              Math transparency note: {cycle.alternateFormulaNote}
            </p>
          )}
        </div>

        {/* Lens 2: Exact Birthday Age-Ring Crossing */}
        <div className="ap-py-lens">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--emerald-glow)' }}>
            <Calendar size={16} strokeWidth={1.8} />
            <span className="tabular" style={{ fontSize: '0.78rem', letterSpacing: '0.04em', fontWeight: 600 }}>
              EXACT BIRTHDAY AGE-RING CROSSING (1.25-YR VERNIER)
            </span>
          </div>

          {milestone0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="ap-py-milestone-row">
                <div className="ap-py-milestone-chip">
                  <span className="tabular" style={{ fontSize: '0.76rem', color: 'var(--ivory-subtle)' }}>
                    Ages {milestone0.startAge}–{milestone0.endAge}
                  </span>
                  <strong className="font-display" style={{ fontSize: '1.16rem', color: 'var(--gold-bright)' }}>
                    {getArcana(milestone0.arcana).roman} {getArcana(milestone0.arcana).title} ({milestone0.arcana})
                  </strong>
                  <span className="tabular" style={{ fontSize: '0.75rem', color: 'var(--ivory-subtle)' }}>
                    {milestone0.formula}
                  </span>
                </div>

                {milestone1 && (
                  <div className="ap-py-milestone-chip is-crossing">
                    <span className="tabular" style={{ fontSize: '0.76rem', color: 'var(--emerald-glow)' }}>
                      Crosses in {cycle.transitionMonth ? MONTH_LABELS[cycle.transitionMonth - 1] : targetYear} ({milestone1.startAge}–{milestone1.endAge})
                    </span>
                    <strong className="font-display" style={{ fontSize: '1.16rem', color: 'var(--ivory)' }}>
                      {getArcana(milestone1.arcana).roman} {getArcana(milestone1.arcana).title} ({milestone1.arcana})
                    </strong>
                    <span className="tabular" style={{ fontSize: '0.75rem', color: 'var(--ivory-subtle)' }}>
                      {milestone1.formula}
                    </span>
                  </div>
                )}
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--ivory-muted)', lineHeight: 1.58 }}>
                {milestone1 && cycle.transitionMonth
                  ? `Around ${MONTH_LABELS[cycle.transitionMonth - 1]} ${targetYear}, your 64-point precision age ring steps from ${getArcana(milestone0.arcana).title} into ${getArcana(milestone1.arcana).title}, giving the second half of the year a noticeably fresher reflection theme.`
                  : `Across all twelve months of ${targetYear}, your precision age ring holds steady inside the ${milestone0.startAge}–${milestone0.endAge} window (${getArcana(milestone0.arcana).title}), letting habits deepen steadily without mid-year whiplash.`}
              </p>
            </div>
          ) : (
            <p style={{ fontSize: '0.9rem', color: 'var(--ivory-muted)' }}>
              Viewing a merged pair matrix. Switch to a solo birth date to overlay your exact 1.25-year birthday ring crossing on {targetYear}.
            </p>
          )}

          <div className="ap-v3-inlay is-emerald" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <strong style={{ fontSize: '0.82rem', color: 'var(--emerald-glow)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={13} strokeWidth={1.8} />
              7-Day Micro-Practice for {targetYear}
            </strong>
            <p style={{ fontSize: '0.88rem', color: 'var(--ivory)' }}>
              {personalEntry.weeklyMicroPractice}
            </p>
          </div>

          {onInspectNode && (
            <div>
              <button
                type="button"
                className="ap-hairline-link no-print"
                onClick={() => onInspectNode('A')}
              >
                <Compass size={14} strokeWidth={1.7} />
                Trace Day A + Month B vertices in Formula Drawer
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
