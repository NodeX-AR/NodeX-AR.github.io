import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Plus } from 'lucide-react';

type IntroStage =
  | 'logo-dots'
  | 'logo-g-morph'
  | 'logo-wordmark'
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

export default function SearchPortalIntro({
  onComplete,
  onZoomStart,
}: SearchPortalIntroProps) {
  const [stage, setStage] = useState<IntroStage>('logo-dots');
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

    // 1. Four Google-colored dots appear and turn in a circle around center (0..520ms)
    // 2. The turning colors morph seamlessly into the 4-color Google "G" at center (520..1240ms)
    timers.push(window.setTimeout(() => setStage('logo-g-morph'), 520));

    // 3. "G" slides left while "oogle" slides out from behind the G to the right (1240..1920ms)
    timers.push(window.setTimeout(() => setStage('logo-wordmark'), 1240));

    // 4. Latest dark search bar with Google-color edge ring reveals below (1920ms)
    timers.push(window.setTimeout(() => setStage('bar-reveal'), 1920));

    // 5. Camera eases smoothly toward left of the bar before typing (2500ms)
    timers.push(window.setTimeout(() => setStage('pre-type'), 2500));

    // 6. Continuous ease-in-out glide rightward across "Aswanth R" while typing (3040ms)
    timers.push(window.setTimeout(() => setStage('typing'), 3040));

    // 7. Camera pulls out slightly & tilts steeply (-36deg Y, +9deg X) into the plane (4340ms)
    timers.push(
      window.setTimeout(() => {
        tiltMeasuredRef.current = false;
        setStage('tilt-pan');
      }, 4340)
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
          setStage('zoom-portal');
        }, 1240)
      );

      // Trigger underlying portfolio reveal partway through the visible optical plunge
      followUpTimersRef.current.push(
        window.setTimeout(() => {
          onZoomStart?.();
        }, 1620)
      );

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          finishIntro();
        }, 2180)
      );
    });
  }, [finishIntro, measureSearchIcon, onZoomStart, stage]);

  const showWordmark = stage !== 'logo-dots' && stage !== 'logo-g-morph';
  const showBar =
    stage !== 'logo-dots' &&
    stage !== 'logo-g-morph' &&
    stage !== 'logo-wordmark';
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

    if (
      stage === 'logo-dots' ||
      stage === 'logo-g-morph' ||
      stage === 'logo-wordmark' ||
      stage === 'bar-reveal'
    ) {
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
      className="fixed inset-0 z-50 overflow-hidden bg-[#06070B] text-[#E8EAED] select-none"
      initial={{ opacity: 1 }}
      animate={{ opacity: isZooming ? 0 : 1 }}
      transition={{
        duration: isZooming ? 0.42 : 0.2,
        delay: isZooming ? 0.5 : 0,
        ease: EASE_IN_OUT,
      }}
      aria-label="Cinematic Google Search loading sequence"
    >
      {/* Pure dark studio radial ambience matching portfolio theme */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(66, 133, 244, 0.08) 0%, rgba(6, 7, 11, 0) 62%)',
        }}
        aria-hidden="true"
      />

      {/* Outer Portal Dive Wrapper — plunges deep directly into the magnifying glass lens */}
      <motion.div
        className="relative flex h-full w-full items-center justify-center px-4 will-change-transform"
        style={{
          perspective: use3DPerspective ? '820px' : 'none',
          perspectiveOrigin: `${lensCenter.x}px ${lensCenter.y}px`,
          transformOrigin: `${lensCenter.x}px ${lensCenter.y}px`,
        }}
        animate={
          isZooming
            ? {
                scale: [1, 2.4, 22],
                opacity: [1, 1, 0],
              }
            : {
                scale: 1,
                opacity: 1,
              }
        }
        transition={
          isZooming
            ? {
                scale: { duration: 0.9, times: [0, 0.38, 1], ease: EASE_PORTAL_DIVE },
                opacity: { duration: 0.9, times: [0, 0.52, 1], ease: EASE_IN_OUT },
              }
            : { duration: 0.3, ease: EASE_IN_OUT }
        }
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
          {/* 1. Kinetic Emerald Dot -> Curved 4-Arc Outer Burst -> Center Multi-Disc Cluster -> Google Wordmark */}
          <motion.div
            className="relative mb-7 flex items-center justify-center"
            initial={{ y: 42 }}
            animate={{ y: showBar ? 0 : 42 }}
            transition={{ duration: 0.62, ease: EASE_IN_OUT }}
          >
            <div
              className="relative flex h-[74px] w-[220px] items-center justify-center sm:h-[92px] sm:w-[272px]"
              aria-label="Google"
            >
              {/* Real Google Logo Animation: 4 Turning Dots -> 4-Color "G" -> "G" slides left + "oogle" slides out from behind */}
              <div className="relative h-full w-full">
                {/* 1. Centered 4 Dots Turning in a Circle Around Center -> Morphing Into 4-Color "G" */}
                <motion.div
                  className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2"
                  initial={{ x: 0, opacity: 1 }}
                  animate={
                    stage === 'logo-dots' || stage === 'logo-g-morph'
                      ? { x: 0, opacity: 1 }
                      : { x: '-102px', opacity: 0 }
                  }
                  transition={{
                    x: { duration: 0.62, ease: EASE_IN_OUT },
                    opacity: { duration: 0.24, delay: 0.14, ease: EASE_IN_OUT },
                  }}
                >
                  {/* Turning 4 Dots */}
                  <motion.div
                    className="relative h-[68px] w-[68px]"
                    initial={{ rotate: 0, scale: 0.7, opacity: 0 }}
                    animate={
                      stage === 'logo-dots'
                        ? { rotate: [0, 220], scale: [0.7, 1.05, 1], opacity: [0, 1, 1] }
                        : { rotate: 290, scale: 0.78, opacity: 0 }
                    }
                    transition={{ duration: 0.52, ease: EASE_IN_OUT }}
                  >
                    {[
                      { x: 0, y: -24, color: '#4285F4' },
                      { x: 24, y: 0, color: '#EA4335' },
                      { x: 0, y: 24, color: '#FBBC05' },
                      { x: -24, y: 0, color: '#34A853' },
                    ].map((dot) => (
                      <span
                        key={dot.color}
                        className="absolute left-1/2 top-1/2 h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          backgroundColor: dot.color,
                          transform: `translate(calc(-50% + ${dot.x}px), calc(-50% + ${dot.y}px))`,
                        }}
                      />
                    ))}
                  </motion.div>

                  {/* 4-Color Google "G" Forming From the Turning Dots */}
                  <motion.svg
                    viewBox="0 0 48 48"
                    className="absolute inset-0 h-[68px] w-[68px]"
                    initial={{ rotate: -140, scale: 0.55, opacity: 0 }}
                    animate={
                      stage === 'logo-g-morph'
                        ? { rotate: 0, scale: [0.55, 1.05, 1], opacity: 1 }
                        : stage === 'logo-dots'
                          ? { rotate: -140, scale: 0.55, opacity: 0 }
                          : { rotate: 0, scale: 1, opacity: 0 }
                    }
                    transition={{
                      rotate: { duration: 0.6, ease: EASE_IN_OUT },
                      scale: { duration: 0.6, ease: EASE_IN_OUT },
                      opacity: { duration: 0.28, ease: EASE_IN_OUT },
                    }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </motion.svg>
                </motion.div>

                {/* 2. Official 272x92 Wordmark: Blue G Slides Left While "oogle" Slides Out From Behind G */}
                <svg
                  viewBox="0 0 272 92"
                  shapeRendering="geometricPrecision"
                  className="h-full w-full overflow-visible"
                >
                  <defs>
                    <clipPath id="oogle-right-reveal">
                      <rect x="68" y="-10" width="215" height="112" />
                    </clipPath>
                  </defs>

                  {/* Wordmark Blue G Sliding Left From Center */}
                  <motion.path
                    fill="#4285F4"
                    d="M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91S16.32.47 35.29.47c10.24 0 17.97 3.87 23.6 8.9l-6.63 6.63c-3.87-3.61-8.98-6.05-16.97-6.05-12.77 0-23.27 10.41-23.27 23.35s10.5 23.35 23.27 23.35c8.48 0 13.31-3.4 16.38-6.47 2.52-2.52 4.11-6.13 4.7-11.17H35.29z"
                    initial={{ x: 102, opacity: 0 }}
                    animate={
                      showWordmark
                        ? { x: 0, opacity: 1 }
                        : { x: 102, opacity: 0 }
                    }
                    transition={{
                      x: { duration: 0.62, ease: EASE_IN_OUT },
                      opacity: { duration: 0.25, ease: EASE_IN_OUT },
                    }}
                  />

                  {/* "oogle" Masked Behind G, Sliding Smoothly Out to the Right */}
                  <g clipPath="url(#oogle-right-reveal)">
                    <motion.g
                      initial={{ x: -165, opacity: 0 }}
                      animate={
                        showWordmark
                          ? { x: 0, opacity: 1 }
                          : { x: -165, opacity: 0 }
                      }
                      transition={{
                        x: { duration: 0.64, delay: 0.04, ease: EASE_IN_OUT },
                        opacity: { duration: 0.22, delay: 0.06, ease: EASE_IN_OUT },
                      }}
                    >
                      <path
                        fill="#EA4335"
                        d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"
                      />
                      <path
                        fill="#4285F4"
                        d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z"
                      />
                      <path fill="#34A853" d="M225 3v65h-9.5V3h9.5z" />
                      <path
                        fill="#EA4335"
                        d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z"
                      />
                    </motion.g>
                  </g>
                </svg>
              </div>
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

              <div className="relative flex h-[52px] w-full items-center rounded-full bg-[#14161D] pl-4 pr-2">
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

                    <span className="relative z-10 flex h-full items-center gap-1.5 rounded-full bg-[#1E212B] px-3.5 transition-colors duration-200 hover:bg-[#272B38]">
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
              <span className="rounded-[6px] border border-white/10 bg-[#15171E] px-4 py-2 text-[13.5px] font-normal text-[#E8EAED]">
                Google Search
              </span>
              <span className="rounded-[6px] border border-white/10 bg-[#15171E] px-4 py-2 text-[13.5px] font-normal text-[#E8EAED]">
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
