import type { InvitePayload, MatrixChart, MatrixVertices } from '../types/matrix';
import { getVertices, isArcanaNumber } from './matrix';
import { truncateGraphemes } from './text';

export const INVITE_STORAGE_KEY = 'arcanapair_invites_v1';
const INVITE_PREFIX = 'ap1';
const TOKEN_LENGTH = 12;
const TOKEN_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_NAME_LENGTH = 40;

export interface LocalInviteRecord {
  token: string;
  name: string;
  createdAt: number;
  expiresAt: number;
  revoked: boolean;
  vertices: MatrixVertices;
}

export interface CreatedInvite {
  fragment: string;
  url: string;
  payload: InvitePayload;
  record: LocalInviteRecord;
}

export type ParseInviteResult =
  | { status: 'valid'; payload: InvitePayload }
  | { status: 'expired' }
  | { status: 'revoked' }
  | { status: 'invalid' }
  | { status: 'none' };

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function getStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function generateToken(length = TOKEN_LENGTH): string {
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error('Cryptographic random generator is unavailable in this environment.');
  }

  let token = '';
  for (let i = 0; i < bytes.length; i += 1) {
    token += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return token;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9\-_]+$/.test(input)) {
    return null;
  }
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(paddingLength);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function xorMask(data: Uint8Array, key: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 1) {
    out[i] = data[i] ^ key[i % key.length];
  }
  return out;
}

function sanitizeInviteName(raw: string): string {
  const trimmed = truncateGraphemes(raw.replace(/\s+/g, ' '), MAX_NAME_LENGTH);
  if (!trimmed) return 'Partner';
  return trimmed;
}

function writeLocalInvites(records: LocalInviteRecord[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(INVITE_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export function listLocalInvites(): LocalInviteRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(INVITE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalInviteRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.token === 'string' &&
        typeof item.name === 'string' &&
        typeof item.createdAt === 'number' &&
        typeof item.expiresAt === 'number' &&
        typeof item.revoked === 'boolean' &&
        Boolean(item.vertices) &&
        isArcanaNumber(item.vertices.A) &&
        isArcanaNumber(item.vertices.B) &&
        isArcanaNumber(item.vertices.C) &&
        isArcanaNumber(item.vertices.D)
    );
  } catch {
    return [];
  }
}

export function revokeInvite(token: string): boolean {
  const existing = listLocalInvites();
  let updated = false;
  const next = existing.map((record) => {
    if (record.token === token) {
      updated = true;
      return { ...record, revoked: true };
    }
    return record;
  });
  if (updated) {
    writeLocalInvites(next);
  }
  return updated;
}

export function buildInviteUrl(encodedFragment: string): string {
  const normalized = encodedFragment.startsWith('#') ? encodedFragment : `#${encodedFragment}`;
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}${window.location.pathname}${normalized}`;
  }
  return `https://arcanapair.com/${normalized}`;
}

export function createInvite(chart: MatrixChart, name: string, ttlDays = 7): CreatedInvite {
  const safeTtlDays = Number.isFinite(ttlDays) && ttlDays > 0 ? Math.min(ttlDays, 90) : 7;
  const createdAt = Date.now();
  const expiresAt = createdAt + Math.round(safeTtlDays * DAY_MS);
  const token = generateToken(TOKEN_LENGTH);
  const safeName = sanitizeInviteName(name);
  const vertices = getVertices(chart);

  // Strictly carry only the 4 derived vertices — never raw birth year/month/day.
  const payload: InvitePayload = {
    v: 1,
    token,
    name: safeName,
    createdAt,
    expiresAt,
    vertices: {
      A: vertices.A,
      B: vertices.B,
      C: vertices.C,
      D: vertices.D,
    },
  };

  const jsonBytes = textEncoder.encode(JSON.stringify(payload));
  const keyBytes = textEncoder.encode(token);
  const opaque = bytesToBase64Url(xorMask(jsonBytes, keyBytes));
  const fragment = `#invite=${INVITE_PREFIX}.${token}.${opaque}`;

  const record: LocalInviteRecord = {
    token,
    name: safeName,
    createdAt,
    expiresAt,
    revoked: false,
    vertices: { ...payload.vertices },
  };

  const existing = listLocalInvites();
  writeLocalInvites([record, ...existing].slice(0, 50));

  return {
    fragment,
    url: buildInviteUrl(fragment),
    payload,
    record,
  };
}

function isValidInvitePayload(candidate: unknown, expectedToken: string): candidate is InvitePayload {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  if (obj.v !== 1) return false;
  if (typeof obj.token !== 'string' || obj.token !== expectedToken) return false;
  if (typeof obj.name !== 'string' || obj.name.trim().length === 0 || obj.name.length > MAX_NAME_LENGTH) {
    return false;
  }
  if (typeof obj.createdAt !== 'number' || !Number.isFinite(obj.createdAt)) return false;
  if (typeof obj.expiresAt !== 'number' || !Number.isFinite(obj.expiresAt)) return false;
  if (obj.expiresAt <= obj.createdAt) return false;

  // Reject unexpected raw birth-date fields if tampered with.
  if ('year' in obj || 'month' in obj || 'day' in obj || 'birthDate' in obj || 'birthDateSummary' in obj) {
    return false;
  }

  const vertices = obj.vertices;
  if (!vertices || typeof vertices !== 'object') return false;
  const v = vertices as Record<string, unknown>;
  return isArcanaNumber(v.A) && isArcanaNumber(v.B) && isArcanaNumber(v.C) && isArcanaNumber(v.D);
}

export function parseInviteHash(hash: string): ParseInviteResult {
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!cleaned || !cleaned.includes('invite=')) {
    return { status: 'none' };
  }

  const segments = cleaned.split('&');
  const inviteSegment = segments.find((part) => part.startsWith('invite='));
  if (!inviteSegment) {
    return { status: 'none' };
  }

  const rawValue = inviteSegment.slice('invite='.length);
  const parts = rawValue.split('.');
  if (parts.length !== 3 || parts[0] !== INVITE_PREFIX) {
    return { status: 'invalid' };
  }

  const [, token, opaque] = parts;
  if (!/^[A-Za-z0-9\-_]{8,32}$/.test(token)) {
    return { status: 'invalid' };
  }

  const maskedBytes = base64UrlToBytes(opaque);
  if (!maskedBytes) {
    return { status: 'invalid' };
  }

  let parsed: unknown;
  try {
    const keyBytes = textEncoder.encode(token);
    const decodedJson = textDecoder.decode(xorMask(maskedBytes, keyBytes));
    parsed = JSON.parse(decodedJson);
  } catch {
    return { status: 'invalid' };
  }

  if (!isValidInvitePayload(parsed, token)) {
    return { status: 'invalid' };
  }

  const localMatch = listLocalInvites().find((record) => record.token === token);
  if (localMatch?.revoked) {
    return { status: 'revoked' };
  }

  if (Date.now() > parsed.expiresAt) {
    return { status: 'expired' };
  }

  return { status: 'valid', payload: parsed };
}
