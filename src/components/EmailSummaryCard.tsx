import { useId, useState, type FormEvent } from 'react';
import { Check, Mail, ShieldCheck } from 'lucide-react';
import { trackTelemetryEvent } from '../lib/telemetry';

export interface EmailSummaryCardProps {
  mode: 'solo' | 'pair';
  coreArcana: number;
  coreRoman: string;
  coreTitle: string;
  karmicTailKey: string;
  karmicTailTitle?: string;
  sharedCenter?: number;
  sharedUnionTitle?: string;
  talentsTriad?: number[];
  moneyLoveBridge?: number[];
  personalYearArcana?: number;
  summaryNote?: string;
}

type SubmitStatus = 'idle' | 'submitting' | 'sent' | 'saved' | 'error';

export function EmailSummaryCard({
  mode,
  coreArcana,
  coreRoman,
  coreTitle,
  karmicTailKey,
  karmicTailTitle,
  sharedCenter,
  sharedUnionTitle,
  talentsTriad,
  moneyLoveBridge,
  personalYearArcana,
  summaryNote,
}: EmailSummaryCardProps) {
  const headingId = useId();
  const emailId = useId();
  const optInId = useId();
  const honeypotId = useId();

  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);

  const isPair = mode === 'pair';

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setStatus('error');
      setFeedback('Enter a valid email address so we can send your Destiny Matrix summary.');
      return;
    }

    setStatus('submitting');
    setFeedback(null);
    trackTelemetryEvent('email_summary_submit', {
      mode,
      opt_in: marketingOptIn,
      core_arcana: coreArcana,
    });

    try {
      const response = await fetch('/api/email-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({
          email: trimmed,
          website,
          marketing_opt_in: marketingOptIn,
          summary: {
            mode,
            coreArcana,
            coreTitle: `${coreRoman} - ${coreTitle}`,
            karmicTailKey,
            karmicTailTitle,
            sharedCenter: isPair ? sharedCenter ?? coreArcana : undefined,
            sharedUnionTitle: isPair ? sharedUnionTitle : undefined,
            talentsTriad,
            moneyLoveBridge,
            personalYearArcana,
            summaryNote,
            locale: typeof document !== 'undefined' ? document.documentElement.lang || 'en' : 'en',
          },
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        delivered?: boolean;
        saved?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setStatus('error');
        setFeedback(
          data?.error === 'rate_limited'
            ? 'Too many requests in a minute. Please pause briefly and try again.'
            : 'Please check your email address and try again.',
        );
        trackTelemetryEvent('email_summary_error', { reason: data?.error ?? 'request_failed' });
        return;
      }

      if (data.delivered) {
        setStatus('sent');
        setFeedback('Your Destiny Matrix archetype summary is on its way to your inbox.');
      } else {
        setStatus('saved');
        setFeedback('Your summary request has been recorded. Email dispatch activates once delivery is enabled.');
      }
      setEmail('');
      trackTelemetryEvent('email_summary_success', {
        mode,
        delivered: Boolean(data.delivered),
        saved: Boolean(data.saved),
        opt_in: marketingOptIn,
      });
    } catch {
      setStatus('error');
      setFeedback('Unable to reach the summary service right now. Please try again shortly.');
      trackTelemetryEvent('email_summary_error', { reason: 'network_error' });
    }
  };

  return (
    <section
      className="ap-v3-folio-card ap-email-summary-card no-print"
      aria-labelledby={headingId}
    >
      <div className="ap-email-summary-grid">
        <div className="ap-email-summary-copy">
          <span className="ap-act-eyebrow" style={{ marginBottom: '0.2rem' }}>
            {isPair ? 'Private pair digest' : 'Private archetype digest'}
          </span>
          <h3 id={headingId} className="ap-email-summary-title">
            <Mail size={18} color="var(--gold)" strokeWidth={1.7} aria-hidden="true" />
            <span>
              {isPair
                ? 'Email me our compatibility summary'
                : 'Email me my Destiny Matrix summary'}
            </span>
          </h3>
          <p className="ap-email-summary-lead">
            Receive a clean reference copy of your active archetype numbers and Karmic Tail triad
            for journaling later.
          </p>

          <div className="ap-email-summary-chips" aria-label="Included non-identifying archetype highlights">
            <span className="ap-email-summary-chip">
              <span>{isPair ? 'Shared Center' : 'Core Arcana'}</span>
              <strong className="font-lapidary tabular">
                {coreRoman} ({coreArcana})
              </strong>
            </span>
            <span className="ap-email-summary-chip">
              <span>{isPair ? 'Shared Tail' : 'Karmic Tail'}</span>
              <strong className="tabular">{karmicTailKey}</strong>
            </span>
            {isPair && sharedUnionTitle && (
              <span className="ap-email-summary-chip">
                <span>Union</span>
                <strong>{sharedUnionTitle}</strong>
              </span>
            )}
            {!isPair && personalYearArcana !== undefined && (
              <span className="ap-email-summary-chip">
                <span>Personal Year</span>
                <strong className="tabular">Arcana {personalYearArcana}</strong>
              </span>
            )}
          </div>
        </div>

        <form className="ap-email-summary-form" onSubmit={handleSubmit} noValidate>
          <div className="ap-email-summary-field">
            <label className="ap-email-summary-label" htmlFor={emailId}>
              Email address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              className="ap-email-summary-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') {
                  setStatus('idle');
                  setFeedback(null);
                }
              }}
              disabled={status === 'submitting'}
            />
          </div>

          {/* Honeypot anti-spam trap - invisible to humans */}
          <div className="ap-email-summary-hp" aria-hidden="true">
            <label htmlFor={honeypotId}>Website</label>
            <input
              id={honeypotId}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <label className="ap-email-summary-optin" htmlFor={optInId}>
            <input
              id={optInId}
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              disabled={status === 'submitting'}
            />
            <span>Send me Destiny Matrix archetype notes &amp; updates (unsubscribe anytime)</span>
          </label>

          <button
            type="submit"
            className="ap-btn ap-btn-gold ap-email-summary-submit"
            disabled={status === 'submitting'}
          >
            {status === 'sent' || status === 'saved' ? (
              <>
                <Check size={15} strokeWidth={2} aria-hidden="true" />
                <span>Summary requested</span>
              </>
            ) : status === 'submitting' ? (
              <span>Sending summary...</span>
            ) : (
              <span>Email me my summary</span>
            )}
          </button>

          {feedback && (
            <p
              role="status"
              aria-live="polite"
              className={
                status === 'error'
                  ? 'ap-email-summary-status is-error'
                  : 'ap-email-summary-status is-ok'
              }
            >
              {feedback}
            </p>
          )}

          <p className="ap-email-summary-privacy">
            <ShieldCheck size={14} color="var(--emerald-glow)" strokeWidth={1.8} aria-hidden="true" />
            <span>
              Only your email and these archetype numbers are sent. Birth dates and personal names
              never leave your device.
            </span>
          </p>
        </form>
      </div>
    </section>
  );
}
