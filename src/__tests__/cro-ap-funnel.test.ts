// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import redirects from '../../public/_redirects?raw';
import { HomePage, type HomePageProps } from '../pages/HomePage';
import { LegalPage } from '../pages/LegalPage';
import { EmailSummaryCard } from '../components/EmailSummaryCard';
import { computePersonalYear, computeSoloMatrix } from '../lib/matrix';
import { getArcana } from '../data/arcana';

// Keep the real date controls, annual card, email form and editions preview.
vi.mock('../components/CelestialCanvas', () => ({ CelestialCanvas: () => null }));
vi.mock('../components/OrreryAstrolabe', () => ({ OrreryAstrolabe: () => null }));
vi.mock('../components/CelestialHorizonArc', () => ({ CelestialHorizonArc: () => null }));
vi.mock('../components/HarmonicFusionViz', () => ({ HarmonicFusionViz: () => null }));
vi.mock('../components/CoupleConversationDeck', () => ({ CoupleConversationDeck: () => null }));
vi.mock('../components/ReflectionMeridian', () => ({ ReflectionMeridian: () => null }));
vi.mock('../lib/telemetry', () => ({ trackTelemetryEvent: vi.fn() }));
vi.mock('../billing', () => ({ useBilling: () => ({ ready: true, access: [] }) }));

const sampleSubtitle = 'Showing a sample date. Enter yours below for your Core Arcana, Karmic Tail, and step-by-step math — free, no sign-in, all in your browser.';
const unavailable = "We couldn't save or send your request. Copy your summary below or try again.";
let root: Root;
let container: HTMLDivElement;
let mobile: boolean;
const send = vi.fn<typeof fetch>();
const writeText = vi.fn<(value: string) => Promise<void>>();

beforeEach(() => {
  mobile = false;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') || (mobile && query.includes('max-width: 768px')),
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('fetch', send.mockReset());
  vi.stubGlobal('navigator', { clipboard: { writeText: writeText.mockReset().mockResolvedValue(undefined) } });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function home(props: Partial<HomePageProps> = {}) {
  const onNavigate = vi.fn();
  await act(async () => root.render(createElement(HomePage, {
    inviteState: { status: 'none' }, onDismissInvite: vi.fn(), onNavigate,
    onInspectNode: vi.fn(), selectedNodeId: null, onOpenInvite: vi.fn(), onOpenPoster: vi.fn(),
    onOpenCheckout: vi.fn(), onOpenVault: vi.fn(), vaultCount: 0, unlockVersion: 0, ...props,
  })));
  await act(async () => vi.dynamicImportSettled());
  return onNavigate;
}

function element(selector: string) {
  const node = container.querySelector<HTMLElement>(selector);
  if (!node) throw new Error(`Missing ${selector}`);
  return node;
}

function button(label: string, scope = container as HTMLElement) {
  const match = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim() === label);
  if (!match) throw new Error(`Missing button: ${label}`);
  return match;
}

async function fill(selector: string, value: string) {
  const input = element(selector);
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

async function submit(data: object, status = 200) {
  send.mockResolvedValueOnce(Response.json(data, { status }));
  await fill('input[type=email]', 'reader@example.com');
  await act(async () => element('.ap-email-summary-submit').click());
}

describe('homepage chart and forecast', () => {
  it('keeps the badge, annual derivation, chip and submitted Arcana together on every switch', async () => {
    await home();
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14 });
    for (const year of [2027, 2026, 2027]) {
      if (send.mock.calls.length) await act(async () => button(String(year), element('.ap-py-year-tabs')).click());
      const cycle = computePersonalYear(chart, year);
      const entry = getArcana(cycle.personalYearArcana);
      expect(element('.ap-hero-meta-pill.is-gold').textContent).toContain(`${year} Personal Year: ${entry.roman} ${entry.title}`);
      expect(element('.ap-py-year-tabs [aria-selected=true]').textContent).toBe(String(year));
      expect(element('#personal-year-heading').textContent).toContain(String(year));
      expect(element('.ap-py-card').textContent).toContain(cycle.formula);
      const chips = element('.ap-email-summary-chips').textContent;
      expect(chips).toContain(String(year));
      expect(chips).toContain(`Arcana ${entry.number}`);
      await submit({ ok: true, delivered: true, saved: false });
      const [url, init] = send.mock.calls.at(-1)!;
      expect(url).toBe('/api/email-report');
      expect(JSON.parse(String(init?.body)).summary.personalYearArcana).toBe(entry.number);
      expect(element('#act-editions').textContent).toContain('2026 & 2027 Personal Year');
    }
  });

  it('labels the sample in both places, refocuses the visible input and keeps sample access', async () => {
    const navigate = await home();
    expect(element('.ap-hero-subcaption').textContent).toBe(sampleSubtitle);
    const emailArea = element('.ap-email-summary-card').parentElement!;
    const editions = element('#act-editions');
    for (const area of [emailArea, editions]) {
      expect(area.textContent).toContain('Sample chart');
      await act(async () => button('Enter my birth date', area).click());
      expect(document.activeElement).toBe(element(mobile ? '.ap-mobile-casting-bar .is-day' : '.ap-command-dock .is-day'));
      mobile = true;
    }
    await act(async () => button('Inspect complete unedited A4 sample', editions).click());
    expect(navigate).toHaveBeenCalledWith('/sample-report');
  });

  it('removes sample cues once a real date is entered, including a confirmed date matching the default', async () => {
    await home();
    for (const day of ['15', '14']) {
      await fill('.ap-command-dock .is-day', day);
      expect(container.textContent).not.toContain('Sample chart');
      expect(container.textContent).not.toContain('Enter my birth date');
      expect(container.textContent).not.toContain('Edit the sample birth date');
      expect(element('.ap-hero-subcaption').textContent).not.toBe(sampleSubtitle);
    }
  });

  it('preserves the pair subtitle and does not label a confirmed pair as a sample', async () => {
    await home({ externalVaultLoad: {
      nonce: 1, mode: 'pair', dateA: { day: '14', month: '7', year: '1988', name: 'A' },
      dateB: { day: '22', month: '11', year: '1991', name: 'B' },
    } });
    expect(element('.ap-hero-subcaption').textContent).toContain('Merged Pair');
    expect(container.textContent).not.toContain('Sample chart');
    expect(container.textContent).not.toContain('Enter my birth date');
  });

  it('never asks for an extra birthday before or after unsealing an invitation', async () => {
    await home({ inviteState: { status: 'valid', payload: {
      v: 1, token: 'test-invite', name: 'Partner', createdAt: 1, expiresAt: Date.now() + 60000,
      vertices: { A: 14, B: 7, C: 8, D: 11 },
    } } });
    expect(element('.ap-hero-subcaption').textContent).toContain('Awaiting Partner B');
    expect(container.textContent).not.toMatch(/Sample chart|Enter my birth date/);
    await act(async () => element('.ap-unseal-envelope button[type=submit]').click());
    expect(element('.ap-hero-subcaption').textContent).toContain('Merged Pair');
    expect(container.textContent).not.toMatch(/Sample chart|Enter my birth date|Edit the sample birth date/);
  });
});

describe('email summary feedback', () => {
  beforeEach(async () => {
    await act(async () => root.render(createElement(EmailSummaryCard, {
      mode: 'solo', coreArcana: 6, coreRoman: 'VI', coreTitle: 'The Lovers',
      karmicTailKey: '9-18-9', summaryNote: 'Journal prompt',
    })));
  });

  it.each([
    [true, true, 'Your summary was submitted for delivery.'],
    [false, true, 'Your summary was submitted for delivery.'],
    [true, false, "Your request was saved, but the email wasn't sent yet."],
  ] as const)('saved=%s delivered=%s shows only the confirmed result', async (saved, delivered, message) => {
    await submit({ ok: true, saved, delivered });
    expect(element('[role=status]').textContent).toBe(message);
    expect(container.textContent).not.toContain('Copy summary');
  });

  it.each([503, 200])('offers local copy and retry on double failure (HTTP %i)', async status => {
    await submit({ ok: status === 200, saved: false, delivered: false,
      ...(status === 503 && { error: 'delivery_and_storage_unavailable' }) }, status);
    expect(element('[role=status]').textContent).toBe(unavailable);
    expect((element('input[type=email]') as HTMLInputElement).value).toBe('reader@example.com');
    await act(async () => button('Copy summary').click());
    expect(send).toHaveBeenCalledOnce();
    const summary = writeText.mock.calls[0][0];
    expect(summary).toContain('The Lovers');
    expect(summary).toContain('9-18-9');
    expect(summary).toContain('Journal prompt');
    expect(summary).not.toContain('reader@example.com');
    await submit({ ok: true, saved: true, delivered: true });
    expect(container.textContent).not.toContain('Copy summary');
  });

  it('keeps the honeypot response silent', async () => {
    await fill('input[name=website]', 'bot.example');
    await submit({ ok: true, saved: false, delivered: false });
    expect(container.querySelector('[role=status]')).toBeNull();
    expect(container.textContent).not.toContain('Copy summary');
  });
});

it('redirects both forms of each legal shortcut to exactly one existing section', async () => {
  await act(async () => root.render(createElement(LegalPage)));
  const rules = redirects.split(/\r?\n/).map(line => line.trim().split(/\s+/));
  for (const [path, id] of [['privacy', 'privacy'], ['terms', 'terms'], ['refund', 'refunds']]) {
    expect(container.querySelectorAll(`#${id}`)).toHaveLength(1);
    for (const from of [`/${path}`, `/${path}/`]) {
      expect(rules.filter(([source]) => source === from)).toEqual([[from, `/legal#${id}`, '308']]);
    }
  }
});
