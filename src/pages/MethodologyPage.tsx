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
              The two Destiny Matrix generation lines are the diagonals of the ancestral square. The paternal line joins the upper left to the lower right; the maternal line joins the upper right to the lower left. Both come from the same birth date. You can trace them on a personal chart without entering either parent’s birthday.
            </p>
            <a className="ap-hairline-link" href="/">Open the Destiny Matrix calculator</a>

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>How to follow the two diagonals</h3>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong>Paternal line, F to H.</strong> Start at F in the upper left, the Paternal Spiritual corner between the day and month vertices. Read down and to the right toward H, the Paternal Material corner between the year and the bottom vertex. Follow F, F1 and F2 inward. On the other side of the crossing, continue outward through H2 and H1 to H.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              <strong>Maternal line, G to I.</strong> The Destiny Matrix female generation line starts at G in the upper right, the Maternal Spiritual corner between month and year. Read down and to the left, passing G1 and G2 on the way in, then I2 and I1 on the way out. Finish at I, the Maternal Material corner between the bottom and left vertices.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              The direction matters when copying a sequence. The folio lists each three-point group, or triad, from its own corner inward. That means the lower triads appear in the opposite order when you follow a whole diagonal from top to bottom. The letters identify positions even when two circles contain the same number. The numbers around the age ring belong to a separate calculation.
            </p>

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>Build the four corners from neighboring vertices</h3>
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
                  {(['F', 'G', 'H', 'I'] as const).map((id) => {
                    const corner = sampleA.nodes[id];
                    const values = corner.parents.map((parent) => sampleA.nodes[parent].value);
                    return (
                      <tr key={id}>
                        <td style={{ color: 'var(--ivory)' }}>{id} ({corner.shortLabel})</td>
                        <td className="tabular">
                          reduce22({corner.parents.join(' + ')})
                          <br />
                          {values.join(' + ')} = {corner.steps[0]?.from ?? corner.value}
                          {corner.steps.map((step) => ` → ${step.expression} = ${step.to}`)}
                        </td>
                        <td className="num">{corner.value}</td>
                      </tr>
                    );
                  })}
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

            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              To reproduce the sample for {SAMPLE_PERSONAS.partnerA.name}, begin with the four personal vertices in the table. Move clockwise from the left. Each gap between neighboring vertices gives one ancestral corner. The top vertex contributes to both upper corners, and the bottom vertex contributes to both lower corners. If you use opposite vertices instead, you have switched to a different pair of axes.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Apply the digit reduction rule above to each addition separately. A row with no arrow already falls within the permitted range. Carry the final value in the last column into the next calculation. For this sample the four finished corners give {sampleA.nodes.S.formula}. Keep this result with the named sample; the next example starts with a different date.
            </p>

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>July 14, 1988: both lines side by side</h3>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              For the homepage example, the Gregorian calendar inputs are year 1988, month 7 (July) and day 14. In year-month-day notation this is 1988-07-14. Only the inputs have calendar units. The calculated values are dimensionless Arcana numbers, not ages, counts of relatives or lengths of time. In particular, a 7 at a corner does not mean seven years or seven generations.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              The day and month give A = 14 and B = 7. For C, add the digits of the year: 1 + 9 + 8 + 8 = 26, then 2 + 6 = 8. The bottom vertex D comes from 14 + 7 + 8 = 29 → 2 + 9 = 11. Keep 11 intact. The personal center E is now 14 + 7 + 8 + 11 = 40 → 4 + 0 = 4.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Work across the first two rows below to find all four endpoints before calculating any inner point. Their sum gives the ancestral center S: 21 + 15 + 19 + 7 = 62 → 6 + 2 = 8. For each corner, add this 8 to find the inner point numbered 2. Add that result back to the original corner to find the bridge numbered 1. The calculation order is therefore different from the order in which you encounter the circles.
            </p>
            <div className="ap-table-wrap" style={{ marginTop: '1rem' }}>
              <table className="ap-v3-table" aria-label="Generation line calculations for July 14, 1988">
                <thead>
                  <tr>
                    <th scope="col">Step</th>
                    <th scope="col">Paternal (F → H)</th>
                    <th scope="col">Maternal (G → I)</th>
                  </tr>
                </thead>
                <tbody className="tabular">
                  <tr>
                    <td>Start</td>
                    <td>F: 14 + 7 = 21</td>
                    <td>G: 7 + 8 = 15</td>
                  </tr>
                  <tr>
                    <td>End</td>
                    <td>H: 8 + 11 = 19</td>
                    <td>I: 11 + 14 = 25 → 2 + 5 = 7</td>
                  </tr>
                  <tr>
                    <td>Upper inner</td>
                    <td>F2: 21 + 8 = 29 → 2 + 9 = 11</td>
                    <td>G2: 15 + 8 = 23 → 2 + 3 = 5</td>
                  </tr>
                  <tr>
                    <td>Upper bridge</td>
                    <td>F1: 21 + 11 = 32 → 3 + 2 = 5</td>
                    <td>G1: 15 + 5 = 20</td>
                  </tr>
                  <tr>
                    <td>Lower inner</td>
                    <td>H2: 19 + 8 = 27 → 2 + 7 = 9</td>
                    <td>I2: 7 + 8 = 15</td>
                  </tr>
                  <tr>
                    <td>Lower bridge</td>
                    <td>H1: 19 + 9 = 28 → 2 + 8 = 10</td>
                    <td>I1: 7 + 15 = 22</td>
                  </tr>
                  <tr>
                    <td>Endpoint sum</td>
                    <td>F + H: 21 + 19 = 40 → 4</td>
                    <td>G + I: 15 + 7 = 22</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Now check the reading order. On the paternal diagonal you approach the crossing through 21, 5, 11 and leave it through 9, 10, 19. On the maternal diagonal you approach through 15, 20, 5 and leave through 15, 22, 7. To compare the lower half with the folio, read it back from its endpoint: the paternal material triad is 19, 10, 9 and the maternal material triad is 7, 22, 15.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              The last row answers a different question: what single number summarizes each diagonal? The Male Line and Female Line sums use only their two endpoints. The maternal sum is already 22, so reducing it to 4 would change the answer. Neither sum requires adding the four smaller points along the path.
            </p>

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

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>Why the crossing and the arithmetic center differ</h3>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              The note above uses the named sample from the first table. For a direct comparison on the July 1988 chart, hold the upper-right corner G at 15 and change only the center used for G2. With the ancestral center S = 8, Rule v1.1 gives 15 + 8 = 23 → 5. With the personal center E = 4, the alternative gives 15 + 4 = 19. Both calculations start at exactly the same point. The difference appears before you calculate the bridge.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              The diagonals cross at the geometric center of the chart, where the personal core E belongs. Crossing that position does not instruct you to add its number to each corner. S is the sum derived from the ancestral square and supplies the common input to all four inner calculations. For this date, keep 4 as the personal core and use 8 when working inward from a corner. There is no additional step that adds the two centers together.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              You can check the relationship in the note by counting how often each personal vertex occurs in the four corner additions. Each occurs twice before reduction. In this example those unreduced sums total 80, twice the personal total of 40. Reducing the lower-left corner from 25 to 7 removes 18, leaving 62. Digit addition preserves the remainder on division by nine. That explains the mod-9 check without assuming that S must always be exactly twice E.
            </p>

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>Where to look when a number disagrees</h3>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Start with the first mismatch rather than the last. If both lower endpoints look wrong, check D before redoing either line. If the corners agree but the inner values do not, check which center you used. If only a bridge differs, make sure you added the inner value to its own corner, not to the center again. When checking a repeated 15 on the maternal line, distinguish G at the upper endpoint from I2 on the lower half by their positions.
            </p>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              For an arithmetic trace, the F2 inspection below opens the named sample in the first table. Follow its source vertices to F and S, then check their inputs against that table. The compatibility center button uses a two-person chart, so its value is not a reference for the July 1988 personal chart.
            </p>

            <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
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
            </div>

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>Use the lines for personal reflection</h3>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              These symbols offer prompts for personal reflection only. A calculation from your birth date cannot establish what a parent or grandparent experienced, believed or passed on. A repeated number is not evidence that a family event occurred. If a theme feels familiar, begin with something you have observed yourself. For instance, when plans change, do you ask for help or take on every task alone? Write down one recent example and one occasion when you responded differently. Leave any unknown family history unknown.
            </p>

            <h3 style={{ marginTop: '1rem', color: 'var(--ivory)' }}>Try the example and return to the guide</h3>
            <a className="ap-hairline-link" href="/">Open the homepage calculator for July 14, 1988</a>
            <p style={{ marginTop: '0.6rem', color: 'var(--ivory-muted)' }}>
              Use the personal chart and check all three date fields. If they show another date, enter day 14, month July and year 1988. Compare the core of 4 and the four corners with the worked example. To try a small change, keep July and 1988 but change the day to 15. The upper-left corner becomes 15 + 7 = 22, while the upper-right corner stays at 7 + 8 = 15 because it uses only the month and year. Restore day 14 to compare the original chart again, then use your browser’s Back button to return to this guide.
            </p>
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
