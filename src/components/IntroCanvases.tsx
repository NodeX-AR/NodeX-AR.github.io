import { useEffect, useRef, type RefObject } from 'react';

/*
 * Lightweight canvas effects for the search intro.
 *
 * Everything here is drawn with plain 2D canvas calls and moved with transforms or opacity,
 * so there are no CSS blur filters, masks or large repainting layers. Each effect runs one
 * requestAnimationFrame loop that stops when it is finished.
 */

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Smooth keyframes: eases between values at the given times.
function keyframes(u: number, times: number[], values: number[]) {
  if (u <= times[0]) return values[0];
  for (let i = 1; i < times.length; i++) {
    if (u <= times[i]) {
      const k = (u - times[i - 1]) / (times[i] - times[i - 1]);
      return lerp(values[i - 1], values[i], k * k * (3 - 2 * k));
    }
  }
  return values[values.length - 1];
}

/** Google "G" shapes in a 48x48 box. */
export const G_PATHS: ReadonlyArray<{ fill: string; d: string }> = [
  {
    fill: '#EA4335',
    d: 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z',
  },
  {
    fill: '#4285F4',
    d: 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z',
  },
  {
    fill: '#FBBC05',
    d: 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z',
  },
  {
    fill: '#34A853',
    d: 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z',
  },
];

// Timing of the logo canvas (seconds). The giant G pull-back, then the colour ring.
export const LOGO_ZOOM_SECONDS = 1.35;
export const LOGO_RING_START = 1.38;
export const LOGO_RING_SECONDS = 1.04;

const RAINBOW_STOPS: ReadonlyArray<[number, string]> = [
  [0, '#1FC15B'],
  [0.14, '#FFD000'],
  [0.28, '#FF8A2B'],
  [0.4, '#FF4A3D'],
  [0.55, '#F062C6'],
  [0.7, '#8F7BFF'],
  [0.85, '#3F8CFF'],
  [1, '#1FC15B'],
];

const RING_STOPS: ReadonlyArray<[number, string]> = [
  [0, '#EA4335'],
  [0.2, '#F062C6'],
  [0.45, '#4285F4'],
  [0.7, '#1FC15B'],
  [0.88, '#FBBC05'],
  [1, '#EA4335'],
];

const RING_DOTS: ReadonlyArray<{ angle: number; head: string; trail: [string, string] }> = [
  { angle: 0, head: '#34A853', trail: ['#22D3EE', '#5EEAD4'] },
  { angle: 82, head: '#4285F4', trail: ['#8B7BFF', '#B4A7FF'] },
  { angle: 172, head: '#EA4335', trail: ['#F472B6', '#F9A8D4'] },
  { angle: 262, head: '#FBBC05', trail: ['#FDE047', '#FEF08A'] },
];

function makeGradient(
  ctx: CanvasRenderingContext2D,
  angle: number,
  cx: number,
  cy: number,
  stops: ReadonlyArray<[number, string]>
): CanvasGradient {
  const anyCtx = ctx as CanvasRenderingContext2D & {
    createConicGradient?: (a: number, x: number, y: number) => CanvasGradient;
  };
  const g = anyCtx.createConicGradient
    ? anyCtx.createConicGradient(angle, cx, cy)
    : ctx.createLinearGradient(cx - 24, cy - 24, cx + 24, cy + 24);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

/* ------------------------------------------------------------------------------------------
 * Logo: a camera glides across a giant rainbow G (soft edges, horizontal smear), the view
 * pulls back until the G sits at its normal size, then the G opens into a colour ring with
 * orbiting dots. Drawn on one full-screen canvas around the logo anchor.
 * ---------------------------------------------------------------------------------------- */
export function LogoStageCanvas({
  anchorRef,
  running,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  running: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !running) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const paths = G_PATHS.map((g) => new Path2D(g.d));
    let raf = 0;
    let ax = innerWidth / 2;
    let ay = innerHeight / 2;
    const t0 = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const measure = () => {
      cv.width = Math.round(innerWidth * dpr);
      cv.height = Math.round(innerHeight * dpr);
      const el = anchorRef.current;
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) {
          ax = r.left + r.width / 2;
          ay = r.top + r.height / 2;
        }
      }
    };
    measure();
    const firstMeasure = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);

    const drawGiantG = (u: number, t: number) => {
      const e = easeInOutCubic(u);
      const zoom = Math.exp(Math.log(24) * (1 - e));
      const fx = keyframes(u, [0, 0.42, 1], [13, 33, 24]);
      const fy = keyframes(u, [0, 0.42, 1], [8, 23, 24]);
      const px = (68 / 48) * zoom; // screen pixels per G unit
      const blur = 24 * Math.pow(1 - smooth(0, 0.82, u), 1.2);
      const smear = 46 * Math.pow(Math.sin(Math.PI * clamp01(u * 1.1)), 2) * (1 - smooth(0.6, 0.9, u));
      const alpha = 1 - smooth(0.8, 1, u);

      ctx.setTransform(dpr * px, 0, 0, dpr * px, dpr * (ax - fx * px), dpr * (ay - fy * px));
      const grad = makeGradient(ctx, t * 4.6, 24, 24, RAINBOW_STOPS);
      ctx.fillStyle = grad;
      ctx.strokeStyle = grad;
      ctx.lineJoin = 'round';

      // Horizontal smear (the camera is moving), then the soft feathered body.
      for (let j = 4; j >= 1; j--) {
        ctx.save();
        ctx.translate(-(smear * j) / 4 / px, 0);
        ctx.globalAlpha = 0.1 * alpha;
        paths.forEach((p) => ctx.fill(p));
        ctx.restore();
      }
      if (blur > 0.4) {
        for (let k = 3; k >= 0; k--) {
          ctx.lineWidth = (blur * (k + 1)) / 2 / px;
          ctx.globalAlpha = 0.17 * alpha;
          paths.forEach((p) => ctx.stroke(p));
        }
      }
      ctx.globalAlpha = alpha;
      paths.forEach((p) => ctx.fill(p));
      ctx.globalAlpha = 1;
    };

    const drawRing = (u: number, t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const times = [0, 0.3, 0.55, 0.8, 1];
      const scale = keyframes(u, times, [0.4, 1.55, 1.55, 1.55, 0.6]);
      const rot = (keyframes(u, times, [-90, 40, 170, 290, 400]) * Math.PI) / 180;
      const alpha = keyframes(u, times, [0, 1, 1, 1, 0]);
      const outer = 34 * scale;
      const inner = outer * 0.37;
      if (alpha > 0.01) {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = makeGradient(ctx, rot, ax, ay, RING_STOPS);
        ctx.lineWidth = outer - inner;
        ctx.beginPath();
        ctx.arc(ax, ay, (outer + inner) / 2, 0, TAU);
        ctx.stroke();
      }

      const dTimes = [0, 0.22, 0.4, 0.82, 1];
      const orbit = (keyframes(u, dTimes, [0, 40, 120, 200, 250]) * Math.PI) / 180;
      const dAlpha = keyframes(u, dTimes, [0, 0, 1, 1, 0]);
      if (dAlpha > 0.01) {
        RING_DOTS.forEach((dot) => {
          [
            { color: dot.head, r: 4.6, back: 0 },
            { color: dot.trail[0], r: 3, back: 13 },
            { color: dot.trail[1], r: 2, back: 24 },
          ].forEach((p) => {
            const a = ((dot.angle - p.back) * Math.PI) / 180 + orbit;
            ctx.globalAlpha = dAlpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(ax + Math.sin(a) * 58, ay - Math.cos(a) * 58, p.r, 0, TAU);
            ctx.fill();
          });
        });
      }
      ctx.globalAlpha = 1;
      void t;
    };

    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (t < LOGO_ZOOM_SECONDS + 0.02) drawGiantG(clamp01(t / LOGO_ZOOM_SECONDS), t);
      else if (t >= LOGO_RING_START && t < LOGO_RING_START + LOGO_RING_SECONDS) {
        drawRing(clamp01((t - LOGO_RING_START) / LOGO_RING_SECONDS), t);
      }
      if (t < LOGO_RING_START + LOGO_RING_SECONDS + 0.05) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, cv.width, cv.height);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(firstMeasure);
      window.removeEventListener('resize', measure);
    };
  }, [anchorRef, running]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------------------------------
 * Rainbow glow that rises along the bottom edge. Drawn tiny (256x128) and stretched by CSS,
 * so the upscaling gives the soft blur for free.
 * ---------------------------------------------------------------------------------------- */
export function BottomGlowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const W = 256;
    const H = 128;
    cv.width = W;
    cv.height = H;
    const t0 = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const T = (now - t0) / 1000;
      const env = 0.7 * smooth(0, 0.4, T) * (1 - smooth(0.55, 1.55, T));
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      if (env > 0.003) {
        const shift = W * (0.2 - 1.5 * (T / 1.7));
        const g = ctx.createLinearGradient(shift, 0, shift + W * 2.6, 0);
        g.addColorStop(0, '#FF8A2B');
        g.addColorStop(0.16, '#FFD000');
        g.addColorStop(0.32, '#1FC15B');
        g.addColorStop(0.48, '#FF4A3D');
        g.addColorStop(0.64, '#B06CFF');
        g.addColorStop(0.8, '#3F8CFF');
        g.addColorStop(1, '#FF8A2B');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Keep colour only near the bottom edge, fading upwards.
        ctx.globalCompositeOperation = 'destination-in';
        ctx.save();
        ctx.translate(W / 2, H * 1.04);
        ctx.scale(W * 0.62, H * 0.9);
        const m = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        m.addColorStop(0, 'rgba(0,0,0,1)');
        m.addColorStop(0.35, 'rgba(0,0,0,0.6)');
        m.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = m;
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
      }
      cv.style.opacity = String(env);
      if (T < 1.7) raf = requestAnimationFrame(frame);
      else cv.style.opacity = '0';
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] w-full"
      style={{ opacity: 0 }}
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------------------------------
 * The search bar outline. It starts as a short blue streak that stretches into a line
 * (blue > green > yellow > orange), the left end curls up into the pill's cap, a second
 * streak grows along the top, then both arms wrap the whole pill and a soft comet keeps
 * travelling around the border.
 * ---------------------------------------------------------------------------------------- */
const PALETTE_STOPS: ReadonlyArray<[number, [number, number, number]]> = [
  [0, [66, 133, 244]],
  [0.2, [34, 193, 230]],
  [0.36, [52, 200, 100]],
  [0.5, [251, 188, 5]],
  [0.62, [255, 122, 46]],
  [0.76, [240, 98, 198]],
  [0.9, [143, 123, 255]],
  [1, [66, 133, 244]],
];
const PALETTE = (() => {
  const out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const c = i / 255;
    let k = 1;
    while (k < PALETTE_STOPS.length - 1 && PALETTE_STOPS[k][0] < c) k++;
    const [c0, a] = PALETTE_STOPS[k - 1];
    const [c1, b] = PALETTE_STOPS[k];
    const f = (c - c0) / (c1 - c0);
    for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.round(lerp(a[j], b[j], f));
  }
  return out;
})();
const paletteAt = (c: number) => {
  const w = c - Math.floor(c);
  return ((w * 255) | 0) * 3;
};

export function BarOutline({
  play,
  reduced,
  frozen = false,
}: {
  play: boolean;
  reduced: boolean;
  frozen?: boolean;
}) {
  const frozenRef = useRef(frozen);
  frozenRef.current = frozen;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const bg = bgRef.current;
    const parent = cv?.parentElement;
    const ctx = cv?.getContext('2d');
    if (!cv || !bg || !parent || !ctx) return;

    const M = 34; // room around the pill for the glow
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h0 = 0;
    const size = () => {
      w = parent.offsetWidth;
      h0 = parent.offsetHeight;
      cv.style.width = `${w + M * 2}px`;
      cv.style.height = `${h0 + M * 2}px`;
      cv.style.left = `${-M}px`;
      cv.style.top = `${-M}px`;
      cv.width = Math.round((w + M * 2) * dpr);
      cv.height = Math.round((h0 + M * 2) * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(parent);

    let raf = 0;
    let started = 0;

    // Position along one arm of the pill outline, measured from the left cap.
    const armPoint = (side: number, d: number, h: number): [number, number] => {
      const cy = M + h0 / 2;
      const r = h / 2;
      if (r < 0.05) return [M + Math.min(d, w), cy];
      const qc = (Math.PI * r) / 2;
      const st = w - 2 * r;
      if (d <= qc) {
        const phi = d / r;
        return [M + r - r * Math.cos(phi), cy + side * r * Math.sin(phi)];
      }
      if (d <= qc + st) return [M + r + (d - qc), cy + side * r];
      const phi = Math.min((d - qc - st) / r, Math.PI / 2);
      return [M + w - r + r * Math.sin(phi), cy + side * r * Math.cos(phi)];
    };

    const drawArm = (
      side: number,
      dS: number,
      dE: number,
      h: number,
      Lh: number,
      alphaAt: (f: number, psi: number) => number,
      colorAt: (f: number, psi: number) => number,
      glow: number
    ) => {
      if (dE - dS < 0.5) return;
      // Sample finely on the round caps (so they are smooth curves, not polygons) and coarsely on the straights.
      const r = h / 2;
      const qc = (Math.PI * r) / 2;
      const st = w - 2 * r;
      const capStep = Math.max(1, r * 0.06);
      const span = dE - dS;
      let [px, py] = armPoint(side, dS, h);
      let dPrev = dS;
      while (dPrev < dE - 0.01) {
        const inCap = dPrev < qc - 0.01 || dPrev >= qc + st - 0.01;
        let d = dPrev + (inCap ? capStep : 10);
        if (dPrev < qc - 0.01 && d > qc) d = qc;
        else if (dPrev < qc + st - 0.01 && d > qc + st) d = qc + st;
        d = Math.min(d, dE);
        const [x, y] = armPoint(side, d, h);
        const dm = (dPrev + d) / 2;
        const fm = (dm - dS) / span;
        dPrev = d;
        const psi = 0.5 + (side * 0.5 * dm) / Lh;
        const a = alphaAt(fm, psi);
        if (a > 0.01) {
          const o = paletteAt(colorAt(fm, psi));
          const rgb = `${PALETTE[o]},${PALETTE[o + 1]},${PALETTE[o + 2]}`;
          const lw = 1.1 + 2.2 * a;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(x, y);
          if (glow > 0.01) {
            // Several thin layers build a smooth halo (two thick layers showed as stepped rings).
            ctx.globalCompositeOperation = 'lighter';
            for (let g = 0; g < 5; g++) {
              ctx.lineWidth = lw * (9 - g * 1.6);
              ctx.strokeStyle = `rgba(${rgb},${(a * 0.045 * glow).toFixed(3)})`;
              ctx.stroke();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          ctx.lineWidth = lw;
          ctx.strokeStyle = `rgba(${rgb},${Math.min(1, a).toFixed(3)})`;
          ctx.stroke();
        }
        px = x;
        py = y;
      }
    };

    const render = (T: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w + M * 2, h0 + M * 2);
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';

      const k = smooth(0.7, 1.4, T); // streak moves from "head bright" to "cap bright"
      const open = smooth(0.85, 1.4, T);
      const h = Math.max(0.8, h0 * open);
      const r = h / 2;
      const Lh = Math.PI * r + (w - 2 * r);
      const glow = smooth(0.1, 0.5, T);
      const m = smooth(2.3, 3.4, T); // blend into the closed, travelling comet
      const psiC = 0.5 + Math.max(0, T - 2.3) * 0.17;

      // The pill body fades up with the outline.
      bg.style.transform = `scaleY(${open})`;
      bg.style.opacity = String(smooth(0.9, 1.4, T));

      const idle = (psi: number) => {
        let dd = Math.abs(psi - (psiC - Math.floor(psiC)));
        dd = Math.min(dd, 1 - dd);
        return 0.3 + 0.7 * Math.exp(-Math.pow(dd / 0.11, 2));
      };

      // Bottom arm: the streak that appears first.
      const streakIn = smooth(0.12, 0.38, T);
      const bS = Lh * lerp(0.56, 0, smooth(0.25, 1.0, T));
      const bEFrac = lerp(0.63, 1, smooth(1.6, 3.0, T));
      const bE = Lh * bEFrac;
      drawArm(
        1,
        bS,
        bE,
        h,
        Lh,
        (f, psi) => {
          const head = Math.pow(f, 1.1) * Math.pow(1 - f, 0.35) * 2.1;
          const tail = Math.pow(1 - f, 0.8) * lerp(smooth(0, 0.14, f), 1, k);
          const taper = lerp(head, tail, k) * streakIn;
          return lerp(taper, idle(psi), m);
        },
        (f, psi) => lerp(0.04 + 0.6 * f, psi, k),
        glow
      );

      // Top arm: grows once the pill opens.
      const topIn = smooth(0.95, 1.3, T);
      if (topIn > 0.01) {
        const tFrac = 0.5 * smooth(1.0, 1.9, T) + 0.5 * smooth(1.7, 2.9, T);
        drawArm(
          -1,
          0,
          Lh * tFrac,
          h,
          Lh,
          (f, psi) => lerp(Math.pow(1 - f, 0.9) * topIn, idle(psi), m),
          (_f, psi) => psi,
          glow
        );
      }
    };

    if (reduced) {
      render(10);
    } else if (play) {
      started = performance.now();
      const frame = (now: number) => {
        // While the camera dives into the page the last frame is simply scaled up; don't redraw it.
        if (!frozenRef.current) render((now - started) / 1000);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    } else {
      bg.style.opacity = '0';
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [play, reduced]);

  return (
    <>
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 rounded-full bg-[#363840]"
        style={{ opacity: 0, transform: 'scaleY(0)', boxShadow: 'inset 0 0 0 1px rgba(77, 81, 86, 0.95)' }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute" aria-hidden="true" />
    </>
  );
}

/* ------------------------------------------------------------------------------------------
 * The pointer arrow. It follows a gentle curve with a slow, natural approach, then presses.
 * Driven by the Web Animations API, so the browser animates it on the compositor and it stays
 * smooth even while React or the camera is busy.
 * ---------------------------------------------------------------------------------------- */
function cubicBezierEase(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const dx = sampleX(t) - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(dx) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    return sampleY(clamp01(t));
  };
}

export function PointerArrow({
  from,
  to,
  moveMs,
  clicking,
  visible,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  moveMs: number;
  clicking: boolean;
  visible: boolean;
}) {
  const moverRef = useRef<HTMLDivElement | null>(null);
  const pressRef = useRef<HTMLDivElement | null>(null);

  // Travel: a shallow arc, quick start, long soft landing.
  useEffect(() => {
    const el = moverRef.current;
    if (!el) return;
    const ease = cubicBezierEase(0.3, 0, 0.12, 1);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    const bulge = Math.min(70, dist * 0.14);
    const nx = -dy / dist;
    const ny = dx / dist;
    const mx = (from.x + to.x) / 2 + nx * bulge;
    const my = (from.y + to.y) / 2 + ny * bulge;
    const N = 40;
    const frames: Keyframe[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = ease(u);
      const q = 1 - p;
      const x = q * q * from.x + 2 * q * p * mx + p * p * to.x;
      const y = q * q * from.y + 2 * q * p * my + p * p * to.y;
      frames.push({
        transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(-9 * (1 - p)).toFixed(2)}deg)`,
        opacity: Math.min(1, u / 0.16),
        offset: u,
      });
    }
    const anim = el.animate(frames, { duration: moveMs, easing: 'linear', fill: 'forwards' });
    return () => anim.cancel();
  }, [from.x, from.y, to.x, to.y, moveMs]);

  // Press and release.
  useEffect(() => {
    const el = pressRef.current;
    if (!el || !clicking) return;
    const anim = el.animate(
      [
        { transform: 'scale(1)', offset: 0 },
        { transform: 'scale(0.82)', offset: 0.38 },
        { transform: 'scale(1)', offset: 1 },
      ],
      { duration: 300, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }
    );
    return () => anim.cancel();
  }, [clicking]);

  // Fade away once the camera dives in.
  useEffect(() => {
    const el = moverRef.current;
    if (!el || visible) return;
    const anim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180,
      easing: 'ease-out',
      fill: 'forwards',
    });
    return () => anim.cancel();
  }, [visible]);

  return (
    <div
      ref={moverRef}
      className="pointer-events-none fixed left-0 top-0 z-40"
      style={{ opacity: 0, willChange: 'transform, opacity' }}
      aria-hidden="true"
    >
      <div ref={pressRef} style={{ transformOrigin: '4px 3px' }}>
        <svg
          width="28"
          height="32"
          viewBox="0 0 28 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))' }}
        >
          <path
            d="M3.5 2.5L23.5 14.8L14.2 16.9L19.1 25.6L15.6 27.5L10.7 18.8L3.5 24.4V2.5Z"
            fill="#FFFFFF"
            stroke="#202124"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
