import { describe, expect, it, vi } from 'vitest';
import { onRequestPost } from '../../functions/api/_site/events';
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
