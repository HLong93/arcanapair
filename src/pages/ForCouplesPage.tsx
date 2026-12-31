import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { centerPath, sharedCenters } from '../lib/routes';
import { couplesFaq } from '../data/faq';

const occasions = [
  { name: 'Date night', prompts: [
    'When did you last feel like we were on the same team?',
    'Which word in our shared center sounds most like us on a good day?',
    'What could we do on our next date to bring out that side of us?',
  ] },
  { name: 'Anniversary', prompts: [
    'Which ordinary moment from this past year would you live twice?',
    'Which part of our reading would have surprised us a year ago?',
    'What’s one small tradition you’d like us to keep next year?',
  ] },
  { name: 'New relationship', prompts: [
    'After a hard day, do you want company, quiet or a little of both?',
    'Does our shared center sound like your first impression of us?',
    'What would you like me to ask about instead of assuming?',
  ] },
];

const steps = [
  { roman: 'I', title: 'Pick an occasion', body: 'Take turns answering the opening question before you look at the chart.' },
  { roman: 'II', title: 'Make your matrix', body: 'With each other’s permission, replace both sample dates in the calculator. Your shared center updates as you type.' },
  { roman: 'III', title: 'Compare notes', body: 'Read the shared center together. Name one moment it reminds you of and one way you see things differently.' },
];

export function ForCouplesPage() {
  const [occasion, setOccasion] = useState(occasions[0]);
  const [step, setStep] = useState(0);
  return (
    <div className="ap-page-stage ap-guide">
      <div className="ap-couples-layout">
        <header className="ap-couples-hero">
          <div>
            <span className="ap-act-eyebrow">A quiet evening ritual for two</span>
            <h1>A Destiny Matrix for two</h1>
            <p>Turn two birth dates into a question worth asking over dinner. Get your shared chart in about 60 seconds, then take all night to talk it over.</p>
            <a href="/compatibility" className="ap-btn ap-btn-gold">Open the compatibility calculator <ArrowRight size={18} aria-hidden="true" /></a>
            <p className="ap-couples-note">Free, no account needed. Both dates stay in your browser.</p>
          </div>
          <div className="ap-couples-pair no-print" aria-hidden="true">
            <svg className="ap-couples-halo" viewBox="0 0 400 340" fill="none" stroke="currentColor">
              <circle cx="152" cy="170" r="134" strokeWidth="0.7" strokeOpacity="0.46" />
              <circle cx="248" cy="170" r="134" strokeWidth="0.7" strokeOpacity="0.46" />
              <circle cx="200" cy="170" r="158" strokeWidth="0.5" strokeDasharray="2 6" strokeOpacity="0.34" />
            </svg>
            <div className="ap-couples-card is-moon">
              <ArcanaCardArt number={18} finish="emerald-gold" />
            </div>
            <div className="ap-couples-card is-sun">
              <ArcanaCardArt number={19} finish="ivory-gold" />
            </div>
          </div>
        </header>

        <section className="ap-couples-ritual" aria-labelledby="ritual-title">
          <div>
            <h2 id="ritual-title">Three steps for tonight</h2>
            <ol className="ap-couples-steps-list">
              {steps.map(({ roman, title, body }, index) => (
                <li key={title}>
                  <button
                    type="button"
                    className="ap-couples-step"
                    aria-pressed={step === index}
                    aria-controls="couples-question"
                    onClick={() => setStep(index)}
                  >
                    <span className="ap-couples-step-num font-lapidary" aria-hidden="true">{roman}</span>
                    <span className="ap-couples-step-copy">
                      <strong>{title}</strong>
                      <span>{body}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="ap-couples-prompt">
            <div className="ap-guide-options" role="group" aria-label="Choose an occasion">
              {occasions.map(option => (
                <button
                  key={option.name}
                  type="button"
                  aria-pressed={occasion === option}
                  onClick={() => setOccasion(option)}
                >
                  {option.name}
                </button>
              ))}
            </div>
            <span className="ap-couples-card-kicker font-lapidary tabular">
              Step {steps[step].roman} — {occasion.name}
            </span>
            <blockquote id="couples-question" aria-live="polite">“{occasion.prompts[step]}”</blockquote>
            <a className="ap-hairline-link no-print" href="/compatibility">
              Try your dates together <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="ap-guide-faq" aria-labelledby="couples-faq">
          <h2 id="couples-faq">Questions from couples</h2>
          {couplesFaq.map(({ q, a }) => (
            <details key={q}>
              <summary><span>{q}</span><ChevronDown size={19} aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <nav aria-label="Shared center guides">
          <h2>Find your shared center</h2>
          {sharedCenters.map(n => <a key={n} className="ap-quickfill-chip" href={centerPath(n)}>Arcana {n}</a>)}
        </nav>
        <p className="ap-guide-more no-print">
          <a className="ap-hairline-link" href="/help/">Visit the Help Center</a>
        </p>
      </div>
    </div>
  );
}
