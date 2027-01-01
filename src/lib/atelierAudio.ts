export const SOUND_STORAGE_KEY = 'arcanapair_sound_v1';

type AcousticsListener = (enabled: boolean) => void;
type AudioEngine = typeof import('./atelierAudioEngine');

const listeners = new Set<AcousticsListener>();
let cachedEnabled: boolean | null = null;
let enginePromise: Promise<AudioEngine> | null = null;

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

function loadEngine(): Promise<AudioEngine> {
  if (!enginePromise) {
    enginePromise = import('./atelierAudioEngine');
  }
  return enginePromise;
}

export function isAcousticsEnabled(): boolean {
  if (cachedEnabled !== null) return cachedEnabled;
  const storage = getStorage();
  if (!storage) {
    cachedEnabled = false;
    return false;
  }
  try {
    cachedEnabled = storage.getItem(SOUND_STORAGE_KEY) === '1';
  } catch {
    cachedEnabled = false;
  }
  return cachedEnabled;
}

export function setAcousticsEnabled(enabled: boolean): boolean {
  cachedEnabled = Boolean(enabled);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(SOUND_STORAGE_KEY, cachedEnabled ? '1' : '0');
    } catch {
      // Ignore private browsing quota errors.
    }
  }
  if (cachedEnabled) {
    void loadEngine().then((m) => m.warmAudioContext());
  }
  for (const listener of listeners) {
    listener(cachedEnabled);
  }
  return cachedEnabled;
}

export function toggleAcoustics(): boolean {
  const next = setAcousticsEnabled(!isAcousticsEnabled());
  if (next) {
    playSwitchDetent();
  }
  return next;
}

export function subscribeAcoustics(listener: AcousticsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function playIfEnabled(fn: (engine: AudioEngine) => void): void {
  if (!isAcousticsEnabled()) return;
  void loadEngine().then(fn).catch(() => {});
}

export function playDialTick(): void {
  playIfEnabled((m) => m.synthDialTick());
}

export function playSwitchDetent(): void {
  playIfEnabled((m) => m.synthSwitchDetent());
}

export function playPlateReveal(): void {
  playIfEnabled((m) => m.synthPlateReveal());
}

export function playWaxStamp(): void {
  playIfEnabled((m) => m.synthWaxStamp());
}

export function playSealBreak(): void {
  playIfEnabled((m) => m.synthSealBreak());
}

export function playCardFlip(): void {
  playIfEnabled((m) => m.synthCardFlip());
}

export function playOrbitMerge(): void {
  playIfEnabled((m) => m.synthOrbitMerge());
}

export function playBookOpen(): void {
  playIfEnabled((m) => m.synthBookOpen());
}
