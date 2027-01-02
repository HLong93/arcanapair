import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, ChevronDown, FileCheck2, Lock, ShieldCheck } from 'lucide-react';
import '../styles/costar-comparison.css';
import '../styles/thematrix-audit.css';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { getArcana } from '../data/arcana';
import {
  ANCESTRAL_PROOF_ROWS,
  AUDIT_PRESETS,
  COMPARISON_AUDIT_ROWS,
  DAY_MONTH_SWAP_ROWS,
  vsTheMatrixOfDestinyHeadline,
  whyDifferentNumbersFaq,
} from '../data/theMatrixOfDestinyComparison';
import { track } from '../lib/analytics';
import { SKU_CATALOG } from '../lib/checkout';
import {
  computePersonalYear,
  computeSoloMatrix,
  reduce22,
  validateBirthDate,
} from '../lib/matrix';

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

function AuditCta({ placement, label }: { placement: 'hero' | 'closing'; label: string }) {
  return (
    <a className="ap-btn ap-btn-gold" href="/" onClick={() => track('cta_click', { placement })}>
      {label} <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

function VerificationPlateFigure() {
  return (
    <figure>
      <div className="ap-tmod-hero-plate">
        <div className="ap-tmod-plate-head">
          <div className="ap-tmod-plate-title">
            <span className="ap-tmod-plate-kicker">Rule v1.1 reference proof</span>
            <strong className="ap-tmod-plate-date tabular">July 14, 1988 (1988-07-14)</strong>
          </div>
          <WaxSealSvg size={42} variant="crimson" monogram="v1.1" />
        </div>

        <svg
          className="ap-tmod-schematic"
          viewBox="0 0 320 228"
          fill="none"
          role="img"
          aria-label="Destiny Matrix verification diagram showing Left vertex A equals birth day 14, Top vertex B equals birth month 7, Right vertex C equals year 8, Bottom vertex D equals 11, Core center E equals 4, and Ancestral square center S equals 8"
        >
          <polygon
            points="160,26 266,114 160,202 54,114"
            stroke="rgba(217,179,114,0.68)"
            strokeWidth="1.25"
            fill="rgba(217,179,114,0.05)"
          />
          <rect
            x="96"
            y="52"
            width="128"
            height="124"
            stroke="rgba(125,216,188,0.52)"
            strokeWidth="1.1"
            strokeDasharray="4 4"
            fill="rgba(32,74,63,0.1)"
          />
          <line x1="54" y1="114" x2="266" y2="114" stroke="rgba(217,179,114,0.28)" strokeWidth="1" />
          <line x1="160" y1="26" x2="160" y2="202" stroke="rgba(217,179,114,0.28)" strokeWidth="1" />
          <line x1="96" y1="52" x2="224" y2="176" stroke="rgba(125,216,188,0.34)" strokeWidth="1" />
          <line x1="224" y1="52" x2="96" y2="176" stroke="rgba(125,216,188,0.34)" strokeWidth="1" />

          {/* Outer personal diamond vertices */}
          <g>
            <circle cx="54" cy="114" r="19" fill="#08120f" stroke="#e4c27f" strokeWidth="1.5" />
            <text x="54" y="112" textAnchor="middle" fill="#f5f0e6" fontSize="13" fontWeight="700">14</text>
            <text x="54" y="125" textAnchor="middle" fill="#d9b372" fontSize="8.5">A Day</text>
          </g>
          <g>
            <circle cx="160" cy="26" r="19" fill="#08120f" stroke="#e4c27f" strokeWidth="1.5" />
            <text x="160" y="24" textAnchor="middle" fill="#f5f0e6" fontSize="13" fontWeight="700">7</text>
            <text x="160" y="37" textAnchor="middle" fill="#d9b372" fontSize="8.5">B Mon</text>
          </g>
          <g>
            <circle cx="266" cy="114" r="19" fill="#08120f" stroke="#d9b372" strokeWidth="1.25" />
            <text x="266" y="112" textAnchor="middle" fill="#f5f0e6" fontSize="13" fontWeight="700">8</text>
            <text x="266" y="125" textAnchor="middle" fill="#c7bfb0" fontSize="8.5">C Year</text>
          </g>
          <g>
            <circle cx="160" cy="202" r="19" fill="#08120f" stroke="#d9b372" strokeWidth="1.25" />
            <text x="160" y="200" textAnchor="middle" fill="#f5f0e6" fontSize="13" fontWeight="700">11</text>
            <text x="160" y="213" textAnchor="middle" fill="#c7bfb0" fontSize="8.5">D Tail</text>
          </g>

          {/* Ancestral corners F, G, H, I */}
          <g>
            <circle cx="96" cy="52" r="13" fill="#0a1915" stroke="#7dd8bc" strokeWidth="1.2" />
            <text x="96" y="56" textAnchor="middle" fill="#e9f7f2" fontSize="10.5" fontWeight="600">21</text>
            <text x="72" y="45" textAnchor="end" fill="#7dd8bc" fontSize="9">F</text>
          </g>
          <g>
            <circle cx="224" cy="52" r="13" fill="#0a1915" stroke="#7dd8bc" strokeWidth="1.2" />
            <text x="224" y="56" textAnchor="middle" fill="#e9f7f2" fontSize="10.5" fontWeight="600">15</text>
            <text x="248" y="45" textAnchor="start" fill="#7dd8bc" fontSize="9">G</text>
          </g>
          <g>
            <circle cx="224" cy="176" r="13" fill="#0a1915" stroke="#7dd8bc" strokeWidth="1.2" />
            <text x="224" y="180" textAnchor="middle" fill="#e9f7f2" fontSize="10.5" fontWeight="600">19</text>
            <text x="248" y="185" textAnchor="start" fill="#7dd8bc" fontSize="9">H</text>
          </g>
          <g>
            <circle cx="96" cy="176" r="13" fill="#0a1915" stroke="#7dd8bc" strokeWidth="1.2" />
            <text x="96" y="180" textAnchor="middle" fill="#e9f7f2" fontSize="10.5" fontWeight="600">7</text>
            <text x="72" y="185" textAnchor="end" fill="#7dd8bc" fontSize="9">I</text>
          </g>

          {/* Dual Center Pill: E vs S */}
          <rect x="115" y="95" width="90" height="38" rx="19" fill="#060b0a" stroke="#e4c27f" strokeWidth="1.4" />
          <text x="142" y="112" textAnchor="middle" fill="#c7bfb0" fontSize="8.5">Core E</text>
          <text x="142" y="125" textAnchor="middle" fill="#f5f0e6" fontSize="12" fontWeight="700">4</text>
          <line x1="160" y1="101" x2="160" y2="127" stroke="rgba(217,179,114,0.45)" strokeWidth="1" />
          <text x="180" y="112" textAnchor="middle" fill="#7dd8bc" fontSize="8.5">Line S</text>
          <text x="180" y="125" textAnchor="middle" fill="#e4c27f" fontSize="12" fontWeight="700">8</text>
        </svg>

        <div className="ap-tmod-plate-readout tabular">
          <div className="ap-tmod-plate-stat is-highlight">
            <span>Rule v1.1 (S = 8)</span>
            <strong>F2 11, G2 5, H2 9, I2 15</strong>
          </div>
          <div className="ap-tmod-plate-stat">
            <span>Alternate (E = 4)</span>
            <strong>F2 7, G2 19, H2 5, I2 11</strong>
          </div>
        </div>
      </div>
      <figcaption>
        <span>
          Audit every node before paying: <a href="#why-different-numbers">5-minute hand check</a>
        </span>
        <span className="ap-costar-caption-sub tabular">
          A = Day (Left), B = Month (Top), S = R(F+G+H+I) vs E = R(A+B+C+D)
        </span>
      </figcaption>
    </figure>
  );
}

function InteractiveMathAuditor() {
  const [monthInput, setMonthInput] = useState('7');
  const [dayInput, setDayInput] = useState('14');
  const [yearInput, setYearInput] = useState('1988');
  const [activeDate, setActiveDate] = useState({ year: 1988, month: 7, day: 14 });
  const [error, setError] = useState<string | null>(null);

  const audit = useMemo(() => {
    const chart = computeSoloMatrix({
      year: activeDate.year,
      month: activeDate.month,
      day: activeDate.day,
    });
    const py2027 = computePersonalYear(chart, 2027);
    const eVal = chart.nodes.E.value;
    const sVal = chart.nodes.S.value;
    const fVal = chart.nodes.F.value;
    const gVal = chart.nodes.G.value;
    const hVal = chart.nodes.H.value;
    const iVal = chart.nodes.I.value;

    const eAnchored = {
      F2: reduce22(fVal + eVal),
      G2: reduce22(gVal + eVal),
      H2: reduce22(hVal + eVal),
      I2: reduce22(iVal + eVal),
    };

    const swapCandidate =
      activeDate.day <= 12 &&
      activeDate.day !== activeDate.month &&
      validateBirthDate(activeDate.year, activeDate.day, activeDate.month).valid
        ? computeSoloMatrix({
            year: activeDate.year,
            month: activeDate.day,
            day: activeDate.month,
          })
        : null;

    const preReduced2027 = reduce22(reduce22(chart.nodes.A.value + chart.nodes.B.value) + 11);

    return {
      chart,
      py2027,
      eVal,
      sVal,
      eAnchored,
      swapCandidate,
      preReduced2027,
    };
  }, [activeDate]);

  function applyPreset(year: number, month: number, day: number) {
    setYearInput(String(year));
    setMonthInput(String(month));
    setDayInput(String(day));
    setActiveDate({ year, month, day });
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const y = Number.parseInt(yearInput.trim(), 10);
    const m = Number.parseInt(monthInput.trim(), 10);
    const d = Number.parseInt(dayInput.trim(), 10);
    const check = validateBirthDate(y, m, d);
    if (!check.valid) {
      setError(check.error ?? 'Enter a valid birth date between 1900 and 2100.');
      return;
    }
    setError(null);
    setActiveDate({ year: y, month: m, day: d });
    track('cta_click', { placement: 'thematrix-audit-workbench' });
  }

  const monthName = MONTH_LABELS[activeDate.month - 1] ?? `Month ${activeDate.month}`;
  const swapMonthName =
    audit.swapCandidate ? MONTH_LABELS[activeDate.day - 1] ?? `Month ${activeDate.day}` : null;

  return (
    <div className="ap-tmod-auditor" data-clarity-mask="true">
      <div className="ap-tmod-auditor-head">
        <div>
          <h3>Instant browser math auditor (local check)</h3>
          <p>
            Test your own birthday or pick a reference example below to compare left/top corners, S vs E ancestral
            inner nodes, and single-pass vs pre-reduced 2027 cards locally in this tab.
          </p>
        </div>
      </div>

      <div className="ap-tmod-preset-row" role="group" aria-label="Reference birth date presets">
        {AUDIT_PRESETS.map((preset) => {
          const isActive =
            activeDate.year === preset.year &&
            activeDate.month === preset.month &&
            activeDate.day === preset.day;
          return (
            <button
              key={preset.id}
              type="button"
              className={`ap-tmod-preset-btn tabular${isActive ? ' is-active' : ''}`}
              onClick={() => applyPreset(preset.year, preset.month, preset.day)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <form className="ap-tmod-auditor-form" onSubmit={handleSubmit} noValidate>
        <label className="ap-tmod-field">
          <span>Birth month (1 to 12)</span>
          <input
            className="ap-input tabular"
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={monthInput}
            onChange={(e) => {
              setMonthInput(e.target.value.replace(/\D/g, '').slice(0, 2));
              setError(null);
            }}
            aria-label="Birth month number from 1 to 12"
          />
        </label>
        <label className="ap-tmod-field">
          <span>Birth day (1 to 31)</span>
          <input
            className="ap-input tabular"
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={dayInput}
            onChange={(e) => {
              setDayInput(e.target.value.replace(/\D/g, '').slice(0, 2));
              setError(null);
            }}
            aria-label="Birth day number from 1 to 31"
          />
        </label>
        <label className="ap-tmod-field">
          <span>Birth year (4 digits)</span>
          <input
            className="ap-input tabular"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={yearInput}
            onChange={(e) => {
              setYearInput(e.target.value.replace(/\D/g, '').slice(0, 4));
              setError(null);
            }}
            aria-label="4-digit birth year"
          />
        </label>
        <button type="submit" className="ap-btn ap-btn-gold">
          Verify numbers
        </button>
      </form>

      {error && (
        <p className="ap-tmod-auditor-error" role="alert">
          {error}
        </p>
      )}

      <div className="ap-tmod-auditor-grid tabular" aria-live="polite">
        <div className="ap-tmod-audit-box">
          <h4>1. Outer corners &amp; Day/Month check ({monthName} {activeDate.day}, {activeDate.year})</h4>
          <div className="ap-tmod-audit-kv">
            <span className="ap-tmod-pill">A (Day): <strong>{audit.chart.nodes.A.value}</strong></span>
            <span className="ap-tmod-pill">B (Month): <strong>{audit.chart.nodes.B.value}</strong></span>
            <span className="ap-tmod-pill">C (Year): <strong>{audit.chart.nodes.C.value}</strong></span>
            <span className="ap-tmod-pill">D: <strong>{audit.chart.nodes.D.value}</strong></span>
            <span className="ap-tmod-pill">E (Core): <strong>{audit.eVal}</strong></span>
            <span className="ap-tmod-pill">Tail: <strong>{audit.chart.karmicTail.key}</strong></span>
          </div>
          {audit.swapCandidate && swapMonthName ? (
            <p style={{ marginTop: '0.6rem' }}>
              Swap warning: if a site reads this as {swapMonthName} {activeDate.month}, {activeDate.year}, center E (
              {audit.swapCandidate.nodes.E.value}) and Karmic Tail ({audit.swapCandidate.karmicTail.key}) stay
              identical, while A/B flip to {audit.swapCandidate.nodes.A.value}/{audit.swapCandidate.nodes.B.value} and
              Maternal corners G/I shift from {audit.chart.nodes.G.value}/{audit.chart.nodes.I.value} to{' '}
              {audit.swapCandidate.nodes.G.value}/{audit.swapCandidate.nodes.I.value}.
            </p>
          ) : (
            <p style={{ marginTop: '0.6rem' }}>
              Sanity check: leftmost circle A must read {audit.chart.nodes.A.value} and top circle B must read{' '}
              {audit.chart.nodes.B.value}.
            </p>
          )}
        </div>

        <div className="ap-tmod-audit-box is-accent">
          <h4>2. Parents&apos; Line inner nodes (S = {audit.sVal} vs E = {audit.eVal})</h4>
          <p>
            <strong>Rule v1.1 (S-anchored):</strong> F2 = {audit.chart.nodes.F2.value}, G2 ={' '}
            {audit.chart.nodes.G2.value}, H2 = {audit.chart.nodes.H2.value}, I2 = {audit.chart.nodes.I2.value}
          </p>
          <p>
            <strong>Alternate (E-anchored):</strong> F2 = {audit.eAnchored.F2}, G2 = {audit.eAnchored.G2}, H2 ={' '}
            {audit.eAnchored.H2}, I2 = {audit.eAnchored.I2}
          </p>
          <p>
            <strong>2027 Year Card:</strong> Rule v1.1 single-pass ={' '}
            {audit.py2027.personalYearArcana} ({getArcana(audit.py2027.personalYearArcana).title})
            {audit.preReduced2027 !== audit.py2027.personalYearArcana
              ? ` | Pre-reduced A+B first = ${audit.preReduced2027} (${getArcana(audit.preReduced2027).title})`
              : ' (matches pre-reduced A+B)'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function VsTheMatrixOfDestinyPage() {
  return (
    <div className="ap-page-stage ap-costar-stage">
      <article className="ap-editorial-shell ap-costar ap-tmod-page">
        <header className="ap-costar-hero">
          <div>
            <span className="ap-act-eyebrow">Independent comparison and math audit by ArcanaPair</span>
            <h1>{vsTheMatrixOfDestinyHeadline}</h1>
            <p>
              Enter the same birthday on three Destiny Matrix websites and you can get three different charts. Before
              paying for any report, you should be able to check every number by hand, confirm your day and month were
              not swapped, and read a real sample without creating an account. ArcanaPair runs open Rule v1.1 math
              locally in your browser, keeps all 26 Karmic Tails free, and offers optional one-time folios at{' '}
              {SKU_CATALOG.personal.formattedPrice} Personal, {SKU_CATALOG.couples.formattedPrice} Couples, or{' '}
              {SKU_CATALOG.family.formattedPrice} Family with a 7-day refund policy.
            </p>
            <div className="ap-costar-actions">
              <AuditCta placement="hero" label="Audit your chart free" />
              <a className="ap-hairline-link" href="#why-different-numbers">
                See why calculators disagree
              </a>
            </div>
            <p className="ap-costar-note">
              No signup required. Raw birth dates stay on your device. Symbolic prompts for self-reflection only.
            </p>
          </div>
          <VerificationPlateFigure />
        </header>

        <section id="comparison" className="ap-costar-compare-sec">
          <div className="ap-costar-sec-head">
            <h2>ArcanaPair vs TheMatrixOfDestiny.com at a glance</h2>
            <p className="ap-costar-sec-sub">
              Open arithmetic, local browser privacy, and one-time checkout terms side by side.
            </p>
          </div>
          <div className="ap-costar-ledger">
            <table aria-label="ArcanaPair and TheMatrixOfDestiny.com compared">
              <thead>
                <tr>
                  <th scope="col">Dimension</th>
                  <th scope="col" className="is-arcanapair">ArcanaPair</th>
                  <th scope="col">TheMatrixOfDestiny.com</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_AUDIT_ROWS.map((row) => (
                  <tr key={row.dimension}>
                    <th scope="row">{row.dimension}</th>
                    <td className="is-arcanapair" data-col="ArcanaPair">
                      {row.sampleLink ? (
                        <>
                          Strictly one-time payment with no subscription and no auto-renewal. Read the full unedited{' '}
                          <a href="/sample-report">sample report</a> before buying. Backed by a 7-day full refund via{' '}
                          <code>hello@arcanapair.com</code>.
                        </>
                      ) : (
                        row.arcanapair
                      )}
                    </td>
                    <td data-col="TheMatrixOfDestiny.com">{row.competitor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ap-costar-note">
            Disclosure: We build and publish ArcanaPair. This comparison references publicly visible features and terms
            of TheMatrixOfDestiny.com as of January 2027. Pricing, packages, and policies change, so always verify live
            vendor pages before purchasing. TheMatrixOfDestiny is the name of its respective service and is referenced
            only for identification; ArcanaPair is not affiliated with, endorsed by, or sponsored by
            TheMatrixOfDestiny.com.
          </p>
        </section>

        <section id="pain-points" className="ap-costar-pain-sec">
          <div className="ap-costar-sec-head">
            <h2>Four frustrations Destiny Matrix readers run into before switching</h2>
            <p className="ap-costar-sec-sub">
              Four avoidable software and billing problems reported across reader communities.
            </p>
          </div>
          <p className="ap-costar-lead-note">
            Across <code>r/destinymatrix</code> threads and public consumer reviews, people rarely complain about the
            22-Arcana framework itself. They get stuck on four avoidable software and billing problems.
          </p>
          <ol className="ap-tmod-pain-grid">
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">01</span>
              <h3>Silent Day/Month swaps on dates from the 1st to the 12th</h3>
              <p>
                When you type a US date like <code>03/11/1995</code> (March 11) into a calculator expecting{' '}
                <code>DD/MM/YYYY</code>, the form accepts it as November 3 without raising an error. Worse, the core
                center and Karmic Tail stay completely unchanged, hiding the mistake while silently changing your
                Personality node, Talent node, Mother&apos;s Line, and age timeline. ArcanaPair separates Month (
                <code>01 Jan</code> through <code>12 Dec</code>), Day, and 4-digit Year into distinct labeled fields so
                you can verify your date at a glance.
              </p>
            </li>
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">02</span>
              <h3>Conflicting Parents&apos; Line numbers with zero explanation</h3>
              <p>
                Many readers find their outer octagon matches across sites, yet the inner numbers along the Paternal
                and Maternal diagonals disagree. Most calculators never tell you whether those inner nodes were added
                to ancestral center <code>S</code> or core center <code>E</code>. ArcanaPair publishes every reduction
                formula in <a href="/methodology">Rule v1.1</a> and shows both the <code>S</code>-anchored result and
                the <code>E</code>-anchored comparison value inside the same chart.
              </p>
            </li>
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">03</span>
              <h3>Waiting on missing PDF emails or discovering recurring charges</h3>
              <p>
                Public review threads across automated numerology sites frequently cite two post-checkout headaches:
                waiting for a report email that lands in spam or never arrives, and realizing too late that a trial or
                AI companion billed on a recurring cycle with strict digital-order terms. On ArcanaPair, checkout is
                strictly one-time ({SKU_CATALOG.personal.formattedPrice} Personal,{' '}
                {SKU_CATALOG.couples.formattedPrice} Couples, or {SKU_CATALOG.family.formattedPrice} Family) with no
                subscription. Your edition unlocks directly in the browser for immediate reading and local Save as PDF,
                restores through the same Google account and receipt, and carries a straightforward{' '}
                <a href="/legal#refunds">7-day full refund policy</a>.
              </p>
            </li>
            <li className="ap-costar-pain-item">
              <span className="ap-costar-pain-num tabular" aria-hidden="true">04</span>
              <h3>&quot;Free calculators&quot; that lock every useful explanation</h3>
              <p>
                Some calculators show an unlabeled diagram and put the Karmic Tail, Love Line, Money Line, and yearly
                theme behind an immediate paywall before you can inspect the writing style. ArcanaPair gives you the
                full 39-node calculator, 64-point age ring, <a href="/compatibility">Couples Compatibility</a>,{' '}
                <a href="/2027-forecast/">2027 Personal Year</a>,{' '}
                <a href="/destiny-matrix-money-line-calculator/">Money Line</a>,{' '}
                <a href="/destiny-matrix-love-line-calculator/">Love Line</a>, and all 26{' '}
                <a href="/karmic-tail">Karmic Tails</a> free in your browser. You can also read a complete unedited{' '}
                <a href="/sample-report">sample report</a> before spending a dollar.
              </p>
            </li>
          </ol>
        </section>

        <section id="why-different-numbers" className="ap-tmod-audit-sec">
          <div className="ap-costar-sec-head">
            <h2>Why Destiny Matrix calculators give different numbers (and how to verify yours in 5 minutes)</h2>
            <p className="ap-costar-sec-sub">Five concrete math or input rules you can check with pen and paper.</p>
          </div>
          <p className="ap-costar-lead-note">
            Two Destiny Matrix calculators can give you different numbers for the exact same birthday even when both
            claim to follow the 22-Arcana method. Every discrepancy comes down to one of five concrete math or input
            rules. Grab a pen and check your own chart with the interactive auditor and worked proofs below.
          </p>

          <InteractiveMathAuditor />

          <div className="ap-tmod-checks">
            <div className="ap-tmod-check-card">
              <div className="ap-tmod-check-head">
                <span className="ap-tmod-check-tag tabular">Check 1</span>
                <h3>Digit sum reduction vs subtract-22 bugs</h3>
              </div>
              <p>
                Under Rule v1.1 (matching the traditional 22-Arcana reduction rule), numbers from <code>1</code> to{' '}
                <code>22</code> stay untouched. Any integer above <code>22</code> reduces by adding its decimal digits
                repeatedly until it lands at or below <code>22</code>.
              </p>
              <ul>
                <li>
                  <strong>Correct digit sum:</strong> <code>1988</code> becomes <code>1 + 9 + 8 + 8 = 26</code>, then{' '}
                  <code>2 + 6 = 8</code>. Day <code>29</code> becomes <code>2 + 9 = 11</code>. Birth year{' '}
                  <code>2000</code> becomes <code>2 + 0 + 0 + 0 = 2</code>.
                </li>
                <li>
                  <strong>Common coding bug (subtract-22 or modulo-22):</strong> Some scripts subtract 22 instead of
                  summing digits. That turns <code>29</code> into <code>29 - 22 = 7</code> instead of <code>11</code>,
                  and turns <code>2000</code> into <code>2000 mod 22 = 20</code> instead of <code>2</code>. If a
                  calculator gives you <code>20</code> for birth year <code>2000</code>, its reducer is broken.
                </li>
              </ul>
            </div>

            <div className="ap-tmod-check-card">
              <div className="ap-tmod-check-head">
                <span className="ap-tmod-check-tag tabular">Check 2</span>
                <h3>The silent Day/Month swap (MM/DD vs DD/MM)</h3>
              </div>
              <p>
                Look at what happens when someone born on <strong>March 11, 1995</strong> (<code>1995-03-11</code>)
                enters <code>03/11/1995</code> into a European <code>DD/MM/YYYY</code> field, which reads it as{' '}
                <strong>November 3, 1995</strong> (<code>1995-11-03</code>):
              </p>
              <div className="ap-tmod-proof-table-wrap tabular">
                <table aria-label="Comparison of March 11, 1995 versus swapped November 3, 1995 matrix positions">
                  <thead>
                    <tr>
                      <th scope="col">Matrix position</th>
                      <th scope="col" className="is-arcanapair">March 11, 1995 (A=11, B=3)</th>
                      <th scope="col">Swapped: Nov 3, 1995 (A=3, B=11)</th>
                      <th scope="col">Why the error hides</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DAY_MONTH_SWAP_ROWS.map((row) => (
                      <tr key={row.position} className={row.differs ? 'is-diff' : undefined}>
                        <th scope="row">{row.position}</th>
                        <td className="is-arcanapair" data-col="March 11, 1995 (A=11, B=3)">{row.actual}</td>
                        <td data-col="Swapped: Nov 3, 1995 (A=3, B=11)">{row.swapped}</td>
                        <td className={row.differs ? 'is-flag' : undefined} data-col="Why the error hides">
                          {row.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="ap-tmod-callout">
                <strong>5-second sanity check:</strong> Look at the leftmost circle (<code>A</code>) on your chart. It
                must equal your birth <strong>day</strong> (reduced by digit sum if <code>23</code> to <code>31</code>
                ). Look at the top circle (<code>B</code>). It must equal your birth <strong>month</strong> (
                <code>1</code> to <code>12</code>). If those two are reversed, the site swapped your date format.
              </p>
            </div>

            <div className="ap-tmod-check-card">
              <div className="ap-tmod-check-head">
                <span className="ap-tmod-check-tag tabular">Check 3</span>
                <h3>Parents&apos; / Ancestral inner nodes (S-anchored vs E-anchored)</h3>
              </div>
              <p>
                Take the reference birth date <strong>July 14, 1988</strong> (<code>1988-07-14</code>):
              </p>
              <ul>
                <li>
                  Outer diamond: <code>A = 14</code>, <code>B = 7</code>, <code>C = 8</code> (
                  <code>1+9+8+8 = 26</code>, <code>2+6 = 8</code>), <code>D = 11</code> (<code>14+7+8 = 29</code>,{' '}
                  <code>2+9 = 11</code>), core center <code>E = 4</code> (<code>14+7+8+11 = 40</code>,{' '}
                  <code>4+0 = 4</code>).
                </li>
                <li>
                  Four ancestral corners: <code>F = 21</code> (<code>14+7</code>), <code>G = 15</code> (
                  <code>7+8</code>), <code>H = 19</code> (<code>8+11</code>), <code>I = 7</code> (
                  <code>11+14 = 25</code>, <code>2+5 = 7</code>).
                </li>
                <li>
                  Ancestral square center: <code>S = R(F + G + H + I) = R(21 + 15 + 19 + 7) = R(62) = 8</code>. Notice{' '}
                  <code>S = 8</code> while <code>E = 4</code> (mathematically, <code>S</code> always equals{' '}
                  <code>2E mod 9</code>).
                </li>
              </ul>
              <div className="ap-tmod-proof-table-wrap tabular">
                <table aria-label="Comparison of Rule v1.1 S-anchored and alternate E-anchored ancestral inner nodes for July 14, 1988">
                  <thead>
                    <tr>
                      <th scope="col">Ancestral inner node</th>
                      <th scope="col" className="is-arcanapair">ArcanaPair Rule v1.1 (X + S, where S = 8)</th>
                      <th scope="col">Alternate convention (X + E, where E = 4)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ANCESTRAL_PROOF_ROWS.map((row) => (
                      <tr key={row.node}>
                        <th scope="row">{row.node}</th>
                        <td className="is-arcanapair" data-col="ArcanaPair Rule v1.1 (X + S, where S = 8)">
                          {row.ruleV11}
                        </td>
                        <td data-col="Alternate convention (X + E, where E = 4)">{row.alternate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ marginTop: '0.95rem' }}>
                Neither convention is a bug when disclosed cleanly. Problems start when a site hides which anchor it
                used. ArcanaPair uses the canonical <code>S</code>-anchored Rule v1.1 formula and prints the alternate{' '}
                <code>E</code>-anchored numbers right next to it in every chart.
              </p>
            </div>

            <div className="ap-tmod-check-card">
              <div className="ap-tmod-check-head">
                <span className="ap-tmod-check-tag tabular">Check 4</span>
                <h3>Couples Compatibility center (outer-corner merge vs direct center sum)</h3>
              </div>
              <p>
                Take ArcanaPair&apos;s fictional sample pair in our <a href="/compatibility">Couples Compatibility</a>{' '}
                calculator, <strong>Claire</strong> (<code>1993-05-14</code>, core center <code>E = 10</code>) and{' '}
                <strong>Julian</strong> (<code>1991-11-22</code>, core center <code>E = 7</code>):
              </p>
              <ul>
                <li>
                  <strong>Rule v1.1 (outer corners merged first):</strong> Add matching outer corners <code>A</code> (
                  <code>14+22 = 36 -&gt; 9</code>), <code>B</code> (<code>5+11 = 16</code>), <code>C</code> (
                  <code>22+20 = 42 -&gt; 6</code>), and <code>D</code> (<code>5+8 = 13</code>). Sum the four merged
                  corners: <code>9 + 16 + 6 + 13 = 44</code>, then <code>4 + 4 = 8</code> (
                  <strong>VIII Justice</strong>).
                </li>
                <li>
                  <strong>Direct center sum:</strong> Add the two solo centers straight together:{' '}
                  <code>10 + 7 = 17</code> (<strong>XVII The Star</strong>).
                </li>
                <li>
                  Notice <code>8</code> and <code>17</code> share the same mod-9 root (<code>1 + 7 = 8</code>), because
                  stopping reduction at <code>22</code> rather than <code>9</code> can shift intermediate sums by
                  multiples of <code>9</code>. A similar convention split also explains why some calculators output{' '}
                  <a href="/karmic-tail/9-21-12/">9-21-12 instead of 18-3-12</a> on specific charts.
                </li>
              </ul>
            </div>

            <div className="ap-tmod-check-card">
              <div className="ap-tmod-check-head">
                <span className="ap-tmod-check-tag tabular">Check 5</span>
                <h3>2027 Personal Year (11 vs 2, single-pass vs pre-reduced, and calendar year vs age ring)</h3>
              </div>
              <p>
                In 2027, the universal year sum is <code>2 + 0 + 2 + 7 = 11</code>. Three common differences show up
                every January:
              </p>
              <ol>
                <li>
                  <strong>22-Arcana vs 1-to-9 numerology:</strong> Base-9 Pythagorean calculators may reduce{' '}
                  <code>11</code> to <code>2</code> (<code>1 + 1</code>) or treat it as a Master Number. 22-Arcana
                  Destiny Matrix arithmetic keeps every integer from <code>1</code> to <code>22</code> intact, so 2027
                  is strictly <code>11</code>.
                </li>
                <li>
                  <strong>Single-pass sum vs pre-reducing A + B:</strong> ArcanaPair Rule v1.1 computes{' '}
                  <code>R(A + B + 11)</code> in one pass. For <strong>July 19</strong> (<code>A = 19, B = 7</code>),{' '}
                  <code>19 + 7 + 11 = 37</code>, then <code>3 + 7 = 10</code> (Wheel of Fortune). Pre-reducing{' '}
                  <code>19 + 7 = 26 -&gt; 8</code> first gives <code>8 + 11 = 19</code> (The Sun). For{' '}
                  <strong>November 22</strong> (<code>A = 22, B = 11</code>), single-pass gives{' '}
                  <code>22 + 11 + 11 = 44 -&gt; 8</code> (Justice), while pre-reducing{' '}
                  <code>22 + 11 = 33 -&gt; 6</code> gives <code>6 + 11 = 17</code> (The Star). Whenever that 9-step
                  split happens, ArcanaPair&apos;s Personal Year view discloses both numbers openly.
                </li>
                <li>
                  <strong>Calendar year vs birthday age ring (plus deck numbering):</strong> Your{' '}
                  <a href="/2027-forecast/">2027 Personal Year card</a> runs January 1 through December 31, while your
                  64-point perimeter age ring shifts on your exact birthday and every 1.25 years. Also check deck
                  numbering: ArcanaPair follows continental Major Arcana order where <strong>VIII is Justice</strong>,{' '}
                  <strong>XI is Strength</strong>, and <strong>XXII is The Fool</strong>, whereas Rider-Waite-Smith
                  swaps VIII and XI.
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section id="local-privacy" className="ap-tmod-privacy-sec">
          <div className="ap-costar-sec-head">
            <h2>How ArcanaPair keeps your birth dates on your device</h2>
            <p className="ap-costar-sec-sub">Zero-signup local execution with clear online boundaries.</p>
          </div>
          <p className="ap-costar-lead-note">
            You should not have to hand over an email address, account password, or your partner&apos;s full birth date
            just to inspect an arithmetic diagram.
          </p>
          <ul className="ap-tmod-privacy-grid">
            <li className="ap-tmod-privacy-item">
              <span className="ap-tmod-privacy-icon" aria-hidden="true">
                <Lock size={17} strokeWidth={1.8} />
              </span>
              <h3>Local browser math</h3>
              <p>
                All 39 Rule v1.1 nodes, 64 age-ring points, formula proofs, Saved Charts Vault entries (
                <code>localStorage</code> on your device with 1-click Clear All), and SVG/PNG exports run directly
                inside your browser. Raw birth dates are not uploaded to a remote server.
              </p>
            </li>
            <li className="ap-tmod-privacy-item">
              <span className="ap-tmod-privacy-icon" aria-hidden="true">
                <ShieldCheck size={17} strokeWidth={1.8} />
              </span>
              <h3>Wax-sealed partner invites</h3>
              <p>
                When you send a partner invite link, only four reduced corner integers (<code>A, B, C, D</code>), an
                optional nickname, and an expiry timestamp sit after the <code>#</code> hash fragment. Browsers do not
                send <code>#</code> fragments in HTTP requests to servers.
              </p>
            </li>
            <li className="ap-tmod-privacy-item">
              <span className="ap-tmod-privacy-icon" aria-hidden="true">
                <FileCheck2 size={17} strokeWidth={1.8} />
              </span>
              <h3>Clear boundary for optional online features</h3>
              <p>
                Online services are used only if you choose optional checkout (processed by Waffo; ArcanaPair never
                sees card numbers), Google sign-in to restore a purchase across devices, optional email summaries, or
                an optional Soul-Mirror dossier (which sends derived Arcana numbers and tail codes, never names or raw
                birth dates). Full details live in our <a href="/legal#privacy">privacy and refund policy</a>.
              </p>
            </li>
          </ul>
        </section>

        <section id="decision-guide" className="ap-costar-decision-sec">
          <div className="ap-costar-sec-head">
            <h2>When to choose TheMatrixOfDestiny.com vs ArcanaPair</h2>
            <p className="ap-costar-sec-sub">Choose the tool that matches how you want to verify and read.</p>
          </div>
          <div className="ap-costar-decision-grid">
            <div className="ap-costar-decision-panel">
              <h3>Stay with TheMatrixOfDestiny.com if:</h3>
              <ul>
                <li>
                  You already keep paid reports inside an existing account there and prefer their visual style and
                  report catalog.
                </li>
                <li>
                  You specifically want an AI chat assistant or bundled reading package sold on their platform, and you
                  have reviewed their live checkout terms.
                </li>
              </ul>
            </div>
            <div className="ap-costar-decision-panel is-arcanapair">
              <h3>Choose ArcanaPair if:</h3>
              <ul>
                <li>
                  You want to verify every node, Karmic Tail, and Parents&apos; Line with published{' '}
                  <a href="/methodology">Rule v1.1 arithmetic</a> before paying anything.
                </li>
                <li>
                  You want zero-signup, browser-local privacy where raw birth dates stay on your device.
                </li>
                <li>
                  You want all 26 <a href="/karmic-tail">Karmic Tails</a>, the{' '}
                  <a href="/2027-forecast/">2027 Year Card</a>, <a href="/compatibility">Couples Compatibility</a>, and
                  a complete unedited <a href="/sample-report">sample report</a> free up front.
                </li>
                <li>
                  You want flat, one-time digital editions (
                  <strong>
                    {SKU_CATALOG.personal.formattedPrice} Personal / {SKU_CATALOG.couples.formattedPrice} Couples /{' '}
                    {SKU_CATALOG.family.formattedPrice} Family
                  </strong>
                  ), zero recurring billing, instant browser unlock with Save as PDF, and a 7-day full refund window.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section id="faq" className="ap-costar-faq">
          <div className="ap-costar-faq-grid">
            <div className="ap-costar-faq-intro">
              <h2>Frequently asked questions: auditing Destiny Matrix math and pricing</h2>
              <p>
                Direct answers on calculation mismatches, Day/Month swaps, Parents&apos; Line anchors, local privacy,
                and one-time edition terms.
              </p>
            </div>
            <div className="ap-costar-faq-list">
              {whyDifferentNumbersFaq.map(({ q, a }) => (
                <details key={q}>
                  <summary>
                    <span>{q}</span>
                    <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="ap-costar-closing-band">
            <div>
              <h3>Verify every node free, pay once only if you want the full folio</h3>
              <p>
                Run your birth date privately in your browser, test the Rule v1.1 math trace against any chart you
                already have, and read the full unedited sample report before deciding. Free calculator, sample
                readings, 2027 Year Card, and all 26 Karmic Tails. Optional one-time reports:{' '}
                {SKU_CATALOG.personal.formattedPrice} Personal, {SKU_CATALOG.couples.formattedPrice} Couples,{' '}
                {SKU_CATALOG.family.formattedPrice} Family. No subscription. 7-day full refund.
              </p>
            </div>
            <div className="ap-costar-actions">
              <AuditCta placement="closing" label="Open free Destiny Matrix calculator" />
              <a className="ap-hairline-link" href="/2027-forecast/">Check your 2027 Year Card</a>
              <a className="ap-hairline-link" href="/karmic-tail">Decode all 26 Karmic Tails free</a>
              <a className="ap-hairline-link" href="/sample-report">Preview sample report</a>
              <a className="ap-hairline-link" href="/legal#refunds">7-day refund policy</a>
              <a className="ap-hairline-link" href="/matrix-destiny-alternative/">Matrix-Destiny alternative</a>
            </div>
          </div>

          <p className="ap-tmod-compliance-footer">
            For symbolic reflection only. Every chart, Karmic Tail guide, 2027 Year Card, and folio provides symbolic
            prompts for self-reflection only, not predictions, diagnoses, or professional advice.
          </p>
        </section>
      </article>
    </div>
  );
}
