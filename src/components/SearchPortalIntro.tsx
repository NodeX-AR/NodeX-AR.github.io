import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ImagePlus, Lightbulb, Mic, Paperclip, Plus } from 'lucide-react';
import { BarOutline, BottomGlowCanvas, G_PATHS, LogoStageCanvas, PointerArrow } from './IntroCanvases';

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

// Shared animation curves.
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const EASE_SILK: [number, number, number, number] = [0.45, 0, 0.55, 1];
const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_PORTAL_DIVE: [number, number, number, number] = [0.72, 0, 0.28, 1];

// Keep typing updates separate from the camera.
const TypedQueryText = memo(function TypedQueryText({
  active,
  showCaret,
  showPlaceholder,
}: {
  active: boolean;
  showCaret: boolean;
  showPlaceholder: boolean;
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
      {count === 0 && showPlaceholder ? (
        <motion.span
          className="ml-1.5 whitespace-nowrap text-[#9AA0A6]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE_IN_OUT }}
        >
          Ask Google
        </motion.span>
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
  const logoAnchorRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    // Animate the logo, search bar, and camera in sequence.
    timers.push(window.setTimeout(() => setStage('logo-g-morph'), 1380));

    timers.push(window.setTimeout(() => setStage('logo-wordmark'), 2300));

    timers.push(window.setTimeout(() => setStage('bar-reveal'), 3400));

    timers.push(window.setTimeout(() => setStage('pre-type'), 4640));

    timers.push(window.setTimeout(() => setStage('typing'), 5180));

    timers.push(
      window.setTimeout(() => {
        tiltMeasuredRef.current = false;
        setStage('tilt-pan');
      }, 6480)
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

  // Start the pointer phase. Called only once the button has stopped moving, so the aim is exact.
  const beginCursorPhase = useCallback(() => {
    if (tiltMeasuredRef.current || completedRef.current) return;
    tiltMeasuredRef.current = true;

    {
      measureSearchIcon();
      setStage('cursor-move');

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          setStage('click');
        }, 1060)
      );

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          setStage('zoom-portal');
        }, 1400)
      );

      // Reveal the portfolio during the zoom.
      followUpTimersRef.current.push(
        window.setTimeout(() => {
          onZoomStart?.();
        }, 1780)
      );

      followUpTimersRef.current.push(
        window.setTimeout(() => {
          finishIntro();
        }, 2340)
      );
    }
  }, [finishIntro, measureSearchIcon, onZoomStart]);

  // Wait for the camera tilt to really finish (the "animation complete" event fires too early,
  // because the previous camera move ends at the same instant). Watch the search icon until
  // it has stopped moving, then aim at it.
  useEffect(() => {
    if (stage !== 'tilt-pan') return;
    let raf = 0;
    let cancelled = false;
    const t0 = performance.now();
    let last: { x: number; y: number } | null = null;
    let stable = 0;
    const poll = (now: number) => {
      if (cancelled || completedRef.current) return;
      const el = searchIconRef.current;
      const elapsed = now - t0;
      if (el) {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        if (last && Math.abs(x - last.x) < 0.35 && Math.abs(y - last.y) < 0.35) stable += 1;
        else stable = 0;
        last = { x, y };
      }
      if ((elapsed >= 950 && stable >= 5) || elapsed > 2600) {
        beginCursorPhase();
        return;
      }
      raf = window.requestAnimationFrame(poll);
    };
    raf = window.requestAnimationFrame(poll);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [stage, beginCursorPhase]);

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

    // Tilt the camera toward the search icon.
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
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(66, 133, 244, 0.08) 0%, rgba(6, 7, 11, 0) 62%)',
        }}
        aria-hidden="true"
      />

      {/* Canvas layers: the logo zoom/ring, and the rainbow glow rising from the bottom. */}
      {!reducedMotion ? <LogoStageCanvas anchorRef={logoAnchorRef} running /> : null}
      {showBar && !reducedMotion ? <BottomGlowCanvas /> : null}

      <motion.div
        className="relative flex h-full w-full items-center justify-center px-4 will-change-transform"
        style={{
          perspective: use3DPerspective ? '820px' : 'none',
          // The vanishing point stays fixed. Moving it after the target was measured would shift the
          // tilted bar and make the pointer miss the button. Only the zoom pivot follows the button.
          perspectiveOrigin: '50% 50%',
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
        >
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
              <div className="relative h-full w-full">
                <motion.div
                  className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: stage === 'logo-dots' || stage === 'logo-g-morph' ? 1 : 0 }}
                  transition={{ opacity: { duration: 0.2, ease: EASE_IN_OUT } }}
                >
                  <div ref={logoAnchorRef} className="relative h-[68px] w-[68px]">
                    {/* Crisp Google-colour G once the pull-back lands (the canvas draws everything before it). */}
                    <motion.svg
                      viewBox="0 0 48 48"
                      className="absolute inset-0 h-[68px] w-[68px]"
                      initial={{ opacity: 0, scale: 1, rotate: 0 }}
                      animate={
                        stage === 'logo-dots'
                          ? { opacity: [0, 0, 1], scale: 1, rotate: 0 }
                          : { opacity: 0, scale: 0.55, rotate: 90 }
                      }
                      transition={
                        stage === 'logo-dots'
                          ? { duration: 1.35, times: [0, 0.8, 1], ease: EASE_IN_OUT }
                          : { duration: 0.32, ease: EASE_IN_OUT }
                      }
                    >
                      {G_PATHS.map((g) => (
                        <path key={g.fill + g.d.slice(0, 8)} fill={g.fill} d={g.d} />
                      ))}
                    </motion.svg>
                  </div>
                </motion.div>


                <svg
                  viewBox="0 0 272 92"
                  shapeRendering="geometricPrecision"
                  className="h-full w-full overflow-visible"
                >
                  <motion.path
                    fill="#4285F4"
                    d="M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91S16.32.47 35.29.47c10.24 0 17.97 3.87 23.6 8.9l-6.63 6.63c-3.87-3.61-8.98-6.05-16.97-6.05-12.77 0-23.27 10.41-23.27 23.35s10.5 23.35 23.27 23.35c8.48 0 13.31-3.4 16.38-6.47 2.52-2.52 4.11-6.13 4.7-11.17H35.29z"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: showWordmark ? 1 : 0 }}
                    transition={{ duration: 0.45, delay: 0.04, ease: EASE_IN_OUT }}
                  />
                  <motion.path
                    fill="#EA4335"
                    d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"
                    initial={{ opacity: 0, y: 5 }}
                    animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={{ duration: 0.5, delay: 0.140, ease: EASE_SOFT }}
                  />
                  <motion.path
                    fill="#FBBC05"
                    d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"
                    initial={{ opacity: 0, y: 5 }}
                    animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={{ duration: 0.5, delay: 0.205, ease: EASE_SOFT }}
                  />
                  <motion.path
                    fill="#4285F4"
                    d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z"
                    initial={{ opacity: 0, y: 5 }}
                    animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={{ duration: 0.5, delay: 0.270, ease: EASE_SOFT }}
                  />
                  <motion.path
                    fill="#34A853"
                    d="M225 3v65h-9.5V3h9.5z"
                    initial={{ opacity: 0, y: 5 }}
                    animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={{ duration: 0.5, delay: 0.335, ease: EASE_SOFT }}
                  />
                  <motion.path
                    fill="#EA4335"
                    d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z"
                    initial={{ opacity: 0, y: 5 }}
                    animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={{ duration: 0.5, delay: 0.400, ease: EASE_SOFT }}
                  />
                </svg>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="relative w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: showBar ? 1 : 0 }}
            transition={{ duration: 0.25, ease: EASE_IN_OUT }}
          >
            {/* The outline is drawn on a canvas: a streak that curls into the pill, then wraps it. */}
            <div className="relative">
              <BarOutline play={showBar} reduced={reducedMotion} frozen={use3DPerspective} />

              <div className="relative flex h-[52px] w-full items-center rounded-full pl-4 pr-2">
                <motion.div
                  className="flex h-full w-full items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: showBar ? 1 : 0 }}
                  transition={{ duration: 0.5, delay: 1.2, ease: EASE_IN_OUT }}
                >
                <span
                  className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#C4C7C5]"
                  aria-hidden="true"
                >
                  <Plus className="h-[19px] w-[19px]" strokeWidth={2} />
                </span>

                <TypedQueryText
                    active={typingActive}
                    showCaret={showCaret}
                    showPlaceholder={stage === 'bar-reveal' || stage === 'pre-type'}
                  />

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


                  <motion.button
                    type="button"
                    onClick={finishIntro}
                    aria-label="Search Aswanth R in AI Mode"
                    className="relative flex h-[38px] shrink-0 items-center justify-center rounded-full p-[1.5px] text-[13px] font-medium text-[#E8EAED]"
                    animate={
                      isClicking
                        ? { scale: [1, 0.94, 1.03, 1] }
                        : stage === 'cursor-move'
                          ? { scale: 1.05 }
                          : { scale: 1 }
                    }
                    transition={{ duration: 0.3, ease: EASE_IN_OUT }}
                  >
                    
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

                    <span className="relative z-10 flex h-full items-center gap-1.5 rounded-full bg-[#4E5059] px-4 transition-colors duration-200 hover:bg-[#5A5C65]">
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
                        <circle cx="10" cy="11" r="6" />
                        <path d="m14.6 15.6 5 5" />
                        <path
                          d="M18 1.8 19.1 4.5 21.8 5.6 19.1 6.7 18 9.4 16.9 6.7 14.2 5.6 16.9 4.5Z"
                          fill="currentColor"
                          stroke="none"
                        />
                      </svg>
                      <span className="whitespace-nowrap">AI Mode</span>
                    </span>

                    {isClicking ? (
                      <motion.span
                        className="pointer-events-none absolute inset-0 z-20 rounded-full border-2 border-[#8AB4F8]"
                        initial={{ scale: 1, opacity: 0.8 }}
                        animate={{ scale: 1.9, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE_SOFT }}
                      />
                    ) : null}
                  </motion.button>
                </div>
                </motion.div>
              </div>
            </div>

            <motion.div
              className="mt-6 flex flex-wrap items-center justify-center gap-3"
              initial={{ opacity: 0, y: 8 }}
              animate={showBar ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.5, delay: 1.5, ease: EASE_IN_OUT }}
            >
              {[
                { label: 'Create images', icon: <ImagePlus className="h-[17px] w-[17px]" strokeWidth={1.8} /> },
                { label: 'Ask about files', icon: <Paperclip className="h-[17px] w-[17px]" strokeWidth={1.8} /> },
                { label: 'Brainstorm', icon: <Lightbulb className="h-[17px] w-[17px]" strokeWidth={1.8} /> },
                { label: "I'm Feeling Lucky", icon: null },
              ].map((chip) => (
                <span
                  key={chip.label}
                  className="flex h-[40px] items-center gap-2 rounded-full bg-[#2C2E35] px-4 text-[13.5px] font-normal text-[#E8EAED]"
                >
                  {chip.icon}
                  {chip.label}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>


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


      {showCursor || isZooming ? (
        <PointerArrow
          from={{ x: startCursorX, y: startCursorY }}
          to={{ x: lensCenter.x - 4, y: lensCenter.y - 3 }}
          moveMs={1000}
          clicking={isClicking}
          visible={showCursor}
        />
      ) : null}

    </motion.div>
  );
}
