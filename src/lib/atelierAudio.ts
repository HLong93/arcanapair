export const SOUND_STORAGE_KEY = 'arcanapair_sound_v1';

type AcousticsListener = (enabled: boolean) => void;

const listeners = new Set<AcousticsListener>();
let audioCtx: AudioContext | null = null;
let cachedEnabled: boolean | null = null;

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

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay policy rejections cleanly.
    });
  }

  return audioCtx;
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
    getAudioContext();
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

function createNoiseBurst(ctx: AudioContext, durationSec: number): AudioBufferSourceNode {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    const env = Math.pow(1 - i / sampleCount, 2.4);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

/**
 * 18ms crisp damped Swiss watch escapement click on Day/Month/Year dial steps.
 */
export function playDialTick(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Bandpass escapement click transient
    const noise = createNoiseBurst(ctx, 0.012);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.Q.setValueAtTime(3.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.032, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // Soft 1850Hz damped brass tooth ping
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1850, now);
    osc.frequency.exponentialRampToValueAtTime(1420, now + 0.018);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.024, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  } catch {
    // Graceful no-op on restricted audio hardware.
  }
}

/**
 * 28ms warm machined toggle detent on Solo|Pair, Linen|Midnight, and Zone Spotlight keys.
 */
export function playSwitchDetent(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(420, now);
    body.frequency.exponentialRampToValueAtTime(220, now + 0.028);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.038, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    body.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.032);

    const click = ctx.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(1420, now);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.014, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.015);
  } catch {
    // Graceful no-op.
  }
}

/**
 * Soft resonant antique bronze harmonic chord (261.6Hz + 392Hz + 523.2Hz, 650ms) on preset load or plate reveal.
 */
export function playPlateReveal(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1950, now);
    lp.connect(ctx.destination);

    const partials = [
      { freq: 261.63, amp: 0.024, dur: 0.65 },
      { freq: 392.0, amp: 0.017, dur: 0.56 },
      { freq: 523.25, amp: 0.011, dur: 0.48 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

      osc.connect(gain);
      gain.connect(lp);
      osc.start(now);
      osc.stop(now + p.dur + 0.03);
    }
  } catch {
    // Graceful no-op.
  }
}

/**
 * Muted heavy brass wax-die thud (110Hz -> 55Hz, 140ms) when stamping a sealed partner invitation.
 */
export function playWaxStamp(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(110, now);
    thud.frequency.exponentialRampToValueAtTime(55, now + 0.14);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.065, now);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);

    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.16);

    // Subtle paper-press surface contact transient
    const noise = createNoiseBurst(ctx, 0.024);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.024, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // Graceful no-op.
  }
}

/**
 * Crisp dry wax crack transient followed by a warm luminous fifth swell (293.6Hz + 440Hz + 587.3Hz, 900ms).
 */
export function playSealBreak(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Dry wax fracture snap
    const crack = createNoiseBurst(ctx, 0.028);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(1.8, now);

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.048, now);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    crack.connect(bp);
    bp.connect(crackGain);
    crackGain.connect(ctx.destination);
    crack.start(now);

    // 2. Warm luminous fifth harmonic swell (D4 - A4 - D5)
    const swellStart = now + 0.055;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, swellStart);
    lp.connect(ctx.destination);

    const notes = [
      { freq: 293.66, amp: 0.026, dur: 0.9 },
      { freq: 440.0, amp: 0.02, dur: 0.82 },
      { freq: 587.33, amp: 0.013, dur: 0.72 },
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, swellStart);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, swellStart);
      gain.gain.linearRampToValueAtTime(n.amp, swellStart + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, swellStart + n.dur);

      osc.connect(gain);
      gain.connect(lp);
      osc.start(swellStart);
      osc.stop(swellStart + n.dur + 0.04);
    }
  } catch {
    // Graceful no-op.
  }
}

/**
 * Soft crisp cotton-paper card slide whisper (~65ms bandpass noise sweep) paired with a quiet linen settle tap.
 */
export function playCardFlip(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. 65ms cotton-card air-slide rustle
    const duration = 0.068;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      const t = i / sampleCount;
      // Smooth bell-shaped rise & papery tail
      const env = Math.sin(Math.PI * Math.min(1, t * 1.15)) * Math.pow(1 - t, 1.35);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const rustle = ctx.createBufferSource();
    rustle.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1680, now);
    bp.frequency.exponentialRampToValueAtTime(2820, now + 0.055);
    bp.Q.setValueAtTime(2.0, now);

    const rustleGain = ctx.createGain();
    rustleGain.gain.setValueAtTime(0.0001, now);
    rustleGain.gain.linearRampToValueAtTime(0.036, now + 0.015);
    rustleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    rustle.connect(bp);
    bp.connect(rustleGain);
    rustleGain.connect(ctx.destination);
    rustle.start(now);

    // 2. Subtle warm wooden-desk / linen settle tap
    const tapStart = now + 0.038;
    const tap = ctx.createOscillator();
    tap.type = 'sine';
    tap.frequency.setValueAtTime(215, tapStart);
    tap.frequency.exponentialRampToValueAtTime(132, tapStart + 0.03);

    const tapGain = ctx.createGain();
    tapGain.gain.setValueAtTime(0.02, tapStart);
    tapGain.gain.exponentialRampToValueAtTime(0.0001, tapStart + 0.032);

    tap.connect(tapGain);
    tapGain.connect(ctx.destination);
    tap.start(tapStart);
    tap.stop(tapStart + 0.036);
  } catch {
    // Graceful no-op.
  }
}

/**
 * Lush resonant antique-brass warm fifth harmonic chord (650ms) when partner orbits converge.
 */
export function playOrbitMerge(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1350, now);
    lp.frequency.linearRampToValueAtTime(2350, now + 0.14);
    lp.frequency.exponentialRampToValueAtTime(1180, now + 0.65);
    lp.connect(ctx.destination);

    // Warm A3 - E4 - A4 - E5 antique-brass fifth resonance
    const voices = [
      { freq: 220.0, amp: 0.022, delay: 0.0, dur: 0.65, type: 'sine' as OscillatorType },
      { freq: 220.7, amp: 0.012, delay: 0.008, dur: 0.63, type: 'triangle' as OscillatorType },
      { freq: 329.63, amp: 0.019, delay: 0.022, dur: 0.61, type: 'sine' as OscillatorType },
      { freq: 440.0, amp: 0.014, delay: 0.045, dur: 0.56, type: 'sine' as OscillatorType },
      { freq: 659.25, amp: 0.008, delay: 0.072, dur: 0.48, type: 'sine' as OscillatorType },
    ];

    for (const v of voices) {
      const start = now + v.delay;
      const osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(v.amp, start + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + v.dur);

      osc.connect(gain);
      gain.connect(lp);
      osc.start(start);
      osc.stop(start + v.dur + 0.04);
    }
  } catch {
    // Graceful no-op.
  }
}

/**
 * Soft cloth-bound hardcover lift and heavy cotton rag page turn (~140ms) when opening the Collector Monograph.
 */
export function playBookOpen(): void {
  if (!isAcousticsEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Soft woven linen-cover hinge & cotton rag page whisper
    const duration = 0.145;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      const t = i / sampleCount;
      const env = Math.sin(Math.PI * t) * Math.pow(1 - t * 0.65, 1.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const whisper = ctx.createBufferSource();
    whisper.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, now);
    bp.frequency.exponentialRampToValueAtTime(1320, now + 0.065);
    bp.frequency.exponentialRampToValueAtTime(540, now + duration);
    bp.Q.setValueAtTime(1.5, now);

    const whisperGain = ctx.createGain();
    whisperGain.gain.setValueAtTime(0.0001, now);
    whisperGain.gain.linearRampToValueAtTime(0.032, now + 0.032);
    whisperGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    whisper.connect(bp);
    bp.connect(whisperGain);
    whisperGain.connect(ctx.destination);
    whisper.start(now);

    // 2. Gentle damped cloth spine settle thump
    const spine = ctx.createOscillator();
    spine.type = 'sine';
    spine.frequency.setValueAtTime(102, now + 0.02);
    spine.frequency.exponentialRampToValueAtTime(62, now + 0.11);

    const spineGain = ctx.createGain();
    spineGain.gain.setValueAtTime(0.0001, now + 0.02);
    spineGain.gain.linearRampToValueAtTime(0.028, now + 0.035);
    spineGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    spine.connect(spineGain);
    spineGain.connect(ctx.destination);
    spine.start(now + 0.02);
    spine.stop(now + 0.13);
  } catch {
    // Graceful no-op.
  }
}
