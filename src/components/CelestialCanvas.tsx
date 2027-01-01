import { useEffect, useRef } from 'react';

export interface CelestialCanvasProps {
  pulseNonce?: number;
  focusPoint?: { x: number; y: number };
  className?: string;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  warmth: number;
}

interface Shockwave {
  startedAt: number;
  duration: number;
  originX: number;
  originY: number;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildMotes(count: number): DustMote[] {
  const rand = createSeededRandom(20260414);
  const motes: DustMote[] = [];
  for (let i = 0; i < count; i += 1) {
    const tierRoll = rand();
    const depth =
      tierRoll < 0.44
        ? 0.26 + rand() * 0.24
        : tierRoll < 0.82
          ? 0.54 + rand() * 0.26
          : 0.82 + rand() * 0.18;
    const inShaft = i % 3 === 0;
    motes.push({
      x: inShaft ? 0.14 + rand() * 0.48 : rand(),
      y: rand(),
      vx: (rand() - 0.5) * 0.000018 * (0.5 + depth),
      vy: -(0.000013 + rand() * 0.00003) * (0.45 + depth * 0.9),
      radius:
        depth > 0.82
          ? 1.7 + rand() * 1.2
          : depth > 0.52
            ? 1.0 + rand() * 0.8
            : 0.55 + rand() * 0.45,
      depth,
      baseAlpha:
        depth > 0.82
          ? 0.26 + rand() * 0.24
          : depth > 0.52
            ? 0.18 + rand() * 0.24
            : 0.12 + rand() * 0.18,
      phase: rand() * Math.PI * 2,
      twinkleSpeed: 0.45 + rand() * 1.1,
      warmth: rand(),
    });
  }
  return motes;
}

/**
 * Lightweight 2D-only celestial stardust, meridian arc, and harmonic shockwave overlay.
 * Lazy-mounted on desktop fine-pointer interaction/pulse only (0ms initial paint, 0 WebGL shader stall).
 */
export function CelestialCanvas({
  pulseNonce = 0,
  focusPoint,
  className,
}: CelestialCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const focusRef = useRef<{ x: number; y: number } | undefined>(focusPoint);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const boostUntilRef = useRef<number>(0);
  const prevPulseRef = useRef<number>(pulseNonce);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 1440, height: 900 });

  focusRef.current = focusPoint;

  const getFocalNormalized = (width: number): { ux: number; uy: number } => {
    const custom = focusRef.current;
    if (custom) {
      return {
        ux: Math.max(0.05, Math.min(0.95, custom.x)),
        uy: Math.max(0.05, Math.min(0.95, custom.y)),
      };
    }
    const isCompact = width < 960;
    return {
      ux: isCompact ? 0.5 : 0.365,
      uy: isCompact ? 0.35 : 0.485,
    };
  };

  useEffect(() => {
    if (pulseNonce === prevPulseRef.current) return;
    prevPulseRef.current = pulseNonce;

    const { width, height } = sizeRef.current;
    const { ux, uy } = getFocalNormalized(width);
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    boostUntilRef.current = now + 1200;
    shockwavesRef.current.push({
      startedAt: now,
      duration: 1280,
      originX: ux * width,
      originY: uy * height,
    });
    if (shockwavesRef.current.length > 4) {
      shockwavesRef.current.shift();
    }
  }, [pulseNonce]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || typeof window === 'undefined') return;

    const isMobileOrCoarse =
      window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
    if (isMobileOrCoarse) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const motes = buildMotes(48);
    const pointer = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      px: -9999,
      py: -9999,
      active: false,
    };

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = Boolean(motionQuery?.matches);
    let isInView = true;
    let disposed = false;
    let rafId = 0;
    const startEpoch = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let lastTime = startEpoch;

    const resize = () => {
      const width = Math.max(320, Math.round(host.clientWidth || window.innerWidth || 1440));
      const height = Math.max(320, Math.round(host.clientHeight || window.innerHeight || 900));
      sizeRef.current = { width, height };
      canvas.width = width;
      canvas.height = height;
    };

    const drawFrame = (now: number, dtMs: number) => {
      if (!ctx) return;
      const { width, height } = sizeRef.current;
      const { ux, uy } = getFocalNormalized(width);
      const fx = ux * width;
      const fy = uy * height;
      const tSec = (now - startEpoch) * 0.001;

      const lerpAmt = reducedMotion ? 0 : Math.min(1, dtMs * 0.0048);
      pointer.x += (pointer.targetX - pointer.x) * lerpAmt;
      pointer.y += (pointer.targetY - pointer.y) * lerpAmt;

      ctx.clearRect(0, 0, width, height);

      // Sweeping celestial meridian arcs with subtle parallax
      const midPx = pointer.x * 12;
      const midPy = pointer.y * 9;
      const farPx = pointer.x * -6;
      const farPy = pointer.y * -5;
      const minDim = Math.min(width, height);

      ctx.save();
      ctx.strokeStyle = 'rgba(217, 184, 122, 0.12)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, fy + farPy * 0.4);
      ctx.lineTo(width, fy + farPy * 0.4);
      ctx.stroke();

      const arcs: Array<{ cx: number; cy: number; r: number; alpha: number; dashed?: number[] }> = [
        { cx: fx + farPx, cy: fy + farPy, r: minDim * 0.45, alpha: 0.14 },
        { cx: fx + midPx * 0.65, cy: fy + midPy * 0.65, r: minDim * 0.63, alpha: 0.1 },
        { cx: width * 0.74 - midPx * 0.8, cy: height * 0.44 + midPy * 0.7, r: minDim * 0.44, alpha: 0.12 },
        { cx: width * 0.78 - farPx, cy: height * 0.56 - farPy, r: minDim * 0.62, alpha: 0.075, dashed: [3, 8] },
      ];

      for (const arc of arcs) {
        ctx.save();
        ctx.strokeStyle = `rgba(217, 184, 122, ${arc.alpha})`;
        ctx.lineWidth = 0.8;
        if (arc.dashed) ctx.setLineDash(arc.dashed);
        ctx.beginPath();
        ctx.arc(arc.cx, arc.cy, arc.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Depth-layered antique-gold stardust motes
      const dtFactor = reducedMotion ? 0 : Math.min(48, dtMs);
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        if (!reducedMotion) {
          m.x += m.vx * dtFactor + Math.sin(tSec * 0.35 + m.phase) * 0.000008 * dtFactor * m.depth;
          m.y += m.vy * dtFactor;
          if (m.y < -0.04) {
            m.y = 1.04;
            m.x = (m.x + 0.17) % 1;
          }
          if (m.x < -0.04) m.x = 1.04;
          if (m.x > 1.04) m.x = -0.04;
        }

        let drawX = m.x * width + pointer.x * (m.depth * 22);
        let drawY = m.y * height + pointer.y * (m.depth * 18);

        if (!reducedMotion && pointer.active) {
          const dx = drawX - pointer.px;
          const dy = drawY - pointer.py;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1 && distSq < 21904) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / 148) * 18 * m.depth;
            drawX += (dx / dist) * push;
            drawY += (dy / dist) * push;
          }
        }

        const twinkle = reducedMotion
          ? 0.86
          : 0.52 + 0.48 * Math.sin(tSec * m.twinkleSpeed + m.phase);
        const alpha = m.baseAlpha * twinkle;
        const rCol = Math.round(230 + m.warmth * 22);
        const gCol = Math.round(192 + m.warmth * 26);
        const bCol = Math.round(118 + (1 - m.warmth) * 46);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Metallic hairline shockwave rings on calculation/zone pulse
      if (!reducedMotion && shockwavesRef.current.length > 0) {
        const remaining: Shockwave[] = [];
        const maxWaveR = minDim * 0.74;
        ctx.save();
        for (const wave of shockwavesRef.current) {
          const elapsed = now - wave.startedAt;
          if (elapsed < 0 || elapsed >= wave.duration) continue;
          remaining.push(wave);
          const progress = elapsed / wave.duration;
          const eased = 1 - Math.pow(1 - progress, 3);
          const fade = Math.pow(1 - progress, 1.45);
          const radius = 74 + eased * maxWaveR;

          ctx.strokeStyle = `rgba(250, 229, 174, ${0.55 * fade})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.save();
          ctx.setLineDash([4, 9]);
          ctx.strokeStyle = `rgba(218, 178, 108, ${0.32 * fade})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, Math.max(40, radius - 26), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        shockwavesRef.current = remaining;
      }
    };

    const tick = (now: number) => {
      if (!isInView || disposed) {
        rafId = 0;
        return;
      }
      const minIntervalMs = now < boostUntilRef.current ? 16.6 : 40;
      const elapsed = now - lastTime;
      if (elapsed >= minIntervalMs) {
        const dt = Math.max(0, Math.min(64, elapsed));
        lastTime = now;
        if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
          drawFrame(now, dt);
        }
      }
      if (!reducedMotion && isInView) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (!isInView || disposed) return;
      lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
      drawFrame(lastTime, 16);
      if (!reducedMotion && isInView && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion || !isInView || event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const lx = event.clientX - rect.left;
      const ly = event.clientY - rect.top;
      const u = Math.max(0, Math.min(1, lx / rect.width));
      const v = Math.max(0, Math.min(1, ly / rect.height));
      pointer.px = lx;
      pointer.py = ly;
      pointer.targetX = (u - 0.5) * 2;
      pointer.targetY = (v - 0.5) * 2;
      pointer.active = true;
      boostUntilRef.current =
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 1200;
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      pointer.active = false;
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      startLoop();
    };

    resize();
    startLoop();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        resize();
        if (reducedMotion) {
          drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now(), 0);
        }
      });
      resizeObserver.observe(host);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          const nextInView = entry.isIntersecting;
          if (nextInView === isInView) return;
          isInView = nextInView;
          if (isInView) {
            startLoop();
          } else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(host);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    motionQuery?.addEventListener?.('change', onMotionChange);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      motionQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  );
}
