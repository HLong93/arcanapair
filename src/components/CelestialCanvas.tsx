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
  depth: number; // 0.25 (far) .. 1.0 (near)
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  warmth: number; // 0 = pale champagne, 1 = rich antique gold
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
    const depth = tierRoll < 0.45 ? 0.28 + rand() * 0.24 : tierRoll < 0.82 ? 0.55 + rand() * 0.26 : 0.82 + rand() * 0.18;
    // Bias a subtle fraction toward the upper-left lantern cone for volumetric depth
    const inShaft = i % 3 === 0;
    const x = inShaft ? 0.16 + rand() * 0.46 : rand();
    const y = rand();
    motes.push({
      x,
      y,
      vx: (rand() - 0.5) * 0.000018 * (0.5 + depth),
      vy: -(0.000014 + rand() * 0.000032) * (0.45 + depth * 0.9),
      radius: depth > 0.82 ? 1.85 + rand() * 1.45 : depth > 0.52 ? 1.05 + rand() * 0.9 : 0.55 + rand() * 0.55,
      depth,
      baseAlpha: depth > 0.82 ? 0.28 + rand() * 0.28 : depth > 0.52 ? 0.2 + rand() * 0.28 : 0.12 + rand() * 0.2,
      phase: rand() * Math.PI * 2,
      twinkleSpeed: 0.45 + rand() * 1.1,
      warmth: rand(),
    });
  }
  return motes;
}

export function CelestialCanvas({
  pulseNonce = 0,
  focusPoint,
  className,
}: CelestialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const focusRef = useRef<{ x: number; y: number } | undefined>(focusPoint);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const prevPulseRef = useRef<number>(pulseNonce);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 1440,
    height: 900,
    dpr: 1,
  });

  focusRef.current = focusPoint;

  const getFocalPixels = (width: number, height: number): { fx: number; fy: number } => {
    const custom = focusRef.current;
    if (custom) {
      return {
        fx: Math.max(0.05, Math.min(0.95, custom.x)) * width,
        fy: Math.max(0.05, Math.min(0.95, custom.y)) * height,
      };
    }
    const isCompact = width < 960;
    return {
      fx: width * (isCompact ? 0.5 : 0.365),
      fy: height * (isCompact ? 0.35 : 0.485),
    };
  };

  useEffect(() => {
    if (pulseNonce === prevPulseRef.current) return;
    prevPulseRef.current = pulseNonce;

    const { width, height } = sizeRef.current;
    const { fx, fy } = getFocalPixels(width, height);
    shockwavesRef.current.push({
      startedAt: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      duration: 1220,
      originX: fx,
      originY: fy,
    });
    if (shockwavesRef.current.length > 4) {
      shockwavesRef.current.shift();
    }
  }, [pulseNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d', { alpha: false });
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const motes = buildMotes(140);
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
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = Boolean(motionQuery?.matches);
    let rafId = 0;
    let lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const width = Math.max(320, Math.round(rect.width || window.innerWidth || 1440));
      const height = Math.max(320, Math.round(rect.height || window.innerHeight || 900));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawFrame = (now: number, dtMs: number) => {
      if (!ctx) return;
      const { width, height, dpr } = sizeRef.current;
      const { fx, fy } = getFocalPixels(width, height);
      const tSec = now * 0.001;

      // Smooth pointer parallax lerp
      const lerpAmt = reducedMotion ? 0 : Math.min(1, dtMs * 0.0045);
      pointer.x += (pointer.targetX - pointer.x) * lerpAmt;
      pointer.y += (pointer.targetY - pointer.y) * lerpAmt;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Deep velvet botanical-obsidian backdrop (#050908 -> #0B1512)
      const baseGrad = ctx.createLinearGradient(0, 0, width * 0.35, height);
      baseGrad.addColorStop(0, '#060C0A');
      baseGrad.addColorStop(0.42, '#0B1613');
      baseGrad.addColorStop(0.76, '#08110E');
      baseGrad.addColorStop(1, '#040807');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // Deep velvety botanical emerald-pine center wash
      const ambientR = Math.max(width, height) * 0.72;
      const chamberWash = ctx.createRadialGradient(
        fx + pointer.x * -10,
        fy + pointer.y * -8,
        24,
        fx,
        fy,
        ambientR
      );
      chamberWash.addColorStop(0, 'rgba(26, 48, 40, 0.44)');
      chamberWash.addColorStop(0.32, 'rgba(15, 31, 26, 0.34)');
      chamberWash.addColorStop(0.68, 'rgba(7, 15, 13, 0.16)');
      chamberWash.addColorStop(1, 'rgba(4, 8, 7, 0)');
      ctx.fillStyle = chamberWash;
      ctx.fillRect(0, 0, width, height);

      // 2. Volumetric angled top-down golden lantern light shaft onto the astrolabe
      const breath = reducedMotion ? 1 : 0.92 + Math.sin(tSec * 0.52) * 0.08;
      const shaftShiftX = pointer.x * -14;
      const shaftTopX = fx - width * 0.045 + shaftShiftX;
      const shaftTopY = -height * 0.06;
      const shaftBotX = fx + width * 0.03 + shaftShiftX * 0.5;
      const shaftBotY = fy + Math.min(width, height) * 0.38;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Broad warm lantern cone
      const coneGrad = ctx.createLinearGradient(shaftTopX, shaftTopY, shaftBotX, shaftBotY);
      coneGrad.addColorStop(0, `rgba(232, 196, 132, ${0.15 * breath})`);
      coneGrad.addColorStop(0.28, `rgba(204, 160, 88, ${0.092 * breath})`);
      coneGrad.addColorStop(0.62, `rgba(162, 120, 56, ${0.036 * breath})`);
      coneGrad.addColorStop(1, 'rgba(120, 88, 38, 0)');

      const topHalf = Math.max(85, width * 0.088);
      const botHalf = Math.max(260, width * 0.27);
      ctx.beginPath();
      ctx.moveTo(shaftTopX - topHalf, shaftTopY);
      ctx.lineTo(shaftTopX + topHalf, shaftTopY);
      ctx.lineTo(shaftBotX + botHalf, shaftBotY);
      ctx.lineTo(shaftBotX - botHalf, shaftBotY);
      ctx.closePath();
      ctx.fillStyle = coneGrad;
      ctx.fill();

      // Three soft inner dust-ray striations inside the volumetric shaft
      const rays = [
        { topOff: -topHalf * 0.42, botOff: -botHalf * 0.36, wTop: 26, wBot: 96, alpha: 0.062 },
        { topOff: topHalf * 0.04, botOff: botHalf * 0.02, wTop: 34, wBot: 122, alpha: 0.075 },
        { topOff: topHalf * 0.44, botOff: botHalf * 0.42, wTop: 22, wBot: 82, alpha: 0.05 },
      ];
      for (let i = 0; i < rays.length; i += 1) {
        const ray = rays[i];
        const shimmer = reducedMotion ? 1 : 0.88 + Math.sin(tSec * (0.4 + i * 0.19) + i * 1.7) * 0.12;
        const rg = ctx.createLinearGradient(shaftTopX + ray.topOff, shaftTopY, shaftBotX + ray.botOff, shaftBotY * 0.92);
        rg.addColorStop(0, `rgba(248, 224, 170, ${ray.alpha * breath * shimmer})`);
        rg.addColorStop(0.5, `rgba(216, 176, 108, ${ray.alpha * 0.42 * breath * shimmer})`);
        rg.addColorStop(1, 'rgba(180, 138, 72, 0)');

        ctx.beginPath();
        ctx.moveTo(shaftTopX + ray.topOff - ray.wTop, shaftTopY);
        ctx.lineTo(shaftTopX + ray.topOff + ray.wTop, shaftTopY);
        ctx.lineTo(shaftBotX + ray.botOff + ray.wBot, shaftBotY * 0.92);
        ctx.lineTo(shaftBotX + ray.botOff - ray.wBot, shaftBotY * 0.92);
        ctx.closePath();
        ctx.fillStyle = rg;
        ctx.fill();
      }

      // Soft warm golden halo pooling behind the astrolabe chamber
      const astrolabeHaloR = Math.min(width, height) * 0.44;
      const haloGrad = ctx.createRadialGradient(fx, fy, 30, fx, fy, astrolabeHaloR);
      haloGrad.addColorStop(0, `rgba(222, 180, 108, ${0.115 * breath})`);
      haloGrad.addColorStop(0.45, `rgba(180, 138, 72, ${0.048 * breath})`);
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, astrolabeHaloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 3. Whisper-thin sweeping celestial meridian arcs with smooth mouse parallax
      const maxDim = Math.max(width, height);
      const midPx = pointer.x * 13;
      const midPy = pointer.y * 10;
      const farPx = pointer.x * -7;
      const farPy = pointer.y * -5;

      ctx.save();

      // Fine horizontal celestial equator line fading softly at edges
      const eqGrad = ctx.createLinearGradient(0, fy, width, fy);
      eqGrad.addColorStop(0, 'rgba(212, 178, 114, 0)');
      eqGrad.addColorStop(0.18, 'rgba(212, 178, 114, 0.11)');
      eqGrad.addColorStop(0.5, 'rgba(228, 198, 138, 0.15)');
      eqGrad.addColorStop(0.82, 'rgba(212, 178, 114, 0.11)');
      eqGrad.addColorStop(1, 'rgba(212, 178, 114, 0)');
      ctx.strokeStyle = eqGrad;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, fy + farPy * 0.4);
      ctx.lineTo(width, fy + farPy * 0.4);
      ctx.stroke();

      // Colossal concentric & eccentric celestial meridian rings
      const arcs: Array<{
        cx: number;
        cy: number;
        r: number;
        alpha: number;
        lineWidth: number;
        dashed?: number[];
      }> = [
        { cx: fx + farPx, cy: fy + farPy, r: Math.min(width, height) * 0.45, alpha: 0.14, lineWidth: 0.9 },
        { cx: fx + midPx * 0.65, cy: fy + midPy * 0.65, r: Math.min(width, height) * 0.63, alpha: 0.105, lineWidth: 0.8 },
        { cx: fx - width * 0.08 + midPx, cy: fy + height * 0.18 + midPy, r: maxDim * 0.48, alpha: 0.09, lineWidth: 0.75 },
        { cx: width * 0.74 - midPx * 0.8, cy: height * 0.44 + midPy * 0.7, r: Math.min(width, height) * 0.44, alpha: 0.125, lineWidth: 0.85 },
        { cx: width * 0.78 - farPx, cy: height * 0.56 - farPy, r: Math.min(width, height) * 0.62, alpha: 0.075, lineWidth: 0.7, dashed: [3, 8] },
      ];

      for (const arc of arcs) {
        ctx.save();
        ctx.strokeStyle = `rgba(217, 184, 122, ${arc.alpha})`;
        ctx.lineWidth = arc.lineWidth;
        if (arc.dashed) {
          ctx.setLineDash(arc.dashed);
        }
        ctx.beginPath();
        ctx.arc(arc.cx, arc.cy, arc.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Delicate orbital coordinate tick-glints along the sweeping right & left arcs
      const glintAngles = [-0.62, 0.48, 2.38, -2.14];
      const primaryArcR = Math.min(width, height) * 0.45;
      for (let i = 0; i < glintAngles.length; i += 1) {
        const a = glintAngles[i] + (reducedMotion ? 0 : tSec * 0.008 * (i % 2 === 0 ? 1 : -1));
        const gx = fx + farPx + Math.cos(a) * primaryArcR;
        const gy = fy + farPy + Math.sin(a) * primaryArcR;
        ctx.fillStyle = 'rgba(246, 224, 174, 0.45)';
        ctx.beginPath();
        ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 4. 140 depth-layered floating antique-gold dust motes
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

        // Gentle mouse proximity drift
        if (!reducedMotion && pointer.active) {
          const dx = drawX - pointer.px;
          const dy = drawY - pointer.py;
          const distSq = dx * dx + dy * dy;
          const repelR = 135;
          if (distSq > 1 && distSq < repelR * repelR) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / repelR) * 18 * m.depth;
            drawX += (dx / dist) * push;
            drawY += (dy / dist) * push;
          }
        }

        const twinkle = reducedMotion
          ? 0.85
          : 0.52 + 0.48 * Math.sin(tSec * m.twinkleSpeed + m.phase);
        const alpha = m.baseAlpha * twinkle;

        const rCol = Math.round(230 + m.warmth * 22);
        const gCol = Math.round(192 + m.warmth * 26);
        const bCol = Math.round(118 + (1 - m.warmth) * 46);

        if (m.radius > 1.65) {
          const g = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, m.radius * 3.1);
          g.addColorStop(0, `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`);
          g.addColorStop(0.45, `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha * 0.35})`);
          g.addColorStop(1, `rgba(${rCol}, ${gCol}, ${bCol}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(drawX, drawY, m.radius * 3.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, m.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Luminous expanding golden harmonic shockwave rings on pulseNonce increments
      if (!reducedMotion && shockwavesRef.current.length > 0) {
        const remaining: Shockwave[] = [];
        const maxWaveR = Math.min(width, height) * 0.72;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        for (const wave of shockwavesRef.current) {
          const elapsed = now - wave.startedAt;
          if (elapsed < 0 || elapsed >= wave.duration) continue;
          remaining.push(wave);

          const progress = elapsed / wave.duration;
          const eased = 1 - Math.pow(1 - progress, 3);
          const fade = Math.pow(1 - progress, 1.45);
          const radius = 78 + eased * maxWaveR;

          // Broad golden luminous wave band
          const bandGrad = ctx.createRadialGradient(
            wave.originX,
            wave.originY,
            Math.max(0, radius - 34),
            wave.originX,
            wave.originY,
            radius + 26
          );
          bandGrad.addColorStop(0, 'rgba(232, 190, 114, 0)');
          bandGrad.addColorStop(0.55, `rgba(246, 218, 152, ${0.24 * fade})`);
          bandGrad.addColorStop(1, 'rgba(212, 165, 92, 0)');
          ctx.fillStyle = bandGrad;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, radius + 26, 0, Math.PI * 2);
          ctx.fill();

          // Crisp primary leading brass ripple
          ctx.strokeStyle = `rgba(250, 229, 174, ${0.62 * fade})`;
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, radius, 0, Math.PI * 2);
          ctx.stroke();

          // Secondary harmonic echo ring trailing slightly behind
          const trailR = Math.max(40, radius - 26);
          ctx.save();
          ctx.setLineDash([4, 9]);
          ctx.strokeStyle = `rgba(218, 178, 108, ${0.36 * fade})`;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, trailR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        shockwavesRef.current = remaining;
      }

      // Soft outer vignette grounding edges into velvet darkness
      const vigGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        Math.min(width, height) * 0.25,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vigGrad.addColorStop(1, 'rgba(2, 5, 4, 0.54)');
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(64, now - lastTime));
      lastTime = now;
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
        drawFrame(now, dt);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
      drawFrame(lastTime, 16);
      if (!reducedMotion && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const lx = event.clientX - rect.left;
      const ly = event.clientY - rect.top;
      pointer.px = lx;
      pointer.py = ly;
      pointer.targetX = ((lx / rect.width) - 0.5) * 2;
      pointer.targetY = ((ly / rect.height) - 0.5) * 2;
      pointer.active = true;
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
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        resize();
        if (reducedMotion) {
          drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now(), 0);
        }
      });
      resizeObserver.observe(canvas.parentElement);
    }

    const onWindowResize = () => {
      resize();
      if (reducedMotion) {
        drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now(), 0);
      }
    };

    window.addEventListener('resize', onWindowResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    motionQuery?.addEventListener?.('change', onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      motionQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
}
