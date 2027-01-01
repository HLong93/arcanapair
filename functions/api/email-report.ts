interface LeadStatement {
  bind(...values: Array<string | number>): {
    run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
  };
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

export interface EmailLeadDatabase {
  prepare(sql: string): LeadStatement;
}

export interface EmailReportContext {
  request: Request;
  env: {
    DB?: EmailLeadDatabase;
    RESEND_API_KEY?: string;
    RESEND_FROM_EMAIL?: string;
    PUBLIC_SITE_URL?: string;
  };
}

export interface SafeMatrixSummary {
  mode?: 'solo' | 'pair';
  coreArcana?: number;
  coreTitle?: string;
  karmicTailKey?: string;
  karmicTailTitle?: string;
  sharedCenter?: number;
  sharedUnionTitle?: string;
  talentsTriad?: number[];
  moneyLoveBridge?: number[];
  personalYearArcana?: number;
  summaryNote?: string;
  locale?: string;
}

const MAX_BODY_BYTES = 8192;
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
const DATE_LEAK_PATTERN =
  /\b(?:19|20)\d{2}[-/.](?:0?[1-9]|1[0-2])[-/.](?:0?[1-9]|[12]\d|3[01])\b|\b(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])[-/.](?:19|20)\d{2}\b/;
const FORBIDDEN_PII_KEY =
  /birth|dob|date_of_birth|dateofbirth|year_of_birth|birthyear|birthmonth|birthday|partner_?name|partner_?dob|full_?name|first_?name|last_?name|^name$|^year$|^month$|^day$/i;
const TAIL_KEY_PATTERN = /^(?:[1-9]|1\d|2[0-2])-(?:[1-9]|1\d|2[0-2])-(?:[1-9]|1\d|2[0-2])$/;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

const CREATE_TABLE_SQL = `CREATE TABLE IF NOT EXISTS email_leads (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  site TEXT NOT NULL,
  marketing_opt_in INTEGER NOT NULL DEFAULT 0,
  summary_json TEXT NOT NULL,
  created_at TEXT NOT NULL
)`;

const INSERT_LEAD_SQL =
  'INSERT INTO email_leads (id, email, site, marketing_opt_in, summary_json, created_at) VALUES (?, ?, ?, ?, ?, ?)';

// Bounded isolate-local rate limiter; visitor IPs never enter D1.
const rateMap = new Map<string, { until: number; count: number }>();

function isRateLimited(request: Request): boolean {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  const now = Date.now();
  const current = rateMap.get(ip);
  if (current && current.until > now) {
    current.count += 1;
    return current.count > 20;
  }
  if (rateMap.size >= 2048) {
    for (const [k, v] of rateMap) {
      if (v.until <= now) rateMap.delete(k);
    }
    if (rateMap.size >= 2048) return true;
  }
  rateMap.set(ip, { until: now + 60_000, count: 1 });
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function readJsonBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    throw new RangeError('payload_too_large');
  }
  const reader = request.body?.getReader();
  if (!reader) return null;
  const buffer = new Uint8Array(MAX_BODY_BYTES);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError('payload_too_large');
      }
      buffer.set(value, length);
      length += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)));
}

/**
 * Recursively strips any raw birthDate / dob / calendar-date / personal-name keys
 * before reading allowlisted archetype summary fields.
 */
export function stripBirthPiiKeys(input: unknown): Record<string, unknown> {
  if (!isRecord(input)) return {};
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (FORBIDDEN_PII_KEY.test(key)) continue;
    if (isRecord(value)) {
      cleaned[key] = stripBirthPiiKeys(value);
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map((item) => (isRecord(item) ? stripBirthPiiKeys(item) : item));
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function parseArcanaNumber(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isInteger(value)) return undefined;
  if (value < 1 || value > 22) return undefined;
  return value;
}

function parseArcanaTriad(value: unknown): number[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const nums = value
    .map((item) => parseArcanaNumber(item))
    .filter((item): item is number => item !== undefined)
    .slice(0, 3);
  return nums.length > 0 ? nums : undefined;
}

function cleanText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (!trimmed || DATE_LEAK_PATTERN.test(trimmed)) return undefined;
  return trimmed.slice(0, maxLen);
}

/**
 * Strictly allowlists non-PII Destiny Matrix archetype numbers and titles.
 * Raw birth dates (birthDate / dob) and personal names are always stripped and never stored.
 */
export function sanitizeSummary(input: unknown): SafeMatrixSummary {
  const stripped = stripBirthPiiKeys(input);
  const summary: SafeMatrixSummary = {};

  if (stripped.mode === 'solo' || stripped.mode === 'pair') {
    summary.mode = stripped.mode;
  }

  const coreArcana = parseArcanaNumber(stripped.coreArcana);
  if (coreArcana !== undefined) summary.coreArcana = coreArcana;

  const coreTitle = cleanText(stripped.coreTitle, 64);
  if (coreTitle) summary.coreTitle = coreTitle;

  const karmicTailKey = cleanText(stripped.karmicTailKey, 16);
  if (karmicTailKey && TAIL_KEY_PATTERN.test(karmicTailKey)) {
    summary.karmicTailKey = karmicTailKey;
  }

  const karmicTailTitle = cleanText(stripped.karmicTailTitle, 80);
  if (karmicTailTitle) summary.karmicTailTitle = karmicTailTitle;

  const sharedCenter = parseArcanaNumber(stripped.sharedCenter);
  if (sharedCenter !== undefined) summary.sharedCenter = sharedCenter;

  const sharedUnionTitle = cleanText(stripped.sharedUnionTitle, 80);
  if (sharedUnionTitle) summary.sharedUnionTitle = sharedUnionTitle;

  const talentsTriad = parseArcanaTriad(stripped.talentsTriad);
  if (talentsTriad) summary.talentsTriad = talentsTriad;

  const moneyLoveBridge = parseArcanaTriad(stripped.moneyLoveBridge);
  if (moneyLoveBridge) summary.moneyLoveBridge = moneyLoveBridge;

  const personalYearArcana = parseArcanaNumber(stripped.personalYearArcana);
  if (personalYearArcana !== undefined) summary.personalYearArcana = personalYearArcana;

  const summaryNote = cleanText(stripped.summaryNote, 240);
  if (summaryNote) summary.summaryNote = summaryNote;

  const locale = cleanText(stripped.locale, 12);
  if (locale && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(locale)) summary.locale = locale;

  return summary;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildLeadId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'lead_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function buildEmailContent(summary: SafeMatrixSummary, siteUrl: string, marketingOptIn: boolean) {
  const safeUrl = /^https:\/\/[a-z0-9.-]+/i.test(siteUrl) ? siteUrl.replace(/\/+$/, '') : 'https://arcanapair.com';
  const isPair = summary.mode === 'pair';
  const heading = isPair
    ? summary.sharedUnionTitle || 'Your Shared Destiny Matrix Summary'
    : summary.coreTitle || 'Your Destiny Matrix Archetype Summary';

  const rows: Array<{ label: string; value: string }> = [];
  if (summary.coreArcana !== undefined) {
    rows.push({
      label: isPair ? 'Shared Center Arcana' : 'Core Comfort Arcana (E)',
      value: summary.coreTitle ? `${summary.coreArcana} - ${summary.coreTitle}` : `Arcana ${summary.coreArcana}`,
    });
  } else if (summary.sharedCenter !== undefined) {
    rows.push({
      label: 'Shared Center Arcana',
      value: summary.sharedUnionTitle
        ? `${summary.sharedCenter} - ${summary.sharedUnionTitle}`
        : `Arcana ${summary.sharedCenter}`,
    });
  }
  if (summary.karmicTailKey) {
    rows.push({
      label: isPair ? 'Shared Karmic Tail' : 'Karmic Tail Triad',
      value: summary.karmicTailTitle
        ? `${summary.karmicTailKey} (${summary.karmicTailTitle})`
        : summary.karmicTailKey,
    });
  }
  if (summary.talentsTriad?.length) {
    rows.push({ label: 'Talents Triad', value: summary.talentsTriad.join('-') });
  }
  if (summary.moneyLoveBridge?.length) {
    rows.push({ label: 'Love & Money Bridge', value: summary.moneyLoveBridge.join('-') });
  }
  if (summary.personalYearArcana !== undefined) {
    rows.push({ label: 'Personal Year Arcana', value: `Arcana ${summary.personalYearArcana}` });
  }

  const rowsHtml = rows
    .map(
      (row) =>
        `<li style="margin:6px 0;"><strong>${escapeHtml(row.label)}:</strong> ${escapeHtml(row.value)}</li>`,
    )
    .join('');

  const rowsPlain = rows.map((row) => `- ${row.label}: ${row.value}`).join('\n');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#060b0a;color:#f4ede0;font-family:Georgia,serif;line-height:1.6;">
    <div style="max-width:560px;margin:0 auto;background:#0d1714;border:1px solid #85622e;padding:28px;">
      <p style="margin:0 0 8px;font-family:system-ui,sans-serif;font-size:12px;color:#d9b372;letter-spacing:0.06em;">ArcanaPair Atelier Summary</p>
      <h1 style="margin:0 0 12px;font-size:24px;font-weight:600;color:#f4ede0;">${escapeHtml(heading)}</h1>
      ${summary.summaryNote ? `<p style="margin:0 0 14px;font-family:system-ui,sans-serif;font-size:14px;color:#bcb4a5;">${escapeHtml(summary.summaryNote)}</p>` : ''}
      ${rowsHtml ? `<ul style="padding-left:18px;margin:12px 0 18px;font-family:system-ui,sans-serif;font-size:14px;color:#f4ede0;">${rowsHtml}</ul>` : ''}
      <p style="margin:18px 0;font-family:system-ui,sans-serif;font-size:14px;">
        <a href="${escapeHtml(safeUrl)}${isPair ? '/compatibility' : '/'}" style="display:inline-block;background:#d9b372;color:#060b0a;text-decoration:none;padding:10px 18px;border-radius:6px;font-weight:600;">Return to ArcanaPair Atelier</a>
      </p>
      <hr style="border:none;border-top:1px solid #2b3c35;margin:20px 0;" />
      <p style="margin:0;font-family:system-ui,sans-serif;font-size:12px;color:#8f8779;">
        Privacy notice: ArcanaPair calculates all 39 Destiny Matrix nodes locally in your browser under Rule v1.1. Your birth dates and personal names were never transmitted or stored.
        ${marketingOptIn ? ' You opted in to Destiny Matrix archetype notes and updates; email hello@arcanapair.com anytime to unsubscribe.' : ' You requested this one-time summary only and were not subscribed to marketing updates.'}
      </p>
    </div>
  </body>
</html>`;

  const text = [
    'ArcanaPair - Your Destiny Matrix Summary',
    '',
    heading,
    summary.summaryNote || '',
    '',
    rowsPlain,
    '',
    `Return to the atelier: ${safeUrl}${isPair ? '/compatibility' : '/'}`,
    '',
    'Privacy notice: Birth dates and personal names stay strictly in your browser and were never uploaded.',
    marketingOptIn
      ? 'You opted in to Destiny Matrix archetype notes & updates. Email hello@arcanapair.com anytime to unsubscribe.'
      : 'This is a one-time summary email. You were not subscribed to marketing updates.',
  ]
    .filter(Boolean)
    .join('\n');

  return { html, text };
}

export function onRequest(): Response {
  return new Response(null, {
    status: 405,
    headers: { Allow: 'POST', ...NO_STORE_HEADERS },
  });
}

export async function onRequestPost({ request, env }: EmailReportContext): Promise<Response> {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ ok: false, error: 'invalid_origin' }, { status: 403, headers: NO_STORE_HEADERS });
  }
  if (isRateLimited(request)) {
    return Response.json(
      { ok: false, error: 'rate_limited' },
      { status: 429, headers: { ...NO_STORE_HEADERS, 'Retry-After': '60' } },
    );
  }

  let body: unknown;
  try {
    body = await readJsonBody(request);
  } catch (cause) {
    const status = cause instanceof RangeError ? 413 : 400;
    const code = cause instanceof RangeError ? 'payload_too_large' : 'invalid_json';
    return Response.json({ ok: false, error: code }, { status, headers: NO_STORE_HEADERS });
  }

  if (!isRecord(body)) {
    return Response.json({ ok: false, error: 'invalid_payload' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  // Silent honeypot success: bots get a clean 200 with zero storage or email dispatch.
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return Response.json({ ok: true, delivered: false, saved: false }, { status: 200, headers: NO_STORE_HEADERS });
  }

  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!rawEmail || rawEmail.length > 254 || /[\r\n]/.test(rawEmail) || !EMAIL_PATTERN.test(rawEmail)) {
    return Response.json({ ok: false, error: 'invalid_email' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const marketingOptIn = body.marketing_opt_in === true;
  // Explicitly strip any raw birthDate / dob keys at every level before allowlisting.
  const safeSummary = sanitizeSummary(stripBirthPiiKeys(body.summary));

  let saved = false;
  if (env.DB) {
    try {
      await env.DB.prepare(CREATE_TABLE_SQL).run();
      const result = await env.DB.prepare(INSERT_LEAD_SQL)
        .bind(
          buildLeadId(),
          rawEmail,
          'arcanapair',
          marketingOptIn ? 1 : 0,
          JSON.stringify(safeSummary),
          new Date().toISOString(),
        )
        .run();
      saved = Boolean(result?.success);
    } catch {
      saved = false;
    }
  }

  let delivered = false;
  const resendKey = env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const from = env.RESEND_FROM_EMAIL?.trim() || 'ArcanaPair <hello@arcanapair.com>';
      const siteUrl = env.PUBLIC_SITE_URL?.trim() || 'https://arcanapair.com';
      const { html, text } = buildEmailContent(safeSummary, siteUrl, marketingOptIn);
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [rawEmail],
          subject: 'Your ArcanaPair Destiny Matrix Summary',
          html,
          text,
        }),
      });
      delivered = response.ok;
    } catch {
      delivered = false;
    }
  }

  if (!saved && !delivered) {
    return Response.json(
      { ok: false, saved, delivered, error: 'delivery_and_storage_unavailable' },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
  return Response.json({ ok: true, delivered, saved }, { status: 200, headers: NO_STORE_HEADERS });
}
