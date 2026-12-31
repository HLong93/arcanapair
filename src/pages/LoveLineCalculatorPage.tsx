import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { ArcanaSigil } from '../components/ArcanaSigils';
import { getArcana } from '../data/arcana';
import { calculateLoveLine, LOVE_LINE_IDS, type LoveLineId, type LoveLineReading, type LoveLineResult } from '../lib/loveLine';
import type { NodeId } from '../types/matrix';
import '../styles/love-line.css';

const meanings: Record<LoveLineId, { title: string; prompt: string }> = {
  D2: { title: 'Starting point', prompt: 'What familiar habit do I bring into close relationships?' },
  L: { title: 'Love position', prompt: 'How do I show affection, and how do I like to receive it?' },
  M: { title: 'Shared bridge', prompt: 'How do my choices about time and resources express what I value?' },
};

// A page-local schematic of the personal diamond and its lower-right channel.
// The positions are keyed by node ID, never by number (values can repeat).
const points = {
  A: [32, 210], B: [210, 32], C: [388, 210], D: [210, 388], E: [210, 210],
  F: [84, 84], G: [336, 84], H: [336, 336], I: [84, 336],
  D2: [210, 322], L: [238, 294], M: [266, 266], K: [294, 238], C2: [322, 210],
} as const satisfies Partial<Record<NodeId, readonly [number, number]>>;

type PointId = keyof typeof points;

function PersonalDiagram({ reading }: { reading: LoveLineReading }) {
  const { chart } = reading;
  return (
    <figure className="love-diagram" data-clarity-mask="true">
      <svg viewBox="0 0 420 420" role="img" aria-labelledby="love-chart-title love-chart-desc">
        <title id="love-chart-title">Personal Destiny Matrix — love line</title>
        <desc id="love-chart-desc">The highlighted lower-right diagonal starts at D2, passes through L and ends at M. The numbers in order are {chart.loveLine.join(', ')}.</desc>
        <g fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.55">
          <circle cx="210" cy="210" r="181" />
          <path d="M32 210 210 32 388 210 210 388Z M84 84H336V336H84Z" />
          <path d="M32 210H388 M210 32V388 M84 84 336 336 M336 84 84 336" />
          <path d="M266 266 322 210" strokeDasharray="4 4" />
        </g>
        <path d="M210 322 238 294 266 266" stroke="var(--gold-bright)" strokeWidth="5" fill="none" />
        {(Object.keys(points) as PointId[]).map(id => {
          const [x, y] = points[id];
          const highlighted = LOVE_LINE_IDS.some(key => key === id);
          const radius = highlighted ? 17 : id === 'E' ? 22 : 15;
          return (
            <g key={id} transform={`translate(${x} ${y})`} className={highlighted ? 'love-point is-line' : 'love-point'}>
              <circle r={radius} />
              <text y="5.5" textAnchor="middle">{chart.nodes[id].value}</text>
              {highlighted && <text className="love-point-id" x="23" y="17">{id}</text>}
            </g>
          );
        })}
      </svg>
      <figcaption>Personal chart detail. Follow the gold circles from the lower axis up and to the right: <strong>D2 → L → M</strong>. The dotted continuation belongs to the money line.</figcaption>
    </figure>
  );
}

const sourceNames: Partial<Record<NodeId, string>> = { A: 'Birth day', B: 'Birth month', C: 'Birth year' };

function Arithmetic({ reading }: { reading: LoveLineReading }) {
  return (
    <section className="love-math ap-v3-folio-card" aria-labelledby="love-math-heading" data-clarity-mask="true">
      <h2 id="love-math-heading">How your three numbers are calculated</h2>
      <p>Keep numbers from 1 to 22 as they are. For anything higher, add its digits until the result is 22 or less. Each new sum uses the values from the earlier rows.</p>
      <p>The chart calculates M before L because L uses M. Read the finished line in the order D2, L, M.</p>
      <ol className="love-ledger tabular">
        {reading.trace.map(row => (
          <li key={row.id}>
            <div>
              <strong>{row.id} — {sourceNames[row.id] ?? row.label}</strong>
              {row.parents.length > 0 && <span>{row.parents.join(' + ')}</span>}
            </div>
            <div>
              <span>{row.operands.length > 1 ? `${row.operands.join(' + ')} = ${row.raw}` : row.raw}</span>
              {row.steps.map((step, index) => (
                <span key={index}>{step.from} → {step.expression} = {step.to}</span>
              ))}
              {!row.steps.length && <span>No reduction needed.</span>}
            </div>
            <strong>{row.id} = {row.value}</strong>
          </li>
        ))}
      </ol>
      <a className="ap-chart-link" href="/methodology">Read the Rule v1.1 methodology</a>
    </section>
  );
}

function Results({ reading }: { reading: LoveLineReading }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [reading]);
  return (
    <div className="love-results" data-clarity-mask="true">
      <section aria-labelledby="love-result-heading">
        <h2 id="love-result-heading" className="tabular" ref={heading} tabIndex={-1}>Your love line: {reading.chart.loveLine.join(' – ')}</h2>
        <div className="love-columns">
          <PersonalDiagram reading={reading} />
          <ol className="love-positions" aria-label="Three love line positions in reading order">
            {LOVE_LINE_IDS.map((id, index) => {
              const position = reading.positions[index];
              const arcana = getArcana(position.value);
              return (
                <li key={id}>
                  <div className="love-position-head">
                    <ArcanaSigil number={position.value} size={36} tone="brass" decorative />
                    <div>
                      <span>{id} — {meanings[id].title}</span>
                      <h3 className="tabular">{position.value} — {arcana.title}</h3>
                    </div>
                  </div>
                  <p>{arcana.loveTheme}</p>
                  <p className="love-question">{meanings[id].prompt}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <Arithmetic reading={reading} />
    </div>
  );
}

export default function LoveLineCalculatorPage() {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<LoveLineResult>();
  const error = result?.status === 'invalid' ? result.error : undefined;

  function clear() {
    if (input.current) input.current.value = '';
    setResult(undefined);
  }

  useEffect(() => {
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = input.current;
    if (!field) return;
    const next: LoveLineResult = field.validity.badInput
      ? { status: 'invalid', error: 'Enter a valid calendar date. Check the day, month and year.' }
      : calculateLoveLine(field.value);
    setResult(next);
    if (next.status === 'invalid') field.focus();
  }

  return (
    <div className="ap-page-stage ap-calculator-page love-page" data-clarity-mask="true">
      <div className="ap-editorial-shell love-stack">
        <header className="ap-route-hero">
          <h1>Destiny Matrix Love Line Calculator</h1>
          <p>Enter one birth date to find the three numbers on your personal love line and see how each one is calculated.</p>
        </header>
        <section className="ap-v3-folio-card ap-route-panel love-casting" aria-label="Personal love line calculator">
          <form className="no-print" autoComplete="off" noValidate onSubmit={calculate} onInput={() => setResult(undefined)} data-clarity-mask="true">
            <label htmlFor="love-birth-date">Birth date</label>
            <div className="love-controls">
              <input id="love-birth-date" className="ap-input tabular" ref={input} type="date" min="1900-01-01" required autoComplete="off" aria-invalid={!!error} aria-describedby="love-date-hint love-error" data-clarity-mask="true" />
              <button type="submit" className="ap-btn ap-btn-gold">Calculate my love line <ArrowRight size={16} aria-hidden="true" /></button>
              <button type="button" className="ap-btn ap-btn-brass" onClick={() => { clear(); input.current?.focus(); }}>Clear my data</button>
            </div>
            <p role="alert" id="love-error">{error}</p>
            <p id="love-date-hint"><LockKeyhole size={14} aria-hidden="true" /> From January 1, 1900 through today. Your birth date and results stay in this tab and are not saved.</p>
          </form>
          <noscript>Enable JavaScript to calculate your love line locally.</noscript>
          <p>This symbolic reading is for personal reflection. It does not measure compatibility or predict the outcome of a relationship.</p>
        </section>
        {result?.status === 'ready' && <Results reading={result.reading} />}
        <section className="love-guide" aria-labelledby="love-guide-heading">
          <h2 id="love-guide-heading">Where is the love line?</h2>
          <p>On the <a className="ap-chart-link" href="/">personal Destiny Matrix</a>, start at D2, the inner point of the karmic tail. Follow the lower-right diagonal through the love position L to M, the bridge shared with the money line. Read the three positions together as prompts about habits, affection and everyday priorities.</p>
          <p>For example, July 14, 1988 gives <strong className="tabular">15 – 6 – 9</strong>. D2 is 15 and the right inner point C2 is 12. Their sum is 27, so M is 2 + 7 = 9. Adding D2 and M gives 24, so L is 2 + 4 = 6.</p>
        </section>
        <aside className="ap-v3-inlay is-emerald love-compare">
          <div>
            <h2>Want to compare two charts?</h2>
            <p>Couples Compatibility uses two birth dates to explore shared patterns. Your date here won’t carry over.</p>
          </div>
          <a className="ap-btn ap-btn-brass" href="/compatibility">Couples Compatibility</a>
        </aside>
      </div>
    </div>
  );
}
