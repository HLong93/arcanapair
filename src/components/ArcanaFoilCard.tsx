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
      transparent 18%,
      rgba(255, 246, 210, 0.14) 36%,
      rgba(255, 252, 236, 0.44) 49%,
      rgba(220, 176, 88, 0.24) 55%,
      transparent 74%
    );
  mix-blend-mode: overlay;
  opacity: var(--ap-sheen-opacity, 0.62);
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
  mix-blend-mode: soft-light;
  opacity: var(--ap-glint-opacity, 0.46);
}

/* Whisper-quiet flip cue badge appearing on hover */
.ap-foil-flip-cue {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%) translateY(4px);
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.69rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: #f6e7c4;
  background: rgba(11, 16, 14, 0.82);
  border: 1px solid rgba(224, 191, 128, 0.42);
  backdrop-filter: blur(6px);
  pointer-events: none;
  opacity: 0;
  transition: opacity 220ms ease, transform 240ms ease;
  white-space: nowrap;
}

.ap-foil-finish-ivory-gold .ap-foil-flip-cue {
  color: #4f3714;
  background: rgba(250, 244, 230, 0.9);
  border-color: rgba(176, 134, 60, 0.48);
}

.ap-foil-scene:hover:not(.is-flipped) .ap-foil-flip-cue,
.ap-foil-scene:focus-visible:not(.is-flipped) .ap-foil-flip-cue {
  opacity: 0.95;
  transform: translateX(-50%) translateY(0);
}

/* Back Face Bookplate Styling */
.ap-foil-back-plate {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0.95rem 0.95rem 0.8rem;
  box-sizing: border-box;
  border-radius: 13px;
}

.ap-foil-wrap[data-size="compact"] .ap-foil-back-plate {
  padding: 0.72rem 0.72rem 0.62rem;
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
  background: linear-gradient(155deg, #fbf6ea 0%, #f3ead5 58%, #e9dec5 100%);
  color: #211b14;
  box-shadow: inset 0 0 0 5px #d2a656;
  --ap-back-border: rgba(158, 118, 48, 0.52);
  --ap-back-border-soft: rgba(158, 118, 48, 0.24);
  --ap-back-accent: #7a571c;
  --ap-back-muted: #584c3d;
  --ap-back-btn-bg: rgba(158, 118, 48, 0.11);
  --ap-back-btn-hover: rgba(158, 118, 48, 0.21);
}

.ap-foil-back-frame {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ap-back-border);
  border-radius: 7px;
  padding: 0.72rem 0.74rem 0.62rem;
  position: relative;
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
  padding-bottom: 0.48rem;
  border-bottom: 1px solid var(--ap-back-border-soft);
  margin-bottom: 0.5rem;
  flex-shrink: 0;
}

.ap-foil-back-title {
  font-family: var(--font-lapidary, 'Cinzel', 'Cormorant Garamond', Georgia, serif);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ap-back-accent);
  line-height: 1.25;
}

.ap-foil-back-keyword {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.84rem;
  color: var(--ap-back-muted);
  margin-top: 0.1rem;
  line-height: 1.2;
}

.ap-foil-back-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.46rem;
  padding-right: 0.14rem;
  scrollbar-width: thin;
  scrollbar-color: var(--ap-back-border) transparent;
}

.ap-foil-back-block {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.ap-foil-back-label {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ap-back-accent);
}

.ap-foil-back-copy {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.74rem;
  line-height: 1.38;
  color: inherit;
  opacity: 0.92;
  margin: 0;
}

.ap-foil-back-prompt {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.84rem;
  line-height: 1.32;
  color: var(--ap-back-accent);
  margin: 0;
}

.ap-foil-back-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  padding-top: 0.5rem;
  margin-top: 0.42rem;
  border-top: 1px solid var(--ap-back-border-soft);
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}

.ap-foil-action-btn {
  appearance: none;
  border: 1px solid var(--ap-back-border);
  background: var(--ap-back-btn-bg);
  color: var(--ap-back-accent);
  border-radius: 5px;
  padding: 0.26rem 0.52rem;
  min-height: 30px;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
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

function conciseSentence(text: string, maxChars = 128): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const firstPeriod = trimmed.indexOf('.');
  if (firstPeriod > 36 && firstPeriod <= maxChars) {
    return trimmed.slice(0, firstPeriod + 1);
  }
  const cut = trimmed.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${lastSpace > 40 ? cut.slice(0, lastSpace) : cut}…`;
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
  const reducedMotionRef = useRef(false);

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

  const constructiveText = backSummary?.trim()
    ? backSummary.trim()
    : conciseSentence(entry.upright, size === 'compact' ? 96 : 132);
  const shadowText = conciseSentence(entry.shadow, size === 'compact' ? 92 : 124);
  const practiceText = backPractice?.trim()
    ? backPractice.trim()
    : conciseSentence(entry.firstAction, size === 'compact' ? 92 : 122);
  const promptText = backPrompt?.trim() ? backPrompt.trim() : entry.reflectionPrompt;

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
              <span className="ap-foil-flip-cue" aria-hidden="true">
                Flip card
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
                      <span className="ap-foil-back-label">Constructive Expression</span>
                      <p className="ap-foil-back-copy">{constructiveText}</p>
                    </div>

                    <div className="ap-foil-back-block">
                      <span className="ap-foil-back-label">Shadow Pattern</span>
                      <p className="ap-foil-back-copy">{shadowText}</p>
                    </div>

                    <div className="ap-foil-back-block">
                      <span className="ap-foil-back-label">Grounded Practice</span>
                      <p className="ap-foil-back-copy">{practiceText}</p>
                    </div>

                    <div className="ap-foil-back-block">
                      <span className="ap-foil-back-label">Reflection Prompt</span>
                      <p className="ap-foil-back-prompt">“{promptText}”</p>
                    </div>
                  </div>

                  <div className="ap-foil-back-actions">
                    <button
                      type="button"
                      className="ap-foil-action-btn"
                      onClick={handleFlipBackClick}
                    >
                      Flip back
                    </button>
                    {onInspectMath && (
                      <button
                        type="button"
                        className="ap-foil-action-btn"
                        onClick={handleInspectClick}
                      >
                        Inspect Rule v1.0 math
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
