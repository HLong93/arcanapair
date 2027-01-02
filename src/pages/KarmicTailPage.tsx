import { useEffect, useRef, useState } from 'react';
import '../styles/karmic-decoder.css';
import '../styles/karmic-child-pages.css';
import '../styles/monograph-sheet.css';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronUp, Compass, Copy, Download, Search, Sparkles } from 'lucide-react';
import type { KarmicTailEntry, MatrixChart, NodeId } from '../types/matrix';
import { KARMIC_TAILS, findCanonicalKarmicTail } from '../data/karmicTails';
import { KARMIC_TAIL_GUIDES, KARMIC_TAIL_GUIDE_LIST } from '../data/karmicTailGuides';
import { getArcana } from '../data/arcana';
import { tailPractices } from '../data/tailPractices';
import { decodeTail, localDay, type DecoderMode, type Decoding } from '../lib/karmicDecoder';
import { parseBirthDateIso } from '../lib/matrix';
import type { FolioDraft, OpenEdition } from '../lib/folio';
import { KARMIC_FAQ, SITE_ORIGIN } from '../lib/seo';
import { playSwitchDetent } from '../lib/atelierAudio';
import { PersonalTocPreview } from '../components/PersonalTocPreview';
import type { PosterEdition } from '../lib/posterCanvas';
import type { AppRoute, KarmicTailGuideCode } from '../lib/routes';

export interface KarmicTailPageProps {
  onNavigate?: (path: AppRoute | string) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenPoster: (chart: MatrixChart, edition: PosterEdition, initialFormat: 'karmic-card') => void;
  onOpenCheckout?: OpenEdition;
}

export function buildKarmicCrossInsights(chart: MatrixChart, tail: KarmicTailEntry): [string, string] {
  const coreE = getArcana(chart.nodes.E.value);
  const loveL = getArcana(chart.nodes.L.value);
  const hingeM = getArcana(chart.nodes.M.value);
  const moneyK = getArcana(chart.nodes.K.value);
  return [
    `Your tail ${tail.key} (${tail.title}) pulls against Core ${coreE.roman} ${coreE.title} (${coreE.number}) when stress hits — showing where your core ${coreE.keyword.toLowerCase()} meets this repeating loop.`,
    `Because inner node D2 (${tail.inner}) opens your Love and Money bridge, this pattern echoes directly into Love (${loveL.number} — ${loveL.title}), Hinge (${hingeM.number} — ${hingeM.title}), and Money (${moneyK.number} — ${moneyK.title}).`,
  ];
}

const EXAMPLE = findCanonicalKarmicTail('15-8-11');
const ROOT_FILTERS = ['all', 3, 6, 9, 12, 15, 18, 21] as const;
const DISCLAIMER =
  'For reflection only. A karmic tail is a symbolic numerology prompt for noticing repeating habits — not proof of a past life, a clinical or psychological assessment, financial guidance, or a forecast of relationship outcomes.';

function findFeaturedGuidePath(code: string): string | null {
  return Object.prototype.hasOwnProperty.call(KARMIC_TAIL_GUIDES, code)
    ? KARMIC_TAIL_GUIDES[code as KarmicTailGuideCode].path
    : null;
}

function ThreeNumbers({
  tail,
  onNavigate,
}: {
  tail: KarmicTailEntry;
  onNavigate?: (path: AppRoute | string) => void;
}) {
  return (
    <ol className="tail-nodes" aria-label="Your three numbers in reading order">
      {(
        [
          ['Inner (D2)', 'Private tendency & Love-Line entry', tail.inner],
          ['Middle (D1)', 'Recurring friction point', tail.middle],
          ['Outer (D)', 'Visible outer pattern', tail.outer],
        ] as const
      ).map(([position, meaning, n]) => {
        const arc = getArcana(n);
        const href = `/arcana/${n}` as AppRoute;
        return (
          <li key={position}>
            <a
              href={href}
              onClick={
                onNavigate
                  ? (e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }
                  : undefined
              }
            >
              <b className="tabular">{n}</b>
              <span className="tail-node-copy">
                <span className="tail-node-role">{position} — {meaning}</span>
                <strong>{arc.roman} {arc.title}</strong>
              </span>
              <ArrowUpRight className="tail-node-arrow" size={16} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function Practice({ tail }: { tail: KarmicTailEntry }) {
  return (
    <div className="tail-practice">
      <dl className="tail-practice-dl">
        <div>
          <dt>What to notice</dt>
          <dd>{tail.shadowLoop}</dd>
        </div>
        <div>
          <dt>Another way to respond</dt>
          <dd>{tail.growthInvitation}</dd>
        </div>
        <div>
          <dt>In a relationship</dt>
          <dd>{tail.relationalEcho}</dd>
        </div>
        <div>
          <dt>First practice</dt>
          <dd>{tail.firstPractice}</dd>
        </div>
      </dl>
      <div className="tail-reset-steps">
        <h3>5-Step Pattern Reset</h3>
        <ol>
          {tail.fiveStepReset.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
      <div className="tail-practice-close">
        <p><strong>This week:</strong> {tail.weeklyStep}</p>
        <blockquote>“{tail.affirmation}”</blockquote>
      </div>
    </div>
  );
}

function MathTrace({ chart }: { chart: MatrixChart }) {
  return (
    <details className="tail-disclosure">
      <summary>
        <span>How these numbers add up</span>
        <ChevronDown size={16} strokeWidth={1.7} aria-hidden="true" />
      </summary>
      <div className="tail-math-grid tabular">
        {(['D', 'E', 'D2', 'D1'] as const).map(id => (
          <p key={id}>
            <span className="tail-math-code">{id}</span>
            <span>{chart.nodes[id].formula}</span>
          </p>
        ))}
      </div>
    </details>
  );
}

function CopyPractice({ tail }: { tail: KarmicTailEntry }) {
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${tailPractices[tail.key]}\n${SITE_ORIGIN}/karmic-tail`);
      setCopied(true);
      setStatus('Practice and link copied. No date or numbers included.');
    } catch {
      setStatus('Select the practice text above to copy it manually.');
    }
  }
  return (
    <div className="tail-copy-wrap">
      <button type="button" className="ap-btn ap-btn-brass" onClick={copy}>
        {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
        Copy practice only
      </button>
      <p role="status">{status}</p>
    </div>
  );
}

function Archive({
  myKey,
  onNavigate,
}: {
  myKey?: string;
  onNavigate?: (path: AppRoute | string) => void;
}) {
  const [root, setRoot] = useState<(typeof ROOT_FILTERS)[number]>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const matches = KARMIC_TAILS.filter(tail => (root === 'all' || tail.inner === root) &&
    [tail.key, tail.title, tail.corePattern, tail.shadowLoop, tail.affirmation].some(text => text.toLowerCase().includes(q)));
  return (
    <section className="tail-stack tail-archive-section" aria-labelledby="archive-26-heading">
      <div className="tail-archive-head">
        <div>
          <h2 id="archive-26-heading">All 26 canonical solo karmic tail meanings</h2>
          <p className="tail-archive-sub">Every single-date Rule v1.1 triad, grouped by inner root (D2).</p>
        </div>
        <p className="tail-archive-count tabular" role="status">
          {matches.length ? `${matches.length} shown` : 'No matches. Try another number or clear the filters.'}
        </p>
      </div>
      <div className="tail-archive-toolbar">
        <div className="ap-search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            className="ap-search-input"
            aria-label="Search Karmic Tails by numbers or keyword"
            autoComplete="off"
            placeholder="Search by code or theme"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="ap-filter-pill-row" role="group" aria-label="Filter by inner number">
          {ROOT_FILTERS.map(value => (
            <button
              type="button"
              key={value}
              aria-pressed={root === value}
              className={`ap-filter-pill${root === value ? ' is-active' : ''}`}
              onClick={() => { playSwitchDetent(); setRoot(value); }}
            >
              {value === 'all' ? 'All 26 Triads' : `Inner Root ${value}`}
            </button>
          ))}
        </div>
      </div>
      <div className="ap-tail-archive-list">
        {matches.map(tail => {
          const mine = tail.key === myKey;
          const open = tail.key === expanded;
          const guidePath = findFeaturedGuidePath(tail.key);
          return (
            <article key={tail.key} className={`ap-tail-archive-card${mine ? ' is-mine' : open ? ' is-open' : ''}`}>
              <button
                type="button"
                className="ap-tail-archive-trigger"
                aria-expanded={open}
                onClick={() => { playSwitchDetent(); setExpanded(open ? null : tail.key); }}
              >
                <span className="tail-row">
                  <span className="ap-tail-code-badge tabular">{tail.key}</span>
                  <strong className="font-display">{tail.title}</strong>
                  {mine && <span className="tail-mine-badge">Your result</span>}
                </span>
                {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {open && (
                <div className="ap-tail-archive-body">
                  <p className="tail-archive-lead">
                    <strong>{mine ? 'Your result' : 'Example'}:</strong> {tail.corePattern}
                  </p>
                  <p className="tail-archive-q">{tail.reflectionQuestion}</p>
                  <p className="tail-archive-today">
                    <strong>Try this today:</strong> {tailPractices[tail.key]}
                  </p>
                  {guidePath && (
                    <p>
                      <a
                        className="ap-chart-link"
                        href={guidePath}
                        onClick={
                          onNavigate
                            ? (e) => {
                                e.preventDefault();
                                onNavigate(guidePath);
                              }
                            : undefined
                        }
                      >
                        Read the dedicated {tail.key} reflection guide
                      </a>
                    </p>
                  )}
                  <Practice tail={tail} />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function KarmicTailPage({
  onNavigate,
  onInspectNode,
  onOpenPoster,
  onOpenCheckout,
}: KarmicTailPageProps) {
  const [mode, setMode] = useState<DecoderMode>('date');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Decoding>();
  const [archiveVersion, setArchiveVersion] = useState(0);
  const [ctaHighlighted, setCtaHighlighted] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const unlockCtaRef = useRef<HTMLButtonElement>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const dateMode = mode === 'date';
  const error = result && 'error' in result ? result.error : undefined;
  const isVariant92112 = result?.status === 'unmatched' && result.variantGuide === '9-21-12';
  const matched = result?.status === 'matched' ? result : undefined;
  const chart = matched?.chart;
  const tail = matched?.entry;
  const tailGuidePath = tail ? findFeaturedGuidePath(tail.key) : null;
  const example = !value && !result ? EXAMPLE : undefined;
  const crossInsights = chart && tail ? buildKarmicCrossInsights(chart, tail) : null;
  const coreE = chart ? getArcana(chart.nodes.E.value) : null;
  const loveL = chart ? getArcana(chart.nodes.L.value) : null;
  const moneyK = chart ? getArcana(chart.nodes.K.value) : null;

  const linkHandler = (href: string) =>
    onNavigate
      ? (e: React.MouseEvent<HTMLAnchorElement>) => {
          e.preventDefault();
          onNavigate(href);
        }
      : undefined;

  function clearHighlightTimer() {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
  }

  function clear() {
    clearHighlightTimer();
    setCtaHighlighted(false);
    setValue('');
    setResult(undefined);
    setArchiveVersion(v => v + 1);
  }

  function focusUnlockCta() {
    clearHighlightTimer();
    setCtaHighlighted(true);
    unlockCtaRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    unlockCtaRef.current?.focus();
    highlightTimerRef.current = window.setTimeout(() => {
      setCtaHighlighted(false);
      highlightTimerRef.current = null;
    }, 1800);
  }

  function handleUnlockPersonal() {
    const parsed = parseBirthDateIso(value);
    if (parsed && tail && onOpenCheckout) {
      const draft: FolioDraft = {
        dateA: {
          name: '',
          year: String(parsed.year),
          month: String(parsed.month),
          day: String(parsed.day),
        },
        view: 'personal',
        confirmedA: true,
        confirmedB: false,
      };
      onOpenCheckout('personal', `Karmic Tail ${tail.key} — ${tail.title}`, draft);
      return;
    }
    onNavigate?.('/');
  }

  function handleSwitchToMode(nextMode: DecoderMode) {
    if (nextMode !== mode) {
      clear();
      setMode(nextMode);
    }
    window.setTimeout(() => {
      input.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      input.current?.focus();
    }, 0);
  }

  function handleSwitchToDateMode() {
    clear();
    setMode('date');
    window.setTimeout(() => {
      input.current?.focus();
    }, 0);
  }

  useEffect(() => {
    window.addEventListener('pagehide', clear);
    return () => {
      window.removeEventListener('pagehide', clear);
      clearHighlightTimer();
    };
  }, []);

  return (
    <div className="ap-page-stage ap-calculator-page">
      <div className="ap-editorial-shell tail-page">
        <header className="ap-route-hero">
          <span className="ap-act-eyebrow">26 canonical solo triads | Birthday or code lookup</span>
          <h1>Karmic Tail Calculator</h1>
          <p>
            Calculate your three Karmic Tail numbers from a birth date, or type a code you already know like 18-9-9, 18-6-6, or 6-5-17. Read the pattern, the everyday habit loop, and a five-step reset for free. For symbolic reflection only.
          </p>
          <div className="tail-row tail-hero-actions">
            <button
              type="button"
              className="ap-btn ap-btn-gold"
              onClick={() => handleSwitchToMode('date')}
            >
              Decode my 3 numbers
            </button>
            <button
              type="button"
              className="ap-btn ap-btn-brass"
              onClick={() => handleSwitchToMode('numbers')}
            >
              I already know my 3 numbers
            </button>
          </div>
          <ul className="tail-trust-strip" aria-label="Karmic Tail calculator commitments">
            <li>All 26 solo triads decoded free</li>
            <li>100% browser-local, zero signup</li>
            <li>Plain-English reflection prompts, no guilt framing</li>
          </ul>
          <nav className="no-print" aria-label="Available languages" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.65rem', fontSize: '0.88rem' }}>
            <a href="/es/cola-karmica/" lang="es" hrefLang="es" style={{ color: 'var(--gold-bright)' }}>
              Español (Cola Kármica)
            </a>
            <span aria-hidden="true">/</span>
            <a href="/pt/cauda-carmica/" lang="pt-BR" hrefLang="pt-BR" style={{ color: 'var(--gold-bright)' }}>
              Português (Cauda Cármica)
            </a>
          </nav>
        </header>

        <section className="ap-v3-folio-card ap-route-panel ap-split-2 tail-decoder" aria-label="Three-number decoder">
          <div className="tail-stack tail-decoder-input">
            <p className="tail-order-guide">
              <strong>Reading order:</strong> Inner (D2) - Middle (D1) - Outer (D). Order matters: 9-9-18 and 18-9-9 use the same two Arcana in different positions and point to different everyday habits.
            </p>
            <div className="tail-row" role="group" aria-label="Choose how to decode">
              {(['date', 'numbers'] as const).map(key => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  className={`ap-filter-pill${mode === key ? ' is-active' : ''}`}
                  onClick={() => { if (key !== mode) { clear(); setMode(key); } }}
                >
                  {key === 'date' ? 'From birth date' : 'I know my numbers'}
                </button>
              ))}
            </div>
            <form
              className="tail-stack"
              autoComplete="off"
              noValidate
              onSubmit={e => {
                e.preventDefault();
                const next = decodeTail(mode, value);
                setResult(next);
                if ('error' in next && !(next.status === 'unmatched' && next.variantGuide)) {
                  input.current?.focus();
                }
              }}
            >
              <label htmlFor="tail-input" className="tail-input-label">
                {dateMode
                  ? 'Birth date (day, month, year — no birth time needed)'
                  : 'Your 3 numbers in Inner - Middle - Outer order'}
              </label>
              <input
                key={mode}
                ref={input}
                id="tail-input"
                type={dateMode ? 'date' : 'text'}
                required
                autoComplete="off"
                min={dateMode ? '1900-01-01' : undefined}
                max={dateMode ? localDay(new Date()) : undefined}
                placeholder={dateMode ? undefined : 'e.g. 9-9-18 or 15-20-5'}
                aria-describedby="tail-hint tail-error"
                aria-invalid={!!error && !isVariant92112}
                value={value}
                onChange={e => { setValue(e.target.value); setResult(undefined); }}
              />
              <p id="tail-error" role="alert">{isVariant92112 ? '' : error}</p>
              <div className="tail-row">
                <button type="submit" className="ap-btn ap-btn-gold">
                  {result?.status === 'catalog-miss' ? 'Retry' : 'Decode my karmic tail'}
                </button>
                <button type="button" className="ap-btn ap-btn-brass" onClick={clear}>
                  Clear my data
                </button>
              </div>
              <p id="tail-hint" className="tail-meta-note">
                Your birth date stays strictly in this browser. Nothing is uploaded or stored on our servers. You can also look up a 3-number code directly without entering a date.
              </p>
            </form>
            <p className="tail-disclaimer">{DISCLAIMER}</p>
          </div>

          <div className="tail-reading tail-stack">
            <div className="tail-reading-head" role="status">
              {tail && (
                <>
                  <p className="tail-code-eyebrow tabular">Your three numbers: {tail.key}</p>
                  <h2>{tail.title}</h2>
                </>
              )}
              {example && (
                <>
                  <p className="tail-code-eyebrow tabular">Sample reading: {example.key} ({example.title})</p>
                  <h2>{example.title}</h2>
                </>
              )}
              {isVariant92112 && (
                <>
                  <p className="tail-code-eyebrow tabular">9-21-12 | Compatibility &amp; Calculation Variant</p>
                  <h2>9-21-12: Compatibility Triad &amp; Calculation Variant</h2>
                </>
              )}
            </div>
            {isVariant92112 && (
              <div className="tail-variant-bridge tail-stack">
                <p>
                  Under ArcanaPair Rule v1.1, 9-21-12 does not occur in single-date charts (where those birth dates reduce to 18-3-12), but it does appear in merged Couples Compatibility charts and in external calculators that pre-reduce pairs before summing center E.
                </p>
                <div className="tail-row">
                  <a
                    className="ap-btn ap-btn-gold"
                    href="/karmic-tail/9-21-12/"
                    onClick={linkHandler('/karmic-tail/9-21-12/')}
                  >
                    Read the full 9-21-12 Karmic Tail &amp; Compatibility Guide
                    <ArrowRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
            {result?.status === 'catalog-miss' && (
              <>
                <p role="alert">{result.chart.karmicTail.key} — The reading is unavailable. Please retry.</p>
                <MathTrace chart={result.chart} />
              </>
            )}
            {!tail && !example && !isVariant92112 && result?.status !== 'catalog-miss' && (
              <p className="tail-placeholder-note">Your three numbers will appear here after you decode them.</p>
            )}
            {tail && <ThreeNumbers tail={tail} onNavigate={onNavigate} />}
            {example && (
              <>
                <ThreeNumbers tail={example} onNavigate={onNavigate} />
                <p className="tail-example-prompt">
                  Try your own birth date on the left, or inspect how the three positions work above. Example reflection prompt: “Where would a ten-minute pause carry more weight than a fast answer?”
                </p>
              </>
            )}
            {chart && <MathTrace chart={chart} />}
          </div>
        </section>

        {tail && (
          <section className="tail-result-folio" aria-label="Your reading">
            <div className="tail-result-main tail-stack">
              <span className="tail-result-badge tabular">Triad {tail.key} — {tail.title}</span>
              <h2>{tail.reflectionQuestion}</h2>
              <p className="tail-result-pattern">{tail.corePattern}</p>
              {tailGuidePath && (
                <p>
                  <a className="ap-chart-link" href={tailGuidePath} onClick={linkHandler(tailGuidePath)}>
                    Open our full {tail.key} reflection &amp; compatibility guide
                  </a>
                </p>
              )}
              <div className="tail-today-plaque">
                <span className="tail-today-label">Try this today</span>
                <p>{tailPractices[tail.key]}</p>
                <CopyPractice tail={tail} />
              </div>
            </div>

            <div className="tail-result-side tail-stack">
              <details className="tail-disclosure is-boxed">
                <summary>
                  <span>Read the 5-Step Pattern Reset</span>
                  <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                </summary>
                <div className="tail-disclosure-body">
                  <Practice tail={tail} />
                </div>
              </details>

              {chart && (
                <div className="tail-export-plaque tail-stack">
                  <div className="tail-row">
                    <button type="button" className="ap-btn ap-btn-brass" onClick={() => onInspectNode(chart, 'D1')}>
                      <Compass size={16} aria-hidden="true" /> Inspect the chart math
                    </button>
                    <button type="button" className="ap-btn ap-btn-brass" onClick={() => onOpenPoster(chart, 'midnight', 'karmic-card')}>
                      <Download size={16} aria-hidden="true" /> Export Karmic Card PNG
                    </button>
                  </div>
                  <p className="tail-meta-note">
                    Anyone you share the PNG with can see your three numbers. Clearing this page won’t delete saved copies.
                  </p>
                </div>
              )}
              <p className="tail-disclaimer">{DISCLAIMER}</p>
            </div>
          </section>
        )}

        {tail && (
          <section
            className="ap-v3-folio-card tail-matrix-bridge"
            aria-labelledby="tail-matrix-bridge-heading"
          >
            <div className="tail-matrix-bridge-head">
              <span className="ap-act-eyebrow">Your Karmic Tail × Full Matrix Bridge</span>
              <h2 id="tail-matrix-bridge-heading">
                {chart && coreE && loveL && moneyK
                  ? `How ${tail.key} connects to your Core ${coreE.roman}, Love (${loveL.number}) & Money (${moneyK.number})`
                  : `See how ${tail.key} (${tail.title}) maps across your full 39-node chart`}
              </h2>
              {crossInsights ? (
                <ul className="tail-cross-insights">
                  {crossInsights.map((insight) => (
                    <li key={insight}>{insight}</li>
                  ))}
                </ul>
              ) : (
                <p className="tail-bridge-zero-pii">
                  Direct 3-number lookup keeps your birth date completely private, so your personal
                  Core (E), Love (L), Hinge (M), Money (K), and Lineage (S) nodes are not computed
                  yet. Enter your birth date to replace the example rows below with your exact
                  Rule v1.1 chart.
                </p>
              )}
            </div>

            <PersonalTocPreview
              chart={chart ?? null}
              tail={tail}
              defaultExpanded={true}
              showTrustBar={true}
              onSelectChapter={() => focusUnlockCta()}
            />

            <div className="tail-row tail-bridge-actions">
              {chart ? (
                <button
                  ref={unlockCtaRef}
                  type="button"
                  className={`ap-btn ap-btn-gold${ctaHighlighted ? ' is-highlighted' : ''}`}
                  onClick={handleUnlockPersonal}
                >
                  <Sparkles size={16} aria-hidden="true" />
                  <span>Unlock Full 12-Chapter Personal Folio — $9.99 one-time</span>
                </button>
              ) : (
                <button
                  ref={unlockCtaRef}
                  type="button"
                  className={`ap-btn ap-btn-gold${ctaHighlighted ? ' is-highlighted' : ''}`}
                  onClick={handleSwitchToDateMode}
                >
                  <Sparkles size={16} aria-hidden="true" />
                  <span>Enter birth date to unlock Personal Folio — $9.99 one-time</span>
                </button>
              )}

              <a
                className="ap-btn ap-btn-brass"
                href="/compatibility"
                onClick={linkHandler('/compatibility')}
              >
                Compare with a Partner ($19.99 Couples)
              </a>

              {!chart && (
                <a className="ap-chart-link" href="/" onClick={linkHandler('/')}>
                  Open full Destiny Matrix calculator
                </a>
              )}
            </div>

            <p className="tail-report-footnote">
              Optional one-time readings: $9.99 Personal, $19.99 Couples, and $29.99 Family. Never
              auto-renews, instant in-browser A4 PDF, and backed by a 7-day refund policy — see{' '}
              <a className="ap-chart-link" href="/legal#refunds" onClick={linkHandler('/legal#refunds')}>
                Policies
              </a>
              . For reflection only.
            </p>
          </section>
        )}

        {/* Featured 3-Number Karmic Tail Guides (1-Click Crawl Block) */}
        <section className="tail-stack tail-guides-section" aria-labelledby="featured-guides-heading">
          <div className="tail-guides-head">
            <h2 id="featured-guides-heading">Most-Searched 3-Number Karmic Tail Guides</h2>
            <p>
              Looking for a dedicated breakdown of a specific code? Start with our six in-depth guides covering structure, love and career prompts, exact Rule v1.1 arithmetic, and common lookalike mix-ups.
            </p>
          </div>
          <div className="tail-guides-grid">
            {KARMIC_TAIL_GUIDE_LIST.map((guide) => (
              <article key={guide.code} className="tail-guide-card">
                <span className="tail-guide-badge tabular">{guide.hubBadge}</span>
                <h3>{guide.shortTitle}</h3>
                <p>{guide.hubSummary}</p>
                <a
                  href={guide.path}
                  className="tail-guide-link"
                  onClick={linkHandler(guide.path)}
                >
                  <span>{guide.hubLinkLabel}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* $9.99 Personal Deep Report Preview Bridge */}
        <section className="ap-v3-folio-card tail-report-bridge" aria-labelledby="tail-report-bridge-heading">
          <div className="tail-report-bridge-head">
            <span className="ap-act-eyebrow">Optional One-Time Reading | No Subscription</span>
            <h2 id="tail-report-bridge-heading">
              See how your karmic tail connects to the rest of your 39-node chart
            </h2>
            <p>
              Your three karmic tail numbers sit at the bottom of a larger octagram. In Rule v1.1, your inner tail number (D2) is also the exact entry node for your Love and Money bridge (D2 - L - M - K - C2) —{' '}
              <a
                className="ap-chart-link"
                href="/destiny-matrix-love-line-calculator/"
                onClick={linkHandler('/destiny-matrix-love-line-calculator/')}
              >
                Explore your Personal Love Line (D2-L-M)
              </a>
              . Everything in this decoder — your code, all 26 solo triad meanings, the 5-step pattern reset, and the shareable Karmic Card PNG — stays free.
            </p>
          </div>

          <div className="tail-report-columns">
            <div className="tail-report-col">
              <h3>Always Free on ArcanaPair</h3>
              <ul>
                <li>Instant 3-number karmic tail calculation from birth date or direct code lookup</li>
                <li>Full 26-triad archive, reflection prompts, and 5-step pattern resets</li>
                <li>
                  Free 39-node chart math on the{' '}
                  <a className="ap-chart-link" href="/" onClick={linkHandler('/')}>
                    Destiny Matrix calculator
                  </a>{' '}
                  and free{' '}
                  <a className="ap-chart-link" href="/sample-report" onClick={linkHandler('/sample-report')}>
                    sample readings
                  </a>
                </li>
                <li>Browser-local privacy with zero sign-in required</li>
              </ul>
            </div>

            <div className="tail-report-col is-edition">
              <h3>Personal Folio — $9.99 USD (One-Time Purchase)</h3>
              <ul>
                <li>Complete 12-chapter personal reading for one birth date (for reflection only)</li>
                <li>Cross-synthesis linking your Karmic Tail (D2-D1-D) directly to your Core Center (E), Mask (A), Love Line, and Money Channel</li>
                <li>All 39 nodes with open Rule v1.1 arithmetic proofs, including Ancestral Triads</li>
                <li>64-point 1.25-year precision age timeline plus 2026 / 2027 Personal Year chapters</li>
                <li>Interactive 21-Day Reflection Checklist, instant browser Print-to-PDF monograph, and vector SVG export</li>
              </ul>
            </div>
          </div>

          <div className="tail-row tail-report-actions">
            <a className="ap-btn ap-btn-gold" href="/sample-report" onClick={linkHandler('/sample-report')}>
              Preview the sample report first
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="ap-btn ap-btn-brass" href="/" onClick={linkHandler('/')}>
              Open full Destiny Matrix ($9.99 Personal optional)
            </a>
          </div>

          <p className="tail-report-footnote">
            Free calculator and sample readings always available. Optional one-time reports: $9.99 Personal, $19.99 Couples (both solo folios plus merged compatibility reading), and $29.99 Family (up to 5 saved charts including the non-clinical Child Matrix). Never auto-renews. Backed by a 7-day refund policy — see{' '}
            <a className="ap-chart-link" href="/legal#refunds" onClick={linkHandler('/legal#refunds')}>
              Policies
            </a>
            . For reflection only.
          </p>
        </section>

        {!error && result?.status !== 'catalog-miss' && (
          <aside className="ap-v3-inlay is-emerald tail-compare">
            <div>
              <h2>How do your habits fit together?</h2>
              <p>Compare two charts for conversation starters about shared routines and how you each handle disagreements. Your date won’t carry over.</p>
            </div>
            <a className="ap-btn ap-btn-gold" href="/compatibility" onClick={linkHandler('/compatibility')}>
              Compare our charts
            </a>
          </aside>
        )}

        <section className="tail-faq-spread" aria-label="Frequently asked questions">
          <div className="tail-faq-intro tail-stack">
            <h2>Reading your karmic tail</h2>
            <p className="tail-formula-note tabular">
              Example: July 14, 1988 gives 14 + 7 + 8 = 29. The outer number is 11, the center is 29 + 11 → 4, the inner is 11 + 4 = 15 and the middle is 11 + 15 → 8. The code is <strong>15-8-11</strong>.
            </p>
            <p className="tail-faq-links">
              <a className="ap-chart-link" href="/" onClick={linkHandler('/')}>Explore your full Destiny Matrix</a> or{' '}
              <a className="ap-chart-link" href="/arcana" onClick={linkHandler('/arcana')}>read the 22 Major Arcana meanings</a>.
            </p>
          </div>
          <div className="tail-faq-list">
            {KARMIC_FAQ.map(({ q, a }) => (
              <details key={q} className="tail-disclosure">
                <summary>
                  <span>{q}</span>
                  <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <Archive key={archiveVersion} myKey={tail?.key} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
