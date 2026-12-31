import type { ArcanaNumber, BirthDateInput, SavedChartRecord } from '../types/matrix';
import { formatBirthDateIso, isArcanaNumber, validateBirthDate } from './matrix';
import { truncateGraphemes } from './text';

export const VAULT_STORAGE_KEY = 'arcanapair_vault_v1';
export const VAULT_MAX_RECORDS = 50;

export const VAULT_TAGS: readonly SavedChartRecord['tag'][] = [
  'Self',
  'Partner',
  'Child',
  'Family',
  'Friend',
] as const;

export interface SaveChartInput {
  name: string;
  tag?: SavedChartRecord['tag'];
  birthDate: BirthDateInput;
  coreArcana: ArcanaNumber;
  karmicTailKey: string;
}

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

function isValidTag(value: unknown): value is SavedChartRecord['tag'] {
  return typeof value === 'string' && (VAULT_TAGS as readonly string[]).includes(value);
}

function sanitizeName(raw: string, fallback: string): string {
  const cleaned = truncateGraphemes(raw.replace(/\s+/g, ' '), 60);
  return cleaned.length > 0 ? cleaned : fallback;
}

function isValidRecord(raw: unknown): raw is SavedChartRecord {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || candidate.id.trim().length === 0) return false;
  if (typeof candidate.name !== 'string' || candidate.name.trim().length === 0) return false;
  if (!isValidTag(candidate.tag)) return false;
  if (!isArcanaNumber(candidate.coreArcana)) return false;
  if (typeof candidate.karmicTailKey !== 'string' || !/^\d{1,2}-\d{1,2}-\d{1,2}$/.test(candidate.karmicTailKey)) {
    return false;
  }
  if (typeof candidate.createdAt !== 'number' || !Number.isFinite(candidate.createdAt)) return false;
  if (typeof candidate.updatedAt !== 'number' || !Number.isFinite(candidate.updatedAt)) return false;

  const bd = candidate.birthDate;
  if (!bd || typeof bd !== 'object') return false;
  const dateObj = bd as Record<string, unknown>;
  if (
    typeof dateObj.year !== 'number' ||
    typeof dateObj.month !== 'number' ||
    typeof dateObj.day !== 'number'
  ) {
    return false;
  }
  return validateBirthDate(dateObj.year, dateObj.month, dateObj.day).valid;
}

function writeVault(records: SavedChartRecord[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const trimmed = records
      .slice()
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, VAULT_MAX_RECORDS);
    storage.setItem(VAULT_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage errors in private or quota-restricted environments.
  }
}

function generateRecordId(now: number): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `ap_${now.toString(36)}_${rand}`;
}

export function listSavedCharts(): SavedChartRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: SavedChartRecord[] = [];
    const seenIds = new Set<string>();
    for (const item of parsed) {
      if (isValidRecord(item) && !seenIds.has(item.id)) {
        seenIds.add(item.id);
        valid.push({
          id: item.id,
          name: item.name,
          tag: item.tag,
          birthDate: {
            year: item.birthDate.year,
            month: item.birthDate.month,
            day: item.birthDate.day,
            ...(item.birthDate.label ? { label: truncateGraphemes(String(item.birthDate.label), 60) } : {}),
          },
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          coreArcana: item.coreArcana,
          karmicTailKey: item.karmicTailKey,
        });
      }
    }
    return valid.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, VAULT_MAX_RECORDS);
  } catch {
    return [];
  }
}

export function saveChartRecord(input: SaveChartInput): SavedChartRecord {
  const dateCheck = validateBirthDate(input.birthDate.year, input.birthDate.month, input.birthDate.day);
  if (!dateCheck.valid) {
    throw new Error(dateCheck.error ?? 'Invalid birth date for saved chart.');
  }
  if (!isArcanaNumber(input.coreArcana)) {
    throw new RangeError(`Expected coreArcana integer 1..22, received ${String(input.coreArcana)}.`);
  }
  if (!/^\d{1,2}-\d{1,2}-\d{1,2}$/.test(input.karmicTailKey)) {
    throw new Error(`Invalid karmicTailKey "${input.karmicTailKey}".`);
  }

  const fallbackName = formatBirthDateIso(input.birthDate);
  const safeName = sanitizeName(input.name, fallbackName);
  const safeTag: SavedChartRecord['tag'] = isValidTag(input.tag) ? input.tag : 'Self';
  const now = Date.now();

  const existing = listSavedCharts();
  const matchIdx = existing.findIndex(
    (rec) =>
      rec.name.toLowerCase() === safeName.toLowerCase() &&
      rec.birthDate.year === input.birthDate.year &&
      rec.birthDate.month === input.birthDate.month &&
      rec.birthDate.day === input.birthDate.day
  );

  if (matchIdx >= 0) {
    const current = existing[matchIdx];
    const updated: SavedChartRecord = {
      ...current,
      name: safeName,
      tag: safeTag,
      birthDate: {
        year: input.birthDate.year,
        month: input.birthDate.month,
        day: input.birthDate.day,
        label: safeName,
      },
      coreArcana: input.coreArcana,
      karmicTailKey: input.karmicTailKey,
      updatedAt: Math.max(now, current.updatedAt + 1),
    };
    const next = [...existing];
    next[matchIdx] = updated;
    writeVault(next);
    return updated;
  }

  const created: SavedChartRecord = {
    id: generateRecordId(now),
    name: safeName,
    tag: safeTag,
    birthDate: {
      year: input.birthDate.year,
      month: input.birthDate.month,
      day: input.birthDate.day,
      label: safeName,
    },
    createdAt: now,
    updatedAt: now,
    coreArcana: input.coreArcana,
    karmicTailKey: input.karmicTailKey,
  };

  writeVault([created, ...existing]);
  return created;
}

export function renameSavedChart(
  id: string,
  name: string,
  tag?: SavedChartRecord['tag']
): SavedChartRecord | null {
  const existing = listSavedCharts();
  const idx = existing.findIndex((rec) => rec.id === id);
  if (idx < 0) return null;

  const current = existing[idx];
  const fallback = formatBirthDateIso(current.birthDate);
  const safeName = sanitizeName(name, fallback);
  const safeTag: SavedChartRecord['tag'] = tag && isValidTag(tag) ? tag : current.tag;
  const now = Date.now();

  const updated: SavedChartRecord = {
    ...current,
    name: safeName,
    tag: safeTag,
    birthDate: {
      ...current.birthDate,
      label: safeName,
    },
    updatedAt: Math.max(now, current.updatedAt + 1),
  };

  const next = [...existing];
  next[idx] = updated;
  writeVault(next);
  return updated;
}

export function deleteSavedChart(id: string): boolean {
  const existing = listSavedCharts();
  const filtered = existing.filter((rec) => rec.id !== id);
  if (filtered.length === existing.length) return false;
  writeVault(filtered);
  return true;
}

export function exportVaultJson(): string {
  const charts = listSavedCharts();
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      privacyNote: 'Stored exclusively in local browser storage. ArcanaPair never uploads birth dates.',
      count: charts.length,
      charts,
    },
    null,
    2
  );
}

export function clearVault(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(VAULT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
