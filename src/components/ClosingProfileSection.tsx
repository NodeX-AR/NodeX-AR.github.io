import { useCallback, useLayoutEffect, useRef, useState } from 'react';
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
  SIGNATURE_PEN_TIP,
  SIGNATURE_VIEWBOX,
  SIGNATURE_ASPECT,
  type PenStrokeData,
} from '../data/signatureData';
import FluidPortraitOverlay from './FluidPortraitOverlay';
import HeroContourBackdrop from './HeroContourBackdrop';
import HeroTextFluidOverlay from './HeroTextFluidOverlay';
import { Magnetic } from './MagneticCursor';

const PHILOSOPHY_QUOTE =
  "Work of real consequence is never born of permission; it is forged in necessity. You take the mind’s quiet turbulence, the discipline of the late hours, and the refusal to abandon an unfinished thought, and you shape it until it breathes. Algorithms are blind; machines are indifferent. Only the human drive to build—that stubborn, luminous spark—proves we were ever here.";

/** Draw one signature stroke as the reveal mask. */
function PenStroke({
  stroke,
  drawProgress,
}: {
  stroke: PenStrokeData;
  drawProgress: MotionValue<number>;
}) {
  const offset = useTransform(drawProgress, stroke.t, stroke.o);
  // Hide each stroke until the pen reaches it.
  const start = stroke.t[0];
  const maskOpacity = useTransform(drawProgress, [start, start + 0.0006], [0, 1]);

  return (
    <motion.path
      d={stroke.d}
      stroke="#fff"
      strokeWidth={stroke.w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      style={{ strokeDashoffset: offset, opacity: maskOpacity }}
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
  // Move the gradient with the pen.
  const gradX1 = useTransform(drawProgress, [0, 1], [-110, 120]);
  const gradX2 = useTransform(drawProgress, [0, 1], [250, 600]);

  // Change the signature to white when it settles.
  const gradientLayerOpacity = useTransform(settleProgress, [0, 0.85], [1, 0]);
  const whiteLayerOpacity = useTransform(settleProgress, [0.08, 0.95], [0, 1]);
  // Follow the pen path, including lifts.
  const nibX = useTransform(drawProgress, SIGNATURE_PEN_TIP.t, SIGNATURE_PEN_TIP.x);
  const nibY = useTransform(drawProgress, SIGNATURE_PEN_TIP.t, SIGNATURE_PEN_TIP.y);
  const nibDown = useTransform(drawProgress, SIGNATURE_PEN_TIP.t, SIGNATURE_PEN_TIP.o);
  const nibFade = useTransform(drawProgress, [0, 0.015, 0.975, 0.995], [0, 1, 1, 0]);
  const nibOpacity = useTransform([nibDown, nibFade], ([a, b]: number[]) => a * b);
  // Finish thin tails as the pen lifts.
  const fullReveal = useTransform(drawProgress, [0.98, 1], [0, 1]);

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
          id="sig-sweeping-grad"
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

        <mask
          id="sig-pen-mask"
          maskUnits="userSpaceOnUse"
          x="-20"
          y="-20"
          width="512"
          height="260"
        >
          {SIGNATURE_PEN_STROKES.map((st, i) => (
            <PenStroke key={`m-${i}`} stroke={st} drawProgress={drawProgress} />
          ))}
          <motion.rect
            x="-20"
            y="-20"
            width="512"
            height="260"
            fill="#fff"
            style={{ opacity: fullReveal }}
          />
        </mask>
      </defs>

      <motion.g style={{ opacity: gradientLayerOpacity }}>
        <path
          d={SIGNATURE_OUTLINE_D}
          fill="url(#sig-sweeping-grad)"
          fillRule="evenodd"
          mask="url(#sig-pen-mask)"
        />
        <motion.g style={{ x: nibX, y: nibY, opacity: nibOpacity }}>
          <circle r={9} fill="#FFFFFF" opacity={0.16} />
          <circle r={4.2} fill="#FFFFFF" opacity={0.35} />
          <circle r={2.1} fill="#FFFFFF" />
        </motion.g>
      </motion.g>

      <motion.g style={{ opacity: whiteLayerOpacity }}>
        <path
          d={SIGNATURE_OUTLINE_D}
          fill="#F4F4F6"
          fillRule="evenodd"
          mask="url(#sig-pen-mask)"
        />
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

  // Scroll draws, docks, then settles the signature.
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

  // Show the aura while the signature draws.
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

  // Keep the page hidden until drawing ends.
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

      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-multiply">
        <HeroTextFluidOverlay textColRef={textColRef} cardRef={cardRef} />
      </div>

      <div className="relative z-10 flex h-full w-full flex-col md:flex-row">
        <div
          ref={textColRef}
          className="relative z-10 flex w-full shrink-0 flex-col justify-center px-7 pt-[clamp(40px,10svh,92px)] pb-2 sm:px-12 md:h-full md:w-[50%] md:py-12 md:pl-14 lg:pl-24 md:pr-6"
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

        <div className="relative flex-1 min-h-0 w-full overflow-hidden md:h-full md:w-[50%] md:flex-none">
          <div className="absolute inset-0 flex items-center justify-center md:block md:h-full md:w-full [container-type:size]">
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
          <div
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#050507]"
            aria-hidden="true"
          >
            <HeroContourBackdrop cardRef={stickyFrameRef} />
          </div>

          <motion.div
            style={{ opacity: preludeBgOpacity }}
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            aria-hidden="true"
          >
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

          <motion.div
            style={{ opacity: cardOpacity }}
            className={`flex h-full w-full items-stretch justify-center will-change-[opacity] ${
              isCardInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {closingContent}
          </motion.div>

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
