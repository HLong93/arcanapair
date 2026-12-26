import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { getArcana } from '../data/arcana';
import { playCardFlip } from '../lib/atelierAudio';
import type { ArcanaNumber } from '../types/matrix';
import { ArcanaCardArt } from './ArcanaCardArt';
import type { FoilFinish } from './ArcanaCardArt';

export type { FoilFinish };
export type FoilCardSize = 'hero' | 'spread' | 'compact';

export interface ArcanaFoilCardProps {
  arcanaNumber: ArcanaNumber;
  finish?: FoilFinish;
  eyebrow?: string;
  subtitle?: string;
  backSummary?: string;
  backPractice?: string;
  backPrompt?: string;
  size?: FoilCardSize;
  initialTiltDeg?: number;
  onInspectMath?: () => void;
  className?: string;
}

const FOIL_STYLE_ID = 'ap-foil-card-v3-styles';

const FOIL_CARD_CSS = `
.ap-foil-wrap {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.ap-foil-wrap[data-size="hero"] {
  width: min(296px, 100%);
}

.ap-foil-wrap[data-size="spread"] {
  width: min(232px, 100%);
}

.ap-foil-wrap[data-size="compact"] {
  width: min(196px, 100%);
}

.ap-foil-eyebrow {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: rgba(234, 214, 174, 0.82);
  text-align: center;
  line-height: 1.25;
}

.ap-foil-scene {
  position: relative;
  width: 100%;
  aspect-ratio: 260 / 360;
  perspective: 1350px;
  cursor: pointer;
  outline: none;
  transform: rotateZ(var(--ap-rest-tilt, 0deg));
  transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1), filter 420ms ease;
  will-change: transform;
}

.ap-foil-scene:hover {
  transform: rotateZ(var(--ap-hover-tilt, 0deg)) translateY(-6px);
}

.ap-foil-scene.is-flipped {
  transform: rotateZ(0deg) translateY(-4px);
}

.ap-foil-scene:focus-visible .ap-foil-card-shell {
  box-shadow:
    0 0 0 2px #0a110f,
    0 0 0 4px #e5c47f,
    0 28px 60px -14px rgba(0, 0, 0, 0.78);
}

.ap-foil-tilt {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(var(--ap-rx, 0deg)) rotateY(var(--ap-ry, 0deg)) scale(var(--ap-scale, 1));
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.ap-foil-scene.is-pointer-active .ap-foil-tilt {
  transition: transform 90ms linear;
}

.ap-foil-flipper {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 640ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.ap-foil-scene.is-flipped .ap-foil-flipper {
  transform: rotateY(180deg);
}

.ap-foil-face {
  position: absolute;
  inset: 0;
  border-radius: 13px;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
}

.ap-foil-card-shell {
  box-shadow:
    0 30px 64px -16px rgba(0, 0, 0, 0.78),
    0 12px 26px -8px rgba(0, 0, 0, 0.54),
    0 0 0 1px rgba(226, 194, 130, 0.24),
    inset 0 1px 0 rgba(255, 245, 214, 0.22);
  transition: box-shadow 360ms ease;
}

.ap-foil-scene:hover .ap-foil-card-shell {
  box-shadow:
    0 38px 76px -14px rgba(0, 0, 0, 0.84),
    0 14px 32px -8px rgba(0, 0, 0, 0.58),
    0 0 28px -6px rgba(217, 179, 114, 0.24),
    0 0 0 1px rgba(242, 214, 152, 0.42),
    inset 0 1px 0 rgba(255, 246, 219, 0.34);
}

.ap-foil-face-front {
  transform: rotateY(0deg);
}

.ap-foil-face-back {
  transform: rotateY(180deg);
  display: flex;
  flex-direction: column;
}

/* Live diagonal 24k metallic gold specular sheen overlay */
.ap-foil-sheen {
  position: absolute;
  inset: 0;
  border-radius: 13px;
  pointer-events: none;
  background-image:
    linear-gradient(
      var(--ap-sheen-angle, 126deg),
      transparent 16%,
      rgba(246, 224, 168, 0.05) 33%,
      rgba(255, 241, 198, 0.24) 47%,
      rgba(255, 250, 232, 0.42) 51%,
      rgba(225, 186, 116, 0.16) 56%,
      transparent 74%
    );
  background-size: 220% 220%;
  background-position: var(--ap-sheen-bg-x, 42%) var(--ap-sheen-bg-y, 44%);
  mix-blend-mode: screen;
  opacity: var(--ap-sheen-opacity, 0.56);
  transition: opacity 280ms ease;
}

.ap-foil-finish-ivory-gold .ap-foil-sheen {
  background-image:
    linear-gradient(
      var(--ap-sheen-angle, 126deg),
      transparent 20%,
      rgba(235, 211, 158, 0.1) 38%,
      rgba(248, 234, 198, 0.28) 49%,
      rgba(196, 152, 74, 0.18) 55%,
      transparent 74%
    );
  mix-blend-mode: soft-light;
  opacity: var(--ap-sheen-opacity, 0.56);
}

/* Cursor-tracking metallic hot-foil point catchlight */
.ap-foil-glint {
  position: absolute;
  inset: 0;
  border-radius: 13px;
  pointer-events: none;
  background: radial-gradient(
    circle 155px at var(--ap-sheen-x, 38%) var(--ap-sheen-y, 34%),
    rgba(255, 245, 206, 0.24) 0%,
    rgba(217, 179, 114, 0.09) 42%,
    transparent 74%
  );
  mix-blend-mode: color-dodge;
  opacity: var(--ap-glint-opacity, 0.38);
  transition: opacity 260ms ease;
}

.ap-foil-finish-ivory-gold .ap-foil-glint {
  background: radial-gradient(
    circle 150px at var(--ap-sheen-x, 38%) var(--ap-sheen-y, 34%),
    rgba(248, 232, 190, 0.28) 0%,
    rgba(186, 142, 68, 0.1) 44%,
    transparent 74%
  );
  mix-blend-mode: soft-light;
  opacity: var(--ap-glint-opacity, 0.42);
}

/* Ceremonial 680ms diagonal liquid-gold glint sweep when Arcana changes */
.ap-foil-ceremony-sweep {
  position: absolute;
  inset: -40%;
  pointer-events: none;
  background: linear-gradient(
    118deg,
    transparent 34%,
    rgba(245, 221, 160, 0.14) 44%,
    rgba(255, 249, 224, 0.58) 50%,
    rgba(217, 175, 102, 0.24) 56%,
    transparent 66%
  );
  mix-blend-mode: screen;
  transform: translate3d(-95%, -30%, 0);
  animation: apFoilCeremonySweep 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.ap-foil-finish-ivory-gold .ap-foil-ceremony-sweep {
  mix-blend-mode: soft-light;
}

@keyframes apFoilCeremonySweep {
  0% {
    transform: translate3d(-95%, -28%, 0);
    opacity: 0;
  }
  18% {
    opacity: 1;
  }
  82% {
    opacity: 0.92;
  }
  100% {
    transform: translate3d(105%, 30%, 0);
    opacity: 0;
  }
}

/* Ultra-subtle engraved corner turn glyph — zero floating box over artwork */
.ap-foil-corner-turn {
  position: absolute;
  right: 19px;
  bottom: 19px;
  width: 14px;
  height: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #e4c686;
  opacity: 0.45;
  pointer-events: none;
  transition: opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ap-foil-corner-turn.is-top {
  top: 19px;
  bottom: auto;
}

.ap-foil-finish-ivory-gold .ap-foil-corner-turn {
  color: #6e4e1b;
}

.ap-foil-scene:hover:not(.is-flipped) .ap-foil-corner-turn,
.ap-foil-scene:focus-visible:not(.is-flipped) .ap-foil-corner-turn {
  opacity: 0.9;
  transform: rotate(24deg) scale(1.06);
}

/* Back Face Bookplate Styling */
.ap-foil-back-plate {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0.82rem 0.82rem 0.72rem;
  box-sizing: border-box;
  border-radius: 13px;
}

.ap-foil-wrap[data-size="spread"] .ap-foil-back-plate {
  padding: 0.72rem 0.72rem 0.66rem;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-plate {
  padding: 0.42rem 0.42rem 0.4rem;
}

.ap-foil-back-obsidian-gold {
  background: linear-gradient(155deg, #1b1e1b 0%, #121513 55%, #0c0f0e 100%);
  color: #efe7d8;
  --ap-back-border: rgba(217, 179, 114, 0.42);
  --ap-back-border-soft: rgba(217, 179, 114, 0.2);
  --ap-back-accent: #e5c687;
  --ap-back-muted: #bdb4a4;
  --ap-back-btn-bg: rgba(217, 179, 114, 0.11);
  --ap-back-btn-hover: rgba(217, 179, 114, 0.22);
}

.ap-foil-back-copper-espresso {
  background: linear-gradient(155deg, #37251c 0%, #261913 55%, #1a100c 100%);
  color: #f3e6da;
  --ap-back-border: rgba(217, 165, 118, 0.44);
  --ap-back-border-soft: rgba(217, 165, 118, 0.22);
  --ap-back-accent: #ecc297;
  --ap-back-muted: #c8b2a0;
  --ap-back-btn-bg: rgba(217, 165, 118, 0.12);
  --ap-back-btn-hover: rgba(217, 165, 118, 0.24);
}

.ap-foil-back-emerald-gold {
  background: linear-gradient(155deg, #213830 0%, #162822 55%, #0f1d18 100%);
  color: #eff0e6;
  --ap-back-border: rgba(218, 194, 134, 0.44);
  --ap-back-border-soft: rgba(218, 194, 134, 0.22);
  --ap-back-accent: #ebd49a;
  --ap-back-muted: #b6c2ba;
  --ap-back-btn-bg: rgba(218, 194, 134, 0.12);
  --ap-back-btn-hover: rgba(218, 194, 134, 0.24);
}

.ap-foil-back-ivory-gold {
  background: linear-gradient(155deg, #efe7d5 0%, #e5d8bd 58%, #d7c5a5 100%);
  color: #211a12;
  box-shadow: inset 0 0 0 5px #b98d46;
  --ap-back-border: rgba(124, 88, 32, 0.56);
  --ap-back-border-soft: rgba(124, 88, 32, 0.26);
  --ap-back-accent: #5e4114;
  --ap-back-muted: #554736;
  --ap-back-btn-bg: rgba(124, 88, 32, 0.12);
  --ap-back-btn-hover: rgba(124, 88, 32, 0.22);
}

.ap-foil-back-frame {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ap-back-border);
  border-radius: 7px;
  padding: 0.68rem 0.72rem 0.58rem;
  position: relative;
}

.ap-foil-wrap[data-size="spread"] .ap-foil-back-frame {
  padding: 0.56rem 0.6rem 0.5rem;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-frame {
  padding: 0.4rem 0.48rem 0.36rem;
}

.ap-foil-back-frame::before {
  content: '';
  position: absolute;
  inset: 3px;
  border: 1px solid var(--ap-back-border-soft);
  border-radius: 5px;
  pointer-events: none;
}

.ap-foil-back-head {
  text-align: center;
  padding-bottom: 0.42rem;
  border-bottom: 1px solid var(--ap-back-border-soft);
  margin-bottom: 0.48rem;
  flex-shrink: 0;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-head {
  padding-bottom: 0.24rem;
  margin-bottom: 0.26rem;
}

.ap-foil-back-title {
  font-family: var(--font-lapidary, 'Cinzel', 'Cormorant Garamond', Georgia, serif);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ap-back-accent);
  line-height: 1.24;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-title {
  font-size: 0.65rem;
  letter-spacing: 0.04em;
  line-height: 1.18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ap-foil-back-keyword {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.82rem;
  color: var(--ap-back-muted);
  margin-top: 0.08rem;
  line-height: 1.18;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-keyword {
  font-size: 0.71rem;
  margin-top: 0.04rem;
}

.ap-foil-back-scroll {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  gap: 0.44rem;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-scroll {
  gap: 0.28rem;
}

.ap-foil-back-block {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-block {
  gap: 0.06rem;
}

.ap-foil-back-label {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--ap-back-accent);
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-label {
  font-size: 0.56rem;
  letter-spacing: 0.06em;
}

.ap-foil-back-copy {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.75rem;
  line-height: 1.36;
  color: inherit;
  opacity: 0.92;
  margin: 0;
}

.ap-foil-wrap[data-size="spread"] .ap-foil-back-copy {
  font-size: 0.72rem;
  line-height: 1.33;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-copy {
  font-size: 0.65rem;
  line-height: 1.24;
}

.ap-foil-back-prompt {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.86rem;
  line-height: 1.3;
  color: var(--ap-back-accent);
  margin: 0;
}

.ap-foil-wrap[data-size="spread"] .ap-foil-back-prompt {
  font-size: 0.82rem;
  line-height: 1.28;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-prompt {
  font-size: 0.72rem;
  line-height: 1.22;
}

.ap-foil-back-actions {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.3rem;
  padding-top: 0.4rem;
  margin-top: 0.32rem;
  border-top: 1px solid var(--ap-back-border-soft);
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-actions {
  padding-top: 0.26rem;
  margin-top: 0.22rem;
  gap: 0.24rem;
}

.ap-foil-action-btn {
  appearance: none;
  border: 1px solid var(--ap-back-border);
  background: var(--ap-back-btn-bg);
  color: var(--ap-back-accent);
  border-radius: 5px;
  padding: 0.22rem 0.5rem;
  min-height: 34px;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.1;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-action-btn {
  font-size: 0.66rem;
  padding: 0.2rem 0.44rem;
  min-height: 34px;
}

.ap-foil-action-btn:hover {
  background: var(--ap-back-btn-hover);
}

@media (prefers-reduced-motion: reduce) {
  .ap-foil-scene,
  .ap-foil-scene:hover,
  .ap-foil-scene.is-flipped {
    transform: rotateZ(var(--ap-rest-tilt, 0deg));
    transition: none;
  }

  .ap-foil-tilt {
    transform: none !important;
    transition: none;
  }

  .ap-foil-flipper {
    transform: none !important;
    transition: none;
  }

  .ap-foil-face-front {
    opacity: 1;
    transition: opacity 200ms ease;
    pointer-events: auto;
  }

  .ap-foil-face-back {
    transform: none;
    opacity: 0;
    transition: opacity 200ms ease;
    pointer-events: none;
  }

  .ap-foil-scene.is-flipped .ap-foil-face-front {
    opacity: 0;
    pointer-events: none;
  }

  .ap-foil-scene.is-flipped .ap-foil-face-back {
    opacity: 1;
    pointer-events: auto;
  }

  .ap-foil-ceremony-sweep {
    display: none;
  }
}
`;

function ensureFoilStyles(): void {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(FOIL_STYLE_ID)) {
    const style = document.createElement('style');
    style.id = FOIL_STYLE_ID;
    style.textContent = FOIL_CARD_CSS;
    document.head.appendChild(style);
  }
}

if (typeof document !== 'undefined') {
  ensureFoilStyles();
}

/** Concise complete-sentence cabinet notes for compact 22-Arcana Vault plates (zero vertical clipping). */
const COMPACT_ARCANA_NOTES: Record<number, { essence: string; prompt: string }> = {
  1: {
    essence: 'Resourceful agency that turns an early sketch into real craft.',
    prompt: 'Which small beginning is ready to step off the shelf today?',
  },
  2: {
    essence: 'Composed discernment that hears nuance beneath hurried words.',
    prompt: 'What quiet truth asks to be spoken simply and clearly?',
  },
  3: {
    essence: 'Warm stewardship shaping lasting comfort and steady growth.',
    prompt: 'Where can generosity leave room for others to rise?',
  },
  4: {
    essence: 'Dependable structure that shelters peace and kept promises.',
    prompt: 'Which duty grows stronger once structured and shared?',
  },
  5: {
    essence: 'Living tradition translating tested craft into plain dialogue.',
    prompt: 'Which inherited rule deserves renewal or gracious rest?',
  },
  6: {
    essence: 'Heartfelt choice grounded in values rather than approval.',
    prompt: 'Where can plain honesty bring deeper warmth than pleasing?',
  },
  7: {
    essence: 'Directed momentum pairing bold travel with deliberate rest.',
    prompt: 'Which single milestone truly deserves your focus this week?',
  },
  8: {
    essence: 'Clear reciprocity rooted in explicit, compassionate fairness.',
    prompt: 'What unspoken rule could be brought into calm daylight?',
  },
  9: {
    essence: 'Earned solitude distilling patient study into quiet wisdom.',
    prompt: 'Which private insight is ready for one trusted listener?',
  },
  10: {
    essence: 'Attentive rhythm meeting turning seasons with calm grace.',
    prompt: 'Which modest anchor keeps you steady in any weather?',
  },
  11: {
    essence: 'Gentle endurance holding strong vitality in open hands.',
    prompt: 'Where would softer pacing preserve more lasting strength?',
  },
  12: {
    essence: 'Reframed empathy paired with clean, unhurried boundaries.',
    prompt: 'Which habit feels lighter once freely chosen rather than owed?',
  },
  13: {
    essence: 'Clean renewal closing finished chapters with calm clarity.',
    prompt: 'What small routine has finished its season and can rest?',
  },
  14: {
    essence: 'Measured synthesis blending contrasting needs into harmony.',
    prompt: 'Which small daily proportion would invite calmer balance?',
  },
  15: {
    essence: 'Lucid candor looking plainly at desire, humor, and motive.',
    prompt: 'What recurring trigger mirrors a wish left unnamed?',
  },
  16: {
    essence: 'Honest foundation clearing brittle habits before strain grows.',
    prompt: 'Which small truth today quietly reinforces your bedrock?',
  },
  17: {
    essence: 'Unforced clarity sharing sincere craft in open daylight.',
    prompt: 'What genuine light are you ready to share without applause?',
  },
  18: {
    essence: 'Nuanced imagination steadied by calm morning fact-checking.',
    prompt: 'Which anxious story softens once checked gently in daylight?',
  },
  19: {
    essence: 'Generous warmth lighting the shared table with candid joy.',
    prompt: 'Whose quiet effort could your warmth brighten today?',
  },
  20: {
    essence: 'Honest reckoning thanking history while answering today.',
    prompt: 'Which past lesson are you ready to thank and release?',
  },
  21: {
    essence: 'Expansive completion uniting wide horizons with home craft.',
    prompt: 'Which nearly finished effort deserves one calm closing hour?',
  },
  22: {
    essence: 'Open trust pairing beginner curiosity with simple footing.',
    prompt: 'Where could playful wonder lighten an overly rigid rule?',
  },
};

/**
 * Extracts one complete, clean sentence within maxChars with zero mid-sentence comma cuts or ellipses.
 */
function fitCompleteSentence(text: string, maxChars: number, fallback?: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const sentences = (clean.match(/[^.!?]+[.!?]+/g) ?? [clean]).map((s) => s.trim());

  const first = sentences[0] ?? clean;
  if (first.length <= maxChars) {
    return first;
  }

  // Try a clean clause boundary inside the first sentence (dash / semicolon / colon)
  for (const sep of ['—', ';', ':']) {
    const idx = first.indexOf(sep);
    if (idx >= 36 && idx <= maxChars - 1) {
      const clause = first.slice(0, idx).replace(/[,;:\s—-]+$/, '').trim();
      if (clause.length >= 28) {
        const endPunct = first.endsWith('?') ? '?' : '.';
        return `${clause}${endPunct}`;
      }
    }
  }

  // If a concise fallback sentence fits cleanly, prefer that over trimming mid-sentence
  if (fallback && fallback !== text) {
    const fbClean = fallback.replace(/\s+/g, ' ').trim();
    const fbFirst = (fbClean.match(/[^.!?]+[.!?]+/g) ?? [fbClean])[0]?.trim() ?? fbClean;
    if (fbFirst.length <= maxChars) {
      return fbFirst;
    }
  }

  // Final guard: return full first sentence cleanly if slightly over, never chopping mid-word or leaving trailing comma
  return first;
}

export function ArcanaFoilCard({
  arcanaNumber,
  finish = 'obsidian-gold',
  eyebrow,
  subtitle,
  backSummary,
  backPractice,
  backPrompt,
  size = 'hero',
  initialTiltDeg = 0,
  onInspectMath,
  className,
}: ArcanaFoilCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPointerActive, setIsPointerActive] = useState(false);
  const [glintNonce, setGlintNonce] = useState(0);
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    sheenX: 38,
    sheenY: 34,
    sheenBgX: 42,
    sheenBgY: 44,
    sheenAngle: 126,
  });

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const prevArcanaRef = useRef<ArcanaNumber>(arcanaNumber);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (prevArcanaRef.current !== arcanaNumber) {
      prevArcanaRef.current = arcanaNumber;
      if (!reducedMotionRef.current) {
        setGlintNonce((n) => n + 1);
      }
    }
  }, [arcanaNumber]);

  useEffect(() => {
    ensureFoilStyles();
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionRef.current = mql.matches;
      const onChange = (e: MediaQueryListEvent) => {
        reducedMotionRef.current = e.matches;
      };
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onChange);
        return () => mql.removeEventListener('change', onChange);
      }
    }
    return undefined;
  }, []);

  const entry = getArcana(arcanaNumber);
  const displayTitle = subtitle?.trim() || entry.title;
  const bannerPosition = size === 'spread' ? 'bottom' : 'top';
  const isHero = size === 'hero';
  const isCompact = size === 'compact';
  const compactNote = COMPACT_ARCANA_NOTES[arcanaNumber];

  const constructiveText =
    isCompact && !backSummary?.trim() && compactNote
      ? compactNote.essence
      : fitCompleteSentence(
          backSummary?.trim() || entry.upright,
          isHero ? 124 : isCompact ? 68 : 105,
          compactNote?.essence ?? entry.upright
        );
  const practiceText = fitCompleteSentence(
    backPractice?.trim() || entry.firstAction,
    isHero ? 116 : 98,
    entry.firstAction
  );
  const promptText =
    isCompact && !backPrompt?.trim() && compactNote
      ? compactNote.prompt
      : fitCompleteSentence(
          backPrompt?.trim() || entry.reflectionPrompt,
          isHero ? 122 : isCompact ? 70 : 108,
          compactNote?.prompt ?? entry.reflectionPrompt
        );

  const handleToggleFlip = () => {
    playCardFlip();
    setIsFlipped((prev) => !prev);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current || e.pointerType === 'touch') return;
    const el = sceneRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    const nx = (px - 0.5) * 2; // -1..1
    const ny = (py - 0.5) * 2; // -1..1
    const maxDeg = isFlipped ? 4.5 : 11;

    setIsPointerActive(true);
    setTilt({
      rx: Number((-ny * maxDeg).toFixed(2)),
      ry: Number((nx * maxDeg).toFixed(2)),
      sheenX: Number((px * 100).toFixed(1)),
      sheenY: Number((py * 100).toFixed(1)),
      sheenBgX: Number((18 + px * 64).toFixed(1)),
      sheenBgY: Number((18 + py * 64).toFixed(1)),
      sheenAngle: Number((110 + px * 34).toFixed(1)),
    });
  };

  const handlePointerLeave = () => {
    setIsPointerActive(false);
    setTilt({
      rx: 0,
      ry: 0,
      sheenX: 38,
      sheenY: 34,
      sheenBgX: 42,
      sheenBgY: 44,
      sheenAngle: 126,
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggleFlip();
    }
  };

  const handleFlipBackClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    handleToggleFlip();
  };

  const handleInspectClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onInspectMath?.();
  };

  const hoverTiltDeg = Number((initialTiltDeg * 0.25).toFixed(2));

  const sceneVars = {
    '--ap-rest-tilt': `${initialTiltDeg}deg`,
    '--ap-hover-tilt': `${hoverTiltDeg}deg`,
    '--ap-rx': `${tilt.rx}deg`,
    '--ap-ry': `${tilt.ry}deg`,
    '--ap-scale': isPointerActive && !isFlipped ? '1.022' : '1',
    '--ap-sheen-x': `${tilt.sheenX}%`,
    '--ap-sheen-y': `${tilt.sheenY}%`,
    '--ap-sheen-bg-x': `${tilt.sheenBgX}%`,
    '--ap-sheen-bg-y': `${tilt.sheenBgY}%`,
    '--ap-sheen-angle': `${tilt.sheenAngle}deg`,
    '--ap-sheen-opacity': isPointerActive ? '0.96' : '0.58',
    '--ap-glint-opacity': isPointerActive ? '0.92' : '0.34',
  } as CSSProperties;

  const sceneClasses = [
    'ap-foil-scene',
    `ap-foil-finish-${finish}`,
    isFlipped ? 'is-flipped' : '',
    isPointerActive ? 'is-pointer-active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={['ap-foil-wrap', className ?? ''].filter(Boolean).join(' ')}
      data-size={size}
      data-finish={finish}
      data-arcana={arcanaNumber}
    >
      {eyebrow && <span className="ap-foil-eyebrow">{eyebrow}</span>}

      <div
        ref={sceneRef}
        className={sceneClasses}
        style={sceneVars}
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={`${entry.roman} ${displayTitle} collectible card. ${
          isFlipped ? 'Showing reading notes. Activate to flip to front engraving.' : 'Activate to flip for reading notes.'
        }`}
        onClick={handleToggleFlip}
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="ap-foil-tilt">
          <div className="ap-foil-flipper">
            {/* FRONT FACE: Full Gilded Fine-Art Bookplate + Live Metallic Foil Shader */}
            <div className="ap-foil-face ap-foil-face-front ap-foil-card-shell">
              <ArcanaCardArt
                number={arcanaNumber}
                finish={finish}
                titleOverride={subtitle}
                bannerPosition={bannerPosition}
              />
              <div className="ap-foil-sheen" aria-hidden="true" />
              <div className="ap-foil-glint" aria-hidden="true" />
              {glintNonce > 0 && (
                <div key={glintNonce} className="ap-foil-ceremony-sweep" aria-hidden="true" />
              )}
              <span
                className={bannerPosition === 'bottom' ? 'ap-foil-corner-turn is-top' : 'ap-foil-corner-turn'}
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 12.8,7.4 A 5,5 0 1,1 9.6,3.2" />
                  <polyline points="9.6,1.6 10.6,3.6 8.4,4.2" />
                </svg>
              </span>
            </div>

            {/* BACK FACE: Matching Foil-Trimmed Bookplate Reading Folio */}
            <div className="ap-foil-face ap-foil-face-back ap-foil-card-shell">
              <div className={`ap-foil-back-plate ap-foil-back-${finish}`}>
                <div className="ap-foil-back-frame">
                  <div className="ap-foil-back-head">
                    <div className="ap-foil-back-title">
                      {entry.roman} — {displayTitle}
                    </div>
                    <div className="ap-foil-back-keyword">{entry.keyword}</div>
                  </div>

                  <div className="ap-foil-back-scroll">
                    <div className="ap-foil-back-block">
                      <span className="ap-foil-back-label">
                        {isHero ? 'Constructive Expression' : 'Essence & Practice'}
                      </span>
                      <p className="ap-foil-back-copy">{constructiveText}</p>
                    </div>

                    {isHero && (
                      <div className="ap-foil-back-block">
                        <span className="ap-foil-back-label">Grounded Practice</span>
                        <p className="ap-foil-back-copy">{practiceText}</p>
                      </div>
                    )}

                    <div className="ap-foil-back-block">
                      <span className="ap-foil-back-label">Reflection Prompt</span>
                      <p className="ap-foil-back-prompt">“{promptText}”</p>
                    </div>
                  </div>

                  <div className="ap-foil-back-actions">
                    <button
                      type="button"
                      className="ap-foil-action-btn"
                      aria-label="Flip card back to engraving"
                      onClick={handleFlipBackClick}
                    >
                      {isCompact ? 'Flip' : 'Flip back'}
                    </button>
                    {onInspectMath && (
                      <button
                        type="button"
                        className="ap-foil-action-btn"
                        aria-label="Inspect Rule v1.0 math"
                        onClick={handleInspectClick}
                      >
                        {isCompact ? 'Rule math' : 'Rule v1.0 math'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="ap-foil-sheen" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
