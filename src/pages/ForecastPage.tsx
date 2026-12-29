import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, LockKeyhole, RotateCcw } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { FORECAST_FAQ } from '../data/forecast';
import { finishChartTask, startChartTask, track } from '../lib/analytics';
import { calculateForecast, forecastSummary, type Forecast } from '../lib/forecast';

const EXAMPLE = calculateForecast(7, 14)!;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function YearSpread({ reading }: { reading: Forecast | null }) {
  const { card, months } = reading ?? EXAMPLE;
  return (
    <figure className="forecast-spread">
      <div className="forecast-cards" aria-hidden="true">
        <svg className="forecast-dial" viewBox="0 0 400 400" fill="none" stroke="currentColor">
          <circle cx="200" cy="200" r="196" strokeWidth="0.6" />
          <circle cx="200" cy="200" r="188" pathLength="120" strokeDasharray="0.08 0.92" strokeWidth="6" />
          <circle cx="200" cy="200" r="180" strokeWidth="0.6" />
          <circle cx="200" cy="200" r="180" pathLength="12" strokeDasharray="0.02 0.98" strokeWidth="18" />
          <path d="M200 24l3 12 9 3-9 3-3 12-3-12-9-3 9-3z" fill="currentColor" />
        </svg>
        <ArcanaCardArt className="forecast-left" number={months[0].number} finish="copper-espresso" />
        <ArcanaCardArt className="forecast-right" number={months[6].number} finish="emerald-gold" />
        <ArcanaCardArt className="forecast-center" number={card.number} finish="ivory-gold" />
      </div>
      <figcaption>{reading ? 'Your 2027 card' : 'Example for July 14'}: {card.roman} {card.title}</figcaption>
    </figure>
  );
}

function ShareCard({ reading }: { reading: Forecast }) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'manual'>('idle');
  const text = forecastSummary(reading);
  async function copy() {
    setStatus('copying');
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      track('export', { format: 'year-card-text' });
    } catch {
      setStatus('manual');
    }
  }
  return (
    <div className="forecast-share">
      <button type="button" className="ap-btn ap-btn-gold" onClick={copy} disabled={status === 'copying'}>
        {status === 'copied' ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}
        Copy my year card
      </button>
      <p role="status" className="forecast-note">
        {status === 'manual' ? 'Clipboard unavailable. Select and copy the text below.' :
          status === 'copied' ? 'Copied without your birthday. Paste it wherever you like.' :
            'Copies your themes, one question and a link, without your birthday.'}
      </p>
      {status === 'manual' && (
        <textarea className="ap-input" aria-label="Year card summary" readOnly rows={6} value={text} onFocus={e => e.target.select()} />
      )}
    </div>
  );
}

function ReflectionGuide({ reading }: { reading: Forecast }) {
  const { card, months } = reading;
  const prompts = [
    ['All year', card],
    ['January – June', months[0]],
    ['July – December', months[6]],
  ] as const;
  return (
    <section className="forecast-section" aria-labelledby="forecast-prompts">
      <h2 id="forecast-prompts">Three questions for your journal</h2>
      <ol className="forecast-questions">
        {prompts.map(([period, entry]) => (
          <li key={period}>
            <span>{period}</span>
            <h3>{entry.keyword}</h3>
            <p>{entry.reflectionPrompt}</p>
          </li>
        ))}
      </ol>
      <details>
        <summary>Explore all 12 monthly themes</summary>
        <ul className="forecast-calendar">
          {months.map((entry, i) => (
            <li key={MONTHS[i]}>
              <details>
                <summary>{MONTHS[i]}<strong>{entry.keyword}</strong></summary>
                <a href={`/arcana/${entry.number}`}>{entry.roman} {entry.title}</a>
                <p>{entry.firstAction}</p>
              </details>
            </li>
          ))}
        </ul>
      </details>
      <div className="forecast-next">
        <div>
          <h2>What would you ask each other?</h2>
          <p>Compare two charts for free, or look inside the optional Couples Edition for conversation exercises and a deeper reading.</p>
        </div>
        <div className="forecast-actions">
          <a className="ap-btn ap-btn-brass" href="/compatibility" onClick={() => track('cta_click', { operation: 'compatibility' })}>
            Compare our charts <ArrowRight size={16} aria-hidden />
          </a>
          <a href="/sample-report" onClick={() => track('cta_click', { operation: 'sample-report' })}>Read the sample report</a>
        </div>
      </div>
    </section>
  );
}

export default function ForecastPage() {
  const [reading, setReading] = useState<Forecast | null>(null);
  const [error, setError] = useState<'month' | 'day' | null>(null);
  const month = useRef<HTMLInputElement>(null);
  const day = useRef<HTMLInputElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const restarting = useRef(false);

  useEffect(() => {
    if (reading) resultHeading.current?.focus();
    else if (restarting.current) month.current?.focus();
  }, [reading]);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startChartTask();
    const m = month.current!.value.trim();
    const d = day.current!.value.trim();
    const validMonth = /^(0?[1-9]|1[0-2])$/.test(m);
    const result = validMonth && /^\d{1,2}$/.test(d) ? calculateForecast(Number(m), Number(d)) : null;
    if (!result) {
      setError(validMonth ? 'day' : 'month');
      (validMonth ? day : month).current?.focus();
      finishChartTask('invalid_date');
      return;
    }
    setReading(result);
    finishChartTask();
  }

  return (
    <div className="ap-page-stage forecast">
      <div className="ap-editorial-shell">
        <div className="forecast-hero">
          <div className="forecast-intro">
            <h1 className={reading ? 'forecast-small-title' : undefined}>2027 Personal Year Card Calculator</h1>
            {reading ? (
              <>
                <h2 tabIndex={-1} ref={resultHeading}>{reading.card.roman} {reading.card.title}</h2>
                <p className="forecast-keyword">{reading.card.keyword}</p>
                <p>{reading.card.annualTheme}</p>
                <dl className="forecast-halves">
                  <div><dt>Jan–Jun</dt><dd>{reading.months[0].keyword}</dd></div>
                  <div><dt>Jul–Dec</dt><dd>{reading.months[6].keyword}</dd></div>
                </dl>
                <div className="forecast-actions">
                  <a href={`/arcana/${reading.card.number}`}>Read the card meaning</a>
                  <button className="ap-hairline-link" type="button" onClick={() => { restarting.current = true; setReading(null); }}>
                    <RotateCcw size={14} aria-hidden /> Try another date
                  </button>
                </div>
                <ShareCard reading={reading} />
              </>
            ) : (
              <>
                <p className="forecast-lead">Find your 2027 tarot card, a theme for each half of the year and three questions to take to your journal.</p>
                <noscript>Enable JavaScript to calculate your card on this device, or follow the steps below.</noscript>
                <form onSubmit={calculate} autoComplete="off" noValidate data-clarity-mask="true" onInput={() => setError(null)}>
                  <div className="forecast-fields">
                    <label>Birth month
                      <input className="ap-input" inputMode="numeric" placeholder="MM" ref={month} required
                        aria-invalid={error === 'month'} aria-describedby={error === 'month' ? 'forecast-error' : undefined} />
                    </label>
                    <label>Birth day
                      <input className="ap-input" inputMode="numeric" placeholder="DD" ref={day} required
                        aria-invalid={error === 'day'} aria-describedby={error === 'day' ? 'forecast-error' : undefined} />
                    </label>
                    <button className="ap-btn ap-btn-gold" type="submit">Reveal my card <ArrowRight size={17} aria-hidden /></button>
                  </div>
                  {error && <p id="forecast-error" role="alert">{error === 'month' ? 'Enter a month from 1 to 12.' : 'Enter a valid day for that month. February 29 is welcome.'}</p>}
                  <p className="forecast-note"><LockKeyhole size={14} aria-hidden /> Free, no sign-in. Your date stays in this tab.</p>
                </form>
              </>
            )}
            <p className="forecast-note">For entertainment and self-reflection only. This isn’t a prediction or professional advice.</p>
          </div>
          <YearSpread reading={reading} />
        </div>
        {reading && <ReflectionGuide reading={reading} />}
        <section className="forecast-section forecast-method" id="calendar-method">
          <h2>How the 2027 forecast works</h2>
          <div>
            <p>Start with 2027: 2 + 0 + 2 + 7 = 11. If your birth day is above 22, add its digits first. Add that day, your month and 11 together. Only add the digits of the total if it’s over 22.</p>
            <p>For example, July 14 gives 7 + 14 + 11 = 32. Adding 3 + 2 gives 5: <a href="/arcana/5">The Hierophant</a>. January and July open the two halves of the year, one and seven cards further around the deck.</p>
            <a href="/methodology">Read Rule v1.1</a>
          </div>
        </section>
        <section className="forecast-section forecast-method" aria-labelledby="forecast-faq">
          <h2 id="forecast-faq">Frequently asked questions</h2>
          <div>
            {FORECAST_FAQ.map(({ q, a }) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
