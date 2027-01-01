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

const VERTEX_SHADER_SRC = `#version 300 es
precision highp float;
out vec2 v_uv;
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  v_uv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseActive;
uniform vec2 u_focal;
uniform float u_pulseAge;
uniform vec2 u_pulseOrigin;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.04 + vec2(13.1, 7.7);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(1.0, u_resolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 focal = vec2((u_focal.x - 0.5) * aspect, u_focal.y - 0.5);
  vec2 mousePos = vec2((u_mouse.x - 0.5) * aspect, u_mouse.y - 0.5);

  // 1. Deep velvet botanical-obsidian base (#040807 -> #0C1713)
  vec3 obsidianDeep = vec3(0.016, 0.031, 0.027);
  vec3 emeraldVelvet = vec3(0.047, 0.092, 0.076);
  vec3 warmBronze = vec3(0.76, 0.58, 0.30);
  vec3 champagneGold = vec3(0.96, 0.84, 0.58);

  float vertGrad = smoothstep(0.0, 1.0, uv.y);
  vec3 col = mix(obsidianDeep, emeraldVelvet * 0.68, vertGrad * 0.55);

  // Focal botanical emerald-pine chamber glow
  float distFocal = length(p - focal);
  float chamberGlow = exp(-distFocal * distFocal * 2.35);
  col += emeraldVelvet * chamberGlow * 0.65;

  // 2. Silky multi-octave astronomical nebula mist
  vec2 drift = vec2(u_time * 0.014, -u_time * 0.011);
  vec2 parallaxOffset = (mousePos * 0.035) * u_mouseActive;
  float nebA = fbm(p * 1.9 + drift + parallaxOffset);
  float nebB = fbm(p * 3.4 - drift * 0.7 + vec2(nebA * 0.65));
  float mist = smoothstep(0.32, 0.86, nebB) * (0.45 + 0.55 * chamberGlow);
  col += vec3(0.055, 0.115, 0.092) * mist * 0.42;
  col += warmBronze * smoothstep(0.54, 0.92, nebA * nebB * 1.45) * 0.055;

  // 3. Feathered Volumetric Cathedral God-Rays descending organically from upper-left
  float breath = 0.91 + 0.09 * sin(u_time * 0.6283);
  vec2 beamOrigin = vec2(focal.x - 0.10, 0.62);
  vec2 rel = p - beamOrigin;
  float angle = 0.21;
  float ca = cos(angle);
  float sa = sin(angle);
  vec2 rotRel = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);

  // Downward distance along beam (0 at top -> ~1.15 at bottom)
  float down = clamp(-rotRel.y, 0.0, 1.4);
  float beamWidth = 0.14 + down * 0.34;
  float lateralEnv = exp(-(rotRel.x * rotRel.x) / (beamWidth * beamWidth * 0.92));
  float verticalEnv = smoothstep(0.0, 0.12, down) * exp(-down * 1.28);

  // Flowing FBM god-ray dust striations inside the Gaussian cone (zero hard edges!)
  float rayNoise = fbm(vec2(rotRel.x * 6.2 / max(0.18, beamWidth) + u_time * 0.035, down * 1.6 - u_time * 0.045));
  float rayStripes = 0.64 + 0.52 * smoothstep(0.28, 0.82, rayNoise);
  float godRay = lateralEnv * verticalEnv * rayStripes * breath;

  col += mix(warmBronze, champagneGold, 0.48) * godRay * 0.21;

  // Warm ambient golden lantern halo pooling softly behind the astrolabe
  float astrolabePool = exp(-distFocal * distFocal * 4.2) * breath;
  col += mix(warmBronze, champagneGold, 0.35) * astrolabePool * 0.135;

  // 4. Real-Time Cursor Candlelight Well
  if (u_mouseActive > 0.001) {
    float distMouse = length(p - mousePos);
    float candleCore = exp(-distMouse * distMouse * 14.5);
    float candleAura = exp(-distMouse * distMouse * 3.8);
    float candleMist = 0.78 + 0.22 * nebA;
    col += champagneGold * candleCore * 0.068 * u_mouseActive * candleMist;
    col += warmBronze * candleAura * 0.042 * u_mouseActive * candleMist;
  }

  // 5. Expanding Molten-Gold Harmonic Shockwave Ring on pulseNonce
  if (u_pulseAge >= 0.0 && u_pulseAge < 1.35) {
    float prog = u_pulseAge / 1.35;
    float eased = 1.0 - pow(1.0 - prog, 3.0);
    float fade = pow(1.0 - prog, 1.45);
    vec2 pulseP = vec2((u_pulseOrigin.x - 0.5) * aspect, u_pulseOrigin.y - 0.5);
    float dPulse = length(p - pulseP);

    float waveR = 0.08 + eased * 0.92;
    float primaryRing = exp(-pow((dPulse - waveR) / 0.016, 2.0));
    float broadGlow = exp(-pow((dPulse - waveR) / 0.068, 2.0));
    float echoRing = exp(-pow((dPulse - max(0.03, waveR - 0.048)) / 0.011, 2.0));

    col += champagneGold * primaryRing * 0.38 * fade;
    col += warmBronze * broadGlow * 0.16 * fade;
    col += champagneGold * echoRing * 0.18 * fade;
  }

  // Soft outer museum vignette
  float vigDist = length(p * vec2(0.76, 1.0));
  float vig = smoothstep(0.32, 1.08, vigDist);
  col *= (1.0 - vig * 0.56);

  // Subtle 1/255 anti-banding dither for silky obsidian gradients
  float dither = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) / 255.0;
  col = max(vec3(0.0), col + dither);

  outColor = vec4(col, 1.0);
}
`;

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
    const x = inShaft ? 0.14 + rand() * 0.48 : rand();
    const y = rand();
    motes.push({
      x,
      y,
      vx: (rand() - 0.5) * 0.000018 * (0.5 + depth),
      vy: -(0.000013 + rand() * 0.00003) * (0.45 + depth * 0.9),
      radius:
        depth > 0.82
          ? 1.8 + rand() * 1.4
          : depth > 0.52
            ? 1.05 + rand() * 0.88
            : 0.55 + rand() * 0.52,
      depth,
      baseAlpha:
        depth > 0.82
          ? 0.28 + rand() * 0.26
          : depth > 0.52
            ? 0.2 + rand() * 0.26
            : 0.12 + rand() * 0.19,
      phase: rand() * Math.PI * 2,
      twinkleSpeed: 0.45 + rand() * 1.1,
      warmth: rand(),
    });
  }
  return motes;
}

interface WebGLState {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  vShader: WebGLShader;
  fShader: WebGLShader;
  uResolution: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uMouse: WebGLUniformLocation | null;
  uMouseActive: WebGLUniformLocation | null;
  uFocal: WebGLUniformLocation | null;
  uPulseAge: WebGLUniformLocation | null;
  uPulseOrigin: WebGLUniformLocation | null;
}

function initWebGL2(canvas: HTMLCanvasElement): WebGLState | null {
  try {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) return null;

    const compile = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vShader || !fShader) {
      if (vShader) gl.deleteShader(vShader);
      if (fShader) gl.deleteShader(fShader);
      return null;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      return null;
    }

    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      return null;
    }

    return {
      gl,
      program,
      vShader,
      fShader,
      uResolution: gl.getUniformLocation(program, 'u_resolution'),
      uTime: gl.getUniformLocation(program, 'u_time'),
      uMouse: gl.getUniformLocation(program, 'u_mouse'),
      uMouseActive: gl.getUniformLocation(program, 'u_mouseActive'),
      uFocal: gl.getUniformLocation(program, 'u_focal'),
      uPulseAge: gl.getUniformLocation(program, 'u_pulseAge'),
      uPulseOrigin: gl.getUniformLocation(program, 'u_pulseOrigin'),
    };
  } catch {
    return null;
  }
}

export function CelestialCanvas({
  pulseNonce = 0,
  focusPoint,
  className,
}: CelestialCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const focusRef = useRef<{ x: number; y: number } | undefined>(focusPoint);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const latestPulseRef = useRef<{ startedAt: number; ux: number; uy: number } | null>(null);
  const boostUntilRef = useRef<number>(0);
  const prevPulseRef = useRef<number>(pulseNonce);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 1440,
    height: 900,
    dpr: 1,
  });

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
    latestPulseRef.current = { startedAt: now, ux, uy };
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
    const glCanvas = glCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!host || !glCanvas || !overlayCanvas) return;

    const isMobileOrCoarse =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 ||
        Boolean(window.matchMedia?.('(pointer: coarse)')?.matches));

    glCanvas.style.display = 'none';
    if (isMobileOrCoarse) {
      // Mobile uses pure CSS atmospheric gradients inside .ap-hero-canvas-layer (0ms JS, 0 GPU canvas raster).
      overlayCanvas.style.display = 'none';
      return;
    }
    overlayCanvas.style.display = 'block';

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let disposed = false;
    let idleTimerId: number | undefined;
    let idleCbId: number | undefined;
    let glState: WebGLState | null = null;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = overlayCanvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }

    const moteCount = isMobileOrCoarse ? 44 : 96;
    const motes = buildMotes(moteCount);

    const createGlowSprite = (r: number, g: number, b: number): HTMLCanvasElement | null => {
      if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
        return null;
      }
      const sprite = document.createElement('canvas');
      sprite.width = 24;
      sprite.height = 24;
      const sctx = sprite.getContext('2d');
      if (!sctx) return null;
      const grad = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.35)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 24, 24);
      return sprite;
    };

    const champagneSprite = createGlowSprite(234, 197, 127);
    const warmGoldSprite = createGlowSprite(248, 213, 127);

    const pointer = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      uvX: 0.5,
      uvY: 0.5,
      targetUvX: 0.5,
      targetUvY: 0.5,
      activeBlend: 0,
      px: -9999,
      py: -9999,
      active: false,
    };

    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = Boolean(motionQuery?.matches);
    let isInView = true;
    let rafId = 0;
    const startEpoch = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let lastTime = startEpoch;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(320, Math.round(rect.width || window.innerWidth || 1440));
      const height = Math.max(320, Math.round(rect.height || window.innerHeight || 900));
      const dpr = isMobileOrCoarse ? 1 : Math.min(1.5, window.devicePixelRatio || 1);

      sizeRef.current = { width, height, dpr };

      overlayCanvas.width = Math.round(width * dpr);
      overlayCanvas.height = Math.round(height * dpr);

      if (glState) {
        // Soft volumetric god-rays & FBM mist upscale smoothly while cutting fragment load ~9x
        glCanvas.width = Math.max(320, Math.round(width * 0.5));
        glCanvas.height = Math.max(200, Math.round(height * 0.5));
        glState.gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }
    };

    const drawFallback2DBackdrop = (
      c2d: CanvasRenderingContext2D,
      width: number,
      height: number,
      fx: number,
      fy: number,
      tSec: number
    ) => {
      const baseGrad = c2d.createLinearGradient(0, 0, width * 0.35, height);
      baseGrad.addColorStop(0, '#050A08');
      baseGrad.addColorStop(0.42, '#0B1613');
      baseGrad.addColorStop(0.76, '#08110E');
      baseGrad.addColorStop(1, '#040807');
      c2d.fillStyle = baseGrad;
      c2d.fillRect(0, 0, width, height);

      const ambientR = Math.max(width, height) * 0.72;
      const chamberWash = c2d.createRadialGradient(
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
      c2d.fillStyle = chamberWash;
      c2d.fillRect(0, 0, width, height);

      const breath = reducedMotion ? 1 : 0.92 + Math.sin(tSec * 0.628) * 0.08;
      const shaftShiftX = pointer.x * -14;
      const shaftPivotX = fx - width * 0.03 + shaftShiftX;
      const shaftPivotY = -height * 0.04;
      const shaftLen = Math.max(height * 0.84, fy + Math.min(width, height) * 0.46);

      c2d.save();
      c2d.globalCompositeOperation = 'screen';

      const drawFeatheredBeam = (
        offsetX: number,
        angleRad: number,
        radiusX: number,
        radiusY: number,
        peakAlpha: number,
        warmTint: [number, number, number]
      ) => {
        c2d.save();
        c2d.translate(shaftPivotX + offsetX, shaftPivotY + radiusY * 0.46);
        c2d.rotate(angleRad);
        c2d.scale(1, radiusY / Math.max(1, radiusX));
        const g = c2d.createRadialGradient(0, -radiusX * 0.32, 0, 0, 0, radiusX);
        g.addColorStop(0, `rgba(${warmTint[0]}, ${warmTint[1]}, ${warmTint[2]}, ${peakAlpha})`);
        g.addColorStop(0.28, `rgba(${warmTint[0]}, ${warmTint[1]}, ${warmTint[2]}, ${peakAlpha * 0.56})`);
        g.addColorStop(0.58, `rgba(${warmTint[0] - 24}, ${warmTint[1] - 28}, ${warmTint[2] - 24}, ${peakAlpha * 0.2})`);
        g.addColorStop(0.84, `rgba(${warmTint[0] - 42}, ${warmTint[1] - 46}, ${warmTint[2] - 34}, ${peakAlpha * 0.045})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c2d.fillStyle = g;
        c2d.beginPath();
        c2d.arc(0, 0, radiusX, 0, Math.PI * 2);
        c2d.fill();
        c2d.restore();
      };

      const baseSpreadX = Math.max(220, width * 0.22);
      drawFeatheredBeam(0, -0.14, baseSpreadX * 1.15, shaftLen * 0.92, 0.145 * breath, [232, 194, 126]);
      drawFeatheredBeam(-baseSpreadX * 0.22, -0.21, baseSpreadX * 0.52, shaftLen * 0.86, 0.075 * breath, [246, 218, 160]);
      drawFeatheredBeam(baseSpreadX * 0.04, -0.12, baseSpreadX * 0.58, shaftLen * 0.94, 0.095 * breath, [248, 222, 166]);

      const astrolabeHaloR = Math.min(width, height) * 0.46;
      const haloGrad = c2d.createRadialGradient(fx, fy, 26, fx, fy, astrolabeHaloR);
      haloGrad.addColorStop(0, `rgba(226, 186, 114, ${0.135 * breath})`);
      haloGrad.addColorStop(0.45, `rgba(182, 140, 74, ${0.052 * breath})`);
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c2d.fillStyle = haloGrad;
      c2d.beginPath();
      c2d.arc(fx, fy, astrolabeHaloR, 0, Math.PI * 2);
      c2d.fill();

      // Fallback cursor candlelight well
      if (!reducedMotion && pointer.activeBlend > 0.01) {
        const cx = pointer.uvX * width;
        const cy = pointer.uvY * height;
        const cg = c2d.createRadialGradient(cx, cy, 0, cx, cy, 240);
        cg.addColorStop(0, `rgba(246, 216, 152, ${0.075 * pointer.activeBlend})`);
        cg.addColorStop(0.5, `rgba(206, 162, 92, ${0.028 * pointer.activeBlend})`);
        cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c2d.fillStyle = cg;
        c2d.beginPath();
        c2d.arc(cx, cy, 240, 0, Math.PI * 2);
        c2d.fill();
      }
      c2d.restore();
    };

    const drawFrame = (now: number, dtMs: number) => {
      const { width, height, dpr } = sizeRef.current;
      const { ux, uy } = getFocalNormalized(width);
      const fx = ux * width;
      const fy = uy * height;
      const tSec = (now - startEpoch) * 0.001;

      const lerpAmt = reducedMotion ? 0 : Math.min(1, dtMs * 0.0048);
      pointer.x += (pointer.targetX - pointer.x) * lerpAmt;
      pointer.y += (pointer.targetY - pointer.y) * lerpAmt;
      pointer.uvX += (pointer.targetUvX - pointer.uvX) * lerpAmt;
      pointer.uvY += (pointer.targetUvY - pointer.uvY) * lerpAmt;
      const targetBlend = !reducedMotion && pointer.active ? 1 : 0;
      pointer.activeBlend += (targetBlend - pointer.activeBlend) * Math.min(1, dtMs * 0.006);

      // PASS 1: Real-time WebGL2 volumetric god-ray + candlelight + molten shockwave shader
      if (glState) {
        const { gl } = glState;
        gl.useProgram(glState.program);
        gl.uniform2f(glState.uResolution, glCanvas.width, glCanvas.height);
        gl.uniform1f(glState.uTime, reducedMotion ? 1.8 : tSec);
        gl.uniform2f(glState.uMouse, pointer.uvX, 1.0 - pointer.uvY);
        gl.uniform1f(glState.uMouseActive, pointer.activeBlend);
        gl.uniform2f(glState.uFocal, ux, 1.0 - uy);

        let pulseAge = -1.0;
        let pulseUx = ux;
        let pulseUy = 1.0 - uy;
        const latest = latestPulseRef.current;
        if (!reducedMotion && latest) {
          const ageSec = (now - latest.startedAt) * 0.001;
          if (ageSec >= 0 && ageSec < 1.35) {
            pulseAge = ageSec;
            pulseUx = latest.ux;
            pulseUy = 1.0 - latest.uy;
          } else if (ageSec >= 1.35) {
            latestPulseRef.current = null;
          }
        }
        gl.uniform1f(glState.uPulseAge, pulseAge);
        gl.uniform2f(glState.uPulseOrigin, pulseUx, pulseUy);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      // PASS 2: Crisp 2D atmospheric overlay (sweeping celestial meridian arcs, 150 motes, crisp shockwave lines)
      if (!ctx) return;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (glState) {
        ctx.clearRect(0, 0, width, height);
      } else {
        drawFallback2DBackdrop(ctx, width, height, fx, fy, tSec);
      }

      // Sweeping celestial meridian arcs with smooth mouse parallax
      const maxDim = Math.max(width, height);
      const midPx = pointer.x * 13;
      const midPy = pointer.y * 10;
      const farPx = pointer.x * -7;
      const farPy = pointer.y * -5;

      ctx.save();
      const eqGrad = ctx.createLinearGradient(0, fy, width, fy);
      eqGrad.addColorStop(0, 'rgba(212, 178, 114, 0)');
      eqGrad.addColorStop(0.18, 'rgba(212, 178, 114, 0.11)');
      eqGrad.addColorStop(0.5, 'rgba(228, 198, 138, 0.16)');
      eqGrad.addColorStop(0.82, 'rgba(212, 178, 114, 0.11)');
      eqGrad.addColorStop(1, 'rgba(212, 178, 114, 0)');
      ctx.strokeStyle = eqGrad;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, fy + farPy * 0.4);
      ctx.lineTo(width, fy + farPy * 0.4);
      ctx.stroke();

      const arcs: Array<{
        cx: number;
        cy: number;
        r: number;
        alpha: number;
        lineWidth: number;
        dashed?: number[];
      }> = [
        { cx: fx + farPx, cy: fy + farPy, r: Math.min(width, height) * 0.45, alpha: 0.145, lineWidth: 0.9 },
        { cx: fx + midPx * 0.65, cy: fy + midPy * 0.65, r: Math.min(width, height) * 0.63, alpha: 0.105, lineWidth: 0.8 },
        { cx: fx - width * 0.08 + midPx, cy: fy + height * 0.18 + midPy, r: maxDim * 0.48, alpha: 0.09, lineWidth: 0.75 },
        { cx: width * 0.74 - midPx * 0.8, cy: height * 0.44 + midPy * 0.7, r: Math.min(width, height) * 0.44, alpha: 0.13, lineWidth: 0.85 },
        { cx: width * 0.78 - farPx, cy: height * 0.56 - farPy, r: Math.min(width, height) * 0.62, alpha: 0.075, lineWidth: 0.7, dashed: [3, 8] },
      ];

      for (const arc of arcs) {
        ctx.save();
        ctx.strokeStyle = `rgba(217, 184, 122, ${arc.alpha})`;
        ctx.lineWidth = arc.lineWidth;
        if (arc.dashed) ctx.setLineDash(arc.dashed);
        ctx.beginPath();
        ctx.arc(arc.cx, arc.cy, arc.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Orbiting coordinate glints
      const glintAngles = [-0.62, 0.48, 2.38, -2.14];
      const primaryArcR = Math.min(width, height) * 0.45;
      for (let i = 0; i < glintAngles.length; i += 1) {
        const a = glintAngles[i] + (reducedMotion ? 0 : tSec * 0.01 * (i % 2 === 0 ? 1 : -1));
        const gx = fx + farPx + Math.cos(a) * primaryArcR;
        const gy = fy + farPy + Math.sin(a) * primaryArcR;
        ctx.fillStyle = 'rgba(248, 228, 178, 0.5)';
        ctx.beginPath();
        ctx.arc(gx, gy, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 150 depth-layered floating antique-gold stardust motes reacting to cursor gravity/wake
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

        let drawX = m.x * width + pointer.x * (m.depth * 24);
        let drawY = m.y * height + pointer.y * (m.depth * 19);

        if (!reducedMotion && pointer.active) {
          const dx = drawX - pointer.px;
          const dy = drawY - pointer.py;
          const distSq = dx * dx + dy * dy;
          const repelR = 148;
          if (distSq > 1 && distSq < repelR * repelR) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / repelR) * 20 * m.depth;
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

        if (m.radius > 1.65) {
          const sprite = m.warmth >= 0.5 ? warmGoldSprite : champagneSprite;
          if (sprite) {
            const drawSize = m.radius * 6.2;
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprite, drawX - drawSize * 0.5, drawY - drawSize * 0.5, drawSize, drawSize);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(drawX, drawY, m.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, m.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Crisp metallic hairline shockwave rings synchronized with the WebGL2 molten wave
      if (!reducedMotion && shockwavesRef.current.length > 0) {
        const remaining: Shockwave[] = [];
        const maxWaveR = Math.min(width, height) * 0.74;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const wave of shockwavesRef.current) {
          const elapsed = now - wave.startedAt;
          if (elapsed < 0 || elapsed >= wave.duration) continue;
          remaining.push(wave);

          const progress = elapsed / wave.duration;
          const eased = 1 - Math.pow(1 - progress, 3);
          const fade = Math.pow(1 - progress, 1.45);
          const radius = 74 + eased * maxWaveR;

          if (!glState) {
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
          }

          ctx.strokeStyle = `rgba(250, 229, 174, ${0.58 * fade})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, radius, 0, Math.PI * 2);
          ctx.stroke();

          const trailR = Math.max(40, radius - 26);
          ctx.save();
          ctx.setLineDash([4, 9]);
          ctx.strokeStyle = `rgba(218, 178, 108, ${0.34 * fade})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, trailR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        shockwavesRef.current = remaining;
      }

      if (!glState) {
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
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      if (!isInView) {
        rafId = 0;
        return;
      }

      const isBoosted = now < boostUntilRef.current;
      const minIntervalMs = isBoosted ? 15 : 33.33;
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
      // Mobile/coarse devices render a single crisp static atmospheric frame to protect main-thread TBT/LCP.
      if (!isMobileOrCoarse && !reducedMotion && isInView && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      glState = null;
      glCanvas.style.display = 'none';
      try {
        ctx = overlayCanvas.getContext('2d', { alpha: false });
      } catch {
        ctx = null;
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
      pointer.targetUvX = u;
      pointer.targetUvY = v;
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

    const scheduleBoot = () => {
      const run = () => {
        if (disposed) return;
        if (!isMobileOrCoarse) {
          glState = initWebGL2(glCanvas);
          if (glState) {
            glCanvas.style.display = 'block';
            try {
              ctx = overlayCanvas.getContext('2d', { alpha: true });
            } catch {
              ctx = null;
            }
          }
        }
        resize();
        startLoop();
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleCbId = win.requestIdleCallback(run, { timeout: isMobileOrCoarse ? 500 : 450 });
      } else {
        idleTimerId = window.setTimeout(run, isMobileOrCoarse ? 120 : 250);
      }
    };

    scheduleBoot();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        resize();
        if (reducedMotion || isMobileOrCoarse) {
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
          if (isInView && !isMobileOrCoarse) {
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

    const onWindowResize = () => {
      resize();
      if (reducedMotion || isMobileOrCoarse) {
        drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now(), 0);
      }
    };

    glCanvas.addEventListener('webglcontextlost', onContextLost);
    window.addEventListener('resize', onWindowResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    motionQuery?.addEventListener?.('change', onMotionChange);

    return () => {
      disposed = true;
      if (idleCbId !== undefined) win.cancelIdleCallback?.(idleCbId);
      if (idleTimerId !== undefined) window.clearTimeout(idleTimerId);
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      glCanvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      motionQuery?.removeEventListener?.('change', onMotionChange);
      if (glState) {
        try {
          glState.gl.deleteProgram(glState.program);
          glState.gl.deleteShader(glState.vShader);
          glState.gl.deleteShader(glState.fShader);
        } catch {
          // Ignore cleanup errors on lost contexts
        }
      }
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
        ref={glCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
      <canvas
        ref={overlayCanvasRef}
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
