import { useState, type FormEvent } from 'react';
import '../styles/money-line-calculator.css';
import '../styles/karmic-child-pages.css';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Copy,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import type { AppRoute } from '../components/Header';
import { SKU_CATALOG } from '../lib/checkout';
import type { OpenEdition } from '../lib/folio';
import {
  MONEY_LINE_FAQ,
  MONEY_LINE_PRESETS,
  computeMoneyLineReading,
  decodeMoneyLineIso,
  formatMoneyLineShareText,
  type DerivationStage,
  type MoneyLineReading,
} from '../lib/moneyLine';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import type { MatrixChart, NodeId } from '../types/matrix';

export interface MoneyLinePageProps {
  onNavigate: (path: AppRoute | `${AppRoute}#${string}`) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenCheckout: OpenEdition;
}

const DEFAULT_PRESET = MONEY_LINE_PRESETS[0];
const DEFAULT_READING = computeMoneyLineReading(DEFAULT_PRESET.birthDate);
const DERIVATION_STAGES: readonly DerivationStage[] = [
  'Outer Vertices & Core',
  'Inner Channel Anchors',
  'Money Line Triad',
];
const DISCLAIMER =
  'Cultural numerology for reflection only. Not financial, legal, career, or medical advice.';

function isoToDateFields(iso: string, label: string) {
  const [year, month, day] = iso.split('-');
  return { name: label, year, month, day };
}

function MoneyLineDiagram({ reading }: { reading: MoneyLineReading }) {
  const { C, E, C2, D2, M, K } = reading.chart.nodes;
  return (
    <div className="ml-diagram-wrap">
      <svg
        className="ml-diagram-svg"
        viewBox="0 0 460 176"
        role="img"
        aria-label={`Money Line channel showing C ${C.value} plus E ${E.value} equals C2 ${C2.value}, D2 ${D2.value} plus C2 ${C2.value} equals M ${M.value}, and M ${M.value} plus C2 ${C2.value} equals K ${K.value}`}
      >
        <defs>
          <linearGradient id="ml-gold-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8C6832" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#F2D9A2" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#6AC2A8" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Source inputs */}
        <line x1="68" y1="42" x2="152" y2="86" stroke="#D9B372" strokeOpacity="0.45" strokeWidth="1.4" />
        <line x1="68" y1="134" x2="152" y2="86" stroke="#D9B372" strokeOpacity="0.45" strokeWidth="1.4" />
        <line x1="272" y1="34" x2="272" y2="70" stroke="#E58558" strokeOpacity="0.58" strokeWidth="1.4" />

        {/* Main Money Line Bridge: C2 -> M -> K */}
        <line x1="176" y1="94" x2="394" y2="94" stroke="url(#ml-gold-line)" strokeWidth="2.4" />

        {/* Source nodes: C, E, D2 */}
        <circle cx="52" cy="40" r="21" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.55" strokeWidth="1.3" />
        <text x="52" y="38" textAnchor="middle" fill="#B8B0A0" fontSize="9.5" fontFamily="Source Sans 3, sans-serif">C</text>
        <text x="52" y="50" textAnchor="middle" fill="#F2D9A2" fontSize="12.5" fontWeight="600" fontFamily="Cinzel, serif">{C.value}</text>

        <circle cx="52" cy="136" r="21" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.55" strokeWidth="1.3" />
        <text x="52" y="134" textAnchor="middle" fill="#B8B0A0" fontSize="9.5" fontFamily="Source Sans 3, sans-serif">E</text>
        <text x="52" y="146" textAnchor="middle" fill="#F2D9A2" fontSize="12.5" fontWeight="600" fontFamily="Cinzel, serif">{E.value}</text>

        <circle cx="272" cy="24" r="19" fill="#0C1412" stroke="#E58558" strokeOpacity="0.7" strokeWidth="1.3" />
        <text x="272" y="22" textAnchor="middle" fill="#B8B0A0" fontSize="8.5" fontFamily="Source Sans 3, sans-serif">D2</text>
        <text x="272" y="33" textAnchor="middle" fill="#F4EDE0" fontSize="11.5" fontWeight="600" fontFamily="Cinzel, serif">{D2.value}</text>

        {/* Core Money Line Nodes: C2, M, K */}
        <circle cx="158" cy="94" r="30" fill="#171E1A" stroke="#F2D9A2" strokeWidth="2" />
        <text x="158" y="88" textAnchor="middle" fill="#D9B372" fontSize="9.5" letterSpacing="0.8" fontFamily="Source Sans 3, sans-serif">C2 ENTRY</text>
        <text x="158" y="106" textAnchor="middle" fill="#F4EDE0" fontSize="19" fontWeight="700" fontFamily="Cinzel, serif">{C2.value}</text>

        <circle cx="272" cy="94" r="30" fill="#1D1614" stroke="#E58558" strokeWidth="2" />
        <text x="272" y="88" textAnchor="middle" fill="#E58558" fontSize="9.5" letterSpacing="0.8" fontFamily="Source Sans 3, sans-serif">M HINGE</text>
        <text x="272" y="106" textAnchor="middle" fill="#F4EDE0" fontSize="19" fontWeight="700" fontFamily="Cinzel, serif">{M.value}</text>

        <circle cx="394" cy="94" r="30" fill="#0D201B" stroke="#6AC2A8" strokeWidth="2" />
        <text x="394" y="88" textAnchor="middle" fill="#6AC2A8" fontSize="9.5" letterSpacing="0.8" fontFamily="Source Sans 3, sans-serif">K FLOW</text>
        <text x="394" y="106" textAnchor="middle" fill="#F4EDE0" fontSize="19" fontWeight="700" fontFamily="Cinzel, serif">{K.value}</text>

        {/* Formula captions */}
        <text x="158" y="148" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({C.value} + {E.value}) = {C2.value}
        </text>
        <text x="272" y="148" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({D2.value} + {C2.value}) = {M.value}
        </text>
        <text x="394" y="148" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({M.value} + {C2.value}) = {K.value}
        </text>
      </svg>
    </div>
  );
}

export function MoneyLinePage({
  onNavigate,
  onInspectNode,
  onOpenCheckout,
}: MoneyLinePageProps) {
  const [dateInput, setDateInput] = useState(DEFAULT_PRESET.iso);
  const [activePresetId, setActivePresetId] = useState<string | null>(DEFAULT_PRESET.id);
  const [reading, setReading] = useState<MoneyLineReading>(DEFAULT_READING);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');

  function applyIso(iso: string, label?: string, presetId: string | null = null) {
    setDateInput(iso);
    setActivePresetId(presetId);
    setCopied(false);
    setCopyStatus('');
    const result = decodeMoneyLineIso(iso, label);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setReading(result.reading);
    playPlateReveal();
  }

  function handleDateChange(nextValue: string) {
    setDateInput(nextValue);
    setActivePresetId(null);
    setCopied(false);
    setCopyStatus('');
    if (!nextValue) {
      setError('Enter a birth date to update your Money Line triad.');
      return;
    }
    const result = decodeMoneyLineIso(nextValue, 'Personal plate');
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setReading(result.reading);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = decodeMoneyLineIso(dateInput, activePresetId ? reading.displayLabel : 'Personal plate');
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setReading(result.reading);
    playPlateReveal();
  }

  function handleReset() {
    playSwitchDetent();
    applyIso(DEFAULT_PRESET.iso, DEFAULT_PRESET.birthDate.label, DEFAULT_PRESET.id);
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(formatMoneyLineShareText(reading));
      setCopied(true);
      setCopyStatus('Copied triad numbers and link only. Your birth date was not included.');
    } catch {
      setCopyStatus('Clipboard unavailable. You can copy the triad code above manually.');
    }
  }

  function handleUnlockPersonal() {
    onOpenCheckout('personal', `Money Line ${reading.triadCode}`, {
      dateA: isoToDateFields(reading.isoDate, reading.displayLabel),
      view: 'personal',
      confirmedA: true,
      confirmedB: false,
    });
  }

  return (
    <div className="ap-page-stage ap-calculator-page">
      <div className="ap-editorial-shell ml-page">
        <header className="ml-hero">
          <p className="ml-eyebrow">Rule v1.1 Career &amp; Wealth Channel</p>
          <h1>Destiny Matrix Money Line Calculator</h1>
          <p className="ml-hero-lead">
            Enter your birth date to calculate the three Money Line nodes (C2, M, and K), inspect
            every step of the digit-to-22 reduction math, and cross-check your triad against the
            full 39-node Destiny Matrix chart.
          </p>
          <ul className="ml-trust-strip" aria-label="Calculator guarantees">
            <li>
              <ShieldCheck size={16} aria-hidden="true" />
              100% Local Browser Calculation
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              Zero Birth Date Upload
            </li>
            <li>
              <Compass size={16} aria-hidden="true" />
              Exact Rule v1.1 Full-Chart Parity
            </li>
          </ul>
        </header>

        <section className="ml-folio" aria-label="Money Line calculator">
          <div className="ml-input-col">
            <form onSubmit={handleSubmit} className="ml-stack" noValidate>
              <div>
                <label className="ml-input-label" htmlFor="money-line-date">
                  Birth date (Gregorian calendar, 1900 to 2100)
                </label>
                <input
                  id="money-line-date"
                  name="birthDate"
                  type="date"
                  className="ml-date-input tabular"
                  min="1900-01-01"
                  max="2100-12-31"
                  value={dateInput}
                  onChange={(event) => handleDateChange(event.target.value)}
                  aria-describedby={error ? 'money-line-error' : 'money-line-privacy'}
                  aria-invalid={Boolean(error)}
                />
              </div>

              {error && (
                <p id="money-line-error" className="ml-error" role="alert">
                  {error}
                </p>
              )}

              <div className="ml-form-actions">
                <button type="submit" className="ap-btn ap-btn-gold">
                  Calculate Money Line
                </button>
                <button type="button" className="ap-btn ap-btn-brass" onClick={handleReset}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Reset sample
                </button>
              </div>
            </form>

            <div className="ml-presets">
              <p className="ml-presets-label">One-click example plates</p>
              <div className="ml-preset-list" role="group" aria-label="Example birth dates">
                {MONEY_LINE_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      className={`ml-preset-btn${active ? ' is-active' : ''}`}
                      onClick={() => {
                        playSwitchDetent();
                        applyIso(preset.iso, preset.birthDate.label, preset.id);
                      }}
                    >
                      <span className="ml-preset-title tabular">{preset.label}</span>
                      <span className="ml-preset-sub">{preset.caption}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p id="money-line-privacy" className="ml-privacy-note">
              Your date stays strictly inside this browser tab. Changing the date updates all three
              Money Line cards and reduction formulas instantaneously.
            </p>
          </div>

          <div className="ml-output-col">
            <div className="ml-triad-header">
              <div>
                <p className="ml-triad-kicker tabular">
                  {activePresetId ? `Example: ${reading.displayLabel}` : 'Live chart result'}
                </p>
                <h2>Money Line Triad (M-K-C2)</h2>
              </div>
              <span className="ml-triad-badge tabular" aria-live="polite">
                {reading.triadCode}
              </span>
            </div>

            <MoneyLineDiagram reading={reading} />

            <div className="ml-quick-nodes" role="group" aria-label="Inspect Money Line node math">
              {reading.cards.map((card) => (
                <button
                  key={card.nodeId}
                  type="button"
                  className="ml-diagram-node-btn tabular"
                  onClick={() => onInspectNode(reading.chart, card.nodeId)}
                >
                  <span>{card.nodeId} = {card.node.value}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className="ml-output-actions">
              <button
                type="button"
                className="ap-btn ap-btn-brass"
                onClick={() => onInspectNode(reading.chart, 'K')}
              >
                <Compass size={16} aria-hidden="true" />
                Inspect math in drawer
              </button>
              <button type="button" className="ap-btn ap-btn-brass" onClick={handleCopySummary}>
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                Copy triad summary (no date)
              </button>
            </div>
            <p className="ml-copy-status" role="status">
              {copyStatus}
            </p>
          </div>
        </section>

        <section className="ml-section" aria-labelledby="ml-roles-heading">
          <div className="ml-section-head">
            <h2 id="ml-roles-heading">Your three Money Line nodes</h2>
            <p>
              Read from left to right along the career and wealth axis: Entry Gate (C2), Blockage
              and Flow Hinge (M), and Wealth Amplifier (K). The full octagon lists the triad code
              as <strong className="tabular">M-K-C2 ({reading.triadCode})</strong>.
            </p>
          </div>

          <div className="ml-nodes-grid">
            {reading.cards.map((card) => (
              <article key={card.nodeId} className={`ml-role-card is-${card.role}`}>
                <div className="ml-role-top">
                  <div className="ml-card-art-frame" aria-hidden="true">
                    <ArcanaCardArt number={card.arcana.number} finish={card.finish} />
                  </div>
                  <div className="ml-role-heading">
                    <span className="ml-role-tag">
                      {card.shortRole} ({card.nodeId})
                    </span>
                    <h3>
                      {card.arcana.roman} {card.arcana.title}
                    </h3>
                    <span className="ml-role-formula tabular">
                      {card.derivedFrom} = {card.node.value}
                    </span>
                  </div>
                </div>

                <p className="ml-role-summary">{card.roleSummary}</p>

                <dl className="ml-role-dl">
                  <div>
                    <dt>{card.role === 'entry' ? 'Livelihood theme' : 'When flowing'}</dt>
                    <dd>{card.flowCue}</dd>
                  </div>
                  <div>
                    <dt>{card.role === 'amplifier' ? 'Value unlocker' : 'Common blockage'}</dt>
                    <dd>{card.blockageCue}</dd>
                  </div>
                  <div>
                    <dt>Weekly reflection step</dt>
                    <dd>{card.practiceCue}</dd>
                  </div>
                </dl>

                <div className="ml-role-footer">
                  <button
                    type="button"
                    className="ml-text-btn"
                    onClick={() => onInspectNode(reading.chart, card.nodeId)}
                  >
                    Inspect formula
                  </button>
                  <a
                    className="ap-chart-link"
                    href={`/arcana/${card.arcana.number}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(`/arcana/${card.arcana.number}`);
                    }}
                  >
                    Read Arcana {card.arcana.number}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="ml-section" aria-labelledby="ml-math-heading">
          <div className="ml-section-head">
            <h2 id="ml-math-heading">Step-by-step Rule v1.1 reduction ledger</h2>
            <p>
              Every number greater than 22 is reduced by summing its decimal digits until it reaches
              1 through 22. Numbers from 1 to 22 stay unchanged (for example, 22 remains 22).
            </p>
          </div>

          <div className="ml-ledger-grid">
            {DERIVATION_STAGES.map((stage) => {
              const stageSteps = reading.derivationSteps.filter((step) => step.stage === stage);
              return (
                <div key={stage} className="ml-stage-card">
                  <h3 className="ml-stage-title">{stage}</h3>
                  <ol className="ml-step-list">
                    {stageSteps.map((step) => (
                      <li
                        key={step.id}
                        className={`ml-step-item${step.isMoneyLineNode ? ' is-money-node' : ''}`}
                      >
                        <div className="ml-step-row">
                          <span className="ml-step-code tabular">
                            {step.id} = {step.value} ({step.roman})
                          </span>
                          <span className="ml-step-badge">{step.arcanaTitle}</span>
                        </div>
                        <span className="ml-step-formula tabular">{step.formula}</span>
                        {step.steps.length > 0 && (
                          <span className="ml-step-trace tabular">
                            Digit reduction:{' '}
                            {step.steps.map((s) => `${s.from} -> ${s.expression} = ${s.to}`).join(', ')}
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>

          <aside className="ml-crosscheck" aria-label="Full Destiny Matrix cross-check">
            <div>
              <p className="ml-triad-kicker">
                {reading.crossCheck.matchesFullMatrix
                  ? 'Verified against full 39-node matrix (Rule v1.1)'
                  : 'Cross-check pending'}
              </p>
              <ul className="ml-crosscheck-metrics tabular">
                <li>
                  <span>Money Line (M-K-C2)</span>
                  <strong>{reading.crossCheck.triadCode}</strong>
                </li>
                <li>
                  <span>Core Center (E)</span>
                  <strong>{reading.crossCheck.coreCenter}</strong>
                </li>
                <li>
                  <span>Material Vertex (C)</span>
                  <strong>{reading.crossCheck.materialVertex}</strong>
                </li>
                <li>
                  <span>Love Line (D2-L-M)</span>
                  <strong>{reading.crossCheck.loveLineCode}</strong>
                </li>
                <li>
                  <span>Karmic Tail (D2-D1-D)</span>
                  <strong>{reading.crossCheck.karmicTailKey}</strong>
                </li>
              </ul>
            </div>
            <a
              className="ap-btn ap-btn-gold"
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('/');
              }}
            >
              Verify in full 39-node chart
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </aside>
        </section>

        <section className="ml-funnel-grid" aria-label="Next steps">
          <article className="ml-funnel-card is-mirror">
            <p className="ml-triad-kicker">AI Soul-Mirror Preview</p>
            <h2>Compare money &amp; relationship rhythms with a partner</h2>
            <p>
              Because hinge node <strong>M</strong> connects your Karmic Root and your Money Channel,
              shared habits often surface around budgets, time, and pacing. Open Couples
              Compatibility to explore the merged matrix and try the Zero-PII AI Emotional Mirror
              preview.
            </p>
            <div className="ml-funnel-actions">
              <a
                className="ap-btn ap-btn-brass"
                href="/compatibility"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/compatibility');
                }}
              >
                <Sparkles size={16} aria-hidden="true" />
                Open AI Soul-Mirror &amp; Compatibility
              </a>
            </div>
          </article>

          <article className="ml-funnel-card">
            <p className="ml-triad-kicker">Complete Printable Monographs</p>
            <h2>Go beyond the Money Line in a full dossier</h2>
            <p>
              One-time digital editions unlock complete print-to-PDF chapters covering all 39 nodes,
              repeating Arcana, 2026 / 2027 annual pacing, and a 21-day reflection workbook. No
              subscriptions, backed by a 7-day refund policy.
            </p>
            <ul className="ml-price-list">
              <li>
                <span>Personal Folio (1 chart)</span>
                <strong className="tabular">{SKU_CATALOG.personal.formattedPrice}</strong>
              </li>
              <li>
                <span>Couples Edition (2 charts + synastry)</span>
                <strong className="tabular">{SKU_CATALOG.couples.formattedPrice}</strong>
              </li>
              <li>
                <span>Family &amp; Circle Pass (up to 5 charts)</span>
                <strong className="tabular">{SKU_CATALOG.family.formattedPrice}</strong>
              </li>
            </ul>
            <div className="ml-funnel-actions">
              <button
                type="button"
                className="ap-btn ap-btn-gold"
                onClick={handleUnlockPersonal}
              >
                Unlock Personal Folio ({SKU_CATALOG.personal.formattedPrice})
              </button>
              <a
                className="ap-btn ap-btn-brass"
                href="/sample-report"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/sample-report');
                }}
              >
                <BookOpen size={15} aria-hidden="true" />
                Preview Sample Report
              </a>
            </div>
          </article>
        </section>

        <section className="ml-section" aria-labelledby="ml-faq-heading">
          <div className="ml-section-head">
            <h2 id="ml-faq-heading">Money Line frequently asked questions</h2>
            <p>
              Clear explanations of how the three Money Line nodes are derived and how to read them
              alongside the rest of your chart.
            </p>
          </div>

          <div className="ml-faq-list">
            {MONEY_LINE_FAQ.map(({ q, a }) => (
              <details key={q} className="ml-faq-item">
                <summary>
                  <span>{q}</span>
                  <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>

          <ul className="ml-related-links" aria-label="Related ArcanaPair tools">
            <li>
              <a className="ap-filter-pill" href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>
                Full Destiny Matrix
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/compatibility" onClick={(e) => { e.preventDefault(); onNavigate('/compatibility'); }}>
                Couples Compatibility
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/karmic-tail" onClick={(e) => { e.preventDefault(); onNavigate('/karmic-tail'); }}>
                Karmic Tail Calculator
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/child-matrix" onClick={(e) => { e.preventDefault(); onNavigate('/child-matrix'); }}>
                Child Matrix
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/2027-forecast/" onClick={(e) => { e.preventDefault(); onNavigate('/2027-forecast/'); }}>
                2027 Personal Year
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/arcana" onClick={(e) => { e.preventDefault(); onNavigate('/arcana'); }}>
                22 Major Arcana
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/methodology" onClick={(e) => { e.preventDefault(); onNavigate('/methodology'); }}>
                Rule v1.1 Methodology
              </a>
            </li>
          </ul>

          <p className="ml-disclaimer">{DISCLAIMER}</p>
        </section>
      </div>
    </div>
  );
}
