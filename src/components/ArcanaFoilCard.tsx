import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { getArcana } from '../data/arcana';
import { playCardFlip } from '../lib/atelierAudio';
import type { ArcanaNumber } from '../types/matrix';
import { ArcanaCardArt } from './ArcanaCardArt';
import type { FoilFinish } from './ArcanaCardArt';
import '../styles/foil-cards.css';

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
  initialFlipped?: boolean;
  onInspectMath?: () => void;
  className?: string;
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
  initialFlipped = false,
  onInspectMath,
  className,
}: ArcanaFoilCardProps) {
  const [isFlipped, setIsFlipped] = useState(initialFlipped);
  const [glintNonce, setGlintNonce] = useState(0);

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const prevArcanaRef = useRef<ArcanaNumber>(arcanaNumber);
  const reducedMotionRef = useRef(false);
  const isFlippedRef = useRef(false);
  isFlippedRef.current = isFlipped;

  // rAF-damped 3D tilt & metallic glint physics (0 React re-renders on pointermove!)
  const physicsRef = useRef({
    curRx: 0,
    curRy: 0,
    curScale: 1,
    curGlintX: 38,
    curGlintY: 34,
    curBgX: 42,
    curBgY: 44,
    curAngle: 126,
    curSheenOp: 0.58,
    curGlintOp: 0.34,
    targetRx: 0,
    targetRy: 0,
    targetScale: 1,
    targetGlintX: 38,
    targetGlintY: 34,
    targetBgX: 42,
    targetBgY: 44,
    targetAngle: 126,
    targetSheenOp: 0.58,
    targetGlintOp: 0.34,
    rafId: 0,
  });

  useEffect(() => {
    if (prevArcanaRef.current !== arcanaNumber) {
      prevArcanaRef.current = arcanaNumber;
      if (!reducedMotionRef.current) {
        setGlintNonce((n) => n + 1);
      }
    }
  }, [arcanaNumber]);

  useEffect(() => {
    const physics = physicsRef.current;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionRef.current = mql.matches;
      const onChange = (e: MediaQueryListEvent) => {
        reducedMotionRef.current = e.matches;
      };
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onChange);
        return () => {
          mql.removeEventListener('change', onChange);
          if (physics.rafId) {
            window.cancelAnimationFrame(physics.rafId);
            physics.rafId = 0;
          }
        };
      }
    }
    return () => {
      if (physics.rafId) {
        window.cancelAnimationFrame(physics.rafId);
        physics.rafId = 0;
      }
    };
  }, []);

  const schedulePhysics = () => {
    const p = physicsRef.current;
    if (p.rafId || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      return;
    }

    const step = () => {
      const el = sceneRef.current;
      if (!el) {
        p.rafId = 0;
        return;
      }

      const ease = 0.14;
      p.curRx += (p.targetRx - p.curRx) * ease;
      p.curRy += (p.targetRy - p.curRy) * ease;
      p.curScale += (p.targetScale - p.curScale) * ease;
      p.curGlintX += (p.targetGlintX - p.curGlintX) * ease;
      p.curGlintY += (p.targetGlintY - p.curGlintY) * ease;
      p.curBgX += (p.targetBgX - p.curBgX) * ease;
      p.curBgY += (p.targetBgY - p.curBgY) * ease;
      p.curAngle += (p.targetAngle - p.curAngle) * ease;
      p.curSheenOp += (p.targetSheenOp - p.curSheenOp) * ease;
      p.curGlintOp += (p.targetGlintOp - p.curGlintOp) * ease;

      el.style.setProperty('--card-rx', `${p.curRx.toFixed(2)}deg`);
      el.style.setProperty('--card-ry', `${p.curRy.toFixed(2)}deg`);
      el.style.setProperty('--card-scale', p.curScale.toFixed(4));
      el.style.setProperty('--glint-x', `${p.curGlintX.toFixed(1)}%`);
      el.style.setProperty('--glint-y', `${p.curGlintY.toFixed(1)}%`);
      el.style.setProperty('--sheen-bg-x', `${p.curBgX.toFixed(1)}%`);
      el.style.setProperty('--sheen-bg-y', `${p.curBgY.toFixed(1)}%`);
      el.style.setProperty('--sheen-angle', `${p.curAngle.toFixed(1)}deg`);
      el.style.setProperty('--sheen-opacity', p.curSheenOp.toFixed(3));
      el.style.setProperty('--glint-opacity', p.curGlintOp.toFixed(3));

      const settled =
        Math.abs(p.targetRx - p.curRx) < 0.015 &&
        Math.abs(p.targetRy - p.curRy) < 0.015 &&
        Math.abs(p.targetScale - p.curScale) < 0.0008 &&
        Math.abs(p.targetGlintX - p.curGlintX) < 0.1 &&
        Math.abs(p.targetGlintY - p.curGlintY) < 0.1 &&
        Math.abs(p.targetSheenOp - p.curSheenOp) < 0.005;

      if (settled) {
        p.curRx = p.targetRx;
        p.curRy = p.targetRy;
        p.curScale = p.targetScale;
        p.curGlintX = p.targetGlintX;
        p.curGlintY = p.targetGlintY;
        p.curBgX = p.targetBgX;
        p.curBgY = p.targetBgY;
        p.curAngle = p.targetAngle;
        p.curSheenOp = p.targetSheenOp;
        p.curGlintOp = p.targetGlintOp;
        el.style.setProperty('--card-rx', `${p.curRx.toFixed(2)}deg`);
        el.style.setProperty('--card-ry', `${p.curRy.toFixed(2)}deg`);
        el.style.setProperty('--card-scale', p.curScale.toFixed(4));
        el.style.setProperty('--glint-x', `${p.curGlintX.toFixed(1)}%`);
        el.style.setProperty('--glint-y', `${p.curGlintY.toFixed(1)}%`);
        el.style.setProperty('--sheen-bg-x', `${p.curBgX.toFixed(1)}%`);
        el.style.setProperty('--sheen-bg-y', `${p.curBgY.toFixed(1)}%`);
        el.style.setProperty('--sheen-angle', `${p.curAngle.toFixed(1)}deg`);
        el.style.setProperty('--sheen-opacity', p.curSheenOp.toFixed(3));
        el.style.setProperty('--glint-opacity', p.curGlintOp.toFixed(3));
        p.rafId = 0;
        return;
      }

      p.rafId = window.requestAnimationFrame(step);
    };

    p.rafId = window.requestAnimationFrame(step);
  };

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

    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;
    const maxDeg = isFlippedRef.current ? 4.5 : 11;

    const p = physicsRef.current;
    p.targetRx = -ny * maxDeg;
    p.targetRy = nx * maxDeg;
    p.targetScale = isFlippedRef.current ? 1 : 1.022;
    p.targetGlintX = px * 100;
    p.targetGlintY = py * 100;
    p.targetBgX = 18 + px * 64;
    p.targetBgY = 18 + py * 64;
    p.targetAngle = 110 + px * 34;
    p.targetSheenOp = 0.96;
    p.targetGlintOp = 0.92;
    schedulePhysics();
  };

  const handlePointerLeave = () => {
    const p = physicsRef.current;
    p.targetRx = 0;
    p.targetRy = 0;
    p.targetScale = 1;
    p.targetGlintX = 38;
    p.targetGlintY = 34;
    p.targetBgX = 42;
    p.targetBgY = 44;
    p.targetAngle = 126;
    p.targetSheenOp = 0.58;
    p.targetGlintOp = 0.34;
    schedulePhysics();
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
  } as CSSProperties;

  const sceneClasses = [
    'ap-foil-scene',
    `ap-foil-finish-${finish}`,
    isFlipped ? 'is-flipped' : '',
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
            <div className="ap-foil-face ap-foil-face-front ap-foil-card-shell" aria-hidden="true">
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
            <div
              className="ap-foil-face ap-foil-face-back ap-foil-card-shell"
              aria-hidden={!isFlipped}
              inert={!isFlipped}
            >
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
                      aria-label={isCompact ? 'Flip to front engraving' : 'Flip back to front engraving'}
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={handleFlipBackClick}
                    >
                      {isCompact ? 'Flip' : 'Flip back'}
                    </button>
                    {onInspectMath && (
                      <button
                        type="button"
                        className="ap-foil-action-btn"
                        aria-label={isCompact ? 'Rule math derivation' : 'Rule v1.1 math derivation'}
                        tabIndex={isFlipped ? 0 : -1}
                        onClick={handleInspectClick}
                      >
                        {isCompact ? 'Rule math' : 'Rule v1.1 math'}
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
