import { lazy, Suspense, useEffect, useId, useRef, useState, type ClipboardEvent as ReactClipboardEvent, type FormEvent, type ReactNode } from 'react';
import '../styles/forecast.css';
import '../styles/monograph-sheet.css';
import { ArrowRight, Check, ChevronDown, Copy, Download, LockKeyhole, RotateCcw } from 'lucide-react';
import { useBilling } from '../billing';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { MonographDossierPreview } from '../components/MonographDossierPreview';
import type { AppRoute } from '../components/Header';
import { FORECAST_FAQ } from '../data/forecast';
import { finishChartTask, startChartTask, track } from '../lib/analytics';
import {
  formatMonthOption,
  matchMonthQuery,
  MONTHS as DATE_MONTHS,
  parseForecastMonthDay,
  parsePastedBirthDate,
  parseTypedForecastInput,
} from '../lib/dateFields';
import { calculateForecast, forecastSummary, type Forecast } from '../lib/forecast';
import { SKU_CATALOG } from '../lib/checkout';
import type { FolioDraft, OpenEdition } from '../lib/folio';
import type { PosterEdition } from '../lib/posterCanvas';
import type { CheckoutSku } from '../types/matrix';

const LazyPosterExport = lazy(() =>
  import('../components/PosterExport').then((m) => ({ default: m.PosterExport }))
);

export interface ForecastPageProps {
  onNavigate?: (path: AppRoute | `${AppRoute}#${string}`) => void;
  onOpenCheckout?: OpenEdition;
  onOpenForecastPoster?: (
    reading: Forecast,
    edition?: PosterEdition,
    trigger?: HTMLElement | null
  ) => void;
}

const EXAMPLE = calculateForecast(7, 14)!;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function YearSpread({ reading }: { reading: Forecast | null }) {
  const { card, months } = reading ?? EXAMPLE;
  return (
    <figure className={`forecast-spread${reading ? ' is-revealed' : ''}`}>
      <div className="forecast-cards" aria-hidden="true">
        <svg className="forecast-dial" viewBox="0 0 420 420" fill="none" stroke="currentColor">
          <circle cx="210" cy="210" r="204" strokeWidth="0.6" strokeOpacity="0.45" />
          <circle cx="210" cy="210" r="196" pathLength="120" strokeDasharray="0.08 0.92" strokeWidth="5.5" strokeOpacity="0.58" />
          <circle cx="210" cy="210" r="186" strokeWidth="0.7" strokeOpacity="0.7" />
          <circle cx="210" cy="210" r="186" pathLength="12" strokeDasharray="0.025 0.975" strokeWidth="14" strokeOpacity="0.82" />
          <circle cx="210" cy="210" r="154" strokeWidth="0.5" strokeDasharray="2 5" strokeOpacity="0.35" />
          <path d="M210 14l2.8 11 8.2 2.8-8.2 2.8-2.8 11-2.8-11-8.2-2.8 8.2-2.8z" fill="currentColor" stroke="none" />
          <line x1="210" y1="398" x2="210" y2="412" strokeWidth="1" strokeOpacity="0.65" />
          <line x1="8" y1="210" x2="22" y2="210" strokeWidth="1" strokeOpacity="0.55" />
          <line x1="398" y1="210" x2="412" y2="210" strokeWidth="1" strokeOpacity="0.55" />
        </svg>
        <div className="forecast-card-slot forecast-left" key={`l-${months[0].number}`}>
          <ArcanaCardArt number={months[0].number} finish="copper-espresso" />
        </div>
        <div className="forecast-card-slot forecast-right" key={`r-${months[6].number}`}>
          <ArcanaCardArt number={months[6].number} finish="emerald-gold" />
        </div>
        <div className="forecast-card-slot forecast-center" key={`c-${card.number}`}>
          <ArcanaCardArt number={card.number} finish="ivory-gold" />
        </div>
      </div>
      <figcaption>
        <span className="forecast-caption-main">
          {reading ? 'Your 2027 card' : 'Example for July 14'}: {card.roman} {card.title}
        </span>
        <span className="forecast-caption-flanks tabular">
          <span>Jan–Jun {months[0].roman}</span>
          <span className="forecast-caption-sep" aria-hidden="true">/</span>
          <span>Jul–Dec {months[6].roman}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function ShareCard({
  reading,
  onOpenShareCard,
}: {
  reading: Forecast;
  onOpenShareCard: (trigger: HTMLButtonElement) => void;
}) {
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
    <div className="forecast-share no-print">
      <div className="forecast-share-actions">
        <button
          type="button"
          className="ap-btn ap-btn-gold"
          onClick={(event) => onOpenShareCard(event.currentTarget)}
        >
          <Download size={17} aria-hidden="true" />
          Export 9:16 Share Card
        </button>
        <button type="button" className="ap-btn ap-btn-brass" onClick={copy} disabled={status === 'copying'}>
          {status === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
          Copy my year card
        </button>
      </div>
      <p role="status" className="forecast-note">
        {status === 'manual' ? 'Clipboard unavailable. Select and copy the text below.' :
          status === 'copied' ? 'Copied without your birthday. Paste it wherever you like.' :
            'Preview & download a 1080 × 1920 (9:16) card locally, or copy text — birthday and names stay excluded by default.'}
      </p>
      {status === 'manual' && (
        <textarea className="ap-input" aria-label="Year card summary" readOnly rows={6} value={text} onFocus={e => e.target.select()} />
      )}
    </div>
  );
}

function ReflectionGuide({
  reading,
  collectorPreview,
}: {
  reading: Forecast;
  collectorPreview: ReactNode;
}) {
  const { card, months } = reading;
  const prompts = [
    ['All year', card, 'year'],
    ['January – June', months[0], 'h1'],
    ['July – December', months[6], 'h2'],
  ] as const;
  return (
    <section className="forecast-section" aria-labelledby="forecast-prompts">
      <div className="forecast-section-head">
        <h2 id="forecast-prompts">Three questions for your journal</h2>
        <p className="forecast-section-sub">One anchor for the year, and one for each six-month horizon.</p>
      </div>
      <ol className="forecast-questions">
        {prompts.map(([period, entry, tone]) => (
          <li key={period} className={`forecast-q-card is-${tone}`}>
            <div className="forecast-q-meta">
              <span className="forecast-q-period">{period}</span>
              <span className="forecast-q-roman font-lapidary tabular">{entry.roman}</span>
            </div>
            <h3>{entry.keyword}</h3>
            <p>{entry.reflectionPrompt}</p>
          </li>
        ))}
      </ol>
      <details className="forecast-almanac-disclosure no-print">
        <summary>
          <span>Explore all 12 monthly themes</span>
          <ChevronDown size={18} strokeWidth={1.7} aria-hidden="true" />
        </summary>
        <ul className="forecast-calendar">
          {months.map((entry, i) => (
            <li key={MONTHS[i]}>
              <details>
                <summary>
                  <span className="forecast-cal-head">
                    <span className="forecast-cal-month">{MONTHS[i]}</span>
                    <span className="forecast-cal-roman font-lapidary tabular">{entry.roman}</span>
                  </span>
                  <strong>{entry.keyword}</strong>
                </summary>
                <div className="forecast-cal-body">
                  <a href={`/arcana/${entry.number}`}>{entry.roman} {entry.title}</a>
                  <p>{entry.firstAction}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </details>
      <div className="ap-print-only" style={{ marginTop: '12pt' }}>
        <h3>2027 Monthly Transition Cues (Jan–Dec)</h3>
        <div className="ap-table-wrap" style={{ marginTop: '6pt' }}>
          <table className="ap-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Arcana</th>
                <th>Theme</th>
                <th>Monthly cue</th>
              </tr>
            </thead>
            <tbody>
              {months.map((entry, i) => (
                <tr key={MONTHS[i]}>
                  <td>{MONTHS[i]}</td>
                  <td className="tabular">{entry.roman} {entry.title}</td>
                  <td>{entry.keyword}</td>
                  <td>{entry.firstAction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {collectorPreview}
    </section>
  );
}

export default function ForecastPage({
  onNavigate,
  onOpenCheckout,
  onOpenForecastPoster,
}: ForecastPageProps = {}) {
  const [reading, setReading] = useState<Forecast | null>(null);
  const [submittedDate, setSubmittedDate] = useState<{ month: number; day: number } | null>(null);
  const [monthValue, setMonthValue] = useState('');
  const [monthOpen, setMonthOpen] = useState(false);
  const [dayValue, setDayValue] = useState('');
  const [error, setError] = useState<{ field: 'month' | 'day'; message: string } | null>(null);
  const [autoNotice, setAutoNotice] = useState<string | null>(null);
  const [localExportOpen, setLocalExportOpen] = useState(false);
  const localExportTriggerRef = useRef<HTMLElement | null>(null);
  const billing = useBilling();
  const monthWrapRef = useRef<HTMLDivElement>(null);
  const month = useRef<HTMLInputElement>(null);
  const day = useRef<HTMLInputElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const restarting = useRef(false);
  const monthListboxId = useId();

  useEffect(() => {
    if (reading) resultHeading.current?.focus();
    else if (restarting.current) month.current?.focus();
  }, [reading]);

  useEffect(() => {
    if (!monthOpen) return;
    const onDown = (event: MouseEvent) => {
      if (monthWrapRef.current && !monthWrapRef.current.contains(event.target as Node)) {
        setMonthOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMonthOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [monthOpen]);

  const matchedForecastMonth = matchMonthQuery(monthValue);

  function handleDatePaste(event: ReactClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData?.getData('text') ?? '';
    const parsed = parsePastedBirthDate(pasted);
    if (!parsed) return;
    event.preventDefault();
    const matched = DATE_MONTHS[Number(parsed.month) - 1];
    setMonthValue(matched ? formatMonthOption(matched) : parsed.month);
    setDayValue(parsed.day);
    setMonthOpen(false);
    setError(null);
    setAutoNotice(null);
  }

  function tryNormalizeTypedDate(nextMonthRaw: string, nextDayRaw: string) {
    const parsed = parseTypedForecastInput(nextMonthRaw, nextDayRaw);
    if (!parsed) return null;
    const matched = DATE_MONTHS[parsed.month - 1];
    setMonthValue(matched ? formatMonthOption(matched) : String(parsed.month));
    setDayValue(String(parsed.day));
    setMonthOpen(false);
    setError(null);
    setAutoNotice(parsed.notice ?? null);
    return parsed;
  }

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = tryNormalizeTypedDate(monthValue, dayValue);
    if (normalized) {
      const result = calculateForecast(normalized.month, normalized.day);
      if (result) {
        startChartTask();
        setSubmittedDate({ month: normalized.month, day: normalized.day });
        setReading(result);
        finishChartTask();
        return;
      }
    }

    const checked = parseForecastMonthDay(monthValue, dayValue);
    if (!checked.valid) {
      setError({ field: checked.field, message: checked.error });
      (checked.field === 'month' ? month : day).current?.focus();
      // Never pollute task_error with blank or partially typed form submissions.
      if (!checked.isIncomplete) {
        startChartTask();
        finishChartTask('invalid_date');
      }
      return;
    }

    startChartTask();
    const result = calculateForecast(checked.month, checked.day);
    if (!result) {
      setError({ field: 'day', message: 'Enter a valid day for that month. February 29 is welcome.' });
      day.current?.focus();
      finishChartTask('invalid_date');
      return;
    }
    setError(null);
    setAutoNotice(null);
    setSubmittedDate({ month: checked.month, day: checked.day });
    setReading(result);
    finishChartTask();
  }

  function handleNavigate(path: AppRoute, hash?: string) {
    const target: AppRoute | `${AppRoute}#${string}` = hash ? `${path}#${hash}` : path;
    if (onNavigate) {
      onNavigate(target);
      return;
    }
    window.location.assign(target);
  }

  function handleUnlock(sku: CheckoutSku) {
    track('cta_click', { operation: `forecast-unlock-${sku}` });
    const hasLiveReading = Boolean(reading && submittedDate);
    const activeDay = hasLiveReading && submittedDate ? submittedDate.day : 14;
    const activeMonth = hasLiveReading && submittedDate ? submittedDate.month : 7;
    const skuTitle = SKU_CATALOG[sku].title;
    const label = reading
      ? sku === 'personal'
        ? `2027 ${reading.card.roman} ${reading.card.title} — confirm birth year in folio`
        : `2027 ${reading.card.roman} ${reading.card.title} (${skuTitle}) — confirm birth dates in folio`
      : sku === 'personal'
        ? `2027 ${skuTitle} — confirm birth date in folio`
        : `2027 ${skuTitle} — confirm birth dates in folio`;
    const draft: FolioDraft = {
      dateA: {
        name: '',
        day: String(activeDay),
        month: String(activeMonth),
        year: '1988',
      },
      dateB:
        sku === 'couples'
          ? { name: 'Partner B', day: '22', month: '11', year: '1991' }
          : undefined,
      view: sku === 'couples' ? 'couples' : 'personal',
      confirmedA: false,
      confirmedB: false,
    };
    if (onOpenCheckout) {
      onOpenCheckout(sku, label, draft);
    } else {
      window.location.assign('/#act-editions');
    }
  }

  const collectorPreview = (
    <MonographDossierPreview
      mode="forecast"
      reading={reading}
      exampleReading={EXAMPLE}
      unlockedSkus={billing.access}
      onUnlock={handleUnlock}
      onOpenSample={() => {
        track('cta_click', { operation: 'sample-report' });
        handleNavigate('/sample-report');
      }}
      onOpenCompatibility={() => {
        track('cta_click', { operation: 'compatibility' });
        handleNavigate('/compatibility');
      }}
      onOpenRefundPolicy={() => handleNavigate('/legal', 'refunds')}
    />
  );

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
                <p className="forecast-annual-body">{reading.card.annualTheme}</p>
                <dl className="forecast-halves">
                  <div className="forecast-half-plaque is-h1">
                    <dt>
                      <span>Jan–Jun</span>
                      <span className="font-lapidary tabular">{reading.months[0].roman}</span>
                    </dt>
                    <dd>{reading.months[0].keyword}</dd>
                  </div>
                  <div className="forecast-half-plaque is-h2">
                    <dt>
                      <span>Jul–Dec</span>
                      <span className="font-lapidary tabular">{reading.months[6].roman}</span>
                    </dt>
                    <dd>{reading.months[6].keyword}</dd>
                  </div>
                </dl>
                <div className="forecast-actions">
                  <a className="ap-hairline-link" href={`/arcana/${reading.card.number}`}>Read the card meaning</a>
                  <button
                    className="ap-hairline-link"
                    type="button"
                    onClick={() => {
                      restarting.current = true;
                      setReading(null);
                      setSubmittedDate(null);
                      setError(null);
                    }}
                  >
                    <RotateCcw size={14} aria-hidden /> Try another date
                  </button>
                </div>
                <ShareCard
                  key={`${reading.card.number}-${submittedDate?.month ?? ''}-${submittedDate?.day ?? ''}`}
                  reading={reading}
                  onOpenShareCard={(trigger) => {
                    if (onOpenForecastPoster) {
                      onOpenForecastPoster(reading, 'midnight', trigger);
                    } else {
                      localExportTriggerRef.current = trigger;
                      setLocalExportOpen(true);
                    }
                  }}
                />
              </>
            ) : (
              <>
                <p className="forecast-lead">Find your 2027 tarot card, a theme for each half of the year and three questions to take to your journal.</p>
                <noscript>Enable JavaScript to calculate your card on this device, or follow the steps below.</noscript>
                <form className="forecast-casting-form no-print" onSubmit={calculate} autoComplete="off" noValidate data-clarity-mask="true">
                  <div className="forecast-fields">
                    <label>
                      <span>Birth month</span>
                      <div className="forecast-select-wrap" ref={monthWrapRef}>
                        <input
                          className="ap-input forecast-month-input tabular"
                          type="text"
                          inputMode="text"
                          role="combobox"
                          aria-expanded={monthOpen}
                          aria-controls={monthListboxId}
                          aria-autocomplete="list"
                          placeholder="01-12 or Jul"
                          autoComplete="off"
                          ref={month}
                          required
                          value={monthValue}
                          aria-invalid={error?.field === 'month'}
                          aria-describedby={error?.field === 'month' ? 'forecast-error' : undefined}
                          onPaste={handleDatePaste}
                          onChange={(e) => {
                            setMonthValue(e.target.value);
                            setError(null);
                            setAutoNotice(null);
                          }}
                          onBlur={(e) => {
                            tryNormalizeTypedDate(e.currentTarget.value, dayValue);
                            if (!monthWrapRef.current?.contains(e.relatedTarget as Node | null)) {
                              setMonthOpen(false);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowDown' && !monthOpen) {
                              e.preventDefault();
                              setMonthOpen(true);
                            } else if (e.key === 'Escape') {
                              setMonthOpen(false);
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="forecast-select-toggle"
                          aria-label="Choose birth month from 01 January to 12 December"
                          aria-expanded={monthOpen}
                          aria-controls={monthListboxId}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            const nextOpen = !monthOpen;
                            month.current?.blur();
                            setMonthOpen(nextOpen);
                          }}
                        >
                          <ChevronDown size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                        {monthOpen && (
                          <div
                            id={monthListboxId}
                            className="ap-dock-popover is-below forecast-month-popover"
                            role="listbox"
                            aria-label="Choose birth month"
                          >
                            <div className="ap-month-grid">
                              {DATE_MONTHS.map((m) => (
                                <button
                                  key={m.num}
                                  type="button"
                                  role="option"
                                  aria-selected={m.num === matchedForecastMonth}
                                  aria-label={formatMonthOption(m)}
                                  className={
                                    m.num === matchedForecastMonth
                                      ? 'ap-month-cell is-active'
                                      : 'ap-month-cell'
                                  }
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setMonthValue(formatMonthOption(m));
                                    setMonthOpen(false);
                                    setError(null);
                                    day.current?.focus();
                                  }}
                                >
                                  <span className="ap-month-cell-code tabular">{m.code}</span>
                                  <span className="ap-month-cell-name">{m.short}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </label>
                    <label>
                      <span>Birth day</span>
                      <input
                        className="ap-input tabular"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={2}
                        min={1}
                        max={31}
                        placeholder="DD"
                        autoComplete="off"
                        ref={day}
                        required
                        value={dayValue}
                        aria-invalid={error?.field === 'day'}
                        aria-describedby={error?.field === 'day' ? 'forecast-error' : undefined}
                        onPaste={handleDatePaste}
                        onFocus={() => {
                          setMonthOpen(false);
                        }}
                        onChange={(e) => {
                          setDayValue(e.target.value.replace(/\D/g, '').slice(0, 2));
                          setError(null);
                          setAutoNotice(null);
                        }}
                        onBlur={(e) => {
                          tryNormalizeTypedDate(monthValue, e.currentTarget.value);
                        }}
                      />
                    </label>
                    <button className="ap-btn ap-btn-gold" type="submit">Reveal my card <ArrowRight size={17} aria-hidden /></button>
                  </div>
                  <div className="forecast-error-slot">
                    {error ? (
                      <p id="forecast-error" role="alert">{error.message}</p>
                    ) : autoNotice ? (
                      <p role="status" className="forecast-note" style={{ color: 'var(--emerald-glow)' }}>{autoNotice}</p>
                    ) : (
                      <p className="forecast-note"><LockKeyhole size={14} aria-hidden /> Free, no sign-in. Your date stays in this tab.</p>
                    )}
                  </div>
                </form>
              </>
            )}
            <p className="forecast-note forecast-disclaimer">For entertainment and self-reflection only. This isn’t a prediction or professional advice.</p>
          </div>
          <YearSpread reading={reading} />
        </div>
        {reading && <ReflectionGuide reading={reading} collectorPreview={collectorPreview} />}
        <section className="forecast-section forecast-method" id="calendar-method">
          <div>
            <h2>How the 2027 forecast works</h2>
            <p className="forecast-method-formula tabular" aria-label="2027 universal year calculation">
              2 + 0 + 2 + 7 = <strong>11</strong>
            </p>
          </div>
          <div className="forecast-method-copy">
            <p>Start with 2027: 2 + 0 + 2 + 7 = 11. If your birth day is above 22, add its digits first. Add that day, your month and 11 together. Only add the digits of the total if it’s over 22.</p>
            <p>For example, July 14 gives 7 + 14 + 11 = 32. Adding 3 + 2 gives 5: <a href="/arcana/5">The Hierophant</a>. January and July open the two halves of the year, one and seven cards further around the deck.</p>
            <a className="ap-hairline-link" href="/methodology">Read Rule v1.1</a>
          </div>
        </section>
        {!reading && (
          <div className="forecast-section no-print">
            {collectorPreview}
          </div>
        )}
        <section className="forecast-section forecast-method" aria-labelledby="forecast-faq">
          <h2 id="forecast-faq">Frequently asked questions</h2>
          <div className="forecast-faq-list">
            {FORECAST_FAQ.map(({ q, a }) => (
              <details key={q}>
                <summary>
                  <span>{q}</span>
                  <ChevronDown size={17} strokeWidth={1.7} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
      {!onOpenForecastPoster && localExportOpen && reading && (
        <Suspense fallback={null}>
          <LazyPosterExport
            forecast={reading}
            open={localExportOpen}
            initialEdition="midnight"
            initialFormat="poster"
            returnFocusTo={localExportTriggerRef.current}
            onClose={() => setLocalExportOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
