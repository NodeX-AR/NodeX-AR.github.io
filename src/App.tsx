import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import Lenis from 'lenis';
import SearchPortalIntro from './components/SearchPortalIntro';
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

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.45,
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

  const scrollToY = useCallback((y: number, duration = 0.72) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(y, { duration });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  const isRevealed = portalRevealing || !showIntro;

  return (
    <div id="top" className="min-h-screen bg-[#0B0C0F] text-[#F4F4F6]">
      {showIntro ? (
        <SearchPortalIntro
          onZoomStart={handleZoomStart}
          onComplete={handleIntroComplete}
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
