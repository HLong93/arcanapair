import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import robotsParser from 'robots-parser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import robotsTxt from '../../public/robots.txt?raw';
import indexNowKey from '../../public/6d1b9e3a7c5f0824e1a9d3b7c2f5806c.txt?raw';
import {
  onRequest,
  onRequestPost,
  sanitizeSummary,
  stripBirthPiiKeys,
  type EmailLeadDatabase,
} from '../../functions/api/email-report';
import { EmailSummaryCard } from '../components/EmailSummaryCard';

function makeDb() {
  const statements: string[] = [];
  const binds: Array<Array<string | number>> = [];
  const db: EmailLeadDatabase = {
    prepare: vi.fn((sql: string) => {
      statements.push(sql);
      return {
        run: vi.fn(async () => ({ success: true, meta: { changes: 1 } })),
        bind: vi.fn((...values: Array<string | number>) => {
          binds.push(values);
          return {
            run: vi.fn(async () => ({ success: true, meta: { changes: 1 } })),
          };
        }),
      };
    }),
  };
  return { db, statements, binds };
}

function makePostRequest(body: unknown, ip = '198.51.100.40') {
  return new Request('https://arcanapair.com/api/email-report', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://arcanapair.com',
      'cf-connecting-ip': ip,
    },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('ArcanaPair AI crawler robots.txt & IndexNow key', () => {
  it('explicitly allows all required AI search crawlers while keeping private exclusions and sitemap', () => {
    const robots = robotsParser('https://arcanapair.com/robots.txt', robotsTxt);
    expect(robots.getSitemaps()).toEqual(['https://arcanapair.com/sitemap.xml']);

    const aiAgents = [
      'OAI-SearchBot',
      'ChatGPT-User',
      'PerplexityBot',
      'Perplexity-User',
      'Claude-SearchBot',
      'Claude-User',
    ];
    for (const agent of aiAgents) {
      expect(robotsTxt).toContain(`User-agent: ${agent}`);
      expect(robots.isAllowed('https://arcanapair.com/', agent)).toBe(true);
      expect(robots.isAllowed('https://arcanapair.com/compatibility', agent)).toBe(true);
      expect(robots.isAllowed('https://arcanapair.com/api/email-report', agent)).toBe(false);
      expect(robots.isAllowed('https://arcanapair.com/vault/sample', agent)).toBe(false);
      expect(robots.isAllowed('https://arcanapair.com/?dob=1990-01-01', agent)).toBe(false);
    }
  });

  it('ships the exact IndexNow verification key file', () => {
    expect(indexNowKey).toBe('6d1b9e3a7c5f0824e1a9d3b7c2f5806c');
  });
});

describe('POST /api/email-report Cloudflare Pages Function', () => {
  it('returns 405 for non-POST methods', () => {
    const res = onRequest();
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  it('validates email format and returns 400 on invalid addresses', async () => {
    const res = await onRequestPost({
      request: makePostRequest({ email: 'invalid-email' }, '198.51.100.41'),
      env: {},
    });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid_email' });
  });

  it('silently returns 200 without DB or Resend activity when honeypot website is filled', async () => {
    const { db, statements } = makeDb();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const res = await onRequestPost({
      request: makePostRequest(
        { email: 'bot@example.com', website: 'https://bot.example', marketing_opt_in: true },
        '198.51.100.42',
      ),
      env: { DB: db, RESEND_API_KEY: 're_test_key' },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, delivered: false, saved: false });
    expect(statements).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports unavailability when neither storage nor delivery is configured', async () => {
    const res = await onRequestPost({
      request: makePostRequest(
        {
          email: 'reader@example.com',
          marketing_opt_in: false,
          summary: { mode: 'solo', coreArcana: 10, karmicTailKey: '9-18-9' },
        },
        '198.51.100.43',
      ),
      env: {},
    });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      ok: false, delivered: false, saved: false, error: 'delivery_and_storage_unavailable',
    });
  });

  it.each([
    { saved: true, delivered: false },
    { saved: false, delivered: true },
    { saved: false, delivered: false },
  ])('reports independent D1 and Resend outcomes: saved=$saved delivered=$delivered', async ({ saved, delivered }) => {
    const { db } = makeDb();
    if (!saved) vi.mocked(db.prepare).mockImplementation(() => { throw new Error('D1 unavailable'); });
    const send = vi.fn(async () => new Response(null, { status: delivered ? 202 : 502 }));
    vi.stubGlobal('fetch', send);
    const res = await onRequestPost({
      request: makePostRequest({ email: 'reader@example.com' }),
      env: { DB: db, RESEND_API_KEY: 'mock' },
    });
    expect(send).toHaveBeenCalledOnce();
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.status).toBe(saved || delivered ? 200 : 503);
    expect(await res.json()).toEqual(saved || delivered
      ? { ok: true, saved, delivered }
      : { ok: false, saved, delivered, error: 'delivery_and_storage_unavailable' });
  });

  it('explicitly strips birthDate / dob keys, persists to D1 email_leads, and sends via Resend', async () => {
    const { db, statements, binds } = makeDb();
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () => new Response(JSON.stringify({ id: 'msg_ap_1' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await onRequestPost({
      request: makePostRequest(
        {
          email: 'Seeker@Example.com',
          marketing_opt_in: true,
          birthDate: '1988-07-14',
          dob: '1991-11-22',
          summary: {
            mode: 'pair',
            coreArcana: 6,
            coreTitle: 'VI - The Lovers',
            sharedCenter: 6,
            sharedUnionTitle: 'Harmony of Choice',
            karmicTailKey: '9-18-9',
            birthDate: '1988-07-14',
            dob: '1991-11-22',
            partnerName: 'Secret Partner',
            summaryNote: 'Born 1988-07-14',
          },
        },
        '198.51.100.44',
      ),
      env: { DB: db, RESEND_API_KEY: 're_live_mock' },
    });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, delivered: true, saved: true });
    expect(statements[0]).toContain('CREATE TABLE IF NOT EXISTS email_leads');
    expect(statements[1]).toContain('INSERT INTO email_leads');

    const [id, email, site, optIn, summaryJson] = binds[0];
    expect(String(id)).toMatch(/^lead_[0-9a-f]{16}$/);
    expect(email).toBe('seeker@example.com');
    expect(site).toBe('arcanapair');
    expect(optIn).toBe(1);
    expect(String(summaryJson)).not.toContain('1988-07-14');
    expect(String(summaryJson)).not.toContain('1991-11-22');
    expect(String(summaryJson)).not.toContain('Secret Partner');
    expect(JSON.parse(String(summaryJson))).toEqual({
      mode: 'pair',
      coreArcana: 6,
      coreTitle: 'VI - The Lovers',
      karmicTailKey: '9-18-9',
      sharedCenter: 6,
      sharedUnionTitle: 'Harmony of Choice',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [sentUrl, sentInit] = fetchMock.mock.calls[0];
    expect(sentUrl).toBe('https://api.resend.com/emails');
    const sentPayload = JSON.parse(String(sentInit?.body));
    expect(sentPayload.to).toEqual(['seeker@example.com']);
    expect(sentPayload.html).toContain('Harmony of Choice');
    expect(sentPayload.html).not.toContain('1988-07-14');
    expect(sentPayload.html).not.toContain('1991-11-22');
  });

  it('stripBirthPiiKeys & sanitizeSummary remove nested dob/birthDate keys cleanly', () => {
    const stripped = stripBirthPiiKeys({
      mode: 'solo',
      birthDate: '1992-03-04',
      dob: '1992-03-04',
      nested: { dateOfBirth: '1992-03-04', ok: true },
    });
    expect(stripped).toEqual({ mode: 'solo', nested: { ok: true } });

    const sanitized = sanitizeSummary({
      mode: 'solo',
      coreArcana: 10,
      birthDate: '1992-03-04',
      dob: '1992-03-04',
      talentsTriad: [7, 14, 21],
    });
    expect(sanitized).toEqual({ mode: 'solo', coreArcana: 10, talentsTriad: [7, 14, 21] });
  });
});

describe('src/lib/telemetry.ts optional GA4 + PostHog helper', () => {
  function stubBrowser(hash = '') {
    const gtag = vi.fn();
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () => new Response(null, { status: 200 }),
    );
    vi.stubGlobal('window', { gtag, addEventListener: vi.fn() });
    vi.stubGlobal('location', { pathname: '/', hash });
    vi.stubGlobal('navigator', { doNotTrack: '0', globalPrivacyControl: false });
    vi.stubGlobal('fetch', fetchMock);
    return { gtag, fetchMock };
  }

  it('forwards sanitized events to GA4 with zero PostHog calls when VITE_POSTHOG_KEY is unset', async () => {
    const { gtag, fetchMock } = stubBrowser();
    vi.stubEnv('VITE_POSTHOG_KEY', '');
    const { trackTelemetryEvent, reportClientError } = await import('../lib/telemetry');

    trackTelemetryEvent('email_summary_submit', {
      mode: 'pair',
      email: 'private@example.com',
      birthDate: '1988-07-14',
      dob: '1991-11-22',
      core_arcana: 6,
    });
    expect(gtag).toHaveBeenCalledWith('event', 'email_summary_submit', {
      mode: 'pair',
      core_arcana: 6,
    });
    expect(fetchMock).not.toHaveBeenCalled();

    reportClientError(new Error('Crash for private@example.com dob 1988-07-14'), 'orrery');
    expect(gtag).toHaveBeenLastCalledWith('event', 'client_error', {
      error_type: 'Error',
      error_message: 'Crash for [redacted] dob [redacted]',
      context: 'orrery',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('forwards to PostHog capture endpoint when VITE_POSTHOG_KEY is configured', async () => {
    const { fetchMock } = stubBrowser();
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_ap_test_123');
    vi.stubEnv('VITE_POSTHOG_HOST', 'https://us.i.posthog.com');
    const { trackTelemetryEvent } = await import('../lib/telemetry');

    trackTelemetryEvent('email_summary_success', { mode: 'solo', delivered: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [captureUrl, captureInit] = fetchMock.mock.calls[0];
    expect(captureUrl).toBe('https://us.i.posthog.com/capture/');
    const body = JSON.parse(String(captureInit?.body));
    expect(body.api_key).toBe('phc_ap_test_123');
    expect(body.event).toBe('email_summary_success');
    expect(body.properties).toMatchObject({ mode: 'solo', delivered: true, path: '/' });
  });

  it('skips telemetry completely when private #invite= fragment is active', async () => {
    const { gtag, fetchMock } = stubBrowser('#invite=ap1.secret');
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_ap_test_123');
    const { trackTelemetryEvent } = await import('../lib/telemetry');

    trackTelemetryEvent('email_summary_submit', { mode: 'pair' });
    expect(gtag).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('EmailSummaryCard SSR rendering & opt-in compliance', () => {
  it('renders unchecked opt-in checkbox with required copy, hidden honeypot, and zero PII', () => {
    const html = renderToStaticMarkup(
      createElement(EmailSummaryCard, {
        mode: 'pair',
        coreArcana: 6,
        coreRoman: 'VI',
        coreTitle: 'The Lovers',
        karmicTailKey: '9-18-9',
        sharedCenter: 6,
        sharedUnionTitle: 'Harmony of Choice',
      }),
    );

    expect(html).toContain('type="email"');
    expect(html).toContain('name="website"');
    expect(html).toContain('Send me Destiny Matrix archetype notes &amp; updates (unsubscribe anytime)');
    expect(html).not.toMatch(/type="checkbox"[^>]*checked/);
    expect(html).toContain('email address, archetype numbers, titles, and optional notes');
    expect(html).toContain('Birth dates and names stay in your browser.');
  });
});
