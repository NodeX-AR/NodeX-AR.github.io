import { useEffect, useRef, useState } from 'react';
import {
  motion,
  type MotionValue,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SCROLL_SPRING } from '../lib/motionConfig';
import { ACHIEVEMENTS, type AchievementEntry } from '../data/portfolioData';

interface AchievementsTimelineSectionProps {
  scrollToY?: (y: number, duration?: number, onComplete?: () => void) => void;
}

interface ElevatorTimelineCardProps {
  entry: AchievementEntry;
  idx: number;
  progressFloat: MotionValue<number>;
  isActive: boolean;
  prefersReducedMotion: boolean | null;
}

function shapeOffset(delta: number): number {
  const abs = Math.abs(delta);
  if (abs <= 0.14) return delta * 0.1;
  const norm = Math.min(1.6, (abs - 0.14) / 0.86);
  const eased = Math.pow(norm, 1.05) * 0.986 + 0.014;
  return Math.sign(delta) * eased;
}

function ElevatorTimelineCard({
  entry,
  idx,
  progressFloat,
  isActive,
  prefersReducedMotion,
}: ElevatorTimelineCardProps) {
  const isLeft = idx % 2 === 0;

  const y = useTransform(progressFloat, (p) => {
    const d = shapeOffset(idx - p);
    return `${d * 38}vh`;
  });

  const opacity = useTransform(progressFloat, (p) => {
    const abs = Math.abs(idx - p);
    if (abs <= 0.18) return 1;
    if (abs >= 1.15) return 0;
    return Math.max(0, 1 - (abs - 0.18) / 0.97);
  });

  const scale = useTransform(progressFloat, (p) => {
    const abs = Math.min(1.2, Math.abs(idx - p));
    if (abs <= 0.15) return 1;
    return 1 - Math.min(0.14, (abs - 0.15) * 0.13);
  });

  const branchScaleX = useTransform(progressFloat, (p) => {
    const abs = Math.abs(idx - p);
    if (abs <= 0.25) return 1;
    if (abs >= 0.85) return 0;
    return 1 - (abs - 0.25) / 0.6;
  });

  return (
    <motion.div
      style={
        prefersReducedMotion
          ? undefined
          : { y, opacity, scale }
      }
      className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 will-change-transform ${
        isActive ? 'z-20' : 'z-10'
      }`}
    >
      <div className="relative grid grid-cols-1 items-center gap-4 pl-12 md:grid-cols-2 md:gap-16 md:pl-0">
        {/* Mobile Horizontal Laser Branch Arm */}
        <motion.div
          style={prefersReducedMotion ? undefined : { scaleX: branchScaleX }}
          className="google-gradient-bar pointer-events-none absolute top-[35px] left-5 z-10 h-[2px] w-7 origin-left will-change-transform md:hidden"
          aria-hidden="true"
        />

        {/* Desktop Horizontal Laser Branch Arm */}
        <motion.div
          style={prefersReducedMotion ? undefined : { scaleX: branchScaleX }}
          className={`google-gradient-bar pointer-events-none absolute top-1/2 z-10 hidden h-[2px] w-8 -translate-y-1/2 will-change-transform md:block ${
            isLeft ? 'right-1/2 origin-right' : 'left-1/2 origin-left'
          }`}
          aria-hidden="true"
        />

        {/* Opposite-Side Date Anchor (Desktop) */}
        <div
          className={`hidden md:flex md:flex-col ${
            isLeft
              ? 'md:order-2 md:items-start md:pl-4 md:text-left'
              : 'md:order-1 md:items-end md:pr-4 md:text-right'
          }`}
        >
          <span className="google-gradient-text font-mono text-sm font-bold tracking-wide tabular-nums lg:text-base">
            {entry.date}
          </span>
          <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            {entry.category}
          </span>
        </div>

        {/* Branching Milestone Card */}
        <motion.article
          whileHover={
            isActive && !prefersReducedMotion ? { y: -2 } : undefined
          }
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-auto group relative overflow-hidden rounded-2xl border bg-[#090B10] p-5 transition-colors duration-200 sm:p-6 ${
            isActive
              ? 'border-white/30 shadow-[0_24px_64px_-24px_rgba(66,133,244,0.34)]'
              : 'border-white/10'
          } ${isLeft ? 'md:order-1' : 'md:order-2'}`}
        >
          <span
            className={`google-gradient-bar pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-200 ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          />

          {/* Mobile Date Header */}
          <div className="mb-2 flex items-center justify-between gap-2 md:hidden">
            <span className="google-gradient-text font-mono text-xs font-bold tabular-nums">
              {entry.date}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              {entry.category}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
              {entry.title}
            </h3>
            <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-zinc-300">
              {entry.highlight}
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
            {entry.detail}
          </p>
        </motion.article>
      </div>
    </motion.div>
  );
}

export default function AchievementsTimelineSection({
  scrollToY,
}: AchievementsTimelineSectionProps) {
  const portalRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const snapLockUntilRef = useRef<number>(0);

  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number>(0);

  // =========================================================================
  // 1. EXTENDED RING HOLD (ROTATING SEGMENT RING -> CUT & UNCOIL STRING)
  // =========================================================================
  const { scrollYProgress: portalRaw } = useScroll({
    target: portalRef,
    offset: ['start end', 'end end'],
  });
  const portalSmooth = useSpring(portalRaw, SCROLL_SPRING);

  // The ring grows while it scrolls into place; every line endpoint below is derived from this.
  const ringScale = useTransform(portalSmooth, [0.0, 0.22, 0.9], [0.58, 1, 1]);

  // Incoming conduit: hangs from the Projects bridge (top of this section) and always ends exactly
  // on the ring's 12 o'clock edge (ring radius 163.8px at scale 1). It stays fully attached to the
  // line above while the page scrolls, then is absorbed into the ring once the stage is pinned
  // (the stage pins at portal progress ~0.357).
  const incomingBeamHeight = useMotionTemplate`calc(50% - min(31.94vw, 163.8px) * ${ringScale} + 1px)`;
  const incomingBeamRetract = useTransform(portalSmooth, [0.38, 0.47], [1, 0]);
  const incomingBeamOpacity = useTransform(portalSmooth, [0.0, 0.46, 0.475], [1, 1, 0]);
  const incomingTipTop = useTransform(portalSmooth, [0.0, 0.36], ['0%', '100%']);
  const incomingTipOpacity = useTransform(
    portalSmooth,
    [0.0, 0.04, 0.32, 0.37],
    [0, 1, 1, 0]
  );
  const topSparkOpacity = useTransform(
    portalSmooth,
    [0.34, 0.4, 0.46, 0.52],
    [0, 1, 1, 0]
  );

  const outerRingRotate = useTransform(portalSmooth, [0, 0.56], [-42, 32]);
  const ringOpacity = useTransform(
    portalSmooth,
    [0.0, 0.16, 0.88, 0.98],
    [0.24, 1, 0.95, 0]
  );
  const segArcOpacity = useTransform(
    portalSmooth,
    [0.04, 0.2, 0.48, 0.58],
    [0.2, 0.95, 0.95, 0]
  );
  const uncoilRingOpacity = useTransform(
    portalSmooth,
    [0.44, 0.54, 0.88, 0.96],
    [0, 1, 1, 0]
  );
  const uncoilOffset = useTransform(portalSmooth, [0.52, 0.9], [0, 100]);

  const titleOpacity = useTransform(
    portalSmooth,
    [0.05, 0.22, 0.64, 0.84],
    [0.12, 1, 1, 0]
  );
  const titleY = useTransform(portalSmooth, [0.64, 0.88], [0, -30]);

  const cutSparkOpacity = useTransform(
    portalSmooth,
    [0.48, 0.56, 0.92, 0.99],
    [0, 1, 1, 0]
  );
  const stringDropScaleY = useTransform(portalSmooth, [0.52, 0.94], [0, 1]);
  const stringBeadProgress = useTransform(
    portalSmooth,
    [0.52, 0.94],
    ['0%', '100%']
  );
  // The outgoing string is independent of the ring's fade-out so it stays attached to the
  // timeline spine below (it is never faded away before the next section takes over).
  const stringOpacity = useTransform(portalSmooth, [0.5, 0.54], [0, 1]);
  const stringBeadOpacity = useTransform(
    portalSmooth,
    [0.52, 0.56, 0.9, 0.95],
    [0, 1, 1, 0]
  );

  // =========================================================================
  // 2. CONTINUOUS CENTER-STAGE ELEVATOR TIMELINE (POP UP FROM DOWN -> CENTER -> UP)
  // =========================================================================
  const { scrollYProgress: trackRaw } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const trackSmooth = useSpring(trackRaw, SCROLL_SPRING);

  const progressFloat = useTransform(
    trackSmooth,
    [0, 0.94],
    [0, ACHIEVEMENTS.length - 1]
  );

  const lowerSpineScaleY = useTransform(trackSmooth, [0.91, 0.99], [0, 1]);
  const centerNodeOpacity = useTransform(
    trackSmooth,
    [0.0, 0.03, 0.94, 0.99],
    [0.8, 1, 1, 0]
  );

  // -------------------------------------------------------------------------
  // Magnetic snap: when scrolling pauses inside the card region, glide (ease-out) to the nearest
  // milestone so the timeline never rests half-way between two nodes.
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (prefersReducedMotion || !scrollToY) return;
    let idleTimer = 0;
    let safetyTimer = 0;
    let snapping = false;

    const finish = () => {
      snapping = false;
      window.clearTimeout(safetyTimer);
    };

    const settle = () => {
      const el = trackRef.current;
      if (!el || snapping) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const range = el.offsetHeight - window.innerHeight;
      if (range <= 0) return;
      const raw = (window.scrollY - top) / range;
      // Only snap within the card region (not in the portal above or the outgoing spine below).
      if (raw < -0.001 || raw > 0.945) return;

      const last = ACHIEVEMENTS.length - 1;
      const f = Math.min(last, Math.max(0, (raw / 0.94) * last));
      const target = top + (Math.round(f) / last) * 0.94 * range;
      const dist = Math.abs(target - window.scrollY);
      if (dist < 3) return;

      snapping = true;
      const duration = Math.min(1.15, 0.5 + dist / 1100);
      window.clearTimeout(safetyTimer);
      safetyTimer = window.setTimeout(finish, duration * 1000 + 400);
      scrollToY(target, duration, finish);
    };

    const onScroll = () => {
      if (snapping) return;
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(settle, 190);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idleTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReducedMotion, scrollToY]);

  useMotionValueEvent(progressFloat, 'change', (val) => {
    const clamped = Math.min(
      ACHIEVEMENTS.length - 1,
      Math.max(0, Math.round(val))
    );
    setActiveIdx((prev) => (prev !== clamped ? clamped : prev));
  });

  const minVisible = Math.max(0, activeIdx - 2);
  const maxVisible = Math.min(ACHIEVEMENTS.length - 1, activeIdx + 2);
  const visibleSlice = ACHIEVEMENTS.slice(minVisible, maxVisible + 1);

  return (
    <section
      id="achievements"
      className="relative overflow-x-clip bg-gradient-to-b from-[#050507] via-[#06070B] to-[#06070B]"
    >
      {/* =====================================================================
          1. EXTENDED DOUBLE-RING HOLD -> CUT & UNCOIL INTO TIMELINE STRING
         ===================================================================== */}
      {!prefersReducedMotion ? (
        <div ref={portalRef} className="relative h-[280svh]">
          <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-4 sm:px-6">
            {/* Incoming Vertical Conduit catching Projects bridge at 12 o'clock */}
            <motion.div
              style={{
                height: incomingBeamHeight,
                opacity: incomingBeamOpacity,
              }}
              className="pointer-events-none absolute top-0 left-1/2 z-10 w-[2px] -translate-x-1/2"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleY: incomingBeamRetract }}
                className="h-full w-full origin-bottom bg-[linear-gradient(180deg,#34A853,#FBBC05,#EA4335,#4285F4)] will-change-transform"
              />
              <motion.div
                style={{ top: incomingTipTop, opacity: incomingTipOpacity }}
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_4px_rgba(66,133,244,0.8)]"
              />
            </motion.div>

            {/* Circular Ring Assembly Centered in Stage */}
            <motion.div
              style={{ scale: ringScale, opacity: ringOpacity }}
              className="pointer-events-none relative flex items-center justify-center will-change-transform"
              aria-hidden="true"
            >
              {/* Top 12 o'clock ignition spark when Projects conduit hits the ring */}
              <motion.div
                style={{ opacity: topSparkOpacity }}
                className="absolute top-[9%] left-1/2 z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_20px_5px_rgba(66,133,244,0.85)]"
              />

              {/* Classic Outer Rotating Segmented Google Ring */}
              <motion.svg
                viewBox="0 0 420 420"
                style={{ rotate: outerRingRotate, opacity: segArcOpacity }}
                className="h-[min(78vw,400px)] w-[min(78vw,400px)]"
                fill="none"
              >
                <circle
                  cx="210"
                  cy="210"
                  r="196"
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="1"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="172"
                  stroke="url(#timeline-classic-grad)"
                  strokeWidth="2"
                  strokeDasharray="16 10 86 14"
                />
                <defs>
                  <linearGradient
                    id="timeline-classic-grad"
                    x1="38"
                    y1="38"
                    x2="382"
                    y2="382"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#4285F4" />
                    <stop offset="0.33" stopColor="#EA4335" />
                    <stop offset="0.66" stopColor="#FBBC05" />
                    <stop offset="1" stopColor="#34A853" />
                  </linearGradient>
                </defs>
              </motion.svg>

              {/* Continuous Solid Uncoiling Circle starting cleanly at 6 O'Clock */}
              <motion.svg
                viewBox="0 0 420 420"
                style={{ opacity: uncoilRingOpacity }}
                className="absolute inset-0 h-[min(78vw,400px)] w-[min(78vw,400px)]"
                fill="none"
              >
                <circle
                  cx="210"
                  cy="210"
                  r="196"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                <motion.circle
                  cx="210"
                  cy="210"
                  r="172"
                  pathLength={100}
                  strokeDasharray="100 100"
                  stroke="url(#timeline-uncoil-grad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  transform="rotate(90 210 210)"
                  style={{ strokeDashoffset: uncoilOffset }}
                />
                <defs>
                  <linearGradient
                    id="timeline-uncoil-grad"
                    x1="38"
                    y1="38"
                    x2="382"
                    y2="382"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#4285F4" />
                    <stop offset="0.33" stopColor="#EA4335" />
                    <stop offset="0.66" stopColor="#FBBC05" />
                    <stop offset="1" stopColor="#34A853" />
                  </linearGradient>
                </defs>
              </motion.svg>

              {/* Glowing Cut Anchor Spark at 6 o'clock */}
              <motion.div
                style={{ opacity: cutSparkOpacity }}
                className="absolute bottom-[9%] left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-white shadow-[0_0_20px_5px_rgba(66,133,244,0.85)]"
              />

            </motion.div>

            {/* Clean straight string dropping from the ring's 6 o'clock edge all the way to the bottom
                of this stage, where the timeline spine below picks it up with no gap. */}
            <motion.div
              style={{ opacity: stringOpacity }}
              className="pointer-events-none absolute top-[calc(50%+min(31.94vw,163.8px))] bottom-0 left-1/2 z-10 w-[2px] -translate-x-1/2"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleY: stringDropScaleY }}
                className="h-full w-full origin-top bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] will-change-transform"
              />
              <motion.div
                style={{ top: stringBeadProgress, opacity: stringBeadOpacity }}
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_4px_rgba(66,133,244,0.75)]"
              />
            </motion.div>

            {/* Centered Editorial Title Inside the Ring */}
            <motion.div
              style={{ opacity: titleOpacity, y: titleY }}
              className="pointer-events-none absolute z-10 px-4 text-center"
            >
              <h2
                className="text-[clamp(2.2rem,5.8vw,4.2rem)] font-black uppercase leading-[0.9] tracking-[-0.04em] text-white"
                style={{ textWrap: 'balance' }}
              >
                2026{' '}
                <span className="google-gradient-text block sm:inline">
                  Timeline
                </span>
              </h2>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1160px] px-4 pt-16 pb-8 text-center sm:px-6">
          <h2 className="text-4xl font-black uppercase tracking-tight text-white">
            2026 Timeline
          </h2>
        </div>
      )}

      {/* =====================================================================
          2. CONTINUOUS CENTER-STAGE ELEVATOR TIMELINE
         ===================================================================== */}
      {!prefersReducedMotion ? (
        <div ref={trackRef} className="relative h-[780svh]">
          <div className="sticky top-0 h-[100svh] overflow-hidden">
            <div className="relative mx-auto h-full max-w-[1160px] px-4 sm:px-6">
              {/* Full-Height Subtle Guide Line */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 left-5 w-px -translate-x-1/2 bg-white/10 md:left-1/2"
                aria-hidden="true"
              />

              {/* Upper Active Spine feeding straight into Center Node Dot */}
              <div
                className="pointer-events-none absolute top-0 left-5 h-1/2 w-[2px] -translate-x-1/2 bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] md:left-1/2"
                aria-hidden="true"
              />

              {/* Lower Outgoing Spine extending downward at end of Timeline into Contact Ring */}
              <motion.div
                style={{ scaleY: lowerSpineScaleY }}
                className="pointer-events-none absolute top-1/2 bottom-0 left-5 w-[2px] -translate-x-1/2 origin-top bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] will-change-transform md:left-1/2"
                aria-hidden="true"
              />

              {/* Center-Locked Active Milestone Node Dot */}
              <motion.div
                style={{ opacity: centerNodeOpacity }}
                className="pointer-events-none absolute top-1/2 left-5 z-30 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-[#06070B] shadow-[0_0_24px_rgba(66,133,244,0.72)] md:left-1/2"
                aria-hidden="true"
              >
                <motion.span
                  animate={{ scale: [1, 1.85, 1], opacity: [0.55, 0, 0.55] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-[#4285F4]/60"
                />
                <span className="google-gradient-bar relative h-2.5 w-2.5 rounded-full" />
              </motion.div>

              {/* ±2 Window of Smoothly Rising/Exiting Cards */}
              {visibleSlice.map((entry, localIdx) => {
                const realIdx = minVisible + localIdx;
                return (
                  <ElevatorTimelineCard
                    key={entry.id}
                    entry={entry}
                    idx={realIdx}
                    progressFloat={progressFloat}
                    isActive={realIdx === activeIdx}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1160px] space-y-6 px-4 py-12 sm:px-6">
          {ACHIEVEMENTS.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl border border-white/12 bg-[#090B10] p-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="google-gradient-text font-mono text-xs font-bold">
                  {entry.date}
                </span>
                <span className="font-mono text-[11px] text-zinc-400">
                  {entry.highlight}
                </span>
              </div>
              <h3 className="mt-1.5 text-lg font-bold text-white">
                {entry.title}
              </h3>
              <p className="mt-1 text-sm text-zinc-400">{entry.detail}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
