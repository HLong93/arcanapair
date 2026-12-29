import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Download, Search } from 'lucide-react';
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
  return <ol className="tail-nodes" aria-label="Your three numbers in reading order">
    {([['Inner', 'A tendency', tail.inner], ['Middle', 'A tension', tail.middle], ['Outer', 'A practice', tail.outer]] as const)
      .map(([position, meaning, n]) => <li key={position}>
        <a href={`/arcana/${n}`}><b>{n}</b><span>{position} — {meaning}<strong>{getArcana(n).title}</strong></span></a>
      </li>)}
  </ol>;
}

function Practice({ tail }: { tail: KarmicTailEntry }) {
  return <div className="tail-practice">
    <p><strong>What to notice:</strong> {tail.shadowLoop}</p>
    <p><strong>Another way to respond:</strong> {tail.growthInvitation}</p>
    <p><strong>In a relationship:</strong> {tail.relationalEcho}</p>
    <p><strong>First practice:</strong> {tail.firstPractice}</p>
    <h3>5-Step Pattern Reset</h3>
    <ol>{tail.fiveStepReset.map(step => <li key={step}>{step}</li>)}</ol>
    <p><strong>This week:</strong> {tail.weeklyStep}</p>
    <p><em>“{tail.affirmation}”</em></p>
  </div>;
}

function MathTrace({ chart }: { chart: MatrixChart }) {
  return <details>
    <summary>How these numbers add up</summary>
    {(['D', 'E', 'D2', 'D1'] as const).map(id => <p key={id}>{id}: {chart.nodes[id].formula}</p>)}
  </details>;
}

function CopyPractice({ tail }: { tail: KarmicTailEntry }) {
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${tailPractices[tail.key]}\n${SITE_ORIGIN}/karmic-tail`);
      setStatus('Practice and link copied. No date or numbers included.');
    } catch {
      setStatus('Select the practice text above to copy it manually.');
    }
  }
  return <div><button type="button" className="ap-btn ap-btn-brass" onClick={copy}>Copy practice only</button>
    <p role="status">{status}</p></div>;
}

function Archive({ myKey }: { myKey?: string }) {
  const [root, setRoot] = useState<(typeof ROOT_FILTERS)[number]>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const matches = KARMIC_TAILS.filter(tail => (root === 'all' || tail.inner === root) &&
    [tail.key, tail.title, tail.corePattern, tail.shadowLoop, tail.affirmation].some(text => text.toLowerCase().includes(q)));
  return <section className="tail-stack" aria-labelledby="archive-26-heading">
    <h2 id="archive-26-heading">All 26 karmic tail meanings</h2>
    <div className="ap-search-box"><Search size={16} aria-hidden="true" />
      <input type="search" className="ap-search-input" aria-label="Search Karmic Tails by numbers or keyword"
        autoComplete="off" placeholder="Search by code or theme" value={query} onChange={e => setQuery(e.target.value)} />
    </div>
    <div className="ap-filter-pill-row" role="group" aria-label="Filter by inner number">
      {ROOT_FILTERS.map(value => <button type="button" key={value} aria-pressed={root === value}
        className={`ap-filter-pill${root === value ? ' is-active' : ''}`}
        onClick={() => { playSwitchDetent(); setRoot(value); }}>
        {value === 'all' ? 'All 26 Triads' : `Inner Root ${value}`}
      </button>)}
    </div>
    <p role="status">{matches.length ? `${matches.length} shown` : 'No matches. Try another number or clear the filters.'}</p>
    <div className="ap-tail-archive-list">{matches.map(tail => {
      const mine = tail.key === myKey;
      const open = tail.key === expanded;
      return <article key={tail.key} className={`ap-tail-archive-card${mine ? ' is-mine' : open ? ' is-open' : ''}`}>
        <button type="button" className="ap-tail-archive-trigger" aria-expanded={open}
          onClick={() => { playSwitchDetent(); setExpanded(open ? null : tail.key); }}>
          <span className="tail-row"><span className="ap-tail-code-badge tabular">{tail.key}</span>
            <strong className="font-display">{tail.title}</strong>{mine && <span>Your result</span>}</span>
          {open ? <ChevronUp /> : <ChevronDown />}
        </button>
        {open && <div className="ap-tail-archive-body">
          <p>{mine ? 'Your result' : 'Example'}: {tail.corePattern}</p>
          <p>{tail.reflectionQuestion}</p><p>{tailPractices[tail.key]}</p><Practice tail={tail} />
        </div>}
      </article>;
    })}</div>
  </section>;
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

  return <div className="ap-page-stage ap-calculator-page">
    <div className="ap-editorial-shell tail-page">
      <header className="ap-route-hero">
        <h1>Karmic Tail Calculator</h1>
        <p>Find your three numbers, then try one small change to a familiar habit.</p>
      </header>
      <section className="ap-v3-folio-card ap-route-panel ap-split-2 tail-decoder" aria-label="Three-number decoder">
        <div className="tail-stack">
          <div className="tail-row" role="group" aria-label="Choose how to decode">
            {(['date', 'numbers'] as const).map(key => <button key={key} type="button" aria-pressed={mode === key}
              className={`ap-filter-pill${mode === key ? ' is-active' : ''}`}
              onClick={() => { if (key !== mode) { clear(); setMode(key); } }}>
              {key === 'date' ? 'From birth date' : 'I know my numbers'}
            </button>)}
          </div>
          <form className="tail-stack" autoComplete="off" noValidate onSubmit={e => {
            e.preventDefault();
            const next = decodeTail(mode, value);
            setResult(next);
            if ('error' in next) input.current?.focus();
          }}>
            <label htmlFor="tail-input">{dateMode ? 'Birth date' : 'Inner – Middle – Outer'}</label>
            <input key={mode} ref={input} id="tail-input" type={dateMode ? 'date' : 'text'} required autoComplete="off"
              min={dateMode ? '1900-01-01' : undefined} max={dateMode ? localDay(new Date()) : undefined}
              placeholder={dateMode ? undefined : 'e.g. 15-8-11'} aria-describedby="tail-hint tail-error" aria-invalid={!!error}
              value={value} onChange={e => { setValue(e.target.value); setResult(undefined); }} />
            <p id="tail-error" role="alert">{error}</p>
            <div className="tail-row">
              <button type="submit" className="ap-btn ap-btn-gold">{result?.status === 'catalog-miss' ? 'Retry' : 'Decode my numbers'}</button>
              <button type="button" className="ap-btn ap-btn-brass" onClick={clear}>Clear my data</button>
            </div>
            <p id="tail-hint">Your date stays in this browser. You can enter three numbers instead.</p>
          </form>
          <p>{disclaimer}</p>
        </div>
        <div className="tail-reading tail-stack">
          <div role="status">
            {tail && <><p>Your three numbers: {tail.key}</p><h2>{tail.title}</h2></>}
            {example && <><p>Example: {example.key}</p><h2>{example.title}</h2></>}
          </div>
          {result?.status === 'catalog-miss' && <><p role="alert">{result.chart.karmicTail.key} — The reading is unavailable. Please retry.</p>
            <MathTrace chart={result.chart} /></>}
          {!tail && !example && result?.status !== 'catalog-miss' && <p>Your three numbers will appear here after you decode them.</p>}
          {tail && <ThreeNumbers tail={tail} />}
          {example && <><ThreeNumbers tail={example} /><p>For example, ask: “Can I take a moment before saying yes?”</p></>}
          {chart && <MathTrace chart={chart} />}
        </div>
      </section>
      {tail && <section className="tail-stack tail-result" aria-label="Your reading">
        <h2>{tail.reflectionQuestion}</h2>
        <p>{tail.corePattern}</p>
        <p><strong>Try this today:</strong> {tailPractices[tail.key]}</p>
        <CopyPractice tail={tail} />
        <details><summary>Read the 5-Step Pattern Reset</summary><Practice tail={tail} /></details>
        {chart && <><p>Anyone you share the PNG with can see your three numbers. Clearing this page won’t delete saved copies.</p>
        <div className="tail-row">
          <button type="button" className="ap-btn ap-btn-brass" onClick={() => onInspectNode(chart, 'D1')}><Compass size={16} /> Inspect the chart math</button>
          <button type="button" className="ap-btn ap-btn-brass" onClick={() => onOpenPoster(chart, 'midnight', 'karmic-card')}><Download size={16} /> Export Karmic Card PNG</button>
        </div></>}
        <p>{disclaimer}</p>
      </section>}
      {!error && result?.status !== 'catalog-miss' && <aside className="ap-v3-inlay is-emerald tail-compare">
        <div><h2>How do your habits fit together?</h2>
          <p>Compare two charts for conversation starters about shared routines and how you each handle disagreements. Your date won’t carry over.</p></div>
        <a className="ap-btn ap-btn-gold" href="/compatibility">Compare our charts</a>
      </aside>}
      <section className="tail-stack tail-faq" aria-label="Frequently asked questions">
        <h2>Reading your karmic tail</h2>
        <p>Example: July 14, 1988 gives 14 + 7 + 8 = 29. The outer number is 11, the center is 29 + 11 → 4, the inner is 11 + 4 = 15 and the middle is 11 + 15 → 8. The code is 15-8-11.</p>
        {KARMIC_FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p><a className="ap-chart-link" href="/">Explore your full Destiny Matrix</a> or <a className="ap-chart-link" href="/arcana">read the 22 Major Arcana meanings</a>.</p>
      </section>
      <Archive key={archiveVersion} myKey={tail?.key} />
    </div>
  </div>;
}
