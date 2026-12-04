import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import Lenis from 'lenis';
import SearchPortalIntro from './components/SearchPortalIntro';
import { EASE_OUT_QUART, SCROLL_SPRING } from './lib/motionConfig';
import HeroProjectsStage from './components/HeroProjectsStage';
// Below-the-fold sections load in a separate chunk so the intro isn't competing with them
const AchievementsTimelineSection = lazy(() => import('./components/AchievementsTimelineSection'));
const ContactSection = lazy(() => import('./components/ContactSection'));
const ClosingProfileSection = lazy(() => import('./components/ClosingProfileSection'));

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [portalRevealing, setPortalRevealing] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      return;
    }

    // Inertial (lerp) smoothing feels silkier than a fixed-duration curve and never "stops short".
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
    });

    lenisRef.current = lenis;

    if (showIntro) {
      lenis.stop();
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (showIntro) {
      document.body.style.overflow = 'hidden';
      lenisRef.current?.stop();
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showIntro]);

  const handleZoomStart = useCallback(() => {
    setPortalRevealing(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setPortalRevealing(true);
    setShowIntro(false);
  }, []);

  const scrollToY = useCallback(
    (y: number, duration = 0.9, onComplete?: () => void) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(y, {
          duration,
          easing: EASE_OUT_QUART,
          onComplete,
        });
      } else {
        window.scrollTo({ top: y, behavior: 'smooth' });
        onComplete?.();
      }
    },
    []
  );

  // Hairline page-progress bar in the Google spectrum (appears once the intro is done)
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, SCROLL_SPRING);

  const isRevealed = portalRevealing || !showIntro;

  return (
    <div id="top" className="min-h-screen bg-[#0B0C0F] text-[#F4F4F6]">
      {showIntro ? (
        <SearchPortalIntro
          onZoomStart={handleZoomStart}
          onComplete={handleIntroComplete}
        />
      ) : null}

      {!showIntro ? (
        <motion.div
          style={{ scaleX: progressScale }}
          className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-[linear-gradient(90deg,#4285F4,#EA4335,#FBBC05,#34A853)] opacity-80"
          aria-hidden="true"
        />
      ) : null}

      <motion.div
        animate={
          isRevealed
            ? { scale: 1, opacity: 1 }
            : { scale: 0.94, opacity: 0 }
        }
        transition={{
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <main>
          <HeroProjectsStage revealed={isRevealed} />

          <Suspense fallback={null}>
            <AchievementsTimelineSection scrollToY={scrollToY} />

            <ContactSection />

            <ClosingProfileSection />
          </Suspense>
        </main>
      </motion.div>
    </div>
  );
}
