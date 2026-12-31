import { useCallback, useState } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { SmartDateBar, type DateFields } from '../components/DateInstrument';
import { FormulaDrawer } from '../components/FormulaDrawer';
import { OctagramSvg } from '../components/OctagramSvg';
import { calculateMoneyLine, MONEY_LINE_IDS } from '../lib/moneyLine';
import { prepareMoneyLineHandoff } from '../lib/moneyLineHandoff';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR } from '../lib/matrix';
import type { NodeId } from '../types/matrix';
import '../styles/money-line.css';

interface MoneyLinePageProps {
  onNavigate?: (path: '/') => void;
}

const positions = [
  'The midpoint of the diagonal, shared with the love line.',
  'The next circle up and to the right, beside the coins.',
  'The right end of the diagonal, on the horizontal axis nearest the center.',
] as const;

const emptyDate: DateFields = { name: '', day: '', month: '', year: '' };

type Reading = Extract<ReturnType<typeof calculateMoneyLine>, { valid: true }>;

export function MoneyLinePage({ onNavigate }: MoneyLinePageProps = {}) {
  const [fields, setFields] = useState<DateFields>(emptyDate);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [selected, setSelected] = useState<NodeId>('K');
  const [drawer, setDrawer] = useState<NodeId | null>(null);
  const closeDrawer = useCallback(() => setDrawer(null), []);

  function changeDate(next: DateFields) {
    setFields(next);
    setError(null);
    setReading(null);
    setDrawer(null);
  }

  function calculate() {
    if (!fields.day || !fields.month || fields.year.length !== 4) {
      setError('Enter the day, month and four-digit year of your birth.');
      return;
    }
    const result = calculateMoneyLine({
      day: Number(fields.day), month: Number(fields.month), year: Number(fields.year),
    });
    if (!result.valid) {
      setReading(null);
      setError(result.error);
      return;
    }
    setError(null);
    setSelected('K');
    setReading(result);
  }

  function inspect(id: NodeId) {
    setSelected(id);
    setDrawer(id);
  }

  function openFullChart() {
    if (!reading || !prepareMoneyLineHandoff({
      year: Number(fields.year), month: Number(fields.month), day: Number(fields.day),
    })) return;
    if (onNavigate) {
      onNavigate('/');
      return;
    }
    // The existing application also resolves same-document popstate events.
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  return (
    <div className="ap-page-stage ap-money-line" data-clarity-mask="true">
      <div className="ap-editorial-shell">
        <header className="ap-money-intro">
          <h1>Destiny Matrix Money Line Calculator</h1>
          <p>Enter your birth date to find the three money line numbers on your Destiny Matrix and check how each one is calculated.</p>
        </header>

        <form className="ap-money-form no-print" data-clarity-mask="true" autoComplete="off"
          onSubmit={event => { event.preventDefault(); calculate(); }}>
          <div>
            <p className="ap-money-label">Birth date (day / month / year)</p>
            <SmartDateBar idPrefix="money-line" fields={fields} onChange={changeDate}
              compact strictCalendar error={error}
              onInvalidPaste={() => {
                changeDate(emptyDate);
                setError('That date is not valid. Check the day, month and year, then try again.');
              }} />
          </div>
          <button className="ap-btn ap-btn-wax" type="submit">Calculate my money line</button>
        </form>
        <p className="ap-money-privacy"><Lock size={14} aria-hidden="true" />
          Calculated in your browser. Your birth date stays on this device.</p>
        <p className="ap-money-note">Use a calendar date from {MIN_BIRTH_YEAR} to {MAX_BIRTH_YEAR}. This numerology tool is for self-reflection only. It does not predict income, promise financial returns or provide financial advice.</p>

        <div role="status" className="sr-only" data-clarity-mask="true">
          {reading ? `Your money line is ${reading.chart.moneyLine.join(', ')}.` : ''}
        </div>
        {reading && (
          <section className="ap-money-results" aria-labelledby="money-line-result" data-clarity-mask="true">
            <div className="ap-money-grid">
              <div className="ap-money-summary">
                <h2 id="money-line-result">Your money line: <span className="tabular">{reading.chart.moneyLine.join(' — ')}</span></h2>
                <p>Follow the copper diagonal from its midpoint toward the right. Select a position to highlight it on the chart.</p>
                <div className="ap-money-positions" role="group" aria-label="Money line positions">
                  {reading.nodes.map((node, index) => (
                    <button key={node.id} type="button" className="ap-proof-plaque"
                      aria-pressed={selected === node.id} onClick={() => setSelected(node.id)}>
                      <strong className="tabular">{node.id} = {node.value}</strong>
                      <span>{positions[index]}</span>
                    </button>
                  ))}
                </div>
                <a href="/" className="ap-hairline-link no-print" onClick={event => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  openFullChart();
                }}>Check the same birth date in the full chart <ArrowUpRight size={16} aria-hidden="true" /></a>
                <p className="ap-money-note">In the full chart, look for Love &amp; Money. The bridge shows L, M and K. The money line uses M, K and the endpoint C2.</p>
              </div>
              <figure className="ap-money-plate">
                <OctagramSvg chart={reading.chart} activeZone="love_money" plateTheme="midnight"
                  selectedNodeId={selected} onSelectNode={inspect} />
                <figcaption>Highlighted: {selected} = {reading.chart.nodes[selected].value}. Select a circle to inspect its formula.</figcaption>
              </figure>
            </div>

            <section className="ap-money-proof" aria-labelledby="money-line-proof">
              <h2 id="money-line-proof">How your money line is calculated</h2>
              <p>The chart starts with your day, month and year. When a number is above 22, add its digits until the result is between 1 and 22. The steps below show each source before the position that uses it.</p>
              <ol className="tabular">
                {reading.proof.map(node => (
                  <li key={node.id}>
                    <button type="button" className="ap-hairline-link" onClick={() => inspect(node.id)}>
                      {node.id} — {node.shortLabel}: {node.value}
                    </button>
                    <p>{node.formula}</p>
                    {node.parents.length > 0 && (
                      <p>{node.parents.map(id => `${id} (${reading.chart.nodes[id].value})`).join(' + ')} = {node.steps[0]?.from ?? node.value}</p>
                    )}
                    {node.steps.map((step, index) => (
                      <p key={index}>{step.from} → {step.expression} = {step.to}</p>
                    ))}
                  </li>
                ))}
              </ol>
              <p>Read the final positions in chart order: {MONEY_LINE_IDS.map(id => `${id} = ${reading.chart.nodes[id].value}`).join(', ')}.</p>
            </section>
            <FormulaDrawer chart={reading.chart} nodeId={drawer} onClose={closeDrawer} onSelectNode={inspect} />
          </section>
        )}

        <section className="ap-money-guide" aria-labelledby="money-line-location">
          <h2 id="money-line-location">Where is the money line on a Destiny Matrix?</h2>
          <p>Look in the lower-right part of the chart. The full Love &amp; Money diagonal runs from D2 through L, M and K to C2. The money line is the last three positions: M → K → C2. M is shared with the love line, so it appears in both readings.</p>
          <p>For example, a birth date of 14 July 1988 gives M = 9, K = 21 and C2 = 12. The full bridge also includes L = 6, which is not one of the three money line numbers.</p>
          <p>For reflection, consider one recent choice about earning, spending or sharing. What mattered most to you when you made it?</p>
          <a className="ap-hairline-link" href="/methodology">Read the calculation methodology</a>
        </section>
      </div>
    </div>
  );
}

export default MoneyLinePage;
