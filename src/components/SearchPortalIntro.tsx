import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Plus } from 'lucide-react';

type IntroStage =
  | 'g-reveal'
  | 'oogle-reveal'
  | 'bar-reveal'
  | 'pre-type'
  | 'typing'
  | 'tilt-pan'
  | 'cursor-move'
  | 'click'
  | 'zoom-portal';

interface SearchPortalIntroProps {
  onComplete: () => void;
  onZoomStart?: () => void;
}

const TARGET_QUERY = 'Aswanth R';

// Smooth ease-in-out curves (zero linear anywhere)
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const EASE_SILK: [number, number, number, number] = [0.45, 0, 0.55, 1];
const EASE_PORTAL_DIVE: [number, number, number, number] = [0.72, 0, 0.28, 1];

// Isolated typing component so per-letter state updates never re-render the 3D camera rig
const TypedQueryText = memo(function TypedQueryText({
  active,
  showCaret,
}: {
  active: boolean;
  showCaret: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) {
      setCount(0);
      return;
    }

    const timers: number[] = [];
    const charStepMs = 120;
    for (let i = 1; i <= TARGET_QUERY.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setCount(i);
        }, 50 + i * charStepMs)
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [active]);

  const text = TARGET_QUERY.slice(0, count);

  return (
    <div className="flex flex-1 items-center overflow-hidden text-[16px] sm:text-[17px] font-normal text-[#E8EAED]">
      <span className="whitespace-pre tracking-[-0.005em]">{text}</span>
      {showCaret ? (
        <motion.span
          className="ml-[2px] inline-block h-[19px] w-[1.5px] bg-[#E8EAED]"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: EASE_SILK }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
});


// ───────────────────────────────────────────────────────────────
// Google logo build: a big dot cycles blue → green → yellow → red, bursts into
// four thick strokes that swirl off screen and whip back in, then the letters
// squash-and-stretch into place (G wobbles, the o's and g drop and bounce,
// the l grows up, the e pops in).
// Driven by ONE requestAnimationFrame clock that writes straight to SVG
// attributes, so nothing re-renders while it plays.
// ───────────────────────────────────────────────────────────────
const WORDMARK_LETTERS = [
  { key: 'G',  color: '#4285F4', cx: 34,    cy: 35,   d: "M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91S16.32.47 35.29.47c10.24 0 17.97 3.87 23.6 8.9l-6.63 6.63c-3.87-3.61-8.98-6.05-16.97-6.05-12.77 0-23.27 10.41-23.27 23.35s10.5 23.35 23.27 23.35c8.48 0 13.31-3.4 16.38-6.47 2.52-2.52 4.11-6.13 4.7-11.17H35.29z" },
  { key: 'o1', color: '#EA4335', cx: 93.5,  cy: 47.2, d: "M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" },
  { key: 'o2', color: '#FBBC05', cx: 141.5, cy: 47.2, d: "M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" },
  { key: 'g',  color: '#4285F4', cx: 189.4, cy: 57,   d: "M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z" },
  { key: 'l',  color: '#34A853', cx: 220.2, cy: 35.5, d: "M225 3v65h-9.5V3h9.5z" },
  { key: 'e',  color: '#EA4335', cx: 250,   cy: 47.2, d: "M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z" },
] as const;

const LOGO_CENTER = { x: 136, y: 46 };
const DOT_RADIUS = 19;
const STROKE_WIDTH = 26;
const BURST_AT = 1.25;
const G_BLUE = '#4285F4';
const G_RED = '#EA4335';
const G_YELLOW = '#FBBC05';
const G_GREEN = '#34A853';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ioQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const outBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const hexToRgb = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mixToWhite = (hex: string, f: number) =>
  `rgb(${hexToRgb(hex).map((v) => Math.round(v + (255 - v) * f)).join(',')})`;

// One dot, four colours: each new colour grows out of the centre over the last
const DOT_STEPS = [
  { color: G_BLUE, at: 0.06, dur: 0.2, ease: outBack },
  { color: G_GREEN, at: 0.3, dur: 0.14, ease: outCubic },
  { color: G_YELLOW, at: 0.62, dur: 0.14, ease: outCubic },
  { color: G_RED, at: 0.94, dur: 0.14, ease: outCubic },
] as const;

// Four strokes: swirl out from the dot, then whip back in from off screen
const STROKE_DEFS = [
  { color: G_BLUE, outAngle: -100, inAngle: -79, inTail: 'C150 -60 142 0 128 26' },
  { color: G_RED, outAngle: 80, inAngle: 136, inTail: 'C20 150 40 56 92 54 L236 54' },
  { color: G_YELLOW, outAngle: 190, inAngle: 185, inTail: 'C20 -12 122 40 108 132' },
  { color: G_GREEN, outAngle: -20, inAngle: -15, inTail: 'C300 20 190 40 205 112' },
] as const;

// Letter squash & stretch (times in seconds, by = baseline the squash pivots on)
type LetterMotion =
  | { kind: 'pop'; s: number; A: number; f: number; lam: number; by: number; spin?: number }
  | { kind: 'grow'; s: number; A: number; f: number; lam: number; by: number }
  | { kind: 'drop'; s: number; drop: number; T: number; f: number; by: number };

const LETTER_MOTION: LetterMotion[] = [
  { kind: 'pop', s: 1.6, A: -0.45, f: 4.0, lam: 7.5, by: 69.4 }, // G
  { kind: 'drop', s: 1.63, drop: 46, T: 0.22, f: 3.2, by: 69.4 }, // o (red)
  { kind: 'drop', s: 1.67, drop: 78, T: 0.32, f: 3.0, by: 69.4 }, // o (yellow)
  { kind: 'drop', s: 1.64, drop: 92, T: 0.34, f: 3.2, by: 69.4 }, // g
  { kind: 'grow', s: 1.66, A: -0.65, f: 4.0, lam: 8, by: 68 }, // l
  { kind: 'pop', s: 1.69, A: -0.35, f: 3.6, lam: 8, by: 69.4, spin: -25 }, // e
];

function letterTransform(i: number, t: number): string | null {
  const P = LETTER_MOTION[i];
  const L = WORDMARK_LETTERS[i];
  const tau = t - P.s;
  if (tau < 0) return null;
  let sx = 1;
  let sy = 1;
  let dy = 0;
  let rot = 0;
  const env = outBack(clamp01(tau / 0.16));
  if (tau < 1.6) {
    if (P.kind === 'drop') {
      const w = 2 * Math.PI * P.f;
      if (tau < P.T) {
        const p = tau / P.T;
        dy = -P.drop * (1 - p * p);
        sx = 0.55 + 0.55 * Math.pow(p, 6);
        sy = 1 / sx;
      } else {
        const u = tau - P.T;
        const k = Math.exp(-8 * u);
        sx = 1 + 0.38 * k * Math.cos(w * u);
        sy = 1 / sx;
        dy = -7 * k * Math.abs(Math.sin(w * u));
      }
    } else {
      const w = 2 * Math.PI * P.f;
      const k = Math.exp(-P.lam * tau);
      sx = 1 + P.A * k * Math.cos(w * tau);
      sy = P.kind === 'grow' ? 1 : 1 / Math.pow(sx, 0.8);
      if (P.kind === 'pop' && P.spin) rot = P.spin * k * Math.cos(w * tau);
    }
  }
  return `translate(${L.cx} ${P.by + dy}) rotate(${rot}) scale(${sx * env} ${sy * env}) translate(${-L.cx} ${-P.by})`;
}

// Shows the slice [tail, head] of a path (0..1) as a round-capped stroke
function showSegment(el: SVGPathElement | null, tail: number, head: number) {
  if (!el) return;
  const len = head - tail;
  if (len <= 0.002 || tail >= 1) {
    el.setAttribute('opacity', '0');
    return;
  }
  el.setAttribute('opacity', '1');
  el.setAttribute('stroke-dasharray', `${len} 3`);
  el.setAttribute('stroke-dashoffset', String(-tail));
}

const GoogleDotsLogo = memo(function GoogleDotsLogo({ toWhite }: { toWhite: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const letterRefs = useRef<(SVGGElement | null)[]>([]);
  const letterPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const outRefs = useRef<(SVGPathElement | null)[]>([]);
  const inRefs = useRef<(SVGPathElement | null)[]>([]);
  const toWhiteRef = useRef(toWhite);
  toWhiteRef.current = toWhite;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    // Size the stroke paths to the viewport so they genuinely leave the screen
    const pxPerUnit = Math.max(0.2, svg.getBoundingClientRect().width / 272);
    const reach = (Math.hypot(window.innerWidth, window.innerHeight) / pxPerUnit) * 0.62 + 80;
    const polar = (deg: number, dist: number) => [
      LOGO_CENTER.x + Math.cos(deg) * dist,
      LOGO_CENTER.y + Math.sin(deg) * dist,
    ];
    const strokeLens = STROKE_DEFS.map((s, i) => {
      const a = (s.outAngle * Math.PI) / 180;
      const q = polar(a + 0.35, reach * 0.42);
      const e = polar(a + 0.75, reach);
      const far = polar((s.inAngle * Math.PI) / 180, reach);
      const outEl = outRefs.current[i];
      const inEl = inRefs.current[i];
      outEl?.setAttribute('d', `M${LOGO_CENTER.x} ${LOGO_CENTER.y} Q${q[0]} ${q[1]} ${e[0]} ${e[1]}`);
      inEl?.setAttribute('d', `M${far[0]} ${far[1]} ${s.inTail}`);
      const outTotal = Math.max(1, outEl?.getTotalLength() ?? 1);
      const inTotal = Math.max(1, inEl?.getTotalLength() ?? 1);
      return { out: 55 / outTotal, inn: 70 / inTotal };
    });

    const frame = (t: number, whiteP: number) => {
      // dot
      DOT_STEPS.forEach((d, i) => {
        const p = clamp01((t - d.at) / d.dur);
        dotRefs.current[i]?.setAttribute('r', String(t >= BURST_AT ? 0 : DOT_RADIUS * d.ease(p)));
      });

      // strokes
      STROKE_DEFS.forEach((_, i) => {
        const hOut = 1.15 * ioQuad(clamp01((t - BURST_AT) / 0.26));
        if (t < BURST_AT) outRefs.current[i]?.setAttribute('opacity', '0');
        else showSegment(outRefs.current[i], Math.max(0, hOut - Math.min(strokeLens[i].out, hOut)), hOut);

        const hIn = ioQuad(clamp01((t - 1.5) / 0.24));
        const lenIn = strokeLens[i].inn;
        const r = clamp01((t - 1.74) / 0.1);
        const tIn = hIn < 1 ? Math.max(0, hIn - lenIn) : 1 - lenIn + lenIn * r * r;
        if (t < 1.5) inRefs.current[i]?.setAttribute('opacity', '0');
        else showSegment(inRefs.current[i], tIn, hIn);
      });

      // letters
      WORDMARK_LETTERS.forEach((l, i) => {
        const g = letterRefs.current[i];
        const tr = letterTransform(i, t);
        if (!g) return;
        if (!tr) {
          g.setAttribute('opacity', '0');
          return;
        }
        g.setAttribute('opacity', '1');
        g.setAttribute('transform', tr);
        letterPathRefs.current[i]?.setAttribute('fill', mixToWhite(l.color, whiteP));
      });
    };

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let whiteStart: number | null = null;
    let raf = 0;
    const run = (now: number) => {
      const t = reduceMotion ? 10 : (now - t0) / 1000;
      if (toWhiteRef.current && whiteStart === null) whiteStart = t;
      const whiteP =
        whiteStart === null ? 0 : reduceMotion ? 1 : ioQuad(clamp01((t - whiteStart) / 0.6));
      frame(t, whiteP);
      if (!reduceMotion && (t < 2.6 || whiteP < 1) && t < 9) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 272 92"
      shapeRendering="geometricPrecision"
      className="h-full w-full"
      style={{ overflow: 'visible' }}
      role="img"
      aria-label="Google"
    >
      {DOT_STEPS.map((d, i) => (
        <circle
          key={d.color}
          ref={(el) => {
            dotRefs.current[i] = el;
          }}
          cx={LOGO_CENTER.x}
          cy={LOGO_CENTER.y}
          r={0}
          fill={d.color}
        />
      ))}

      {WORDMARK_LETTERS.map((l, i) => (
        <g
          key={l.key}
          opacity={0}
          ref={(el) => {
            letterRefs.current[i] = el;
          }}
        >
          <path
            d={l.d}
            fill={l.color}
            ref={(el) => {
              letterPathRefs.current[i] = el;
            }}
          />
        </g>
      ))}

      {STROKE_DEFS.map((s, i) => (
        <g
          key={s.color}
          fill="none"
          stroke={s.color}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            pathLength={1}
            opacity={0}
            ref={(el) => {
              outRefs.current[i] = el;
            }}
          />
          <path
            pathLength={1}
            opacity={0}
            ref={(el) => {
              inRefs.current[i] = el;
            }}
          />
        </g>
      ))}
    </svg>
  );
});

export default function SearchPortalIntro({
  onComplete,
  onZoomStart,
}: SearchPortalIntroProps) {
  const [stage, setStage] = useState<IntroStage>('g-reveal');
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [lensCenter, setLensCenter] = useState<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.72 : 900,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.52 : 420,
  });
  const searchIconRef = useRef<SVGSVGElement | null>(null);
  const completedRef = useRef(false);
  const tiltMeasuredRef = useRef(false);
  const followUpTimersRef = useRef<number[]>([]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    followUpTimersRef.current.forEach((id) => window.clearTimeout(id));
    followUpTimersRef.current = [];
    onZoomStart?.();
    onComplete();
  }, [onComplete, onZoomStart]);

  const measureSearchIcon = useCallback(() => {
    if (!searchIconRef.current) return null;
    const rect = searchIconRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const center = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      setLensCenter(center);
      return center;
    }
    return null;
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setStage('typing');
      const quickTimer = window.setTimeout(() => {
        finishIntro();
      }, 650);
      return () => window.clearTimeout(quickTimer);
    }

    const timers: number[] = [];

    // 1. Dot cycles colours (0ms -> 1250ms), bursts into four strokes that fly off screen
    //    and whip back (1250ms -> ~1800ms), then the letters squash-and-stretch in (~1600ms -> ~2500ms)
    // 2. Marks the burst moment (1250ms)
    timers.push(window.setTimeout(() => setStage('oogle-reveal'), 1250));

    // 3. Wordmark settles to white, dark search bar with Google-colour ring reveals (2700ms)
    timers.push(window.setTimeout(() => setStage('bar-reveal'), 2700));

    // 4. Camera eases toward the left of the bar before typing (3330ms)
    timers.push(window.setTimeout(() => setStage('pre-type'), 3330));

    // 5. Glide rightward across the query while typing (3890ms)
    timers.push(window.setTimeout(() => setStage('typing'), 3890));

    // 6. Camera pulls out slightly & tilts steeply (-36deg Y, +9deg X) into the plane (5190ms)
    timers.push(
      window.setTimeout(() => {
        tiltMeasuredRef.current = false;
        setStage('tilt-pan');
      }, 5190)
    );

    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      measureSearchIcon();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      followUpTimersRef.current.forEach((id) => window.clearTimeout(id));
      followUpTimersRef.current = [];
      window.removeEventListener('resize', handleResize);
    };
  }, [finishIntro, measureSearchIcon]);

  // Trigger cursor glide deterministically AFTER the 3D camera tilt settles so coordinates are 100% exact
  const handleCameraRigComplete = useCallback(() => {
    if (stage !== 'tilt-pan' || tiltMeasuredRef.current || completedRef.current) return;
    tiltMeasuredRef.current = true;

    window.requestAnimationFrame(() => {
      if (completedRef.current) return;
      measureSearchIcon();
      setStage('cursor-move');

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          measureSearchIcon();
          setStage('click');
        }, 880)
      );

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          measureSearchIcon();
          onZoomStart?.();
          setStage('zoom-portal');
        }, 1240)
      );

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          finishIntro();
        }, 2020)
      );
    });
  }, [finishIntro, measureSearchIcon, onZoomStart, stage]);

  const showBar =
    stage !== 'g-reveal' && stage !== 'oogle-reveal';
  const typingActive =
    stage === 'typing' ||
    stage === 'tilt-pan' ||
    stage === 'cursor-move' ||
    stage === 'click' ||
    stage === 'zoom-portal';
  const showCaret =
    stage === 'bar-reveal' || stage === 'pre-type' || stage === 'typing';
  const showCursor = stage === 'cursor-move' || stage === 'click';
  const isClicking = stage === 'click';
  const isZooming = stage === 'zoom-portal';
  const use3DPerspective =
    stage === 'tilt-pan' ||
    stage === 'cursor-move' ||
    stage === 'click' ||
    stage === 'zoom-portal';

  const cameraRig = useMemo(() => {
    const panScale = Math.min(1, viewportWidth / 1200);

    if (stage === 'g-reveal' || stage === 'oogle-reveal' || stage === 'bar-reveal') {
      return {
        scale: 1,
        x: 0,
        y: 0,
        rotateY: 0,
        rotateX: 0,
        rotateZ: 0,
        duration: 0.62,
        ease: EASE_IN_OUT,
      };
    }

    if (stage === 'pre-type') {
      return {
        scale: 1.18,
        x: 94 * panScale,
        y: -12,
        rotateY: 0,
        rotateX: 0,
        rotateZ: 0,
        duration: 0.54,
        ease: EASE_SILK,
      };
    }

    if (stage === 'typing') {
      return {
        scale: 1.22,
        x: -34 * panScale,
        y: -14,
        rotateY: 0,
        rotateX: 0,
        rotateZ: 0,
        duration: 1.3,
        ease: EASE_SILK,
      };
    }

    // Steep -36deg Y / +9deg X plane tilt making left recede and right search icon come close
    return {
      scale: 1.08,
      x: -138 * panScale,
      y: -6,
      rotateY: -36,
      rotateX: 9,
      rotateZ: 1.2,
      duration: 1.05,
      ease: EASE_IN_OUT,
    };
  }, [stage, viewportWidth]);

  const startCursorX = typeof window !== 'undefined' ? window.innerWidth * 0.34 : 420;
  const startCursorY = typeof window !== 'undefined' ? window.innerHeight * 0.72 : 560;

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden bg-[#202124] text-[#E8EAED] select-none"
      initial={{ opacity: 1 }}
      animate={{ opacity: isZooming ? 0 : 1 }}
      transition={{
        duration: isZooming ? 0.42 : 0.2,
        delay: isZooming ? 0.16 : 0,
        ease: EASE_IN_OUT,
      }}
      aria-label="Cinematic Google Search loading sequence"
    >
      {/* Subtle studio vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(66, 133, 244, 0.05) 0%, rgba(32, 33, 36, 0) 64%)',
        }}
        aria-hidden="true"
      />

      {/* Outer Portal Dive Wrapper (only applies perspective when 3D tilt starts so pre-tilt text/logo stay 100% vector crisp) */}
      <motion.div
        className="relative flex h-full w-full items-center justify-center px-4"
        style={{
          perspective: use3DPerspective ? '820px' : 'none',
          transformOrigin: `${lensCenter.x}px ${lensCenter.y}px`,
        }}
        animate={
          isZooming
            ? {
                scale: 6.5,
                opacity: 0,
              }
            : {
                scale: 1,
                opacity: 1,
              }
        }
        transition={{
          scale: { duration: 0.72, ease: EASE_PORTAL_DIVE },
          opacity: { duration: 0.42, delay: 0.08, ease: EASE_IN_OUT },
        }}
      >
        {/* Inner Cinema Camera Rig */}
        <motion.div
          className="relative flex w-full max-w-[660px] flex-col items-center"
          style={{
            transformStyle: use3DPerspective ? 'preserve-3d' : 'flat',
          }}
          animate={{
            scale: cameraRig.scale,
            x: cameraRig.x,
            y: cameraRig.y,
            rotateY: cameraRig.rotateY,
            rotateX: cameraRig.rotateX,
            rotateZ: cameraRig.rotateZ,
          }}
          transition={{
            duration: cameraRig.duration,
            ease: cameraRig.ease,
          }}
          onAnimationComplete={handleCameraRigComplete}
        >
          {/* 1. Google logo: dots spiral in, fly to their spots and bloom into letters */}
          <motion.div
            className="relative mb-6 flex items-center justify-center"
            initial={{ y: 38 }}
            animate={{ y: showBar ? 0 : 38 }}
            transition={{ duration: 0.62, ease: EASE_IN_OUT }}
          >
            <div className="relative h-[68px] w-[201px] sm:h-[86px] sm:w-[254px]">
              <GoogleDotsLogo toWhite={showBar} />
            </div>
          </motion.div>

          {/* 2. Latest Google Search Bar UI + Flowing Google-Color Edge Ring */}
          <motion.div
            className="relative w-full"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={
              showBar
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 18, scale: 0.96 }
            }
            transition={{ duration: 0.58, ease: EASE_IN_OUT }}
          >
            {/* Subtle outer edge glow */}
            <div
              className="pointer-events-none absolute -inset-[1.5px] rounded-full opacity-30 blur-[5px]"
              style={{
                background:
                  'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)',
              }}
              aria-hidden="true"
            />

            {/* 1.5px Flowing Google-Color Gradient Ring Border */}
            <div className="relative overflow-hidden rounded-full p-[1.5px] shadow-[0_14px_40px_rgba(0,0,0,0.5)]">
              <motion.div
                className="pointer-events-none absolute left-1/2 top-1/2 h-[860px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'conic-gradient(from 0deg, #4285F4 0deg, #EA4335 90deg, #FBBC05 180deg, #34A853 270deg, #4285F4 360deg)',
                }}
                animate={{ rotate: [0, 360] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: EASE_SILK,
                }}
                aria-hidden="true"
              />

              <div className="relative flex h-[52px] w-full items-center rounded-full bg-[#2C2D31] pl-4 pr-2">
                <span
                  className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#C4C7C5]"
                  aria-hidden="true"
                >
                  <Plus className="h-[19px] w-[19px]" strokeWidth={2} />
                </span>

                {/* Isolated Smooth Typing Component */}
                <TypedQueryText active={typingActive} showCaret={showCaret} />

                <div className="ml-2 flex items-center gap-1.5 shrink-0">
                  <span
                    className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-[#E8EAED]/85"
                    aria-hidden="true"
                  >
                    <Mic className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </span>

                  <span
                    className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-[#E8EAED]/85"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      shapeRendering="geometricPrecision"
                      className="h-[18px] w-[18px]"
                      fill="currentColor"
                    >
                      <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" />
                      <path d="M18.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M9.4 4.5 7.9 6.2H5.5A2.5 2.5 0 0 0 3 8.7v8.8A2.5 2.5 0 0 0 5.5 20h7.8v-1.8H5.5a.7.7 0 0 1-.7-.7V8.7c0-.39.31-.7.7-.7h3.2l1.5-1.7h3.6l1.5 1.7h3.2c.39 0 .7.31.7.7v3.6H21V8.7a2.5 2.5 0 0 0-2.5-2.5h-2.4l-1.5-1.7H9.4Z"
                      />
                    </svg>
                  </span>

                  {/* Far-Right Corner Search / AI Mode Pill Button */}
                  <motion.button
                    type="button"
                    onClick={finishIntro}
                    aria-label="Search Aswanth R in AI Mode"
                    className="relative flex h-[38px] shrink-0 items-center justify-center rounded-full p-[1.5px] text-[13px] font-medium text-[#E8EAED]"
                    animate={
                      isClicking
                        ? { scale: [1, 0.88, 1.06, 1] }
                        : stage === 'cursor-move'
                          ? { scale: 1.05 }
                          : { scale: 1 }
                    }
                    transition={{ duration: 0.3, ease: EASE_IN_OUT }}
                  >
                    <span
                      className="pointer-events-none absolute inset-0 rounded-full bg-white/14"
                      aria-hidden="true"
                    />
                    <motion.span
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        background:
                          'linear-gradient(125deg, #4285F4 0%, #EA4335 35%, #FBBC05 70%, #34A853 100%)',
                      }}
                      animate={{
                        opacity: stage === 'cursor-move' || isClicking ? 1 : 0,
                      }}
                      transition={{ duration: 0.28, ease: EASE_IN_OUT }}
                      aria-hidden="true"
                    />

                    <span className="relative z-10 flex h-full items-center gap-1.5 rounded-full bg-[#383A40] px-3.5 transition-colors duration-200 hover:bg-[#41444B]">
                      {/* Ref directly on the magnifying glass search icon so cursor & zoom target it dead-center */}
                      <svg
                        ref={searchIconRef}
                        viewBox="0 0 24 24"
                        shapeRendering="geometricPrecision"
                        className="h-[16px] w-[16px]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="10.5" cy="10.5" r="6" />
                        <path d="m15 15 4.5 4.5" />
                        <path
                          d="M17.5 3.5v3M16 5h3"
                          strokeWidth="1.8"
                          className="text-[#8AB4F8]"
                        />
                      </svg>
                      <span className="whitespace-nowrap">AI Mode</span>
                    </span>

                    {isClicking ? (
                      <motion.span
                        className="pointer-events-none absolute inset-0 z-20 rounded-full border-2 border-[#8AB4F8]"
                        initial={{ scale: 1, opacity: 0.9 }}
                        animate={{ scale: 2.1, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE_IN_OUT }}
                      />
                    ) : null}
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Classic Action Buttons Centered Below Search Bar */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <span className="rounded-[6px] bg-[#303134] px-4 py-2 text-[13.5px] font-normal text-[#E8EAED]">
                Google Search
              </span>
              <span className="rounded-[6px] bg-[#303134] px-4 py-2 text-[13.5px] font-normal text-[#E8EAED]">
                I&apos;m Feeling Lucky
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Smooth Vector-Crisp Optical Portal Ring Expanding From the Exact Magnifying Glass Lens */}
      {isZooming ? (
        <motion.div
          className="pointer-events-none fixed z-30 rounded-full"
          style={{
            left: lensCenter.x - 120,
            top: lensCenter.y - 120,
            width: 240,
            height: 240,
            background:
              'radial-gradient(circle, rgba(138,180,248,0) 42%, rgba(138,180,248,0.22) 64%, rgba(66,133,244,0) 74%)',
          }}
          initial={{ scale: 0.14, opacity: 0.95 }}
          animate={{ scale: 14, opacity: 0 }}
          transition={{ duration: 0.72, ease: EASE_PORTAL_DIVE }}
        />
      ) : null}

      {/* Animated Mouse Cursor Gliding Smoothly Straight Onto the Magnifying Glass Icon */}
      <AnimatePresence>
        {showCursor ? (
          <motion.div
            key="animated-pointer"
            className="pointer-events-none fixed left-0 top-0 z-40"
            initial={{
              x: startCursorX,
              y: startCursorY,
              opacity: 0,
              scale: 1,
              rotate: -10,
            }}
            animate={
              isClicking
                ? {
                    x: lensCenter.x - 4,
                    y: lensCenter.y - 3,
                    opacity: 1,
                    scale: [1, 0.82, 1],
                    rotate: 0,
                  }
                : {
                    x: lensCenter.x - 4,
                    y: lensCenter.y - 3,
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                  }
            }
            exit={{ opacity: 0, scale: 0.85 }}
            transition={
              isClicking
                ? { duration: 0.28, ease: EASE_IN_OUT }
                : {
                    x: { duration: 0.86, ease: EASE_SILK },
                    y: { duration: 0.86, ease: EASE_IN_OUT },
                    opacity: { duration: 0.22, ease: EASE_IN_OUT },
                    rotate: { duration: 0.86, ease: EASE_IN_OUT },
                  }
            }
          >
            <svg
              width="28"
              height="32"
              viewBox="0 0 28 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
            >
              <path
                d="M3.5 2.5L23.5 14.8L14.2 16.9L19.1 25.6L15.6 27.5L10.7 18.8L3.5 24.4V2.5Z"
                fill="#FFFFFF"
                stroke="#202124"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        ) : null}
      </AnimatePresence>

    </motion.div>
  );
}
