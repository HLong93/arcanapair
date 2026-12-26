import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildInviteUrl,
  createInvite,
  INVITE_STORAGE_KEY,
  listLocalInvites,
  parseInviteHash,
  revokeInvite,
} from '../lib/invite';
import { computeSoloMatrix, getVertices } from '../lib/matrix';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('privacy-first invite URL fragments', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('creates an opaque URL fragment containing only the 4 derived vertices and no raw birth date', () => {
    const chart = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Zoé' });
    const created = createInvite(chart, 'Zoé & Łukasz', 7);

    expect(created.fragment.startsWith('#invite=ap1.')).toBe(true);
    expect(created.fragment).not.toContain('1988');
    expect(created.fragment).not.toContain('1988-07-14');
    expect(created.url).toContain(created.fragment);

    const parsed = parseInviteHash(created.fragment);
    expect(parsed.status).toBe('valid');
    if (parsed.status !== 'valid') return;

    expect(parsed.payload.v).toBe(1);
    expect(parsed.payload.name).toBe('Zoé & Łukasz');
    expect(parsed.payload.vertices).toEqual(getVertices(chart));
    expect(Object.keys(parsed.payload).sort()).toEqual([
      'createdAt',
      'expiresAt',
      'name',
      'token',
      'v',
      'vertices',
    ]);

    const stored = listLocalInvites();
    expect(stored).toHaveLength(1);
    expect(stored[0].token).toBe(created.payload.token);
    expect(stored[0].revoked).toBe(false);
    expect(globalThis.localStorage.getItem(INVITE_STORAGE_KEY)).not.toContain('1988');
  });

  it('supports local revocation and expiry checks', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'));

    const chart = computeSoloMatrix({ year: 1993, month: 5, day: 14 });
    const created = createInvite(chart, 'Claire', 2);

    expect(parseInviteHash(created.fragment).status).toBe('valid');

    // Expire after 3 days.
    vi.setSystemTime(new Date('2026-12-04T12:00:01Z'));
    expect(parseInviteHash(created.fragment)).toEqual({ status: 'expired' });

    // Revoke takes precedence over expiry when stored locally.
    expect(revokeInvite(created.payload.token)).toBe(true);
    expect(revokeInvite('nonexistent')).toBe(false);
    expect(parseInviteHash(created.fragment)).toEqual({ status: 'revoked' });
  });

  it('returns none for empty hashes and invalid for malformed fragments', () => {
    expect(parseInviteHash('')).toEqual({ status: 'none' });
    expect(parseInviteHash('#methodology')).toEqual({ status: 'none' });
    expect(parseInviteHash('#invite=ap2.short.bad')).toEqual({ status: 'invalid' });
    expect(parseInviteHash('#invite=ap1.abcdefghijkl.!!!notbase64!!!')).toEqual({ status: 'invalid' });
    expect(parseInviteHash('#invite=ap1.abcdefghijkl.YWJj')).toEqual({ status: 'invalid' });
  });

  it('builds a shareable URL with fallback origin in non-browser environments', () => {
    expect(buildInviteUrl('#invite=ap1.abc123456789.xyz')).toBe(
      'https://arcanapair.com/#invite=ap1.abc123456789.xyz'
    );
    expect(buildInviteUrl('invite=ap1.abc123456789.xyz')).toBe(
      'https://arcanapair.com/#invite=ap1.abc123456789.xyz'
    );
  });
});
