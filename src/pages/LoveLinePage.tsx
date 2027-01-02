import { lazy, Suspense, useMemo, useState, type FormEvent, type MouseEvent } from 'react';
import '../styles/love-line-calculator.css';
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
  Eye,
  EyeOff,
  Heart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import type { AppRoute } from '../components/Header';
import { SmartDateBar } from '../components/SmartDateBar';
import { useOffer } from '../components/useFunnel';
import { useBilling } from '../billing';
import { getArcana } from '../data/arcana';
import { trackEvent } from '../lib/analytics';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { SKU_CATALOG } from '../lib/checkout';
import { validateDateFields, type DateFields } from '../lib/dateFields';
import type { OpenEdition } from '../lib/folio';
import {
  LOVE_LINE_FAQ,
  LOVE_LINE_PRESETS,
  computeLoveLineReading,
  formatLoveLineShareText,
  maskIsoDateForPrivacy,
  type LoveLineDerivationStage,
  type LoveLineReading,
} from '../lib/loveLine';
import type { MatrixChart, NodeId } from '../types/matrix';

const PersonalSoulMirrorCard = lazy(() =>
  import('../components/PersonalSoulMirrorCard').then((m) => ({ default: m.PersonalSoulMirrorCard }))
);

export interface LoveLinePageProps {
  onNavigate: (path: AppRoute | `${AppRoute}#${string}`) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenCheckout: OpenEdition;
}

const DEFAULT_PRESET = LOVE_LINE_PRESETS[0];
const DEFAULT_READING = computeLoveLineReading(DEFAULT_PRESET.birthDate);
const DERIVATION_STAGES: readonly LoveLineDerivationStage[] = [
  'Outer Vertices & Core',
  'Inner Channel Anchors',
  'Love Line Triad',
];
const DISCLAIMER =
  'For symbolic reflection only. ArcanaPair treats the 22 Major Arcana as cultural numerology prompts — not relationship therapy, medical, legal, or financial advice, and not a prediction of romantic outcomes.';

function presetToDateFields(preset: (typeof LOVE_LINE_PRESETS)[number]): DateFields {
  return {
    name: preset.name,
    day: String(preset.birthDate.day),
    month: String(preset.birthDate.month),
    year: String(preset.birthDate.year),
  };
}

function readingToDateFields(reading: LoveLineReading, label: string): DateFields {
  const [year, month, day] = reading.isoDate.split('-');
  return {
    name: label,
    year,
    month: String(Number(month)),
    day: String(Number(day)),
  };
}

function LoveLineDiagram({ reading }: { reading: LoveLineReading }) {
  const { D, E, C, D2, C2, M, L } = reading.chart.nodes;
  return (
    <div className="ll-diagram-wrap">
      <svg
        className="ll-diagram-svg"
        viewBox="0 0 472 186"
        role="img"
        aria-label={`Personal Love Line channel showing D ${D.value} plus E ${E.value} equals D2 ${D2.value}, C ${C.value} plus E ${E.value} equals C2 ${C2.value}, D2 ${D2.value} plus C2 ${C2.value} equals M ${M.value}, and D2 ${D2.value} plus M ${M.value} equals L ${L.value}`}
      >
        <defs>
          <linearGradient id="ll-triad-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F2D9A2" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#6AC2A8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#E58558" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Source inputs into D2 and M */}
        <line x1="68" y1="44" x2="154" y2="96" stroke="#D9B372" strokeOpacity="0.46" strokeWidth="1.4" />
        <line x1="68" y1="144" x2="154" y2="96" stroke="#D9B372" strokeOpacity="0.46" strokeWidth="1.4" />
        <line x1="400" y1="40" x2="400" y2="68" stroke="#E58558" strokeOpacity="0.58" strokeWidth="1.4" />

        {/* Main Love Line Channel: D2 -> L -> M */}
        <line x1="184" y1="98" x2="370" y2="98" stroke="url(#ll-triad-line)" strokeWidth="2.5" />

        {/* Source nodes: D, E, C2 */}
        <circle cx="50" cy="42" r="21" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.56" strokeWidth="1.3" />
        <text x="50" y="39" textAnchor="middle" fill="#B8B0A0" fontSize="9.5" fontFamily="Source Sans 3, sans-serif">D</text>
        <text x="50" y="52" textAnchor="middle" fill="#F2D9A2" fontSize="12.5" fontWeight="600" fontFamily="Cinzel, serif">{D.value}</text>

        <circle cx="50" cy="146" r="21" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.56" strokeWidth="1.3" />
        <text x="50" y="143" textAnchor="middle" fill="#B8B0A0" fontSize="9.5" fontFamily="Source Sans 3, sans-serif">E</text>
        <text x="50" y="156" textAnchor="middle" fill="#F2D9A2" fontSize="12.5" fontWeight="600" fontFamily="Cinzel, serif">{E.value}</text>

        <circle cx="400" cy="24" r="19" fill="#0C1412" stroke="#E58558" strokeOpacity="0.72" strokeWidth="1.3" />
        <text x="400" y="21" textAnchor="middle" fill="#B8B0A0" fontSize="8.5" fontFamily="Source Sans 3, sans-serif">C2</text>
        <text x="400" y="33" textAnchor="middle" fill="#F4EDE0" fontSize="11.5" fontWeight="600" fontFamily="Cinzel, serif">{C2.value}</text>

        {/* Core Personal Love Line Triad: D2, L, M */}
        <circle cx="158" cy="98" r="31" fill="#171E1A" stroke="#F2D9A2" strokeWidth="2.1" />
        <text x="158" y="92" textAnchor="middle" fill="#D9B372" fontSize="9.2" letterSpacing="0.7" fontFamily="Source Sans 3, sans-serif">D2 ENTRY</text>
        <text x="158" y="110" textAnchor="middle" fill="#F4EDE0" fontSize="19" fontWeight="700" fontFamily="Cinzel, serif">{D2.value}</text>

        <circle cx="279" cy="98" r="31" fill="#0D201B" stroke="#6AC2A8" strokeWidth="2.1" />
        <text x="279" y="92" textAnchor="middle" fill="#6AC2A8" fontSize="9.2" letterSpacing="0.7" fontFamily="Source Sans 3, sans-serif">L HEART</text>
        <text x="279" y="110" textAnchor="middle" fill="#F4EDE0" fontSize="19" fontWeight="700" fontFamily="Cinzel, serif">{L.value}</text>

        <circle cx="400" cy="98" r="31" fill="#1D1513" stroke="#E58558" strokeWidth="2.1" />
        <text x="400" y="92" textAnchor="middle" fill="#E58558" fontSize="9.2" letterSpacing="0.7" fontFamily="Source Sans 3, sans-serif">M HINGE</text>
        <text x="400" y="110" textAnchor="middle" fill="#F4EDE0" fontSize="19" fontWeight="700" fontFamily="Cinzel, serif">{M.value}</text>

        {/* Formula captions */}
        <text x="158" y="156" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({D.value} + {E.value}) = {D2.value}
        </text>
        <text x="279" y="156" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({D2.value} + {M.value}) = {L.value}
        </text>
        <text x="400" y="156" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({D2.value} + {C2.value}) = {M.value}
        </text>
        <text x="400" y="172" textAnchor="middle" fill="#8F8779" fontSize="9.2" fontFamily="Source Sans 3, sans-serif">
          C2 = R({C.value} + {E.value})
        </text>
      </svg>
    </div>
  );
}

export function LoveLinePage({
  onNavigate,
  onInspectNode,
  onOpenCheckout,
}: LoveLinePageProps) {
  const [dateFields, setDateFields] = useState<DateFields>(() => presetToDateFields(DEFAULT_PRESET));
  const [activePresetId, setActivePresetId] = useState<string | null>(DEFAULT_PRESET.id);
  const [reading, setReading] = useState<LoveLineReading>(DEFAULT_READING);
  const [showErrors, setShowErrors] = useState(false);
  const [privacyMasked, setPrivacyMasked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [showSoulMirror, setShowSoulMirror] = useState(false);

  const { access } = useBilling();
  const unlockedPersonal = access.includes('personal');

  const validation = useMemo(() => validateDateFields(dateFields), [dateFields]);
  const readingInstance = useMemo(() => ({}), [reading.isoDate]);
  const offer = useOffer('personal', 'result', readingInstance, validation.valid);

  const inspectableChart = useMemo<MatrixChart>(() => {
    if (!privacyMasked) return reading.chart;
    const { A, B, C } = reading.chart.nodes;
    return {
      ...reading.chart,
      label: 'Masked plate',
      birthDateSummary: maskIsoDateForPrivacy(reading.isoDate),
      nodes: {
        ...reading.chart.nodes,
        A: {
          ...A,
          formula: `Day (masked) -> A = ${A.value}`,
          steps: [],
          note: 'Privacy Mask active: raw birth day and digit-reduction steps are hidden.',
        },
        B: {
          ...B,
          formula: `Month (masked) -> B = ${B.value}`,
          steps: [],
          note: 'Privacy Mask active: raw birth month is hidden.',
        },
        C: {
          ...C,
          formula: `Year (masked) -> C = ${C.value}`,
          steps: [],
          note: 'Privacy Mask active: raw birth year and digit-reduction steps are hidden.',
        },
      },
    };
  }, [privacyMasked, reading]);

  const maskArcana = getArcana(reading.chart.nodes.A.value);
  const coreArcana = getArcana(reading.chart.nodes.E.value);

  function applyDateFields(next: DateFields, presetId: string | null = null, announceSound = false) {
    setDateFields(next);
    setActivePresetId(presetId);
    setCopied(false);
    setCopyStatus('');
    const check = validateDateFields(next);
    if (!check.valid) return;
    setShowErrors(false);
    const nextReading = computeLoveLineReading({
      year: check.year,
      month: check.month,
      day: check.day,
      label: presetId ? next.name : 'Personal plate',
    });
    setReading(nextReading);
    if (announceSound) playPlateReveal();
  }

  function handlePresetSelect(preset: (typeof LOVE_LINE_PRESETS)[number]) {
    playSwitchDetent();
    applyDateFields(presetToDateFields(preset), preset.id, true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const check = validateDateFields(dateFields);
    if (!check.valid) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setReading(
      computeLoveLineReading({
        year: check.year,
        month: check.month,
        day: check.day,
        label: activePresetId ? reading.displayLabel : 'Personal plate',
      })
    );
    playPlateReveal();
  }

  function handleReset() {
    playSwitchDetent();
    applyDateFields(presetToDateFields(DEFAULT_PRESET), DEFAULT_PRESET.id, true);
  }

  function handleTogglePrivacyMask() {
    playSwitchDetent();
    setPrivacyMasked((prev) => !prev);
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(formatLoveLineShareText(reading));
      setCopied(true);
      setCopyStatus('Copied triad numbers and link only. Your birth date was not included.');
    } catch {
      setCopyStatus('Clipboard unavailable. You can copy the triad code above manually.');
    }
  }

  function handleUnlockPersonal(event?: MouseEvent<HTMLButtonElement>) {
    if (event) offer.onClick(event);
    trackEvent('checkout_opened', {
      sku: 'personal',
      source: 'love_line_calculator',
      triad: reading.triadCode,
    });
    onOpenCheckout('personal', `Love Line ${reading.triadCode}`, {
      dateA: readingToDateFields(reading, activePresetId ? reading.displayLabel : 'Personal plate'),
      view: 'personal',
      confirmedA: true,
      confirmedB: false,
    });
  }

  const go = (event: MouseEvent<HTMLAnchorElement>, path: AppRoute | `${AppRoute}#${string}`) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="ap-page-stage ap-calculator-page">
      <div className="ap-editorial-shell ll-page">
        {/* Section 1 — Hero & Privacy Trust Banner */}
        <header className="ll-hero">
          <p className="ll-eyebrow">Rule v1.1 Personal Relationship Channel</p>
          <h1>Destiny Matrix Love Line Calculator</h1>
          <p className="ll-hero-lead">
            Enter one birth date to locate your three personal Love Line numbers (D2, L, and M),
            inspect every digit-to-22 reduction step, mask your date on screen for privacy, and
            explore your relationship reflection prompts locally in your browser.
          </p>
          <ul className="ll-trust-strip" aria-label="Calculator privacy and scope guarantees">
            <li>
              <ShieldCheck size={16} aria-hidden="true" />
              100% Local Browser Calculation
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              Zero Birth Date Upload
            </li>
            <li>
              <Heart size={16} aria-hidden="true" />
              Single Birth Date (Not Couples Synastry)
            </li>
          </ul>
        </header>

        {/* Section 2 — Interactive Calculator Console */}
        <section className="ll-folio" aria-label="Personal Love Line calculator" data-clarity-mask="true">
          <div className="ll-input-col">
            <div className="ll-input-top">
              <p className="ll-input-label">Single birth date (1900 to 2100)</p>
              <button
                type="button"
                className={privacyMasked ? 'll-mask-toggle is-masked' : 'll-mask-toggle'}
                aria-pressed={privacyMasked}
                data-privacy-mask-toggle
                onClick={handleTogglePrivacyMask}
              >
                {privacyMasked ? (
                  <>
                    <EyeOff size={15} aria-hidden="true" />
                    <span>Birth Date Masked</span>
                  </>
                ) : (
                  <>
                    <Eye size={15} aria-hidden="true" />
                    <span>Mask Birth Date</span>
                  </>
                )}
              </button>
            </div>

            {privacyMasked ? (
              <div className="ll-masked-plate" role="status" aria-live="polite" data-masked-date-plate>
                <div className="ll-masked-plate-row">
                  <span className="ll-masked-digits" aria-label="Birth date masked">
                    {'\u2022\u2022 / \u2022\u2022 / \u2022\u2022\u2022\u2022'}
                  </span>
                  <span className="ll-masked-iso tabular">
                    {maskIsoDateForPrivacy(reading.isoDate)}
                  </span>
                </div>
                <p className="ll-masked-note">
                  Privacy Mask active. Your birth day, month, and year are hidden from the input
                  area, result header, and Stage 1 reduction formulas for safe screenshots.
                </p>
                <div className="ll-form-actions">
                  <button
                    type="button"
                    className="ap-btn ap-btn-brass"
                    onClick={handleTogglePrivacyMask}
                  >
                    <Eye size={15} aria-hidden="true" />
                    Unmask to edit date
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="ll-stack" noValidate>
                <SmartDateBar
                  idPrefix="love-line-birth"
                  fields={dateFields}
                  onChange={(next) => applyDateFields(next, null, false)}
                  showErrorsImmediately={showErrors}
                  onCommitComplete={(next) => applyDateFields(next, null, true)}
                />

                <div className="ll-form-actions">
                  <button type="submit" className="ap-btn ap-btn-gold">
                    Calculate Love Line
                  </button>
                  <button type="button" className="ap-btn ap-btn-brass" onClick={handleReset}>
                    <RotateCcw size={15} aria-hidden="true" />
                    Reset sample
                  </button>
                </div>
              </form>
            )}

            <div className="ll-presets">
              <p className="ll-presets-label">One-click example plates</p>
              <div className="ll-preset-list" role="group" aria-label="Example birth dates">
                {LOVE_LINE_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      className={`ll-preset-btn${active ? ' is-active' : ''}`}
                      onClick={() => handlePresetSelect(preset)}
                    >
                      <span className="ll-preset-title tabular">
                        {privacyMasked ? `${preset.name} (masked)` : preset.label}
                      </span>
                      <span className="ll-preset-sub">
                        {privacyMasked ? preset.maskedCaption : preset.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="ll-privacy-note">
              {privacyMasked
                ? 'Privacy Mask is hiding all raw birth date numbers on screen. Every calculation remains strictly local in this browser tab.'
                : 'Paste a full date in YYYY-MM-DD, DD/MM/YYYY, or Month DD, YYYY format into any field. Every step runs locally in this browser tab.'}
            </p>
          </div>

          <div className="ll-output-col">
            <div className="ll-triad-header">
              <div>
                <p className="ll-triad-kicker tabular" data-loveline-result-kicker>
                  {privacyMasked
                    ? 'Masked birth date (local only)'
                    : activePresetId
                      ? `Example: ${reading.displayLabel}`
                      : 'Live personal result'}
                </p>
                <h2>Love Line Triad (D2-L-M)</h2>
              </div>
              <span className="ll-triad-badge tabular" aria-live="polite" data-loveline-triad>
                {reading.triadCode}
              </span>
            </div>

            <LoveLineDiagram reading={reading} />

            <div className="ll-quick-nodes" role="group" aria-label="Inspect Love Line node math">
              {reading.cards.map((card) => (
                <button
                  key={card.nodeId}
                  type="button"
                  className="ll-diagram-node-btn tabular"
                  onClick={() => onInspectNode(inspectableChart, card.nodeId)}
                >
                  <span>
                    {card.nodeId} = {card.node.value}
                  </span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className="ll-output-actions">
              <button
                type="button"
                className="ap-btn ap-btn-brass"
                onClick={() => onInspectNode(inspectableChart, 'L')}
              >
                <Compass size={16} aria-hidden="true" />
                Inspect math in drawer
              </button>
              <button type="button" className="ap-btn ap-btn-brass" onClick={handleCopySummary}>
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                Copy Triad Summary (No Birth Date)
              </button>
            </div>
            <p className="ll-copy-status" role="status">
              {copyStatus}
            </p>
          </div>
        </section>

        {/* Section 3 — Personal Love Line vs Couples Compatibility Disambiguation Panel */}
        <section className="ll-disambig-panel" aria-labelledby="ll-disambig-heading">
          <div className="ll-section-head">
            <h2 id="ll-disambig-heading">
              Personal Love Line vs. Couples Compatibility — What is the difference?
            </h2>
            <p>
              Many calculators blur personal relationship tendencies with two-person synastry. Use
              this page when you have one birth date, and switch to Couples Compatibility when you
              want to merge two charts together.
            </p>
          </div>

          <div className="ll-disambig-grid">
            <article className="ll-disambig-card is-personal">
              <span className="ll-disambig-pill">
                <Heart size={13} aria-hidden="true" />
                This Page — 1 Birth Date
              </span>
              <h3>Personal Love Line (D2-L-M)</h3>
              <ul className="ll-disambig-list">
                <li>Calculated solely from your own birth date — no partner birthday needed.</li>
                <li>
                  Maps your Relationship Entry (<strong>D2</strong>), Partnership Heart (
                  <strong>L</strong>), and Love &amp; Money Balance Hinge (<strong>M</strong>).
                </li>
                <li>
                  Best for self-reflection on attachment patterns, emotional pacing, and personal
                  boundaries before or during a relationship.
                </li>
              </ul>
            </article>

            <article className="ll-disambig-card is-couples">
              <span className="ll-disambig-pill">
                <Users size={13} aria-hidden="true" />
                Couples Atelier — 2 Birth Dates
              </span>
              <h3>Couples Compatibility Matrix</h3>
              <ul className="ll-disambig-list">
                <li>
                  Merges the four outer vertices of two separate charts into one shared partner
                  octagon under Rule v1.1.
                </li>
                <li>
                  Focuses on two-person chemistry, verbatim conflict repair scripts, and 16 couple
                  conversation cards.
                </li>
                <li>
                  Don&apos;t have the other person&apos;s date handy? Send a privacy-first
                  wax-sealed invite link that shares only 4 derived vertices.
                </li>
              </ul>
              <div className="ll-disambig-footer">
                <a
                  className="ap-btn ap-btn-brass"
                  href="/compatibility"
                  onClick={(event) => go(event, '/compatibility')}
                >
                  Compare Two Birth Dates on Couples Compatibility
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </section>

        {/* Section 4 — Three Foil Arcana Role Cards (D2 / L / M) */}
        <section className="ll-section" aria-labelledby="ll-roles-heading">
          <div className="ll-section-head">
            <h2 id="ll-roles-heading">Your three Personal Love Line nodes</h2>
            <p>
              Read left to right along your personal relationship channel: Relationship Entry (D2),
              Partnership Heart (L), and Love &amp; Money Hinge (M). Your full octagon records this
              triad as <strong className="tabular">D2-L-M ({reading.triadCode})</strong>.
            </p>
          </div>

          <div className="ll-nodes-grid">
            {reading.cards.map((card) => (
              <article key={card.nodeId} className={`ll-role-card is-${card.role}`}>
                <div className="ll-role-top">
                  <div className="ll-card-art-frame" aria-hidden="true">
                    <ArcanaCardArt number={card.arcana.number} finish={card.finish} />
                  </div>
                  <div className="ll-role-heading">
                    <span className="ll-role-tag">
                      {card.shortRole} ({card.nodeId})
                    </span>
                    <h3>
                      {card.arcana.roman} {card.arcana.title}
                    </h3>
                    <span className="ll-role-formula tabular">
                      {card.derivedFrom} = {card.node.value}
                    </span>
                  </div>
                </div>

                <p className="ll-role-summary">{card.roleSummary}</p>

                <dl className="ll-role-dl">
                  <div>
                    <dt>
                      {card.role === 'entry'
                        ? 'Attachment & entry cue'
                        : card.role === 'heart'
                          ? 'What fosters closeness'
                          : 'Relationship & boundary theme'}
                    </dt>
                    <dd>{card.warmthCue}</dd>
                  </div>
                  {card.balanceCue && (
                    <div>
                      <dt>
                        {card.role === 'heart' ? 'Healthy rhythm' : 'Shared resource & money link'}
                      </dt>
                      <dd>{card.balanceCue}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Common friction loop</dt>
                    <dd>{card.frictionCue}</dd>
                  </div>
                  <div>
                    <dt>Weekly reflection step</dt>
                    <dd>{card.practiceCue}</dd>
                  </div>
                </dl>

                <div className="ll-role-footer">
                  <button
                    type="button"
                    className="ll-text-btn"
                    onClick={() => onInspectNode(inspectableChart, card.nodeId)}
                  >
                    Inspect formula
                  </button>
                  <a
                    className="ap-chart-link"
                    href={`/arcana/${card.arcana.number}`}
                    onClick={(event) => go(event, `/arcana/${card.arcana.number}`)}
                  >
                    Read Arcana {card.arcana.number}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 5 — 9-Step Rule v1.1 Reduction Ledger + 39-Node Cross-Check */}
        <section className="ll-section" aria-labelledby="ll-math-heading">
          <div className="ll-section-head">
            <h2 id="ll-math-heading">9-step transparent Rule v1.1 reduction ledger</h2>
            <p>
              Every number above 22 is reduced by summing its decimal digits until it sits within 1
              through 22. Numbers from 1 to 22 stay unchanged.{' '}
              {privacyMasked
                ? 'Privacy Mask is currently hiding raw day, month, and year digits in Stage 1.'
                : 'Turn on Mask Birth Date above if you want to hide raw Stage 1 birth digits before taking a screenshot.'}
            </p>
          </div>

          <div className="ll-ledger-grid">
            {DERIVATION_STAGES.map((stage) => {
              const stageSteps = reading.derivationSteps.filter((step) => step.stage === stage);
              return (
                <div key={stage} className="ll-stage-card">
                  <h3 className="ll-stage-title">{stage}</h3>
                  <ol className="ll-step-list">
                    {stageSteps.map((step) => {
                      const maskThisRow = privacyMasked && step.isBirthDateDerived;
                      return (
                        <li
                          key={step.id}
                          className={[
                            'll-step-item',
                            step.isLoveLineNode ? 'is-love-node' : '',
                            maskThisRow ? 'is-masked-row' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <div className="ll-step-row">
                            <span className="ll-step-code tabular">
                              {step.id} = {step.value} ({step.roman})
                            </span>
                            <span className="ll-step-badge">{step.arcanaTitle}</span>
                          </div>
                          <span className="ll-step-formula tabular">
                            {maskThisRow ? step.maskedFormula : step.formula}
                          </span>
                          {maskThisRow ? (
                            <span className="ll-step-trace">
                              Source digits hidden while Privacy Mask is active
                            </span>
                          ) : (
                            step.steps.length > 0 && (
                              <span className="ll-step-trace tabular">
                                Digit reduction:{' '}
                                {step.steps
                                  .map((s) => `${s.from} -> ${s.expression} = ${s.to}`)
                                  .join(', ')}
                              </span>
                            )
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })}
          </div>

          <aside className="ll-crosscheck" aria-label="Full 39-node Destiny Matrix cross-check">
            <div>
              <p className="ll-triad-kicker">
                {reading.crossCheck.matchesFullMatrix
                  ? 'Verified against full 39-node matrix (Rule v1.1)'
                  : 'Cross-check pending'}
              </p>
              <ul className="ll-crosscheck-metrics tabular">
                <li>
                  <span>Love Line (D2-L-M)</span>
                  <strong>{reading.crossCheck.triadCode}</strong>
                </li>
                <li>
                  <span>Core Center (E)</span>
                  <strong>{reading.crossCheck.coreCenter}</strong>
                </li>
                <li>
                  <span>Karmic Root (D)</span>
                  <strong>{reading.crossCheck.karmicRoot}</strong>
                </li>
                <li>
                  <span>Karmic Tail (shares D2)</span>
                  <strong>{reading.crossCheck.karmicTailKey}</strong>
                  <a
                    className="ll-crosscheck-link"
                    href="/karmic-tail"
                    onClick={(event) => go(event, '/karmic-tail')}
                  >
                    Karmic Tail Calculator
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <span>Money Line (shares M)</span>
                  <strong>{reading.crossCheck.moneyLineCode}</strong>
                  <a
                    className="ll-crosscheck-link"
                    href="/destiny-matrix-money-line-calculator/"
                    onClick={(event) => go(event, '/destiny-matrix-money-line-calculator/')}
                  >
                    Money Line Calculator
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
            <a
              className="ap-btn ap-btn-gold"
              href="/"
              onClick={(event) => go(event, '/')}
            >
              Verify in full 39-node chart
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </aside>
        </section>

        {/* Section 6 — $9.99 Personal Folio Conversion Bridge */}
        <section className="ll-section" aria-labelledby="ll-conversion-heading">
          <div className="ll-bridge-grid">
            <article className="ll-bridge-card">
              <p className="ll-triad-kicker">From 3 Isolated Nodes to Full Chart Synthesis</p>
              <h2 id="ll-conversion-heading">
                Connect your Love Line ({reading.triadCode}) to the rest of your matrix
              </h2>
              <p>
                This free calculator shows your three personal Love Line nodes on their own. The{' '}
                <strong>Personal Folio ({SKU_CATALOG.personal.formattedPrice})</strong> cross-synthesizes
                your entire 39-node chart into a 12-chapter printable A4 monograph so you can see
                how your romantic habits interact with your temperament, karmic patterns, and work
                cadence.
              </p>

              <ul className="ll-chapter-list">
                <li>
                  <strong>
                    Outer Mask (A = {reading.chart.nodes.A.value} {maskArcana.title}) vs. Private
                    Core (E = {reading.chart.nodes.E.value} {coreArcana.title})
                  </strong>
                  <span>
                    Why first impressions can diverge from what actually creates calm and safety
                    once trust deepens.
                  </span>
                </li>
                <li>
                  <strong>
                    Shared D2 Anchor — Karmic Tail ({reading.crossCheck.karmicTailKey}) 5-Step Reset
                  </strong>
                  <span>
                    Links your Relationship Entry ({reading.chart.nodes.D2.value}) directly to your
                    full Karmic Tail pattern reset.
                  </span>
                </li>
                <li>
                  <strong>
                    Shared M Hinge — Money Line ({reading.crossCheck.moneyLineCode}) Boundary Map
                  </strong>
                  <span>
                    Traces how your Balance Hinge ({reading.chart.nodes.M.value}) influences both
                    emotional reciprocity and material steadiness.
                  </span>
                </li>
                <li>
                  <strong>2026 &amp; 2027 Personal Year Pacing + 21-Day Reflection Workbook</strong>
                  <span>
                    Seasonal reflection prompts and an instant browser Print-to-PDF monograph you
                    can keep forever.
                  </span>
                </li>
              </ul>

              <div className="ll-bridge-actions">
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  aria-expanded={showSoulMirror}
                  onClick={() => {
                    playSwitchDetent();
                    setShowSoulMirror((prev) => !prev);
                  }}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  {showSoulMirror
                    ? 'Hide Solo Soul-Mirror Preview'
                    : 'Preview Solo Soul-Mirror (Romantic Lens)'}
                </button>
              </div>
            </article>

            <article className="ll-bridge-card is-pricing" aria-label="One-time monograph pricing">
              <p className="ll-triad-kicker">Transparent One-Time Editions</p>
              <h2>Unlock your complete Personal Folio</h2>
              <p>
                Pay once with zero subscriptions and zero hidden renewals. Inspect an unedited
                sample monograph first before deciding.
              </p>

              <ul className="ll-price-list">
                <li className="is-featured">
                  <span>Personal Folio (1 chart — 12 chapters + A4 PDF)</span>
                  <strong className="tabular">{SKU_CATALOG.personal.formattedPrice}</strong>
                </li>
                <li>
                  <span>Couples Edition (2 charts + merged synastry)</span>
                  <strong className="tabular">{SKU_CATALOG.couples.formattedPrice}</strong>
                </li>
                <li>
                  <span>Family &amp; Circle Pass (up to 5 charts)</span>
                  <strong className="tabular">{SKU_CATALOG.family.formattedPrice}</strong>
                </li>
              </ul>

              <div className="ll-bridge-actions">
                <button
                  ref={offer.ref}
                  type="button"
                  className="ap-btn ap-btn-gold"
                  data-unlock-personal-cta
                  onClick={(event) => handleUnlockPersonal(event)}
                >
                  Unlock Personal Folio ({SKU_CATALOG.personal.formattedPrice})
                </button>
                <a
                  className="ap-btn ap-btn-brass"
                  href="/sample-report"
                  onClick={(event) => go(event, '/sample-report')}
                >
                  <BookOpen size={15} aria-hidden="true" />
                  Preview Sample Report
                </a>
              </div>

              <ul className="ll-guarantee-list" aria-label="Purchase guarantees">
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>One-time purchase, never auto-renews</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>7-day no-hassle refund</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Instant browser A4 PDF</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>100% browser-local birth date privacy</span>
                </li>
              </ul>

              <p className="ll-bridge-footnote">
                For symbolic reflection only. Read our{' '}
                <a
                  className="ap-chart-link"
                  href="/legal#refunds"
                  onClick={(event) => go(event, '/legal#refunds')}
                >
                  7-day refund policy
                </a>
                .
              </p>
            </article>
          </div>

          {showSoulMirror && (
            <Suspense
              fallback={
                <div className="ap-lazy-skeleton" style={{ minHeight: '220px' }} aria-busy="true">
                  <span>Loading Solo Soul-Mirror preview...</span>
                </div>
              }
            >
              <PersonalSoulMirrorCard
                chart={inspectableChart}
                targetYear={2027}
                readingReady={validation.valid}
                unlockedPersonal={unlockedPersonal}
                onUnlockPersonal={() => handleUnlockPersonal()}
                onOpenSample={() => onNavigate('/sample-report')}
              />
            </Suspense>
          )}
        </section>

        {/* Section 7 — 5 Visible FAQs + Related Tools + Compliance Disclaimer */}
        <section className="ll-section" aria-labelledby="ll-faq-heading">
          <div className="ll-section-head">
            <h2 id="ll-faq-heading">Personal Love Line frequently asked questions</h2>
            <p>
              Plain answers on Rule v1.1 calculation steps, privacy masking, and how the personal
              Love Line differs from Couples Compatibility.
            </p>
          </div>

          <div className="ll-faq-list">
            {LOVE_LINE_FAQ.map(({ q, a }) => (
              <details key={q} className="ll-faq-item">
                <summary>
                  <span>{q}</span>
                  <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>

          <ul className="ll-related-links" aria-label="Related ArcanaPair tools">
            <li>
              <a className="ap-filter-pill" href="/" onClick={(e) => go(e, '/')}>
                Full Destiny Matrix
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/compatibility" onClick={(e) => go(e, '/compatibility')}>
                Couples Compatibility
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/destiny-matrix-money-line-calculator/"
                onClick={(e) => go(e, '/destiny-matrix-money-line-calculator/')}
              >
                Money Line Calculator (Shared Hinge M)
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/karmic-tail" onClick={(e) => go(e, '/karmic-tail')}>
                Karmic Tail Calculator (Shared Anchor D2)
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/child-matrix" onClick={(e) => go(e, '/child-matrix')}>
                Child Matrix
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/2027-forecast/" onClick={(e) => go(e, '/2027-forecast/')}>
                2027 Personal Year
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/arcana" onClick={(e) => go(e, '/arcana')}>
                22 Major Arcana
              </a>
            </li>
            <li>
              <a className="ap-filter-pill" href="/methodology" onClick={(e) => go(e, '/methodology')}>
                Rule v1.1 Methodology
              </a>
            </li>
          </ul>

          <p className="ll-disclaimer">{DISCLAIMER}</p>
        </section>
      </div>
    </div>
  );
}
