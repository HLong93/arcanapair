import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Download,
  Hash,
  Search,
} from 'lucide-react';
import type { KarmicTailEntry, MatrixChart, NodeId } from '../types/matrix';
import { KARMIC_TAILS, findCanonicalKarmicTail } from '../data/karmicTails';
import { getArcana } from '../data/arcana';
import { tailPractices } from '../data/tailPractices';
import { decodeTail, localDay, type DecoderMode, type Decoding } from '../lib/karmicDecoder';
import { KARMIC_FAQ, SITE_ORIGIN } from '../lib/seo';
import { playSwitchDetent } from '../lib/atelierAudio';
import type { PosterEdition } from '../lib/posterCanvas';

export interface KarmicTailPageProps {
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenPoster: (chart: MatrixChart, edition: PosterEdition, initialFormat: 'karmic-card') => void;
}

const EXAMPLE = findCanonicalKarmicTail('12-16-4')!;
const MODE_ORDER: readonly DecoderMode[] = ['numbers', 'date'];
const ROOT_FILTERS = ['all', 3, 6, 9, 12, 15, 18, 21] as const;
type RootFilter = (typeof ROOT_FILTERS)[number];
const disclaimer =
  'For entertainment and symbolic self-reflection only — not evidence of a past life, a diagnosis, or a relationship prediction.';

function fixedHeaderBottom(): number {
  if (typeof document === 'undefined') return 58;
  const header = document.querySelector<HTMLElement>('.ap-header');
  if (!header) return 58;
  const rect = header.getBoundingClientRect();
  return rect.height > 0 ? Math.max(0, rect.bottom) : 58;
}

function scrollElementBelowHeader(el: HTMLElement | null, gap = 16) {
  if (!el || typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
  const headerBottom = fixedHeaderBottom();
  const rect = el.getBoundingClientRect();
  const targetTop = Math.max(0, Math.round(window.scrollY + rect.top - headerBottom - gap));
  try {
    window.scrollTo({ top: targetTop, behavior: 'instant' });
  } catch {
    // Non-layout environments may not implement ScrollToOptions.
  }
}

function isComfortablyVisibleBelowHeader(el: HTMLElement | null): boolean {
  if (!el || typeof window === 'undefined') return true;
  const headerBottom = fixedHeaderBottom();
  const rect = el.getBoundingClientRect();
  return rect.top >= headerBottom + 8 && rect.bottom <= window.innerHeight - 12;
}

function ThreeNumbers({ tail }: { tail: KarmicTailEntry }) {
  return (
    <ol className="tail-nodes" aria-label="Three numbers in Inner, Middle, Outer order">
      {(
        [
          ['1st position', 'Inner tendency', tail.inner],
          ['2nd position', 'Middle tension', tail.middle],
          ['3rd position', 'Outer practice', tail.outer],
        ] as const
      ).map(([step, role, n]) => {
        const arc = getArcana(n);
        return (
          <li key={step}>
            <a href={`/arcana/${n}`}>
              <b className="tabular">{n}</b>
              <span className="tail-node-copy">
                <span className="tail-node-role">{step}: {role}</span>
                <strong>{arc.roman} {arc.title}</strong>
                <span className="tail-node-keyword">{arc.keyword}</span>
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

interface ArchiveProps {
  myKey?: string;
  root: RootFilter;
  query: string;
  expanded: string | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRootChange: (next: RootFilter) => void;
  onQueryChange: (next: string) => void;
  onExpandedChange: (next: string | null) => void;
}

function Archive({
  myKey,
  root,
  query,
  expanded,
  headingRef,
  onRootChange,
  onQueryChange,
  onExpandedChange,
}: ArchiveProps) {
  const q = query.trim().toLowerCase();
  const dashQuery = q.replace(/\s+/g, '-');
  const matches = KARMIC_TAILS.filter(tail => {
    if (root !== 'all' && tail.inner !== root) return false;
    if (!q) return true;
    return (
      tail.key.includes(dashQuery) ||
      [tail.key, tail.title, tail.corePattern, tail.shadowLoop, tail.affirmation].some(text =>
        text.toLowerCase().includes(q)
      )
    );
  });
  return (
    <section className="tail-stack tail-archive-section" aria-labelledby="archive-26-heading">
      <div className="tail-archive-head">
        <div>
          <h2 id="archive-26-heading" ref={headingRef} tabIndex={-1}>All 26 karmic tail meanings</h2>
          <p className="tail-archive-sub">Every reachable Rule v1.1 triad, grouped by inner root.</p>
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
            placeholder="Search by code (12-16-4 or 12 16 4) or theme"
            value={query}
            onChange={e => onQueryChange(e.target.value)}
          />
        </div>
        <div className="ap-filter-pill-row" role="group" aria-label="Filter by inner number">
          {ROOT_FILTERS.map(value => (
            <button
              type="button"
              key={value}
              aria-pressed={root === value}
              className={`ap-filter-pill${root === value ? ' is-active' : ''}`}
              onClick={() => {
                playSwitchDetent();
                onRootChange(value);
              }}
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
          return (
            <article key={tail.key} className={`ap-tail-archive-card${mine ? ' is-mine' : open ? ' is-open' : ''}`}>
              <button
                type="button"
                className="ap-tail-archive-trigger"
                aria-expanded={open}
                onClick={() => {
                  playSwitchDetent();
                  onExpandedChange(open ? null : tail.key);
                }}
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
                    <strong>{mine ? 'Your result' : 'Pattern'}:</strong> {tail.corePattern}
                  </p>
                  <p className="tail-archive-q">{tail.reflectionQuestion}</p>
                  <p className="tail-archive-today">
                    <strong>Try this today:</strong> {tailPractices[tail.key]}
                  </p>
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

export function KarmicTailPage({ onInspectNode, onOpenPoster }: KarmicTailPageProps) {
  const [mode, setMode] = useState<DecoderMode>('numbers');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Decoding>();
  const [archiveRoot, setArchiveRoot] = useState<RootFilter>('all');
  const [archiveQuery, setArchiveQuery] = useState('');
  const [archiveExpanded, setArchiveExpanded] = useState<string | null>(null);
  const [revealNonce, setRevealNonce] = useState(0);
  const [archiveScrollNonce, setArchiveScrollNonce] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const inputColRef = useRef<HTMLDivElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);
  const readingHeadRef = useRef<HTMLDivElement>(null);
  const resultFolioRef = useRef<HTMLElement>(null);
  const archiveHeadingRef = useRef<HTMLHeadingElement>(null);
  const modeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dateMode = mode === 'date';
  const error = result && 'error' in result ? result.error : undefined;
  const matched = result?.status === 'matched' ? result : undefined;
  const unmatched = result?.status === 'unmatched' ? result : undefined;
  const chart = matched?.chart;
  const tail = matched?.entry;
  const showExample = !result;

  function clear() {
    setValue('');
    setResult(undefined);
    setArchiveRoot('all');
    setArchiveQuery('');
    setArchiveExpanded(null);
  }

  function switchMode(nextMode: DecoderMode, focusInput = false) {
    if (nextMode !== mode) {
      playSwitchDetent();
      setMode(nextMode);
      setValue('');
      setResult(undefined);
    }
    if (focusInput) {
      requestAnimationFrame(() => input.current?.focus());
    }
  }

  function runSample(sampleInput: string) {
    playSwitchDetent();
    const next = decodeTail('numbers', sampleInput);
    setMode('numbers');
    setValue(sampleInput);
    setResult(next);
    if ('error' in next) {
      input.current?.focus();
      return;
    }
    setRevealNonce(n => n + 1);
  }

  function browseAllArchive(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    playSwitchDetent();
    setArchiveQuery('');
    setArchiveRoot('all');
    setArchiveExpanded(null);
    setArchiveScrollNonce(n => n + 1);
  }

  function jumpToResultFolio(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    playSwitchDetent();
    const folio = resultFolioRef.current;
    if (!folio) return;
    scrollElementBelowHeader(folio, 16);
    folio.focus({ preventScroll: true });
  }

  function returnToInput() {
    playSwitchDetent();
    scrollElementBelowHeader(inputColRef.current, 16);
    input.current?.focus({ preventScroll: true });
  }

  function handleModeKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % MODE_ORDER.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + MODE_ORDER.length) % MODE_ORDER.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = MODE_ORDER.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextMode = MODE_ORDER[nextIndex];
    switchMode(nextMode);
    modeRefs.current[nextIndex]?.focus();
  }

  useEffect(() => {
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);

  useEffect(() => {
    if (revealNonce === 0) return;
    const reading = readingRef.current;
    const readingHead = readingHeadRef.current;
    if (!reading) return;
    const inputRect = inputColRef.current?.getBoundingClientRect();
    const readingRect = reading.getBoundingClientRect();
    const isStacked = Boolean(inputRect && readingRect.top >= inputRect.bottom - 4);
    if (isStacked || !isComfortablyVisibleBelowHeader(readingHead)) {
      if (document.activeElement === input.current) {
        input.current?.blur();
      }
      scrollElementBelowHeader(reading, 16);
    }
  }, [revealNonce]);

  useEffect(() => {
    if (archiveScrollNonce === 0) return;
    const heading = archiveHeadingRef.current;
    if (!heading) return;
    scrollElementBelowHeader(heading, 16);
    heading.focus({ preventScroll: true });
  }, [archiveScrollNonce]);

  return (
    <div className="ap-page-stage ap-calculator-page ap-karmic-tail-page">
      <div className="ap-editorial-shell tail-page">
        <header className="ap-route-hero">
          <h1>Karmic Tail Calculator &amp; 3-Number Lookup</h1>
          <p>
            Look up any of the 26 Destiny Matrix karmic tail patterns by its three numbers without entering a birth date, or calculate yours locally from your birth date.
          </p>
        </header>

        <section className="ap-v3-folio-card ap-route-panel ap-split-2 tail-decoder" aria-label="Karmic Tail three-number and birth-date decoder">
          <div ref={inputColRef} className="tail-stack tail-decoder-input">
            <div className="tail-mode-grid" role="group" aria-label="Choose lookup method">
              {MODE_ORDER.map((key, idx) => {
                const active = mode === key;
                const isNumbers = key === 'numbers';
                return (
                  <button
                    key={key}
                    ref={el => {
                      modeRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-pressed={active}
                    className={`tail-mode-btn${active ? ' is-active' : ''}`}
                    onKeyDown={event => handleModeKeyDown(event, idx)}
                    onClick={() => switchMode(key)}
                  >
                    <span className="tail-mode-title">
                      {isNumbers ? <Hash size={15} aria-hidden="true" /> : <Calendar size={15} aria-hidden="true" />}
                      <span>{isNumbers ? 'Enter three numbers' : 'Use my birth date'}</span>
                    </span>
                    <span className="tail-mode-sub">
                      {isNumbers ? 'No birth date needed' : 'Local Rule v1.1 math'}
                    </span>
                  </button>
                );
              })}
            </div>

            <form
              className="tail-stack"
              autoComplete="off"
              noValidate
              onSubmit={e => {
                e.preventDefault();
                const next = decodeTail(mode, value);
                setResult(next);
                if ('error' in next) {
                  input.current?.focus();
                  return;
                }
                setRevealNonce(n => n + 1);
              }}
            >
              <label htmlFor="tail-input" className="tail-input-label">
                {dateMode ? 'Birth date' : 'Three numbers in order (Inner, Middle, Outer)'}
              </label>
              <input
                key={mode}
                ref={input}
                id="tail-input"
                type={dateMode ? 'date' : 'text'}
                inputMode={dateMode ? undefined : 'text'}
                required
                autoComplete="off"
                spellCheck={dateMode ? undefined : false}
                min={dateMode ? '1900-01-01' : undefined}
                max={dateMode ? localDay(new Date()) : undefined}
                placeholder={dateMode ? undefined : '12-16-4 or 12 16 4'}
                aria-describedby="tail-hint tail-error"
                aria-invalid={!!error}
                value={value}
                onChange={e => {
                  setValue(e.target.value);
                  setResult(undefined);
                }}
              />

              {!dateMode && (
                <div className="tail-sample-bar" aria-label="Try example three-number inputs">
                  <span className="tail-sample-label">Try example:</span>
                  <button
                    type="button"
                    className="tail-sample-chip tabular"
                    onClick={() => runSample('12-16-4')}
                  >
                    12-16-4
                  </button>
                  <button
                    type="button"
                    className="tail-sample-chip tabular"
                    onClick={() => runSample('12 16 4')}
                  >
                    12 16 4
                  </button>
                </div>
              )}

              <p id="tail-error" role="alert">{error}</p>

              <div className="tail-row">
                <button type="submit" className="ap-btn ap-btn-gold">
                  {result?.status === 'catalog-miss'
                    ? 'Retry'
                    : dateMode
                      ? 'Calculate from birth date'
                      : 'Look up three numbers'}
                </button>
                <button type="button" className="ap-btn ap-btn-brass" onClick={clear}>
                  Clear
                </button>
              </div>

              {tail && (
                <div className="tail-match-banner">
                  <div className="tail-match-banner-copy">
                    <span className="tail-match-kicker tabular">
                      <Check size={14} aria-hidden="true" />
                      {chart ? `Birth date match: ${tail.key}` : `Matched ${tail.key}`}
                    </span>
                    <strong className="font-display">{tail.title}</strong>
                  </div>
                  <a
                    href="#tail-result-folio"
                    className="tail-match-jump"
                    onClick={jumpToResultFolio}
                  >
                    <span>Jump to reading</span>
                    <ArrowDown size={14} aria-hidden="true" />
                  </a>
                </div>
              )}

              <p id="tail-hint" className="tail-meta-note">
                {dateMode
                  ? 'Calculated locally in your browser under Rule v1.1. Your birth date is never sent, saved, or carried across pages.'
                  : 'Dashes or spaces resolve the same way (12-16-4 or 12 16 4). Order is preserved — unknown combinations are never reordered or force-matched.'}
              </p>
            </form>

            <p className="tail-disclaimer">{disclaimer}</p>
          </div>

          <div
            id="tail-reading-panel"
            ref={readingRef}
            tabIndex={-1}
            className={`tail-reading tail-stack${tail ? ' is-matched' : ''}`}
          >
            <div ref={readingHeadRef} className="tail-reading-head" role="status" aria-live="polite">
              {tail && (
                <>
                  <p className="tail-code-eyebrow is-matched tabular">
                    <Check size={14} aria-hidden="true" />
                    <span>{chart ? `Birth date result: ${tail.key}` : `Matched code: ${tail.key}`}</span>
                  </p>
                  <h2>{tail.title}</h2>
                  <div className="tail-reading-actions">
                    <a
                      href="#tail-result-folio"
                      className="ap-btn ap-btn-gold tail-jump-btn"
                      onClick={jumpToResultFolio}
                    >
                      <span>Read full practice &amp; 5-step reset</span>
                      <ArrowDown size={15} aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      className="ap-btn ap-btn-quiet tail-edit-btn"
                      onClick={returnToInput}
                    >
                      Change code
                    </button>
                  </div>
                </>
              )}
              {showExample && (
                <>
                  <p className="tail-code-eyebrow tabular">Example lookup: {EXAMPLE.key} (same as 12 16 4)</p>
                  <h2>{EXAMPLE.title}</h2>
                </>
              )}
              {unmatched && (
                <>
                  <p className="tail-code-eyebrow is-warn tabular">Not in the 26 solo patterns</p>
                  <h2>{unmatched.code} has no exact match</h2>
                </>
              )}
              {result?.status === 'invalid' && (
                <>
                  <p className="tail-code-eyebrow is-warn">Check your entry</p>
                  <h2>{dateMode ? 'Enter a valid birth date' : 'Enter three numbers from 1 to 22'}</h2>
                </>
              )}
            </div>

            {result?.status === 'catalog-miss' && (
              <>
                <p role="alert">{result.chart.karmicTail.key} — The reading is unavailable. Please retry.</p>
                <MathTrace chart={result.chart} />
              </>
            )}

            {tail && (
              <>
                <ThreeNumbers tail={tail} />
                <div className="tail-reading-question">
                  <span className="tail-question-label">Reflection question</span>
                  <p>“{tail.reflectionQuestion}”</p>
                </div>
              </>
            )}

            {showExample && (
              <>
                <ThreeNumbers tail={EXAMPLE} />
                <div className="tail-reading-question">
                  <span className="tail-question-label">Reflection question</span>
                  <p>“{EXAMPLE.reflectionQuestion}”</p>
                </div>
                <p className="tail-meta-note">
                  Enter your own three numbers on the left (dashes or spaces), or choose Use my birth date to derive them locally.
                </p>
              </>
            )}

            {unmatched && (
              <div className="tail-fallback-card tail-stack">
                <p>
                  ArcanaPair keeps your exact Inner, Middle, Outer order and never reorders digits or force-matches a nearby code. Only 26 triples arise from Rule v1.1 solo birth-date math.
                </p>
                <div className="tail-fallback-actions">
                  <button
                    type="button"
                    className="ap-btn ap-btn-gold"
                    onClick={() => switchMode('date', true)}
                  >
                    Use my birth date
                  </button>
                  <a
                    href="#archive-26-heading"
                    className="ap-btn ap-btn-brass"
                    onClick={browseAllArchive}
                  >
                    Browse all 26 free patterns
                  </a>
                  <button
                    type="button"
                    className="tail-sample-chip tabular"
                    onClick={() => runSample('12-16-4')}
                  >
                    Try example 12-16-4
                  </button>
                </div>
              </div>
            )}

            {result?.status === 'invalid' && (
              <div className="tail-fallback-card tail-stack">
                <p>
                  {dateMode
                    ? 'Enter a calendar date from January 1, 1900 through today, or switch to Enter three numbers if you already know your code.'
                    : 'Enter three whole numbers between 1 and 22 in Inner, Middle, Outer order, separated by dashes or spaces.'}
                </p>
                <div className="tail-fallback-actions">
                  {dateMode ? (
                    <button
                      type="button"
                      className="ap-btn ap-btn-gold"
                      onClick={() => switchMode('numbers', true)}
                    >
                      Enter three numbers
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ap-btn ap-btn-gold"
                      onClick={() => runSample('12-16-4')}
                    >
                      Try example 12-16-4
                    </button>
                  )}
                  <a
                    href="#archive-26-heading"
                    className="ap-btn ap-btn-brass"
                    onClick={browseAllArchive}
                  >
                    Browse all 26 free patterns
                  </a>
                </div>
              </div>
            )}

            {chart && <MathTrace chart={chart} />}
          </div>
        </section>

        {tail && (
          <section
            id="tail-result-folio"
            ref={resultFolioRef}
            tabIndex={-1}
            className="tail-result-folio"
            aria-label="Your reading"
          >
            <div className="tail-result-main tail-stack">
              <span className="tail-result-badge tabular">Triad {tail.key} — {tail.title}</span>
              <h2>{tail.reflectionQuestion}</h2>
              <p className="tail-result-pattern">{tail.corePattern}</p>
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
              <p className="tail-disclaimer">{disclaimer}</p>
            </div>
          </section>
        )}

        <aside className="ap-v3-inlay is-emerald tail-compare" aria-label="Compare two charts or inspect the couples sample report">
          <div className="tail-compare-copy">
            <h2>{tail ? 'See how two charts meet in everyday life' : 'How do two charts fit together?'}</h2>
            <p>
              Compare two charts on the Compatibility Calculator for shared routines, emotional safety cues, and conflict repair prompts — or read an unedited couples sample report first. Neither your numbers nor your birth date carry over, and nothing here predicts relationship outcomes.
            </p>
            <p className="tail-pricing-note">
              Free 3-number lookup, all 26 practices, and full sample report. Optional one-time printable editions: Couples $19.99, Personal $9.99, Family $29.99 (never auto-renews).
            </p>
          </div>
          <div className="tail-compare-actions">
            <a className="ap-btn ap-btn-gold" href="/compatibility">
              <span>Compare our charts</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="ap-btn ap-btn-brass" href="/sample-report">
              <BookOpen size={15} aria-hidden="true" />
              <span>Inspect couples sample report</span>
            </a>
          </div>
        </aside>

        <section className="tail-faq-spread" aria-label="Frequently asked questions">
          <div className="tail-faq-intro tail-stack">
            <h2>Reading your karmic tail</h2>
            <p className="tail-formula-note tabular">
              Example: December 22, 2004 gives 22 + 12 + 6 = 40. The outer number D is 40 → 4, the center E is 40 + 4 = 44 → 8, the inner is 4 + 8 = 12, and the middle is 4 + 12 = 16. In reading order, the code is <strong>12-16-4</strong>.
            </p>
            <p className="tail-faq-links">
              <a className="ap-chart-link" href="/">Explore your full Destiny Matrix</a>,{' '}
              <a className="ap-chart-link" href="/arcana">read the 22 Major Arcana meanings</a>, or{' '}
              <a className="ap-chart-link" href="/sample-report">inspect the couples sample report</a>.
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

        <Archive
          myKey={tail?.key}
          root={archiveRoot}
          query={archiveQuery}
          expanded={archiveExpanded}
          headingRef={archiveHeadingRef}
          onRootChange={setArchiveRoot}
          onQueryChange={setArchiveQuery}
          onExpandedChange={setArchiveExpanded}
        />
      </div>
    </div>
  );
}
