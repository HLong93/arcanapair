import { useEffect, useRef, useState } from 'react';
import '../styles/karmic-decoder.css';
import '../styles/karmic-child-pages.css';
import '../styles/monograph-sheet.css';
import { ArrowUpRight, Check, ChevronDown, ChevronUp, Compass, Copy, Download, Search } from 'lucide-react';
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

const EXAMPLE = findCanonicalKarmicTail('15-8-11');
const ROOT_FILTERS = ['all', 3, 6, 9, 12, 15, 18, 21] as const;
const disclaimer = 'For entertainment only. This is a symbolic reflection exercise, not evidence of a past life, a diagnosis, or a verdict on your relationships.';

function ThreeNumbers({ tail }: { tail: KarmicTailEntry }) {
  return (
    <ol className="tail-nodes" aria-label="Your three numbers in reading order">
      {(
        [
          ['Inner', 'A tendency', tail.inner],
          ['Middle', 'A tension', tail.middle],
          ['Outer', 'A practice', tail.outer],
        ] as const
      ).map(([position, meaning, n]) => {
        const arc = getArcana(n);
        return (
          <li key={position}>
            <a href={`/arcana/${n}`}>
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

function Archive({ myKey }: { myKey?: string }) {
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
          <h2 id="archive-26-heading">All 26 karmic tail meanings</h2>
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
  const [mode, setMode] = useState<DecoderMode>('date');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Decoding>();
  const [archiveVersion, setArchiveVersion] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dateMode = mode === 'date';
  const error = result && 'error' in result ? result.error : undefined;
  const matched = result?.status === 'matched' ? result : undefined;
  const chart = matched?.chart;
  const tail = matched?.entry;
  const example = !value && !result ? EXAMPLE : undefined;

  function clear() {
    setValue('');
    setResult(undefined);
    setArchiveVersion(v => v + 1);
  }
  useEffect(() => {
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);

  return (
    <div className="ap-page-stage ap-calculator-page">
      <div className="ap-editorial-shell tail-page">
        <header className="ap-route-hero">
          <h1>Karmic Tail Calculator</h1>
          <p>Find your three numbers, then try one small change to a familiar habit.</p>
        </header>

        <section className="ap-v3-folio-card ap-route-panel ap-split-2 tail-decoder" aria-label="Three-number decoder">
          <div className="tail-stack tail-decoder-input">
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
                if ('error' in next) input.current?.focus();
              }}
            >
              <label htmlFor="tail-input" className="tail-input-label">
                {dateMode ? 'Birth date' : 'Inner – Middle – Outer'}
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
                placeholder={dateMode ? undefined : 'e.g. 15-8-11'}
                aria-describedby="tail-hint tail-error"
                aria-invalid={!!error}
                value={value}
                onChange={e => { setValue(e.target.value); setResult(undefined); }}
              />
              <p id="tail-error" role="alert">{error}</p>
              <div className="tail-row">
                <button type="submit" className="ap-btn ap-btn-gold">
                  {result?.status === 'catalog-miss' ? 'Retry' : 'Decode my numbers'}
                </button>
                <button type="button" className="ap-btn ap-btn-brass" onClick={clear}>
                  Clear my data
                </button>
              </div>
              <p id="tail-hint" className="tail-meta-note">
                Your date stays in this browser. You can enter three numbers instead.
              </p>
            </form>
            <p className="tail-disclaimer">{disclaimer}</p>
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
                  <p className="tail-code-eyebrow tabular">Example: {example.key}</p>
                  <h2>{example.title}</h2>
                </>
              )}
            </div>
            {result?.status === 'catalog-miss' && (
              <>
                <p role="alert">{result.chart.karmicTail.key} — The reading is unavailable. Please retry.</p>
                <MathTrace chart={result.chart} />
              </>
            )}
            {!tail && !example && result?.status !== 'catalog-miss' && (
              <p className="tail-placeholder-note">Your three numbers will appear here after you decode them.</p>
            )}
            {tail && <ThreeNumbers tail={tail} />}
            {example && (
              <>
                <ThreeNumbers tail={example} />
                <p className="tail-example-prompt">For example, ask: “Can I take a moment before saying yes?”</p>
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

        {!error && result?.status !== 'catalog-miss' && (
          <aside className="ap-v3-inlay is-emerald tail-compare">
            <div>
              <h2>How do your habits fit together?</h2>
              <p>Compare two charts for conversation starters about shared routines and how you each handle disagreements. Your date won’t carry over.</p>
            </div>
            <a className="ap-btn ap-btn-gold" href="/compatibility">Compare our charts</a>
          </aside>
        )}

        <section className="tail-faq-spread" aria-label="Frequently asked questions">
          <div className="tail-faq-intro tail-stack">
            <h2>Reading your karmic tail</h2>
            <p className="tail-formula-note tabular">
              Example: July 14, 1988 gives 14 + 7 + 8 = 29. The outer number is 11, the center is 29 + 11 → 4, the inner is 11 + 4 = 15 and the middle is 11 + 15 → 8. The code is <strong>15-8-11</strong>.
            </p>
            <p className="tail-faq-links">
              <a className="ap-chart-link" href="/">Explore your full Destiny Matrix</a> or{' '}
              <a className="ap-chart-link" href="/arcana">read the 22 Major Arcana meanings</a>.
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

        <Archive key={archiveVersion} myKey={tail?.key} />
      </div>
    </div>
  );
}
