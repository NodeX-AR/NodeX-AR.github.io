import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SCROLL_SPRING } from '../lib/motionConfig';
import { PROFILE } from '../data/portfolioData';
import {
  SIGNATURE_OUTLINE_D,
  SIGNATURE_PEN_STROKES,
  SIGNATURE_VIEWBOX,
  SIGNATURE_ASPECT,
} from '../data/signatureData';
import FluidPortraitOverlay from './FluidPortraitOverlay';
import HeroContourBackdrop from './HeroContourBackdrop';
import HeroTextFluidOverlay from './HeroTextFluidOverlay';
import { Magnetic } from './MagneticCursor';

const PHILOSOPHY_QUOTE =
  "Somewhere tonight, someone is staring at a red error at 2 a.m., convinced everyone else just gets it. They don't. Every engineer you admire has felt like a fraud, shipped something they were ashamed of, and broken production at least once. The difference was never talent. They stayed one more hour. So be patient with the beginner you still are \u2014 the bug breaking you tonight is the story you'll tell someone else one day, to keep them going.";

interface PenStrokeProps {
  d: string;
  start: number;
  end: number;
  /** mask thickness for this stroke (kept just over the ink width so crossings don't reveal early) */
  w?: number;
  drawProgress: MotionValue<number>;
  mode: 'mask' | 'tip';
}

/**
 * One pen stroke of the real signature. In `mask` mode it is a fat white stroke inside the
 * reveal mask (so the true outline only appears where the pen has been); in `tip` mode it is a
 * short bright dash riding the pen position.
 */
// A hand never moves at constant speed: each stroke eases out of the pen-down, runs quick in the
// middle and settles into the lift. Blended with linear so it never feels like it stalls.
const penEase = (t: number) => {
  const s = t * t * t * (t * (t * 6 - 15) + 10);
  return 0.62 * s + 0.38 * t;
};

function PenStroke({ d, start, end, w = 10, drawProgress, mode }: PenStrokeProps) {
  const offset = useTransform(drawProgress, [start, end], [1, 0], { ease: penEase });
  const tipOffset = useTransform(drawProgress, [start, end], [1, 0.03], { ease: penEase });
  // round caps would paint a dot at every not-yet-started stroke, so hide each until the pen arrives
  const maskOpacity = useTransform(drawProgress, [start, start + 0.0006], [0, 1]);
  const tipOpacity = useTransform(
    drawProgress,
    [start, start + 0.008, end - 0.004, end + 0.01],
    [0, 1, 1, 0]
  );

  if (mode === 'mask') {
    return (
      <motion.path
        d={d}
        stroke="#fff"
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        style={{ strokeDashoffset: offset, opacity: maskOpacity }}
      />
    );
  }

  return (
    <motion.path
      d={d}
      stroke="#FFFFFF"
      strokeWidth={4.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="0.03 1"
      style={{ strokeDashoffset: tipOffset, opacity: tipOpacity }}
    />
  );
}

interface AnimatedSignatureProps {
  drawProgress: MotionValue<number>;
  settleProgress: MotionValue<number>;
  prefersReducedMotion: boolean | null;
}

export function AnimatedSignatureSvg({
  drawProgress,
  settleProgress,
  prefersReducedMotion,
}: AnimatedSignatureProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  // Gradient sweep travelling across the signature alongside the pen
  const gradX1 = useTransform(drawProgress, [0, 1], [-110, 120]);
  const gradX2 = useTransform(drawProgress, [0, 1], [250, 600]);

  // Drawing: radiant moving gradient; once settled at the bottom: crisp white
  const gradientLayerOpacity = useTransform(settleProgress, [0, 0.85], [1, 0]);
  const whiteLayerOpacity = useTransform(settleProgress, [0.08, 0.95], [0, 1]);
  // Guarantees every hair-thin tail is fully inked when the pen lifts
  const fullReveal = useTransform(drawProgress, [0.965, 1], [0, 1]);

  if (prefersReducedMotion) {
    return (
      <svg
        viewBox={SIGNATURE_VIEWBOX}
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="Signature of Aswanth R"
      >
        <path d={SIGNATURE_OUTLINE_D} fill="#F4F4F6" fillRule="evenodd" />
      </svg>
    );
  }

  return (
    <svg
      viewBox={SIGNATURE_VIEWBOX}
      className="h-full w-full overflow-visible"
      fill="none"
      role="img"
      aria-label="Signature of Aswanth R"
    >
      <defs>
        <motion.linearGradient
          id={`${uid}-grad`}
          x1={gradX1}
          y1="10"
          x2={gradX2}
          y2="210"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="0.34" stopColor="#EA4335" />
          <stop offset="0.68" stopColor="#FBBC05" />
          <stop offset="100%" stopColor="#34A853" />
        </motion.linearGradient>

        <path id={`${uid}-ink`} d={SIGNATURE_OUTLINE_D} fillRule="evenodd" />

        {/*
          Every stroke owns only the ink nearest to its own pen line (its "cell"), and is revealed by its own
          pen mask. Where two strokes cross, a stroke can therefore never show a bit of the other one early.
        */}
        {SIGNATURE_PEN_STROKES.map((st, i) => (
          <clipPath key={`c-${i}`} id={`${uid}-c${i}`} clipPathUnits="userSpaceOnUse">
            <path d={st.cell} clipRule="evenodd" />
          </clipPath>
        ))}
        {SIGNATURE_PEN_STROKES.map((st, i) => (
          <mask key={`m-${i}`} id={`${uid}-m${i}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="512" height="260">
            <PenStroke d={st.d} start={st.start} end={st.end} w={st.w} drawProgress={drawProgress} mode="mask" />
          </mask>
        ))}
      </defs>

      {/* Drawing layer: real signature in the sweeping Google gradient + incandescent pen tip */}
      <motion.g style={{ opacity: gradientLayerOpacity }}>
        {SIGNATURE_PEN_STROKES.map((st, i) => (
          <g key={`g-${i}`} clipPath={`url(#${uid}-c${i})`}>
            <use href={`#${uid}-ink`} fill={`url(#${uid}-grad)`} mask={`url(#${uid}-m${i})`} />
          </g>
        ))}
        {/* hair-thin leftovers: the whole signature fades in as the pen lifts */}
        <motion.g style={{ opacity: fullReveal }}>
          <use href={`#${uid}-ink`} fill={`url(#${uid}-grad)`} />
        </motion.g>
        {SIGNATURE_PEN_STROKES.map((st, i) => (
          <PenStroke key={`t-${i}`} d={st.d} start={st.start} end={st.end} drawProgress={drawProgress} mode="tip" />
        ))}
      </motion.g>

      {/* Final pure white ink (fades in as the signature docks into its resting slot) */}
      <motion.g style={{ opacity: whiteLayerOpacity }}>
        {SIGNATURE_PEN_STROKES.map((st, i) => (
          <g key={`w-${i}`} clipPath={`url(#${uid}-c${i})`}>
            <use href={`#${uid}-ink`} fill="#F4F4F6" mask={`url(#${uid}-m${i})`} />
          </g>
        ))}
        <motion.g style={{ opacity: fullReveal }}>
          <use href={`#${uid}-ink`} fill="#F4F4F6" />
        </motion.g>
      </motion.g>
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

    const baseW = Math.min(480, Math.round(frameRect.width * 0.78));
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
  // 0.00..0.18 -> Animated celestial/contour backdrop opens smoothly around center canvas.
  // 0.18..0.58 -> Closing page stays 100% hidden while gradient signature draws stroke-by-stroke.
  // 0.58..0.80 -> Signature shrinks & glides down into resting slot under "— Faithfully / Aswanth R",
  //               morphing seamlessly from vibrant gradient to crisp white while full-bleed page reveals!
  // 0.80..1.00 -> Completed full-bleed Hero-mirror page holds cleanly interactive.
  // =========================================================================
  const { scrollYProgress: stageRaw } = useScroll({
    target: stageRef,
    offset: ['start end', 'end end'],
  });

  const stageSmooth = useSpring(stageRaw, SCROLL_SPRING);

  useMotionValueEvent(stageSmooth, 'change', (v) => {
    const nextInteractive = v >= 0.65;
    setIsCardInteractive((prev) =>
      prev !== nextInteractive ? nextInteractive : prev
    );
  });

  const drawProgress = useTransform(stageSmooth, [0.18, 0.58], [0, 1]);
  const settleProgress = useTransform(stageSmooth, [0.59, 0.79], [0, 1]);

  const sigOpacity = useTransform(stageSmooth, [0.08, 0.17], [0, 1]);
  const sigX = useTransform(stageSmooth, [0.6, 0.8], [0, sigTarget.dx]);
  const sigY = useTransform(stageSmooth, [0.6, 0.8], [0, sigTarget.dy]);
  const sigScale = useTransform(stageSmooth, [0.6, 0.8], [1, sigTarget.scale]);

  // Animated stage aura & nib spotlight active behind center signature while drawing
  const preludeBgOpacity = useTransform(
    stageSmooth,
    [0.06, 0.18, 0.59, 0.76],
    [0, 1, 1, 0]
  );
  const preludeRingRotate = useTransform(stageSmooth, [0.05, 0.8], [0, 68]);
  const preludeInnerRotate = useTransform(stageSmooth, [0.05, 0.8], [0, -95]);
  const nibHaloX = useTransform(drawProgress, [0, 1], [-160, 180]);
  const nibHaloOpacity = useTransform(
    stageSmooth,
    [0.16, 0.24, 0.56, 0.66],
    [0, 0.58, 0.58, 0]
  );

  // Page stays hidden until signature finishes drawing (0.60)
  const cardOpacity = useTransform(stageSmooth, [0.6, 0.8], [0, 1]);
  const quoteY = useTransform(stageSmooth, [0.6, 0.82], [16, 0]);

  const closingContent = (
    <div ref={cardRef} className="relative z-10 h-full w-full bg-[#050507]">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050507]"
        aria-hidden="true"
      >
        <HeroContourBackdrop cardRef={cardRef} />
      </div>

      {/* Dynamic WebGL Fluid Overlay painting Philosophy Quote in live Google spectrum */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-multiply">
        <HeroTextFluidOverlay textColRef={textColRef} cardRef={cardRef} />
      </div>

      {/* Full-Screen 50/50 Split Matching Page 1 Edge-to-Edge */}
      <div className="relative z-10 flex h-full w-full flex-col md:flex-row">
        {/* LEFT HALF (top on mobile): Philosophy Quote + Faithfully / Aswanth R / Pure White Sign */}
        <div
          ref={textColRef}
          className="relative z-10 flex w-full shrink-0 flex-col justify-center px-7 pt-7 pb-2 sm:px-12 sm:pt-10 md:h-full md:w-[50%] md:py-12 md:pl-14 lg:pl-24 md:pr-6"
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { y: quoteY }}
            className="max-w-[540px] will-change-transform"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
              <span>{PROFILE.handle}</span>
              <span className="text-zinc-600" aria-hidden="true">·</span>
              <Magnetic strength={0.2}>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="transition-colors hover:text-white"
                >
                  {PROFILE.email}
                </a>
              </Magnetic>
            </div>

            <blockquote className="mt-4 text-[14px] font-medium leading-[1.58] tracking-tight text-white sm:text-[16.5px] md:mt-5 md:text-[18px] lg:text-[20.5px] lg:leading-[1.64]">
              &ldquo;{PHILOSOPHY_QUOTE}&rdquo;
            </blockquote>

            <div className="mt-5 border-t border-white/10 pt-4 sm:mt-7 sm:pt-5">
              <p className="font-serif text-sm italic text-zinc-300 sm:text-base">
                — Faithfully
              </p>
              <p className="mt-0.5 text-base font-bold tracking-tight text-white sm:text-xl">
                {PROFILE.name}
              </p>

              {/* Target resting box where the animated signature lands cleanly in pure white */}
              <div
                ref={sigSlotRef}
                className="mt-1.5 h-[49px] w-[106px] sm:mt-2 sm:h-[63px] sm:w-[136px]"
              >
                {prefersReducedMotion ? (
                  <AnimatedSignatureSvg
                    drawProgress={drawProgress}
                    settleProgress={settleProgress}
                    prefersReducedMotion
                  />
                ) : null}
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT HALF (bottom on mobile): Full-bleed blended portrait with longer liquid splashes */}
        <div className="relative flex-1 min-h-0 w-full overflow-hidden md:h-full md:w-[50%] md:flex-none">
          <div className="absolute inset-0 flex items-start justify-center pt-1 md:block md:h-full md:w-full md:pt-0 [container-type:size]">
            {!imageError ? (
              <div
                ref={portraitBoxRef}
                className="hero-portrait-mask relative h-[min(100cqw,100cqh)] w-[min(100cqw,100cqh)] md:h-full md:w-full"
              >
                <img
                  src={PROFILE.portraitSrc}
                  alt={PROFILE.portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="block h-full w-full object-cover object-center grayscale contrast-[1.12] brightness-[0.96]"
                />

                <FluidPortraitOverlay
                  overlaySrc={PROFILE.portraitOverlaySrc}
                  containerRef={portraitBoxRef}
                  cardRef={cardRef}
                />

                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-[30%] bg-gradient-to-r from-[#050507] via-[#050507]/65 to-transparent md:block"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[14%] bg-gradient-to-b from-[#050507] via-[#050507]/45 to-transparent md:hidden"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[12%] bg-gradient-to-t from-[#050507] to-transparent"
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
          {/* Shared Full-Bleed Generative Topographic Contour Canvas */}
          <div
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#050507]"
            aria-hidden="true"
          >
            <HeroContourBackdrop cardRef={stickyFrameRef} />
          </div>

          {/* Animated Orbital Sweep & Nib Aurora Behind Center Signature Drawing Prelude */}
          <motion.div
            style={{ opacity: preludeBgOpacity }}
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            aria-hidden="true"
          >
            {/* Ambient Swirling Celestial Conic Sweep */}
            <motion.div
              style={{ rotate: preludeRingRotate }}
              className="absolute left-1/2 top-1/2 h-[min(86vw,640px)] w-[min(86vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]"
            >
              <div
                className="absolute inset-0 rounded-full opacity-35"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, rgba(66,133,244,0.18) 55deg, transparent 115deg, rgba(234,67,53,0.14) 200deg, transparent 270deg, rgba(52,168,83,0.16) 330deg, transparent 360deg)',
                  maskImage:
                    'radial-gradient(circle, transparent 67%, black 68%, black 70%, transparent 71%)',
                  WebkitMaskImage:
                    'radial-gradient(circle, transparent 67%, black 68%, black 70%, transparent 71%)',
                }}
              />
            </motion.div>

            <motion.div
              style={{ rotate: preludeInnerRotate }}
              className="absolute left-1/2 top-1/2 h-[min(60vw,440px)] w-[min(60vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.09]"
            />

            {/* Soft Nib Aurora Sweeping Along With the Gradient Pen Tip */}
            <motion.div
              style={{ x: nibHaloX, opacity: nibHaloOpacity }}
              className="absolute left-1/2 top-1/2 h-[360px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[96px]"
            >
              <div
                className="h-full w-full rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(66,133,244,0.3) 0%, rgba(234,67,53,0.2) 38%, rgba(251,188,5,0.14) 65%, transparent 82%)',
                }}
              />
            </motion.div>
          </motion.div>

          {/* Full-Bleed Closing Page — Hidden until signature finishes drawing */}
          <motion.div
            style={{ opacity: cardOpacity }}
            className={`flex h-full w-full items-stretch justify-center will-change-[opacity] ${
              isCardInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {closingContent}
          </motion.div>

          {/* Animated Scroll-Drawn Signature: sweeps radiant gradient + nib flare -> cools to pure white at bottom */}
          <motion.div
            style={{
              width: sigTarget.baseW,
              height: Math.round(sigTarget.baseW * SIGNATURE_ASPECT),
              opacity: sigOpacity,
              x: sigX,
              y: sigY,
              scale: sigScale,
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 will-change-transform"
          >
            <AnimatedSignatureSvg
              drawProgress={drawProgress}
              settleProgress={settleProgress}
              prefersReducedMotion={prefersReducedMotion}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
