import { useMemo } from 'react';
import '../styles/monograph-sheet.css';
import { ArrowRight, Compass, Lock, ShieldCheck } from 'lucide-react';
import {
  computeCompatibilityFromCharts,
  computePersonalYear,
  computeSoloMatrix,
} from '../lib/matrix';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { getArcana } from '../data/arcana';
import { ArcanaSigil } from '../components/ArcanaSigils';
import type { MatrixChart, NodeId } from '../types/matrix';

export interface MethodologyPageProps {
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
}

export function MethodologyPage({ onInspectNode }: MethodologyPageProps) {
  const { sampleA, sampleB, sampleCompat, samplePy2026, samplePy2027, decade30to40 } = useMemo(() => {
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
    const ref1990 = computeSoloMatrix({ year: 1990, month: 7, day: 14, label: '1990-07-14' });
    return {
      sampleA: a,
      sampleB: b,
      sampleCompat: computeCompatibilityFromCharts(a, b),
      samplePy2026: computePersonalYear(a, 2026),
      samplePy2027: computePersonalYear(a, 2027),
      decade30to40: ref1990.ageTimeline.slice(24, 32),
    };
  }, []);

  const altCenter = sampleCompat.alternateCenterNote;
  const ancNote = sampleA.ancestralTriads.alternateAncestralNote;

  return (
    <div className="ap-page-stage">
      <div className="ap-narrow">
        <article className="ap-v3-folio-card">
          <header style={{ borderBottom: '1px solid rgba(217, 179, 114, 0.3)', paddingBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="ap-drawer-sigil" aria-hidden="true">
                <ArcanaSigil number={8} size={36} tone="brass" decorative />
              </div>
              <div>
                <span className="ap-act-eyebrow" style={{ marginBottom: '0.24rem' }}>
                  Open arithmetic specification — 39 nodes &amp; 64 precision ages
                </span>
                <h1 style={{ color: 'var(--ivory)' }}>Rule v1.1 methodology</h1>
                <p style={{ marginTop: '0.45rem', fontSize: '0.98rem', color: 'var(--ivory-muted)', maxWidth: '60ch' }}>
                  Transparent 22 Arcana arithmetic documentation so any reader can reproduce all 39 octagon vertices, 64 binary-midpoint age points, Personal Year cycles, and compatibility proofs with pencil and paper.
                </p>
              </div>
            </div>
          </header>

          {/* Digit Reduction */}
          <section className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>Digit reduction to 1–22</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Every position on the octagram holds an integer from 1 through 22 corresponding to the continental Major Arcana sequence (placing VIII as Justice and XI as Strength). Rule v1.1 is a strict superset of Rule v1.0: all 31 original nodes remain bit-for-bit identical for every birth date from 1900 to 2100.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Whenever an input or sum exceeds 22, we sum its decimal digits repeatedly until the value lands at or below 22. Values between 1 and 22 remain untouched. For example, birth year{' '}
              <span className="tabular" style={{ fontWeight: 600, color: 'var(--ivory)' }}>1988</span> reduces via{' '}
              <span className="tabular" style={{ fontWeight: 600, color: 'var(--ivory)' }}>1 + 9 + 8 + 8 = 26</span>, then{' '}
              <span className="tabular" style={{ fontWeight: 600, color: 'var(--gold-bright)' }}>2 + 6 = 8</span>.
            </p>
          </section>

          {/* Outer Vertices & 39-Node Architecture */}
          <section className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>39-node octagram &amp; ancestral inner triads</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              From any Gregorian birth date (1900 to 2100), the four outer personal vertices, core center <span className="tabular">E</span>, and ancestral square center <span className="tabular">S</span> derive cleanly:
            </p>
            <div className="ap-table-wrap" style={{ marginTop: '1rem' }}>
              <table className="ap-v3-table">
                <thead>
                  <tr>
                    <th>Vertex</th>
                    <th>Rule v1.1 formula</th>
                    <th className="num">Sample ({SAMPLE_PERSONAS.partnerA.name})</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ color: 'var(--ivory)' }}>A (left, birth day)</td>
                    <td className="tabular">reduce22(day)</td>
                    <td className="num">{sampleA.nodes.A.value}</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--ivory)' }}>B (top, birth month)</td>
                    <td className="tabular">reduce22(month)</td>
                    <td className="num">{sampleA.nodes.B.value}</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--ivory)' }}>C (right, birth year)</td>
                    <td className="tabular">reduce22(year)</td>
                    <td className="num">{sampleA.nodes.C.value}</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--ivory)' }}>D (bottom, karmic root)</td>
                    <td className="tabular">reduce22(A + B + C)</td>
                    <td className="num">{sampleA.nodes.D.value}</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--ivory)' }}>E (core center)</td>
                    <td className="tabular">reduce22(A + B + C + D)</td>
                    <td className="num" style={{ fontWeight: 600, color: 'var(--gold-bright)' }}>
                      {sampleA.nodes.E.value}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--ivory)' }}>S (ancestral square center)</td>
                    <td className="tabular">reduce22(F + G + H + I)</td>
                    <td className="num" style={{ fontWeight: 600, color: 'var(--emerald-glow)' }}>
                      {sampleA.nodes.S.value}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="ap-v3-inlay is-emerald" style={{ marginTop: '1rem' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--emerald-glow)', display: 'block', marginBottom: '0.28rem' }}>
                Ancestral Inner Triads (F1–I2) &amp; S vs. E Algebraic Identity (S ≡ 2E mod 9)
              </strong>
              <p style={{ fontSize: '0.88rem', color: 'var(--ivory-muted)', lineHeight: 1.58 }}>
                Rule v1.1 anchors the 8 ancestral inner nodes canonically to lineage center <span className="tabular">S</span>:{' '}
                <span className="tabular" style={{ color: 'var(--ivory)' }}>
                  X2 = reduce22(X + S)
                </span>{' '}
                and{' '}
                <span className="tabular" style={{ color: 'var(--ivory)' }}>
                  X1 = reduce22(X + X2)
                </span>{' '}
                for each ancestral corner <span className="tabular">X ∈ &#123;F, G, H, I&#125;</span>. Heart nodes use codes{' '}
                <span className="tabular">HW</span> and <span className="tabular">HN</span> in the appendix so{' '}
                <span className="tabular">H1 / H2</span> belong exclusively to the Paternal Material diagonal.
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--ivory-muted)', marginTop: '0.45rem' }}>
                {ancNote.explanation}
              </p>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-gold"
                onClick={() => onInspectNode(sampleA, 'F2')}
              >
                <Compass size={14} strokeWidth={1.8} />
                Inspect ancestral inner node F2
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-brass"
                onClick={() => onInspectNode(sampleCompat, 'E')}
              >
                Inspect compatibility center E
              </button>
              <a className="ap-hairline-link" href="/vs-thematrixofdestiny/#why-different-numbers">
                Why Destiny Matrix calculators disagree
              </a>
            </div>
          </section>

          {/* 64-Point 1.25-Year Binary Midpoint Table */}
          <section className="ap-v3-folio-section">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>
              64-point 1.25-year precision age ring
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '72ch' }}>
              Each of the eight 10-year sides around the octagon (<span className="tabular">A→F, F→B, B→G, G→C, C→H, H→D, D→I, I→A</span>) is binary-subdivided three times into eight <span className="tabular">1.25</span>-year windows: corner <span className="tabular">p0</span>, 5-year midpoint <span className="tabular">p4 = reduce22(v0 + v8)</span>, quarter-decade points <span className="tabular">p2, p6</span>, and eighth-decade points <span className="tabular">p1, p3, p5, p7</span>. Exact decimal age uses the tropical year (<span className="tabular">365.2425</span> days) and wraps cleanly into a second octave at age 80.
            </p>
            <div className="ap-table-wrap" style={{ marginTop: '0.9rem' }}>
              <table className="ap-v3-table">
                <thead>
                  <tr>
                    <th>Window (1990-07-14 ref)</th>
                    <th className="num">Arcana</th>
                    <th>Archetype</th>
                    <th>Binary Midpoint Formula</th>
                  </tr>
                </thead>
                <tbody>
                  {decade30to40.map((pt) => (
                    <tr key={pt.index}>
                      <td className="tabular" style={{ color: 'var(--ivory)' }}>
                        {pt.startAge}–{pt.endAge}
                      </td>
                      <td className="num" style={{ color: 'var(--gold-bright)', fontWeight: 600 }}>
                        {pt.arcana}
                      </td>
                      <td>{getArcana(pt.arcana).title}</td>
                      <td className="tabular" style={{ fontSize: '0.84rem' }}>{pt.formula}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Dual-Lens Personal Year */}
          <section className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>
              Dual-lens Personal Year formula
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)' }}>
              ArcanaPair displays both calendar-year resonance and exact birthday age-ring crossings side by side. Calendar resonance computes{' '}
              <span className="tabular" style={{ color: 'var(--ivory)' }}>
                YearEnergy = reduce22(targetYear)
              </span>{' '}
              (<span className="tabular">2026 → 10</span>, <span className="tabular">2027 → 11</span>) and{' '}
              <span className="tabular" style={{ color: 'var(--gold-bright)' }}>
                PersonalYear = reduce22(A + B + YearEnergy)
              </span>. Whenever pre-reducing <span className="tabular">A + B</span> first shifts the result by 9, our Personal Year card discloses both transparently.
            </p>
            <div className="ap-v3-inlay" style={{ marginTop: '0.85rem', fontSize: '0.88rem' }}>
              <div className="tabular" style={{ color: 'var(--ivory)' }}>
                {SAMPLE_PERSONAS.partnerA.name} — 2026: <strong>{samplePy2026.formula}</strong> ({getArcana(samplePy2026.personalYearArcana).title})
              </div>
              <div className="tabular" style={{ color: 'var(--ivory-muted)', marginTop: '0.25rem' }}>
                {SAMPLE_PERSONAS.partnerA.name} — 2027: <strong>{samplePy2027.formula}</strong> ({getArcana(samplePy2027.personalYearArcana).title})
              </div>
            </div>
            <a className="ap-hairline-link" href="/2027-forecast/">Calculate your 2027 Personal Year card</a>
          </section>

          {/* Visual Comparison: Merged Vertices vs Direct Center Sum */}
          <section className="ap-v3-folio-section">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>
              Compatibility: merged vertices vs direct-sum centers
            </h2>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '70ch' }}>
              Across Destiny Matrix websites, compatibility centers frequently differ for the exact same pair of dates. Here is the exact mathematical reason using{' '}
              <strong style={{ color: 'var(--ivory)' }}>
                {SAMPLE_PERSONAS.partnerA.name} &amp; {SAMPLE_PERSONAS.partnerB.name}
              </strong>:
            </p>

            <div className="ap-split-2" style={{ marginTop: '1.15rem', gap: '1.15rem' }}>
              <div className="ap-v3-inlay is-copper" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <strong className="font-display" style={{ fontSize: '1.26rem', color: 'var(--gold-bright)' }}>
                    Rule v1.1: Merged Outer Vertices
                  </strong>
                  <span className="ap-vertex-chip">Standard</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ivory-muted)' }}>
                  Merge <span className="tabular">A, B, C, D</span> first, then sum the four merged corners to obtain{' '}
                  <span className="tabular">E</span> so every inner ray remains algebraically consistent.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
                  {(['A', 'B', 'C', 'D'] as const).map((k) => (
                    <div
                      key={k}
                      style={{
                        padding: '0.42rem 0.25rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(229, 133, 88, 0.34)',
                        background: 'rgba(6, 11, 10, 0.85)',
                        textAlign: 'center',
                      }}
                    >
                      <span className="tabular" style={{ display: 'block', fontSize: '0.72rem', color: 'var(--ivory-subtle)' }}>
                        {k}<sub>1</sub> + {k}<sub>2</sub>
                      </span>
                      <strong className="font-lapidary tabular" style={{ fontSize: '1.08rem', color: 'var(--copper-glow)' }}>
                        {sampleCompat.nodes[k].value}
                      </strong>
                    </div>
                  ))}
                </div>

                <div
                  className="tabular"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.58rem 0.78rem',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #e7c888 0%, #c69a50 100%)',
                    color: '#070b0a',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                  }}
                >
                  <span>
                    {sampleCompat.nodes.A.value} + {sampleCompat.nodes.B.value} + {sampleCompat.nodes.C.value} + {sampleCompat.nodes.D.value}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ArrowRight size={14} />
                    E = {sampleCompat.nodes.E.value} ({getArcana(sampleCompat.nodes.E.value).title})
                  </span>
                </div>
              </div>

              <div className="ap-v3-inlay" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <strong className="font-display" style={{ fontSize: '1.26rem', color: 'var(--ivory)' }}>
                    Alternate: Direct Center Sum
                  </strong>
                  <span className="ap-vertex-chip">Shown openly</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ivory-muted)' }}>
                  Adds each partner&apos;s pre-computed solo center directly (<span className="tabular">EA + EB</span>). Because digit reduction stops at 22, both methods share the same mod-9 root while landing on different Arcana.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '0.45rem' }}>
                  <div
                    style={{
                      padding: '0.45rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(217, 179, 114, 0.24)',
                      background: 'rgba(6, 11, 10, 0.8)',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--ivory-subtle)' }}>
                      {SAMPLE_PERSONAS.partnerA.name.split(' ')[0]} EA
                    </span>
                    <strong className="font-lapidary tabular" style={{ fontSize: '1.08rem', color: 'var(--ivory)' }}>
                      {sampleA.nodes.E.value}
                    </strong>
                  </div>
                  <span className="font-display" style={{ fontSize: '1.2rem', color: 'var(--gold)' }}>+</span>
                  <div
                    style={{
                      padding: '0.45rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(217, 179, 114, 0.24)',
                      background: 'rgba(6, 11, 10, 0.8)',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--ivory-subtle)' }}>
                      {SAMPLE_PERSONAS.partnerB.name.split(' ')[0]} EB
                    </span>
                    <strong className="font-lapidary tabular" style={{ fontSize: '1.08rem', color: 'var(--ivory)' }}>
                      {sampleB.nodes.E.value}
                    </strong>
                  </div>
                </div>

                {altCenter && (
                  <div
                    className="tabular"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.58rem 0.78rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(217, 179, 114, 0.34)',
                      background: 'rgba(6, 11, 10, 0.85)',
                      color: 'var(--gold-bright)',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                    }}
                  >
                    <span>
                      {sampleA.nodes.E.value} + {sampleB.nodes.E.value}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <ArrowRight size={14} />
                      {altCenter.value} ({getArcana(altCenter.value).title})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Privacy Architecture */}
          <section className="ap-v3-folio-section">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>Privacy-first local architecture</h2>
            <div
              className="ap-v3-inlay is-emerald"
              style={{
                marginTop: '1rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.95rem',
              }}
            >
              <div>
                <strong style={{ fontSize: '0.86rem', color: 'var(--emerald-glow)', display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
                  <Lock size={14} strokeWidth={1.8} />
                  Stays strictly on device
                </strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--ivory-muted)', marginTop: '0.24rem' }}>
                  Raw birth dates, Saved Charts Vault records, and 21-day workbook checkmarks live strictly in browser memory and localStorage — never uploaded.
                </p>
              </div>
              <div>
                <strong style={{ fontSize: '0.86rem', color: 'var(--gold-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
                  <ShieldCheck size={14} strokeWidth={1.8} />
                  Inside #invite=ap1... fragment
                </strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--ivory-muted)', marginTop: '0.24rem' }}>
                  Only four derived integers (<span className="tabular">A, B, C, D</span>), optional nickname, and expiration timestamp. URL fragments after <code>#</code> are never transmitted to servers.
                </p>
              </div>
            </div>
          </section>

          {/* Original Authorship */}
          <section className="ap-v3-folio-section ap-reading-block">
            <h2 style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>Original authorship and lineage note</h2>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              The modern 22 Arcana octagram numerical format draws on the public framework introduced by Natalia Ladini in 2006. ArcanaPair is an independent software studio with no affiliation, endorsement, or sponsorship from Natalia Ladini or any related school. Every word of interpretive prose, horological geometry, visual design, and software in ArcanaPair is 100% original writing.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
