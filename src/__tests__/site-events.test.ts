import { describe, expect, it, vi } from 'vitest';
import {
  EXIT_SURVEY_REASONS,
  PRICING_MICROSCOPE_EVENTS,
  onRequestPost,
} from '../../functions/api/_site/events';
import {
  onRequest as apiEventsOnRequest,
  onRequestPost as apiEventsOnRequestPost,
} from '../../functions/api/events';
import migration from '../../migrations/0001_shipsite_events.sql?raw';

function database() {
  const run = vi.fn(async () => ({ success: true }));
  const bind = vi.fn((...values: string[]) => ({ run, values }));
  const prepare = vi.fn((sql: string) => ({ bind, sql }));
  return { prepare, bind, run };
}

function post(body: unknown, env: Parameters<typeof onRequestPost>[0]['env'], headers: Record<string, string> = {}) {
  return onRequestPost({
    request: new Request('https://arcanapair.com/api/_site/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env,
  });
}

const view = { name: 'page_view', path: '/', props: { entrance: true }, sid: '' };

describe('POST /api/_site/events', () => {
  it('binds the six columns in order and uses a server-generated id and ISO time', async () => {
    const DB = database();
    const response = await post({
      ...view,
      id: 'untrusted',
      occurred_at: 'untrusted',
      props: {
        entrance: true, site_version_id: 'version-1', referrer: 'example.org',
        utm_source: 'chatgpt.com', utm_medium: 'referral', utm_campaign: 'launch', utm_content: 'footer',
      },
    }, { DB }, { 'x-shipsite-qa-visit': 'qa-entrance' });
    expect(response.status).toBe(204);
    expect(DB.prepare).toHaveBeenCalledWith(
      'INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)'
    );
    expect(DB.run).toHaveBeenCalledTimes(1);
    const [id, name, path, props, occurredAt, sid] = DB.bind.mock.calls[0];
    expect(id).toMatch(/^evt_[0-9a-f]{16}$/);
    expect([name, path, sid]).toEqual(['page_view', '/', '']);
    expect(new Date(occurredAt).toISOString()).toBe(occurredAt);
    expect(JSON.parse(props)).toEqual({
      entrance: true, site_version_id: 'version-1', referrer: 'example.org', probe: 1,
      utm_source: 'chatgpt.com', utm_medium: 'referral', utm_campaign: 'launch', utm_content: 'footer',
    });
  });

  it('keeps funnel tags and retry but discards identifiers and private input in aggregate mode', async () => {
    const DB = database();
    const response = await post({
      name: 'task_start', path: '/chart', sid: '0123456789abcdef',
      props: {
        retry: true, moment: 'result', offer_id: 'intro-pack', variant: 'layout:a',
        sid: '0123456789abcdef', attempt_id: 'attempt', ref: '0123456789abcdef',
        order_id: 'private', email: 'private@example.org', birth_date: 'private',
        free_text: 'private', url: 'https://example.org', reason: 'private@example.org',
      },
    }, { DB }, { 'x-shipsite-probe': '1' });
    expect(response.status).toBe(204);
    const values = DB.bind.mock.calls[0];
    expect(values[5]).toBe('');
    expect(JSON.parse(values[3])).toEqual({
      retry: true, moment: 'result', offer_id: 'intro-pack', variant: 'layout:a', probe: 1,
    });
  });

  it.each(['purchase', 'refund', 'paid_task', 'checkout_started', 'checkout_completed', 'checkout_expired', 'payment_failed', 'checkout_error'])(
    'rejects browser claims for %s before accessing storage', async name => {
      const DB = database();
      expect((await post({ ...view, name }, { DB })).status).toBe(400);
      expect(DB.prepare).not.toHaveBeenCalled();
    }
  );

  it('rejects malformed bodies, invalid names, non-page paths and invalid props', async () => {
    const DB = database();
    for (const body of [
      '{', null, [], {}, { ...view, name: 'Bad Event' }, { ...view, name: 'x' },
      { ...view, path: 'https://example.org/' }, { ...view, path: '//example.org' },
      { ...view, path: '/?secret=1' }, { ...view, path: '/#private' },
      { ...view, props: [] }, { ...view, props: null }, { ...view, sid: 'invalid' },
    ]) {
      expect((await post(body, { DB })).status).toBe(400);
    }
    expect(DB.prepare).not.toHaveBeenCalled();
  });

  it('never falls back to unrelated bindings or reports a failed write as successful', async () => {
    const unrelated = database();
    const env = { DB: undefined, BILLING_DB: unrelated, PREVIEW_DB: unrelated };
    expect((await post(view, env)).status).toBe(503);
    expect(unrelated.prepare).not.toHaveBeenCalled();
    const DB = database();
    DB.run.mockResolvedValueOnce({ success: false });
    expect((await post(view, { DB })).status).toBe(503);
    DB.run.mockRejectedValueOnce(new Error('database unavailable'));
    expect((await post(view, { DB })).status).toBe(503);
  });

  it('limits bursts independently for each QA visitor', async () => {
    const DB = database();
    const headers = { 'x-shipsite-qa-visit': 'qa-burst' };
    for (let i = 0; i < 120; i += 1) {
      expect((await post(view, { DB }, headers)).status).toBe(204);
    }
    expect((await post(view, { DB }, headers)).status).toBe(429);
    expect((await post(view, { DB }, { 'x-shipsite-qa-visit': 'qa-other' })).status).toBe(204);
  });

  it('falls back to SHIPSITE_VERSION_ID or CF_PAGES_COMMIT_SHA when site_version_id is omitted', async () => {
    const DB = database();
    expect((await post(view, { DB, SHIPSITE_VERSION_ID: 'ver_ap_20261230' })).status).toBe(204);
    expect(JSON.parse(DB.bind.mock.calls[0][3])).toEqual({
      entrance: true,
      site_version_id: 'ver_ap_20261230',
    });

    expect((await post(view, { DB, CF_PAGES_COMMIT_SHA: 'ABCDEF1234567890abcdef' })).status).toBe(204);
    expect(JSON.parse(DB.bind.mock.calls[1][3])).toEqual({
      entrance: true,
      site_version_id: 'ver_ap_abcdef123456',
    });

    expect((await post(
      { ...view, props: { entrance: true, site_version_id: 'ver_ap_client99' } },
      { DB, SHIPSITE_VERSION_ID: 'ver_ap_server00' },
    )).status).toBe(204);
    expect(JSON.parse(DB.bind.mock.calls[2][3])).toEqual({
      entrance: true,
      site_version_id: 'ver_ap_client99',
    });
  });
});

describe('shipsite_events migration', () => {
  it('contains only additive table and index statements, with one sid column', () => {
    const statements = migration.split(';').map(statement => statement.trim()).filter(Boolean);
    expect(statements[0]).toMatch(/^CREATE TABLE IF NOT EXISTS shipsite_events\s*\(/i);
    expect(statements.length).toBeGreaterThan(1);
    for (const statement of statements.slice(1)) {
      expect(statement).toMatch(/^CREATE INDEX IF NOT EXISTS \w+\s+ON shipsite_events\s*\(/i);
    }
    expect(migration.match(/\bsid\s+TEXT\b/gi)).toHaveLength(1);
    expect(migration).toMatch(/ON shipsite_events\s*\(occurred_at\)/i);
    expect(migration).not.toMatch(/\b(?:DELETE|DROP|TRIGGER|UPDATE|INSERT|ALTER|site_settings)\b/i);
  });
});

describe('HLO-1439 pricing microscope 6-event whitelist on /api/events and /api/_site/events', () => {
  function postApi(
    body: unknown,
    env: Parameters<typeof onRequestPost>[0]['env'],
    headers: Record<string, string> = {},
    url = 'https://arcanapair.com/api/events',
  ) {
    return apiEventsOnRequestPost({
      request: new Request(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
          ...headers,
        },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
      env,
    });
  }

  it('rejects non-POST methods on /api/events with 405 Allow: POST', () => {
    const res = apiEventsOnRequest();
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  it('accepts all 6 standard pricing microscope events into shipsite_events with zero PII and empty sid', async () => {
    expect([...PRICING_MICROSCOPE_EVENTS]).toEqual([
      'pricing_view',
      'sample_open',
      'checkout_click',
      'auth_wall_hit',
      'waffo_redirect',
      'pricing_exit_survey',
    ]);

    const cases: Array<{ name: string; path: string; props: Record<string, unknown>; expected: Record<string, unknown> }> = [
      {
        name: 'pricing_view',
        path: '/',
        props: {
          surface: 'editions_vitrine',
          source: 'home_editions',
          email: 'buyer@example.com',
          birth_date: '1988-07-14',
          name: 'Claire',
          free_text: 'should be stripped',
        },
        expected: { surface: 'editions_vitrine', source: 'home_editions' },
      },
      {
        name: 'sample_open',
        path: '/sample-report',
        props: { surface: 'sample_report', source: 'sample_cta', dob: '1991-11-22' },
        expected: { surface: 'sample_report', source: 'sample_cta' },
      },
      {
        name: 'checkout_click',
        path: '/compatibility',
        props: { sku: 'couples', surface: 'dossier_preview', source: 'compatibility_preview', provider: 'waffo', ip: '1.2.3.4' },
        expected: { sku: 'couples', surface: 'dossier_preview', source: 'compatibility_preview', provider: 'waffo' },
      },
      {
        name: 'auth_wall_hit',
        path: '/',
        props: { sku: 'personal', surface: 'checkout_modal', source: 'checkout_modal', reason: 'google_sign_in_redirect' },
        expected: { sku: 'personal', surface: 'checkout_modal', source: 'checkout_modal', reason: 'google_sign_in_redirect' },
      },
      {
        name: 'waffo_redirect',
        path: '/',
        props: { sku: 'family', surface: 'checkout_modal', provider: 'waffo', order_id: 'secret-order' },
        expected: { sku: 'family', surface: 'checkout_modal', provider: 'waffo' },
      },
      {
        name: 'pricing_exit_survey',
        path: '/',
        props: { sku: 'couples', surface: 'editions_vitrine', source: 'exit_bubble', reason: 'too_expensive', email: 'private@example.com' },
        expected: { sku: 'couples', surface: 'editions_vitrine', source: 'exit_bubble', reason: 'too_expensive' },
      },
    ];

    for (const c of cases) {
      const DB = database();
      const res = await postApi({ name: c.name, path: c.path, props: c.props, sid: '0123456789abcdef' }, { DB });
      expect(res.status, `expected 204 for ${c.name}`).toBe(204);
      expect(DB.run).toHaveBeenCalledTimes(1);
      const [id, name, path, rawProps, occurredAt, sid] = DB.bind.mock.calls[0];
      expect(id).toMatch(/^evt_[0-9a-f]{16}$/);
      expect(name).toBe(c.name);
      expect(path).toBe(c.path);
      expect(sid).toBe('');
      expect(new Date(occurredAt).toISOString()).toBe(occurredAt);
      expect(JSON.parse(rawProps)).toEqual(c.expected);
    }
  });

  it('accepts all 5 enumerated pricing_exit_survey reasons and rejects missing or illegal reasons with 400', async () => {
    for (const reason of EXIT_SURVEY_REASONS) {
      const DB = database();
      const res = await postApi(
        { name: 'pricing_exit_survey', path: '/', props: { reason, surface: 'editions_vitrine', source: 'exit_bubble' } },
        { DB },
      );
      expect(res.status).toBe(204);
      expect(JSON.parse(DB.bind.mock.calls[0][3])).toEqual({
        reason,
        surface: 'editions_vitrine',
        source: 'exit_bubble',
      });
    }

    const illegalReasons: unknown[] = [
      undefined,
      '',
      'other',
      'too_cheap',
      'my email is reader@example.com',
      'free form text',
      123,
      null,
    ];
    for (const bad of illegalReasons) {
      const DB = database();
      const res = await postApi(
        { name: 'pricing_exit_survey', path: '/', props: bad === undefined ? {} : { reason: bad } },
        { DB },
      );
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: 'invalid_reason' });
      expect(DB.prepare).not.toHaveBeenCalled();
    }
  });

  it('rejects illegal sku or illegal auth_wall_hit reason before touching D1', async () => {
    const DB = database();
    const badSku = await postApi({ name: 'checkout_click', path: '/', props: { sku: 'enterprise' } }, { DB });
    expect(badSku.status).toBe(400);
    expect(await badSku.json()).toEqual({ error: 'invalid_sku' });

    const badAuthReason = await postApi({ name: 'auth_wall_hit', path: '/', props: { reason: 'arbitrary_text' } }, { DB });
    expect(badAuthReason.status).toBe(400);
    expect(await badAuthReason.json()).toEqual({ error: 'invalid_reason' });
    expect(DB.prepare).not.toHaveBeenCalled();
  });

  it('auto-tags probe=1 for QA headers, headless user agents, preview env, and non-prod hosts', async () => {
    const probeCases: Array<{
      label: string;
      props?: Record<string, unknown>;
      headers?: Record<string, string>;
      envExtra?: Partial<Parameters<typeof onRequestPost>[0]['env']>;
      url?: string;
    }> = [
      { label: 'x-shipsite-probe header', headers: { 'x-shipsite-probe': '1' } },
      { label: 'x-shipsite-qa-visit header', headers: { 'x-shipsite-qa-visit': 'qa-pricing' } },
      { label: 'payload probe=1', props: { probe: 1 } },
      { label: 'HeadlessChrome UA', headers: { 'User-Agent': 'Mozilla/5.0 HeadlessChrome/131.0.0.0 Safari/537.36' } },
      { label: 'Playwright UA', headers: { 'User-Agent': 'Playwright/1.49' } },
      { label: 'curl UA', headers: { 'User-Agent': 'curl/8.7.1' } },
      { label: 'preview env', envExtra: { SHIPSITE_ENVIRONMENT: 'preview' } },
      { label: 'pages.dev preview host', url: 'https://pr49.arcanapair.pages.dev/api/events' },
    ];

    for (const c of probeCases) {
      const DB = database();
      const res = await postApi(
        { name: 'pricing_view', path: '/', props: { surface: 'editions_vitrine', ...(c.props ?? {}) } },
        { DB, ...(c.envExtra ?? {}) },
        c.headers ?? {},
        c.url,
      );
      expect(res.status, c.label).toBe(204);
      expect(JSON.parse(DB.bind.mock.calls[0][3]).probe, c.label).toBe(1);
    }

    // Real production human browser must NOT get probe=1
    const DB = database();
    const realRes = await postApi(
      { name: 'pricing_view', path: '/', props: { surface: 'editions_vitrine' } },
      { DB },
    );
    expect(realRes.status).toBe(204);
    expect(JSON.parse(DB.bind.mock.calls[0][3]).probe).toBeUndefined();
  });
});
