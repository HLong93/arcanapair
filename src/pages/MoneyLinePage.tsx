import { useState, type FormEvent, type KeyboardEvent } from 'react';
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
  Eye,
  EyeOff,
  FileText,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { SmartDateBar } from '../components/SmartDateBar';
import type { AppRoute } from '../components/Header';
import { SKU_CATALOG } from '../lib/checkout';
import { validateDateFields, type DateFields } from '../lib/dateFields';
import type { OpenEdition } from '../lib/folio';
import { formatBirthDateIso } from '../lib/matrix';
import {
  MONEY_LINE_FAQ,
  MONEY_LINE_PRESETS,
  computeMoneyLineReading,
  decodeMoneyLineInput,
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
  'Cultural numerology and self-reflection tool for entertainment only. Not financial, legal, career, or medical advice.';

function isoToDateFields(iso: string, label: string): DateFields {
  const [year, month, day] = iso.split('-');
  return {
    name: label,
    year: year ?? '',
    month: String(Number(month ?? '1')),
    day: String(Number(day ?? '1')),
  };
}

function MoneyLineDiagram({
  reading,
  onInspectNode,
}: {
  reading: MoneyLineReading;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
}) {
  const { C, E, C2, D2, M, K } = reading.chart.nodes;

  function handleNodeKeyDown(event: KeyboardEvent<SVGGElement>, nodeId: NodeId) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onInspectNode(reading.chart, nodeId);
    }
  }

  return (
    <div className="ml-diagram-wrap">
      <svg
        className="ml-diagram-svg"
        viewBox="0 0 480 218"
        role="img"
        aria-label={`Interactive Money Channel diagram showing C2 ${C2.value} and M ${M.value} converging into Wealth Amplifier K ${K.value}, anchored by Core Center E ${E.value}`}
      >
        <defs>
          <linearGradient id="ml-entry-to-k" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F2D9A2" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#6AC2A8" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="ml-hinge-to-k" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#E58558" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#6AC2A8" stopOpacity="0.95" />
          </linearGradient>
          <marker
            id="ml-arrow-gold"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#6AC2A8" />
          </marker>
        </defs>

        {/* Source anchor feeds */}
        <line x1="56" y1="62" x2="104" y2="112" stroke="#D9B372" strokeOpacity="0.45" strokeWidth="1.4" />
        <line x1="216" y1="44" x2="128" y2="104" stroke="#D9B372" strokeOpacity="0.42" strokeWidth="1.3" strokeDasharray="3 3" />
        <line x1="424" y1="62" x2="376" y2="112" stroke="#E58558" strokeOpacity="0.52" strokeWidth="1.4" />
        <path
          d="M 136 146 Q 240 182 344 146"
          fill="none"
          stroke="#D9B372"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Core E vs Money K vertical tension line */}
        <line
          x1="240"
          y1="62"
          x2="240"
          y2="92"
          stroke="#E58558"
          strokeOpacity="0.72"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />

        {/* Main Money Channel Converging Arrows: C2 -> K <- M */}
        <line
          x1="146"
          y1="128"
          x2="198"
          y2="128"
          stroke="url(#ml-entry-to-k)"
          strokeWidth="2.6"
          markerEnd="url(#ml-arrow-gold)"
        />
        <line
          x1="334"
          y1="128"
          x2="282"
          y2="128"
          stroke="url(#ml-hinge-to-k)"
          strokeWidth="2.6"
          markerEnd="url(#ml-arrow-gold)"
        />

        {/* Source Vertex C */}
        <g
          className="ml-svg-node"
          role="button"
          tabIndex={0}
          aria-label={`Inspect Material Vertex C = ${C.value}`}
          onClick={() => onInspectNode(reading.chart, 'C')}
          onKeyDown={(event) => handleNodeKeyDown(event, 'C')}
        >
          <circle cx="46" cy="48" r="20" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.55" strokeWidth="1.3" />
          <text x="46" y="45" textAnchor="middle" fill="#B8B0A0" fontSize="9" fontFamily="Source Sans 3, sans-serif">
            C
          </text>
          <text x="46" y="57" textAnchor="middle" fill="#F2D9A2" fontSize="12" fontWeight="600" fontFamily="Cinzel, serif">
            {C.value}
          </text>
        </g>

        {/* Core Center E */}
        <g
          className="ml-svg-node"
          role="button"
          tabIndex={0}
          aria-label={`Inspect Core Center E = ${E.value}`}
          onClick={() => onInspectNode(reading.chart, 'E')}
          onKeyDown={(event) => handleNodeKeyDown(event, 'E')}
        >
          <circle cx="240" cy="36" r="24" fill="#131B18" stroke="#F2D9A2" strokeOpacity="0.88" strokeWidth="1.6" />
          <text x="240" y="31" textAnchor="middle" fill="#D9B372" fontSize="8.5" letterSpacing="0.7" fontFamily="Source Sans 3, sans-serif">
            CORE E
          </text>
          <text x="240" y="45" textAnchor="middle" fill="#F4EDE0" fontSize="14.5" fontWeight="700" fontFamily="Cinzel, serif">
            {E.value}
          </text>
        </g>

        {/* Source Anchor D2 */}
        <g
          className="ml-svg-node"
          role="button"
          tabIndex={0}
          aria-label={`Inspect Karmic Anchor D2 = ${D2.value}`}
          onClick={() => onInspectNode(reading.chart, 'D2')}
          onKeyDown={(event) => handleNodeKeyDown(event, 'D2')}
        >
          <circle cx="434" cy="48" r="20" fill="#0C1412" stroke="#E58558" strokeOpacity="0.68" strokeWidth="1.3" />
          <text x="434" y="45" textAnchor="middle" fill="#B8B0A0" fontSize="9" fontFamily="Source Sans 3, sans-serif">
            D2
          </text>
          <text x="434" y="57" textAnchor="middle" fill="#F4EDE0" fontSize="12" fontWeight="600" fontFamily="Cinzel, serif">
            {D2.value}
          </text>
        </g>

        {/* C2 Entry Gate (Left) */}
        <g
          className="ml-svg-node"
          role="button"
          tabIndex={0}
          aria-label={`Inspect Money Entry Gate C2 = ${C2.value}`}
          onClick={() => onInspectNode(reading.chart, 'C2')}
          onKeyDown={(event) => handleNodeKeyDown(event, 'C2')}
        >
          <circle cx="114" cy="128" r="32" fill="#171E1A" stroke="#F2D9A2" strokeWidth="2.1" />
          <text x="114" y="121" textAnchor="middle" fill="#D9B372" fontSize="9" letterSpacing="0.8" fontFamily="Source Sans 3, sans-serif">
            C2 ENTRY
          </text>
          <text x="114" y="140" textAnchor="middle" fill="#F4EDE0" fontSize="20" fontWeight="700" fontFamily="Cinzel, serif">
            {C2.value}
          </text>
        </g>

        {/* K Wealth Amplifier (Center Target: C2 -> K <- M) */}
        <g
          className="ml-svg-node"
          role="button"
          tabIndex={0}
          aria-label={`Inspect Wealth Amplifier K = ${K.value}`}
          onClick={() => onInspectNode(reading.chart, 'K')}
          onKeyDown={(event) => handleNodeKeyDown(event, 'K')}
        >
          <circle cx="240" cy="128" r="37" fill="#0D221C" stroke="#6AC2A8" strokeWidth="2.5" />
          <circle cx="240" cy="128" r="42" fill="none" stroke="#6AC2A8" strokeOpacity="0.28" strokeWidth="1" />
          <text x="240" y="119" textAnchor="middle" fill="#6AC2A8" fontSize="9.5" letterSpacing="0.9" fontFamily="Source Sans 3, sans-serif">
            K AXIS
          </text>
          <text x="240" y="141" textAnchor="middle" fill="#F4EDE0" fontSize="22" fontWeight="700" fontFamily="Cinzel, serif">
            {K.value}
          </text>
        </g>

        {/* M Balance Hinge (Right) */}
        <g
          className="ml-svg-node"
          role="button"
          tabIndex={0}
          aria-label={`Inspect Love and Money Balance Hinge M = ${M.value}`}
          onClick={() => onInspectNode(reading.chart, 'M')}
          onKeyDown={(event) => handleNodeKeyDown(event, 'M')}
        >
          <circle cx="366" cy="128" r="32" fill="#1D1614" stroke="#E58558" strokeWidth="2.1" />
          <text x="366" y="121" textAnchor="middle" fill="#E58558" fontSize="9" letterSpacing="0.8" fontFamily="Source Sans 3, sans-serif">
            M HINGE
          </text>
          <text x="366" y="140" textAnchor="middle" fill="#F4EDE0" fontSize="20" fontWeight="700" fontFamily="Cinzel, serif">
            {M.value}
          </text>
        </g>

        {/* Formula captions */}
        <text x="114" y="192" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({C.value} + {E.value}) = {C2.value}
        </text>
        <text x="240" y="192" textAnchor="middle" fill="#6AC2A8" fontSize="10.5" fontWeight="600" fontFamily="Source Sans 3, sans-serif">
          C2 ({C2.value}) + M ({M.value}) = K ({K.value})
        </text>
        <text x="366" y="192" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Source Sans 3, sans-serif">
          R({D2.value} + {C2.value}) = {M.value}
        </text>
      </svg>
      <p className="ml-diagram-hint">
        Click any node in the channel (C2, K, M, or Core E) to open its full Rule v1.1 proof drawer.
      </p>
    </div>
  );
}

export function MoneyLinePage({
  onNavigate,
  onInspectNode,
  onOpenCheckout,
}: MoneyLinePageProps) {
  const [dateInput, setDateInput] = useState(DEFAULT_PRESET.iso);
  const [dateFields, setDateFields] = useState<DateFields>(() =>
    isoToDateFields(DEFAULT_PRESET.iso, DEFAULT_PRESET.birthDate.label ?? '')
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(DEFAULT_PRESET.id);
  const [reading, setReading] = useState<MoneyLineReading>(DEFAULT_READING);
  const [error, setError] = useState('');
  const [privacyMask, setPrivacyMask] = useState(false);
  const [polarityView, setPolarityView] = useState<'both' | 'minus' | 'plus'>('both');
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');

  function applyIso(iso: string, label?: string, presetId: string | null = null) {
    setDateInput(iso);
    setDateFields(isoToDateFields(iso, label ?? ''));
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

  function handleSmartFieldsChange(nextFields: DateFields) {
    setDateFields(nextFields);
    setActivePresetId(null);
    setCopied(false);
    setCopyStatus('');

    const checked = validateDateFields(nextFields);
    if (!checked.valid) {
      if (!checked.isIncomplete) {
        setError(checked.error);
      } else {
        setError('');
      }
      return;
    }
    const iso = formatBirthDateIso({
      year: checked.year,
      month: checked.month,
      day: checked.day,
    });
    setDateInput(iso);
    const result = decodeMoneyLineIso(iso, 'Personal plate');
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setReading(result.reading);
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
    const result = decodeMoneyLineInput(nextValue, 'Personal plate');
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDateFields(isoToDateFields(result.reading.isoDate, 'Personal plate'));
    setError('');
    setReading(result.reading);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = validateDateFields(dateFields);
    if (checked.valid) {
      const iso = formatBirthDateIso({
        year: checked.year,
        month: checked.month,
        day: checked.day,
      });
      const result = decodeMoneyLineIso(
        iso,
        activePresetId ? reading.displayLabel : 'Personal plate'
      );
      if (result.ok) {
        setDateInput(iso);
        setError('');
        setReading(result.reading);
        playPlateReveal();
        return;
      }
    }
    const fallback = decodeMoneyLineInput(
      dateInput,
      activePresetId ? reading.displayLabel : 'Personal plate'
    );
    if (!fallback.ok) {
      setError(fallback.error);
      return;
    }
    setError('');
    setReading(fallback.reading);
    playPlateReveal();
  }

  function handleReset() {
    playSwitchDetent();
    setPrivacyMask(false);
    applyIso(DEFAULT_PRESET.iso, DEFAULT_PRESET.birthDate.label, DEFAULT_PRESET.id);
  }

  function handleTogglePrivacyMask() {
    playSwitchDetent();
    setPrivacyMask((prev) => !prev);
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(formatMoneyLineShareText(reading));
      setCopied(true);
      setCopyStatus('Copied zero-PII triad & Core x Money tension summary. Birth date excluded.');
    } catch {
      setCopyStatus('Clipboard unavailable. You can copy the triad code above manually.');
    }
  }

  function handleUnlockPersonal() {
    onOpenCheckout('personal', `Personal Folio (Money Line ${reading.triadCode})`, {
      dateA: isoToDateFields(reading.isoDate, privacyMask ? 'Private chart' : reading.displayLabel),
      view: 'personal',
      confirmedA: true,
      confirmedB: false,
    });
  }

  const { contradiction, personalFolioPreview } = reading;

  return (
    <div
      className="ap-page-stage ap-calculator-page"
      data-privacy-masked={privacyMask ? 'true' : 'false'}
    >
      <div className="ap-editorial-shell ml-page">
        <header className="ml-hero">
          <p className="ml-eyebrow">Rule v1.1 Career &amp; Wealth Channel</p>
          <h1>Destiny Matrix Money Line Calculator</h1>
          <p className="ml-hero-lead">
            Decode your three Money Channel nodes (C2, K, and M), uncover hidden Core vs. Money
            contradictions (In the Minus to In the Plus), and inspect every Rule v1.1 reduction
            step locally in your browser.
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
          <nav className="no-print" aria-label="Available languages" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.75rem', fontSize: '0.88rem' }}>
            <a href="/es/linea-del-dinero/" lang="es" hrefLang="es" style={{ color: 'var(--gold-bright)' }}>
              Español (Línea del Dinero)
            </a>
            <span aria-hidden="true">/</span>
            <a href="/pt/linha-do-dinheiro/" lang="pt-BR" hrefLang="pt-BR" style={{ color: 'var(--gold-bright)' }}>
              Português (Linha do Dinheiro)
            </a>
          </nav>
        </header>

        <section className="ml-folio" aria-label="Money Line calculator">
          <div className="ml-input-col">
            <div className="ml-privacy-bar">
              <span className="ml-privacy-bar-label">
                <Lock size={14} aria-hidden="true" />
                Zero-PII Local Instrument
              </span>
              <button
                type="button"
                className={`ml-mask-toggle${privacyMask ? ' is-active' : ''}`}
                aria-pressed={privacyMask}
                onClick={handleTogglePrivacyMask}
              >
                {privacyMask ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                <span>{privacyMask ? 'Privacy Mask: ON' : 'Privacy Mask'}</span>
              </button>
            </div>

            {privacyMask ? (
              <div className="ml-masked-box" role="status" aria-live="polite">
                <p className="ml-masked-code tabular">•••• / •• / ••••</p>
                <p className="ml-masked-copy">
                  Privacy Mask is active. Your birth date, year digits, and raw sample dates are
                  hidden across the visible page and share text while your Arcana reading stays
                  live.
                </p>
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  onClick={handleTogglePrivacyMask}
                >
                  <Eye size={15} aria-hidden="true" />
                  Reveal birth date to edit
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="ml-stack" noValidate>
                <div>
                  <span className="ml-input-label">
                    Forgiving birth date input (type DD / Month / YYYY or paste any date)
                  </span>
                  <SmartDateBar
                    idPrefix="money-line-smart"
                    fields={dateFields}
                    onChange={handleSmartFieldsChange}
                    error={error || null}
                    onCommitComplete={() => playPlateReveal()}
                  />
                </div>

                <div className="ml-native-picker-row">
                  <label className="ml-native-picker-label" htmlFor="money-line-date">
                    Or pick from calendar (1900 to 2100)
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
            )}

            <div className="ml-presets">
              <p className="ml-presets-label">One-click example plates</p>
              <div className="ml-preset-list" role="group" aria-label="Example birth dates">
                {MONEY_LINE_PRESETS.map((preset, index) => {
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
                      <span className="ml-preset-title tabular">
                        {privacyMask ? `Masked Example Plate #${index + 1}` : preset.label}
                      </span>
                      <span className="ml-preset-sub">
                        {privacyMask ? 'Date hidden while Privacy Mask is active' : preset.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p id="money-line-privacy" className="ml-privacy-note">
              Your date stays strictly inside this browser tab. Toggle Privacy Mask before taking a
              screenshot or sharing your screen.
            </p>
          </div>

          <div className="ml-output-col">
            <div className="ml-triad-header">
              <div>
                <p className="ml-triad-kicker tabular">
                  {privacyMask
                    ? 'Private masked plate'
                    : activePresetId
                      ? `Example: ${reading.displayLabel}`
                      : 'Live chart result'}
                </p>
                <h2>Money Channel (C2 → K ← M)</h2>
              </div>
              <span className="ml-triad-badge tabular" aria-live="polite" title="Full-chart triad order M-K-C2">
                {reading.triadCode}
              </span>
            </div>

            <MoneyLineDiagram reading={reading} onInspectNode={onInspectNode} />

            <div className="ml-quick-nodes" role="group" aria-label="Inspect Money Line node math">
              {reading.cards.map((card) => (
                <div key={card.nodeId} className="ml-quick-node-pill">
                  <button
                    type="button"
                    className="ml-diagram-node-btn tabular"
                    onClick={() => onInspectNode(reading.chart, card.nodeId)}
                  >
                    <span>
                      {card.nodeId} = {card.node.value} ({card.arcana.roman})
                    </span>
                  </button>
                  <a
                    className="ml-diagram-arcana-link"
                    href={`/arcana/${card.arcana.number}`}
                    aria-label={`Read full guide for Arcana ${card.arcana.number} ${card.arcana.title}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(`/arcana/${card.arcana.number}`);
                    }}
                  >
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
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
                Copy zero-PII summary
              </button>
            </div>
            <p className="ml-copy-status" role="status">
              {copyStatus}
            </p>
          </div>
        </section>

        {/* Core x Money Contradiction & Polarity Shift Decoder */}
        <section
          className="ml-section ml-contradiction-section"
          aria-labelledby="ml-contradiction-heading"
        >
          <div className="ml-section-head">
            <p className="ml-eyebrow">Beyond Isolated Single-Number Templates</p>
            <h2 id="ml-contradiction-heading">
              Core (E) vs. Money Axis (K) Contradiction Decoder
            </h2>
            <p>
              Most calculators translate each Arcana in isolation and hand out copy-paste hustle
              advice. Below is how your private Core Center (<strong>E = {contradiction.coreArcana.number}</strong>)
              actually interacts with your Wealth Amplifier (<strong>K = {contradiction.moneyAxisArcana.number}</strong>)
              — and how to shift from burnout (In the Minus) into natural leverage (In the Plus).
            </p>
          </div>

          <div className="ml-contradiction-shell">
            <div className="ml-polarity-header">
              <div className="ml-axis-chip">
                <span className="ml-axis-chip-kicker">Core Center (E)</span>
                <strong className="tabular">
                  {contradiction.coreArcana.number} {contradiction.coreArcana.title}
                </strong>
                <span className="ml-axis-chip-quad">
                  {contradiction.coreQuadrantMeta.shortLabel} — {contradiction.coreQuadrantMeta.title}
                </span>
              </div>

              <div className={`ml-tension-pill${contradiction.hasTension ? ' is-tension' : ' is-aligned'}`}>
                <Zap size={14} aria-hidden="true" />
                <span>{contradiction.tensionBadge}</span>
              </div>

              <div className="ml-axis-chip is-money">
                <span className="ml-axis-chip-kicker">Wealth Amplifier (K)</span>
                <strong className="tabular">
                  {contradiction.moneyAxisArcana.number} {contradiction.moneyAxisArcana.title}
                </strong>
                <span className="ml-axis-chip-quad">
                  {contradiction.moneyQuadrantMeta.shortLabel} — {contradiction.moneyQuadrantMeta.title}
                </span>
              </div>
            </div>

            <div className="ml-contradiction-title-row">
              <h3>{contradiction.headline}</h3>
              <div className="ml-polarity-toggle" role="group" aria-label="Filter polarity view">
                <button
                  type="button"
                  aria-pressed={polarityView === 'both'}
                  className={polarityView === 'both' ? 'ml-pol-btn is-active' : 'ml-pol-btn'}
                  onClick={() => {
                    playSwitchDetent();
                    setPolarityView('both');
                  }}
                >
                  Side by side
                </button>
                <button
                  type="button"
                  aria-pressed={polarityView === 'minus'}
                  className={polarityView === 'minus' ? 'ml-pol-btn is-active is-minus' : 'ml-pol-btn'}
                  onClick={() => {
                    playSwitchDetent();
                    setPolarityView('minus');
                  }}
                >
                  In the Minus
                </button>
                <button
                  type="button"
                  aria-pressed={polarityView === 'plus'}
                  className={polarityView === 'plus' ? 'ml-pol-btn is-active is-plus' : 'ml-pol-btn'}
                  onClick={() => {
                    playSwitchDetent();
                    setPolarityView('plus');
                  }}
                >
                  In the Plus
                </button>
              </div>
            </div>

            <div className={`ml-polarity-grid is-view-${polarityView}`}>
              <article
                className={`ml-polarity-card is-minus${polarityView === 'plus' ? ' is-dimmed' : ''}`}
              >
                <div className="ml-polarity-card-head">
                  <span className="ml-polarity-badge is-minus">In the Minus</span>
                  <span className="ml-polarity-sub">Hidden Energy Leak &amp; Burnout Habit</span>
                </div>
                <p>{contradiction.inTheMinus}</p>
                <p className="ml-polarity-footnote">
                  Self-reflection habit cue only, not financial or career advice.
                </p>
              </article>

              <article
                className={`ml-polarity-card is-plus${polarityView === 'minus' ? ' is-dimmed' : ''}`}
              >
                <div className="ml-polarity-card-head">
                  <span className="ml-polarity-badge is-plus">In the Plus</span>
                  <span className="ml-polarity-sub">Natural Leverage &amp; Sustainable Rhythm</span>
                </div>
                <p>{contradiction.inThePlus}</p>
                <p className="ml-polarity-footnote">
                  Aligned with {contradiction.moneyAxisArcana.roman}{' '}
                  {contradiction.moneyAxisArcana.title} ({contradiction.moneyQuadrantMeta.workStyle}).
                </p>
              </article>
            </div>

            <aside className="ml-tension-bridge-card" aria-label="Core vs Money bridge guidance">
              <div className="ml-tension-bridge-copy">
                <p className="ml-bridge-kicker">
                  Why Generic Success Advice Causes Friction Here
                </p>
                <p className="ml-bridge-body">{contradiction.tensionCard}</p>
                <p className="ml-bridge-action">
                  <TrendingUp size={15} aria-hidden="true" />
                  <span>{contradiction.hingeBridge}</span>
                </p>
                {contradiction.entryShiftNote && (
                  <p className="ml-bridge-entry-note">{contradiction.entryShiftNote}</p>
                )}
              </div>
              <div className="ml-tension-bridge-actions">
                <button
                  type="button"
                  className="ml-text-btn"
                  onClick={() => onInspectNode(reading.chart, 'M')}
                >
                  Inspect Hinge M ({contradiction.hingeArcana.number}) proof
                </button>
                <a
                  className="ap-chart-link"
                  href={`/arcana/${contradiction.hingeArcana.number}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(`/arcana/${contradiction.hingeArcana.number}`);
                  }}
                >
                  Read Arcana {contradiction.hingeArcana.number} ({contradiction.hingeArcana.title})
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </aside>
          </div>
        </section>

        <section className="ml-section" aria-labelledby="ml-roles-heading">
          <div className="ml-section-head">
            <h2 id="ml-roles-heading">Your three Money Line nodes</h2>
            <p>
              Read along your career and wealth channel: Entry Gate (C2), Blockage and Flow Hinge
              (M), and Wealth Amplifier (K). The full octagon lists the triad code as{' '}
              <strong className="tabular">M-K-C2 ({reading.triadCode})</strong>.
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

        {/* Anti-Subscription $9.99 Personal Folio Conversion Bridge */}
        <section
          className="ml-conversion-bridge"
          aria-labelledby="ml-conversion-heading"
        >
          <div className="ml-conversion-head">
            <div>
              <p className="ml-eyebrow">Transparent One-Time Personal Folio Bridge</p>
              <h2 id="ml-conversion-heading">
                Unlock Your Complete {reading.triadCode} Personal Folio for{' '}
                <span className="tabular">{SKU_CATALOG.personal.formattedPrice}</span>
              </h2>
              <p className="ml-conversion-lead">
                Keep your current birth date pre-loaded — no re-typing, no hidden recurring billing.
                Your full printable dossier is already mapped to your exact Rule v1.1 numbers:
              </p>
            </div>
            <div className="ml-price-anchor-box">
              <span className="ml-price-anchor-label">One-time unlock</span>
              <strong className="ml-price-anchor-num tabular">
                {SKU_CATALOG.personal.formattedPrice}
              </strong>
              <span className="ml-price-anchor-compare">
                vs. $19 single PDF or $29/mo subscriptions elsewhere
              </span>
            </div>
          </div>

          <div className="ml-unlock-modules-grid">
            {personalFolioPreview.modules.map((mod, idx) => {
              const detailText =
                privacyMask && mod.id === 'forecast'
                  ? 'Rule v1.1 annual pacing for 2027 (birth inputs hidden while Privacy Mask is active) paired with month-by-month reflection checkpoints.'
                  : mod.detail;
              return (
                <article key={mod.id} className="ml-unlock-module-card">
                  <div className="ml-unlock-module-top">
                    <span className="ml-unlock-index tabular">0{idx + 1}</span>
                    <span className="ml-unlock-code tabular">{mod.codeBadge}</span>
                  </div>
                  <h3>{mod.title}</h3>
                  <p>{detailText}</p>
                </article>
              );
            })}
          </div>

          <ul className="ml-antiscam-strip" aria-label="Anti-subscription and refund guarantees">
            <li>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>One-time $9.99 (vs $19–$29/mo subscriptions elsewhere)</span>
            </li>
            <li>
              <FileText size={16} aria-hidden="true" />
              <span>Opens instantly in browser for A4 PDF</span>
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>7-day refund policy</span>
            </li>
          </ul>

          <div className="ml-conversion-footer">
            <div className="ml-conversion-cta-row">
              <button
                type="button"
                className="ap-btn ap-btn-gold"
                data-shipsite-cta="money-line-personal-folio"
                onClick={handleUnlockPersonal}
              >
                Unlock Personal Folio ({SKU_CATALOG.personal.formattedPrice})
                <ArrowRight size={16} aria-hidden="true" />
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
                Inspect Sample A4 Monograph
              </a>
            </div>

            <ul className="ml-price-truth-bar" aria-label="All one-time edition prices">
              <li>
                <span>Personal Folio</span>
                <strong className="tabular">{SKU_CATALOG.personal.formattedPrice}</strong>
              </li>
              <li>
                <span>Couples Edition</span>
                <strong className="tabular">{SKU_CATALOG.couples.formattedPrice}</strong>
              </li>
              <li>
                <span>Family &amp; Circle Pass</span>
                <strong className="tabular">{SKU_CATALOG.family.formattedPrice}</strong>
              </li>
            </ul>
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
                    {stageSteps.map((step) => {
                      const maskBirthSource =
                        privacyMask && (step.id === 'A' || step.id === 'B' || step.id === 'C');
                      return (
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
                          <span className="ml-step-formula tabular">
                            {maskBirthSource
                              ? `Masked birth input -> reduced vertex ${step.id} = ${step.value}`
                              : step.formula}
                          </span>
                          {!maskBirthSource && step.steps.length > 0 && (
                            <span className="ml-step-trace tabular">
                              Digit reduction:{' '}
                              {step.steps
                                .map((s) => `${s.from} -> ${s.expression} = ${s.to}`)
                                .join(', ')}
                            </span>
                          )}
                        </li>
                      );
                    })}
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
                  <span>Love Line (D2-L-M, shares hinge M)</span>
                  <strong>
                    <a
                      className="ap-chart-link"
                      href="/destiny-matrix-love-line-calculator/"
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate('/destiny-matrix-love-line-calculator/');
                      }}
                    >
                      {reading.crossCheck.loveLineCode} (Love Line Calculator)
                    </a>
                  </strong>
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
            <p className="ml-triad-kicker">AI Soul-Mirror &amp; Shared Money Habits</p>
            <h2>Compare money &amp; relationship rhythms with a partner</h2>
            <p>
              Because hinge node <strong>M</strong> connects your Karmic Root and your Money
              Channel, shared habits often surface around budgets, time, and pacing. Open Couples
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
                Open Compatibility Matrix
              </a>
            </div>
          </article>

          <article className="ml-funnel-card">
            <p className="ml-triad-kicker">Check Root Blockages &amp; 2027 Pacing</p>
            <h2>Pair your Money Channel with Karmic Tail &amp; 2027 Year</h2>
            <p>
              Your Karmic Tail (<strong>{reading.crossCheck.karmicTailKey}</strong>) reveals the
              emotional habit beneath repeating money loops, while your 2027 Personal Year (
              <strong>
                {personalFolioPreview.personalYear2027.personalYearArcana}{' '}
                {personalFolioPreview.personalYear2027Arcana.title}
              </strong>
              ) sets this year’s pacing.
            </p>
            <div className="ml-funnel-actions">
              <a
                className="ap-btn ap-btn-brass"
                href="/karmic-tail"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/karmic-tail');
                }}
              >
                Decode Karmic Tail {reading.crossCheck.karmicTailKey}
              </a>
              <a
                className="ap-btn ap-btn-brass"
                href="/2027-forecast/"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/2027-forecast/');
                }}
              >
                Explore 2027 Personal Year
              </a>
            </div>
          </article>
        </section>

        <section className="ml-section" aria-labelledby="ml-faq-heading">
          <div className="ml-section-head">
            <h2 id="ml-faq-heading">Money Line frequently asked questions</h2>
            <p>
              Clear explanations of how the three Money Line nodes are derived, how Core vs. Money
              tensions work, and how to verify every number locally.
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
              <a
                className="ap-filter-pill"
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
              >
                Full Destiny Matrix
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/compatibility"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/compatibility');
                }}
              >
                Couples Compatibility
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/destiny-matrix-love-line-calculator/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/destiny-matrix-love-line-calculator/');
                }}
              >
                Love Line Calculator
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/karmic-tail"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/karmic-tail');
                }}
              >
                Karmic Tail Calculator
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/2027-forecast/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/2027-forecast/');
                }}
              >
                2027 Personal Year
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/child-matrix"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/child-matrix');
                }}
              >
                Child Matrix
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/arcana"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/arcana');
                }}
              >
                22 Major Arcana
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/methodology"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/methodology');
                }}
              >
                Rule v1.1 Methodology
              </a>
            </li>
            <li>
              <a
                className="ap-filter-pill"
                href="/matrix-destiny-alternative/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/matrix-destiny-alternative/');
                }}
              >
                Why No Subscriptions
              </a>
            </li>
          </ul>

          <p className="ml-disclaimer">{DISCLAIMER}</p>
        </section>
      </div>
    </div>
  );
}
