import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { PROFILE } from '../data/portfolioData';
import FluidPortraitOverlay from './FluidPortraitOverlay';
import HeroContourBackdrop from './HeroContourBackdrop';
import HeroTextFluidOverlay from './HeroTextFluidOverlay';

const PHILOSOPHY_QUOTE =
  "Work of real consequence is never born of permission; it is forged in necessity. You take the mind's quiet turbulence, the discipline of the late hours, and the refusal to abandon an unfinished thought, and you shape it until it breathes. Algorithms are blind; machines are indifferent. Only the human drive to build\u2014that stubborn, luminous spark\u2014proves we were ever here.";

interface SignatureStroke {
  id: string;
  d: string;
  w: number;
  start: number;
  end: number;
}

const SIGNATURE_STROKES: readonly SignatureStroke[] = [
  {
    id: 'a-main',
    d: 'M 36 136 C 34 157, 52 158, 76 136 C 116 98, 152 52, 179 8 C 166 56, 151 116, 145 184',
    w: 7.2,
    start: 0.02,
    end: 0.2,
  },
  {
    id: 'a-loop',
    d: 'M 24 102 C 18 62, 46 43, 84 46 C 118 50, 142 78, 148 118 C 149 136, 147 150, 146 162',
    w: 6.4,
    start: 0.18,
    end: 0.33,
  },
  {
    id: 'wanth-body',
    d: 'M 166 160 C 168 146, 169 135, 171 134 C 173 134, 173 152, 176 153 C 179 153, 180 144, 183 144 C 185 144, 184 154, 188 155 C 195 155, 201 135, 204 132 C 205 134, 200 152, 206 154 C 216 155, 226 144, 236 126 C 246 108, 260 72, 272 38 C 260 64, 246 88, 241 106 C 236 122, 238 144, 252 154 C 262 160, 274 148, 283 122 C 291 96, 297 70, 302 46 C 295 78, 284 116, 275 142 C 284 126, 292 123, 296 129 C 299 136, 299 150, 306 158',
    w: 6.2,
    start: 0.31,
    end: 0.54,
  },
  {
    id: 't-crossbar',
    d: 'M 212 108 C 203 103, 201 97, 206 95 C 222 92, 248 94, 264 101',
    w: 6.2,
    start: 0.52,
    end: 0.6,
  },
  {
    id: 'mid-dot',
    d: 'M 331 154 L 332 155',
    w: 9.2,
    start: 0.59,
    end: 0.62,
  },
  {
    id: 'r-spine',
    d: 'M 386 67 C 381 96, 369 134, 356 172',
    w: 7.2,
    start: 0.61,
    end: 0.68,
  },
  {
    id: 'r-loop',
    d: 'M 371 113 C 346 88, 333 54, 346 28 C 360 10, 418 14, 446 38 C 468 58, 468 94, 432 124 C 412 138, 388 141, 374 140',
    w: 6.6,
    start: 0.67,
    end: 0.79,
  },
  {
    id: 'r-leg',
    d: 'M 374 140 C 389 141, 391 148, 392 162 C 394 176, 404 185, 426 187',
    w: 6.8,
    start: 0.78,
    end: 0.85,
  },
  {
    id: 'end-tick',
    d: 'M 453 169 L 451 185',
    w: 6.4,
    start: 0.84,
    end: 0.88,
  },
  {
    id: 'underline',
    d: 'M 8 214 C 124 191, 306 190, 458 207 L 408 201',
    w: 6.4,
    start: 0.87,
    end: 0.99,
  },
];

interface SignatureStrokeProps {
  stroke: SignatureStroke;
  progress: MotionValue<number>;
  prefersReducedMotion: boolean | null;
  variant: 'gradient' | 'fluid-ink';
}

function SignatureStrokePath({
  stroke,
  progress,
  prefersReducedMotion,
  variant,
}: SignatureStrokeProps) {
  const offset = useTransform(progress, [stroke.start, stroke.end], [1, 0]);
  const revealOpacity = useTransform(
    progress,
    [stroke.start, stroke.start + 0.008],
    [0, 1]
  );
  const haloOpacity = useTransform(
    progress,
    [stroke.start, stroke.start + 0.008],
    [0, 0.18]
  );
  const tipOffset = useTransform(
    progress,
    [stroke.start, stroke.end],
    [0.04, -0.96]
  );
  const tipOpacity = useTransform(
    progress,
    [
      stroke.start,
      stroke.start + 0.014,
      stroke.end - 0.014,
      stroke.end + 0.006,
    ],
    [0, 0.9, 0.9, 0]
  );

  if (variant === 'fluid-ink') {
    return (
      <path
        d={stroke.d}
        stroke="#FFFFFF"
        strokeWidth={stroke.w}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  return (
    <>
      {/* Subtle luminous ink halo under every gradient stroke */}
      <motion.path
        d={stroke.d}
        stroke="url(#sig-full-grad)"
        strokeWidth={stroke.w * 1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 2"
        style={
          prefersReducedMotion
            ? { strokeDashoffset: 0, opacity: 0.18 }
            : { strokeDashoffset: offset, opacity: haloOpacity }
        }
      />

      {/* Crisp primary Google-spectrum gradient ink stroke */}
      <motion.path
        d={stroke.d}
        stroke="url(#sig-full-grad)"
        strokeWidth={stroke.w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 2"
        style={
          prefersReducedMotion
            ? { strokeDashoffset: 0, opacity: 1 }
            : { strokeDashoffset: offset, opacity: revealOpacity }
        }
      />

      {/* Active writing nib glint riding the exact stroke tip while drawing */}
      {!prefersReducedMotion &&
      stroke.id !== 'mid-dot' &&
      stroke.id !== 'end-tick' ? (
        <motion.path
          d={stroke.d}
          stroke="#FFFFFF"
          strokeWidth={stroke.w * 0.95}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="0.04 2"
          style={{
            strokeDashoffset: tipOffset,
            opacity: tipOpacity,
          }}
        />
      ) : null}
    </>
  );
}

interface AnimatedSignatureProps {
  progress: MotionValue<number>;
  prefersReducedMotion: boolean | null;
  variant?: 'gradient' | 'fluid-ink';
}

function AnimatedSignatureSvg({
  progress,
  prefersReducedMotion,
  variant = 'gradient',
}: AnimatedSignatureProps) {
  return (
    <svg
      viewBox="0 0 472 220"
      className="h-full w-full overflow-visible"
      fill="none"
      aria-label="Signature of Aswanth R"
    >
      {variant === 'gradient' ? (
        <defs>
          <linearGradient
            id="sig-full-grad"
            x1="8"
            y1="90"
            x2="462"
            y2="145"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="0.34" stopColor="#EA4335" />
            <stop offset="0.68" stopColor="#FBBC05" />
            <stop offset="100%" stopColor="#34A853" />
          </linearGradient>
        </defs>
      ) : null}

      {SIGNATURE_STROKES.map((stroke) => (
        <SignatureStrokePath
          key={stroke.id}
          stroke={stroke}
          progress={progress}
          prefersReducedMotion={prefersReducedMotion}
          variant={variant}
        />
      ))}
    </svg>
  );
}

export default function ClosingProfileSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stickyFrameRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const textColRef = useRef<HTMLDivElement | null>(null);
  const portraitBoxRef = useRef<HTMLDivElement | null>(null);
  const sigSlotRef = useRef<HTMLDivElement | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);
  const [isCardInteractive, setIsCardInteractive] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px)').matches
      : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Exact pixel deltas connecting center-of-screen signature -> resting slot under "Aswanth R"
  const [sigTarget, setSigTarget] = useState({
    baseW: 440,
    dx: -240,
    dy: 130,
    scale: 0.3,
  });

  const measureGeometry = useCallback(() => {
    const frame = stickyFrameRef.current;
    const slot = sigSlotRef.current;
    if (!frame || !slot) return;

    const frameRect = frame.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    if (frameRect.width <= 0 || slotRect.width <= 0) return;

    const baseW = Math.min(460, Math.round(frameRect.width * 0.78));
    const frameCx = frameRect.left + frameRect.width / 2;
    const frameCy = frameRect.top + frameRect.height / 2;
    const slotCx = slotRect.left + slotRect.width / 2;
    const slotCy = slotRect.top + slotRect.height / 2;

    setSigTarget({
      baseW,
      dx: slotCx - frameCx,
      dy: slotCy - frameCy,
      scale: slotRect.width / baseW,
    });
  }, []);

  useLayoutEffect(() => {
    measureGeometry();
    const ro = new ResizeObserver(measureGeometry);
    if (stickyFrameRef.current) ro.observe(stickyFrameRef.current);
    if (sigSlotRef.current) ro.observe(sigSlotRef.current);
    window.addEventListener('resize', measureGeometry, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureGeometry);
    };
  }, [measureGeometry]);

  // =========================================================================
  // SCROLL CHOREOGRAPHY (h-[400svh], offset: ['start end', 'end end']):
  // 0.00..0.18 -> Closing frame slides into viewport; signature ink fades in ready center-screen.
  // 0.18..0.58 -> Closing page stays 100% hidden while signature draws itself stroke-by-stroke.
  // 0.58..0.80 -> Only AFTER drawing finishes: signature shrinks & glides down into its slot
  //               under "— Faithfully / Aswanth R" as the Hero-matched Card fades into view!
  // 0.80..1.00 -> Completed closing page holds cleanly interactive.
  // =========================================================================
  const { scrollYProgress: stageRaw } = useScroll({
    target: stageRef,
    offset: ['start end', 'end end'],
  });

  const stageSmooth = useSpring(stageRaw, {
    stiffness: 105,
    damping: 26,
    mass: 0.44,
  });

  useMotionValueEvent(stageSmooth, 'change', (v) => {
    const nextInteractive = v >= 0.65;
    setIsCardInteractive((prev) =>
      prev !== nextInteractive ? nextInteractive : prev
    );
  });

  const drawProgress = useTransform(stageSmooth, [0.18, 0.58], [0, 1]);

  // Flying gradient signature draws center-screen -> glides to slot -> cross-fades to fluid-ink signature
  const sigOpacity = useTransform(
    stageSmooth,
    [0.08, 0.17, 0.72, 0.82],
    [0, 1, 1, 0]
  );
  const settledSigOpacity = useTransform(stageSmooth, [0.72, 0.82], [0, 1]);
  const sigX = useTransform(stageSmooth, [0.6, 0.8], [0, sigTarget.dx]);
  const sigY = useTransform(stageSmooth, [0.6, 0.8], [0, sigTarget.dy]);
  const sigScale = useTransform(
    stageSmooth,
    [0.6, 0.8],
    [1, sigTarget.scale]
  );

  // Full-screen page stays hidden until signature finishes drawing (0.58..0.60)
  const cardOpacity = useTransform(stageSmooth, [0.6, 0.8], [0, 1]);

  const closingContent = (
    <div ref={cardRef} className="relative z-10 h-full w-full bg-[#050507]">
      {/* Exact same backdrop + generative contour engine as Page 1 */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050507]"
        aria-hidden="true"
      >
        <HeroContourBackdrop cardRef={cardRef} />
      </div>

      {/* Exact same WebGL fluid color swipe overlay over the entire text + signature column */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden mix-blend-multiply">
        <HeroTextFluidOverlay textColRef={textColRef} cardRef={cardRef} />
      </div>

      {/* Full-Screen 50/50 Split Matching Page 1 Edge-to-Edge */}
      <div className="relative z-10 flex h-full w-full flex-col md:flex-row">
        {/* LEFT HALF (top on mobile): Philosophy Quote + Faithfully / Aswanth R / Fluid-Reactive Sign */}
        <div
          ref={textColRef}
          className="relative z-20 flex w-full shrink-0 flex-col justify-center px-6 pt-6 pb-1 sm:px-10 sm:pt-8 sm:pb-2 md:h-full md:w-[50%] md:py-12 md:pl-14 lg:pl-24 md:pr-6"
        >
          <div className="max-w-[540px]">
            <p className="font-mono text-[11.5px] uppercase tracking-[0.2em] text-zinc-300 sm:text-xs">
              {PROFILE.handle} <span aria-hidden="true">·</span> {PROFILE.email}
            </p>

            <blockquote className="mt-3 text-[15px] font-medium leading-[1.52] tracking-tight text-white sm:text-[16.5px] sm:leading-[1.56] md:mt-5 md:text-[17px] md:leading-[1.58] lg:text-[20px] lg:leading-[1.6]">
              &ldquo;{PHILOSOPHY_QUOTE}&rdquo;
            </blockquote>

            <div className="mt-3.5 border-t border-white/15 pt-3 sm:mt-6 sm:pt-5">
              <p className="font-serif text-[15px] italic text-zinc-200 sm:text-base">
                — Faithfully
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-white sm:text-xl">
                {PROFILE.name}
              </p>

              {/* Target resting box where the animated signature docks under the fluid swipe */}
              <div
                ref={sigSlotRef}
                className="mt-1 h-[36px] w-[78px] sm:h-[48px] sm:w-[104px] md:h-[58px] md:w-[124px]"
              >
                {prefersReducedMotion ? (
                  <AnimatedSignatureSvg
                    progress={drawProgress}
                    prefersReducedMotion
                    variant="fluid-ink"
                  />
                ) : (
                  <motion.div
                    style={{ opacity: settledSigOpacity }}
                    className="h-full w-full"
                  >
                    <AnimatedSignatureSvg
                      progress={drawProgress}
                      prefersReducedMotion={false}
                      variant="fluid-ink"
                    />
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT HALF (bottom on mobile): Full-bleed blended portrait matching Page 1 */}
        <div className="relative z-10 -mt-3 sm:-mt-4 md:mt-0 flex-1 min-h-0 w-full overflow-hidden md:h-full md:w-[50%] md:flex-none">
          <div className="absolute inset-0">
            {!imageError ? (
              <div
                ref={portraitBoxRef}
                className="closing-portrait-mask relative h-full w-full"
              >
                <img
                  src={PROFILE.portraitSrc}
                  alt={PROFILE.portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="block h-full w-full object-cover object-top md:object-center grayscale contrast-[1.12] brightness-[0.96]"
                />

                <FluidPortraitOverlay
                  overlaySrc={PROFILE.portraitOverlaySrc}
                  containerRef={portraitBoxRef}
                  cardRef={cardRef}
                  objectPosY={isDesktopViewport ? 0.5 : 0}
                />

                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-[30%] bg-gradient-to-r from-[#050507] via-[#050507]/65 to-transparent md:block"
                  aria-hidden="true"
                />
                <div
                  className="closing-top-blur-mask pointer-events-none absolute inset-x-0 top-0 z-20 h-[22%] backdrop-blur-lg md:hidden"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[26%] bg-gradient-to-b from-[#050507] via-[#050507]/65 to-transparent md:hidden"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[18%] bg-gradient-to-r from-[#050507] via-[#050507]/55 to-transparent md:hidden"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[18%] bg-gradient-to-l from-[#050507] via-[#050507]/55 to-transparent md:hidden"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[24%] bg-gradient-to-t from-[#050507] via-[#050507]/65 to-transparent"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#090A0D] text-zinc-500">
                <span className="font-mono text-sm">{PROFILE.handle}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (prefersReducedMotion) {
    return (
      <section
        id="dossier"
        className="relative flex h-[100svh] w-full items-stretch bg-[#050507]"
      >
        {closingContent}
      </section>
    );
  }

  return (
    <section id="dossier" className="relative overflow-x-clip bg-[#050507]">
      <div ref={stageRef} className="relative h-[400svh]">
        <div
          ref={stickyFrameRef}
          className="sticky top-0 flex h-[100svh] w-full items-stretch justify-center overflow-hidden"
        >
          {/* Full-Bleed Closing Page — Hidden until signature finishes drawing */}
          <motion.div
            style={{ opacity: cardOpacity }}
            className={`flex h-full w-full items-stretch justify-center will-change-[opacity] ${
              isCardInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {closingContent}
          </motion.div>

          {/* Animated Scroll-Drawn Signature: draws vibrant gradient center-screen -> glides & settles into fluid-reactive slot */}
          <motion.div
            style={{
              width: sigTarget.baseW,
              height: Math.round(sigTarget.baseW * (220 / 472)),
              opacity: sigOpacity,
              x: sigX,
              y: sigY,
              scale: sigScale,
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 will-change-transform"
          >
            <AnimatedSignatureSvg
              progress={drawProgress}
              prefersReducedMotion={prefersReducedMotion}
              variant="gradient"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
