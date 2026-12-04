import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES, CaseStudy, PROFILE } from '../data/portfolioData';
import FluidPortraitOverlay from './FluidPortraitOverlay';
import HeroContourBackdrop from './HeroContourBackdrop';
import HeroTextFluidOverlay from './HeroTextFluidOverlay';
import { Magnetic } from './MagneticCursor';

interface HeroProjectsStageProps {
  revealed: boolean;
}

const EASE_HERO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function ProjectArtwork({
  art,
  showCaption = false,
}: {
  art: CaseStudy['art'];
  showCaption?: boolean;
}) {
  switch (art) {
    case 'pytml':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#07090E] p-5">
          <div
            className="pointer-events-none absolute inset-0 opacity-24"
            style={{
              background:
                'radial-gradient(circle at 25% 25%, rgba(66,133,244,0.34), transparent 55%), radial-gradient(circle at 80% 78%, rgba(251,188,5,0.24), transparent 55%)',
            }}
          />
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 w-full max-w-[230px] rounded-xl border border-white/15 bg-black/80 p-2.5 sm:p-4 font-mono text-[9px] sm:text-[11px] leading-relaxed text-zinc-200 shadow-2xl"
          >
            <p className="google-gradient-text font-semibold">&lt;py1&gt;</p>
            <p className="pl-2 sm:pl-3 text-zinc-300">import pytml.game</p>
            <p className="pl-2 sm:pl-3 text-zinc-400">
              run_wasm(&quot;client&quot;)
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="ml-0.5 inline-block h-2.5 w-[1.5px] bg-[#4285F4] align-middle"
                aria-hidden="true"
              />
            </p>
            <p className="google-gradient-text font-semibold">&lt;/py1&gt;</p>
          </motion.div>
          {showCaption ? (
            <span className="absolute bottom-3.5 left-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              15 KB · Pyodide WASM
            </span>
          ) : null}
        </div>
      );

    case 'hazen':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#080A0F] p-5">
          <div
            className="pointer-events-none absolute inset-0 opacity-24"
            style={{
              background:
                'radial-gradient(circle at 75% 22%, rgba(234,67,53,0.32), transparent 55%), radial-gradient(circle at 25% 80%, rgba(66,133,244,0.26), transparent 55%)',
            }}
          />
          <svg
            viewBox="0 0 220 220"
            className="relative z-10 h-full w-full max-w-[185px]"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="28"
              y="44"
              width="164"
              height="132"
              rx="18"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.4"
            />
            <motion.circle
              cx="110"
              cy="110"
              r="36"
              stroke="url(#hazen-grad)"
              strokeWidth="2.2"
              strokeDasharray="18 10"
              style={{ transformOrigin: '110px 110px' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            />
            <motion.circle
              cx="110"
              cy="110"
              r="16"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '110px 110px' }}
            />
            <motion.circle
              cx="164"
              cy="68"
              r="4"
              fill="#FBBC05"
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <defs>
              <linearGradient id="hazen-grad" x1="74" y1="74" x2="146" y2="146" gradientUnits="userSpaceOnUse">
                <stop stopColor="#4285F4" />
                <stop offset="0.5" stopColor="#EA4335" />
                <stop offset="1" stopColor="#FBBC05" />
              </linearGradient>
            </defs>
          </svg>
          {showCaption ? (
            <span className="absolute bottom-3.5 left-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              Android · iOS · Desktop
            </span>
          ) : null}
        </div>
      );

    case 'biokyn':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#07090D] p-5">
          <div
            className="pointer-events-none absolute inset-0 opacity-24"
            style={{
              background:
                'radial-gradient(circle at 30% 70%, rgba(52,168,83,0.3), transparent 58%), radial-gradient(circle at 75% 25%, rgba(66,133,244,0.3), transparent 55%)',
            }}
          />
          <svg
            viewBox="0 0 220 220"
            className="relative z-10 h-full w-full max-w-[190px]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M22 154 C62 38, 122 178, 166 64 C180 28, 194 98, 204 82"
              stroke="url(#biokyn-grad)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <motion.path
              d="M24 134 C76 58, 134 156, 198 62"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.1"
              strokeDasharray="4 4"
              animate={{ strokeDashoffset: [0, -24] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            />
            <circle cx="96" cy="112" r="28" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <motion.circle
              cx="166"
              cy="64"
              r="4.5"
              fill="#34A853"
              animate={{ scale: [1, 1.32, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '166px 64px' }}
            />
            <circle cx="96" cy="112" r="3" fill="#FFFFFF" />
            <defs>
              <linearGradient id="biokyn-grad" x1="22" y1="64" x2="204" y2="154" gradientUnits="userSpaceOnUse">
                <stop stopColor="#4285F4" />
                <stop offset="0.5" stopColor="#FBBC05" />
                <stop offset="1" stopColor="#34A853" />
              </linearGradient>
            </defs>
          </svg>
          {showCaption ? (
            <span className="absolute bottom-3.5 left-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              VOPRF Zero-Knowledge
            </span>
          ) : null}
        </div>
      );

    case 'k-lang':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#080A0F] p-5">
          <div
            className="pointer-events-none absolute inset-0 opacity-24"
            style={{
              background:
                'radial-gradient(circle at 65% 30%, rgba(234,67,53,0.32), transparent 58%), radial-gradient(circle at 25% 75%, rgba(251,188,5,0.24), transparent 55%)',
            }}
          />
          <svg
            viewBox="0 0 220 220"
            className="relative z-10 h-full w-full max-w-[180px]"
            fill="none"
            aria-hidden="true"
          >
            <motion.polygon
              points="110,22 184,66 184,154 110,198 36,154 36,66"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.2"
              style={{ transformOrigin: '110px 110px' }}
              animate={{ rotate: [0, 60] }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            />
            <path
              d="M84 68V152M84 112L138 68M98 100L142 152"
              stroke="url(#k-grad)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="k-grad" x1="84" y1="68" x2="142" y2="152" gradientUnits="userSpaceOnUse">
                <stop stopColor="#EA4335" />
                <stop offset="0.55" stopColor="#FBBC05" />
                <stop offset="1" stopColor="#4285F4" />
              </linearGradient>
            </defs>
          </svg>
          {showCaption ? (
            <span className="absolute bottom-3.5 left-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              Rust Compiler Core
            </span>
          ) : null}
        </div>
      );

    case 'ar-extensions':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#07090E] p-5">
          <div
            className="pointer-events-none absolute inset-0 opacity-24"
            style={{
              background:
                'radial-gradient(circle at 50% 30%, rgba(66,133,244,0.3), transparent 58%), radial-gradient(circle at 50% 80%, rgba(52,168,83,0.24), transparent 55%)',
            }}
          />
          <div className="relative z-10 grid grid-cols-3 gap-2">
            {['.ar', '.raw', '.zip', '.bin', '.src', '.dat'].map((ext, i) => (
              <motion.div
                key={ext}
                animate={i === 0 ? { y: [0, -2.5, 0] } : undefined}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                className={`flex h-10 w-12 items-center justify-center rounded-lg border font-mono text-[11px] sm:h-11 sm:w-14 ${
                  i === 0
                    ? 'border-white/40 bg-white/10 font-bold text-white shadow-lg'
                    : 'border-white/10 bg-white/[0.02] text-zinc-500'
                }`}
              >
                {ext}
              </motion.div>
            ))}
          </div>
          {showCaption ? (
            <span className="absolute bottom-3.5 left-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              Universal Compression Spec
            </span>
          ) : null}
        </div>
      );
  }
}

interface ArcConfig {
  x: number;
  y: number;
  rotate: number;
  z: number;
}

interface LayoutMetrics {
  containerW: number;
  isDesktop: boolean;
  portraitW: number;
  portraitH: number;
  slotHeight: number;
  slotGap: number;
  artEndW: number;
  artEndH: number;
}

function ExpandedDetailsContent({
  work,
  idx,
}: {
  work: CaseStudy;
  idx: number;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-5 sm:p-6 lg:p-8">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          <span className="google-gradient-text font-mono font-semibold tabular-nums">
            0{idx + 1}.
          </span>
          <span aria-hidden="true">·</span>
          <span>{work.category}</span>
          <span aria-hidden="true">·</span>
          <span>{work.organization}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{work.year}</span>
        </div>

        <h3 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-[26px]">
          {work.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
          {work.summary}
        </p>

        <div className="mt-2.5 grid gap-2.5 border-t border-white/10 pt-2.5 sm:mt-3.5 sm:grid-cols-2 sm:gap-3 sm:pt-3">
          <div>
            <p className="font-mono text-[11px] text-zinc-500">Problem</p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-400 sm:mt-1 sm:line-clamp-3">
              {work.challenge}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] text-zinc-500">Execution</p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-400 sm:mt-1 sm:line-clamp-3">
              {work.outcome}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-3">
        <div className="space-y-1">
          <div className="flex flex-wrap gap-5">
            {work.metrics.map((m) => (
              <div key={m.label}>
                <p className="font-mono text-xs font-semibold tabular-nums text-white">
                  {m.value}
                </p>
                <p className="text-[11px] text-zinc-500">{m.label}</p>
              </div>
            ))}
          </div>
          <p className="font-mono text-[11px] text-zinc-500">
            {work.stack.join(' · ')}
          </p>
        </div>

        <Magnetic strength={0.28}>
          <a
            href={work.externalUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="group/link relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors duration-150 hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4]"
          >
            <span>{work.externalLabel}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              aria-hidden="true"
            />
            <span
              className="google-gradient-bar pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-0 transition-opacity duration-150 group-hover/link:opacity-100"
              aria-hidden="true"
            />
          </a>
        </Magnetic>
      </div>
    </div>
  );
}

interface MorphingProjectCardProps {
  work: CaseStudy;
  idx: number;
  cfg: ArcConfig;
  metrics: LayoutMetrics;
  slotTop: number;
  isUnfolded: boolean;
  isHovered: boolean;
  isAnyHovered: boolean;
  isHighlighted: boolean;
  onSelectInDeck: (idx: number) => void;
  onHoverIdx: (idx: number | null) => void;
}

function MorphingProjectCard({
  work,
  idx,
  cfg,
  metrics,
  slotTop,
  isUnfolded,
  isHovered,
  isAnyHovered,
  isHighlighted,
  onSelectInDeck,
  onHoverIdx,
}: MorphingProjectCardProps) {
  const {
    containerW,
    isDesktop,
    portraitW,
    portraitH,
    slotHeight,
    artEndW,
    artEndH,
  } = metrics;

  const activeLift = !isUnfolded && isHovered;
  const dimOther = !isUnfolded && isAnyHovered && !isHovered;

  const morphDelay = isUnfolded
    ? idx * 0.055
    : (CASE_STUDIES.length - 1 - idx) * 0.045;
  const morphTransition = {
    duration: 0.78,
    delay: morphDelay,
    ease: EASE_HERO,
  };

  return (
    <div
      id={`project-detail-${work.id}`}
      style={{ height: `${slotHeight}px` }}
      className="relative w-full"
    >
      <motion.div
        initial={false}
        animate={{
          width: isUnfolded ? containerW : portraitW,
          height: isUnfolded ? slotHeight : portraitH,
          x: isUnfolded ? -containerW / 2 : -portraitW / 2 + cfg.x,
          y: isUnfolded ? 0 : cfg.y - slotTop,
          rotate: isUnfolded ? 0 : cfg.rotate,
        }}
        transition={morphTransition}
        style={{
          left: '50%',
          top: 0,
          zIndex: activeLift ? 80 : isUnfolded ? 20 + idx : cfg.z,
        }}
        className="absolute will-change-transform"
      >
        <motion.article
          onClick={() => {
            if (!isUnfolded) {
              onSelectInDeck(idx);
            }
          }}
          onMouseEnter={() => {
            if (!isUnfolded) onHoverIdx(idx);
          }}
          onFocus={() => {
            if (!isUnfolded) onHoverIdx(idx);
          }}
          onBlur={() => {
            if (!isUnfolded) onHoverIdx(null);
          }}
          tabIndex={!isUnfolded ? 0 : -1}
          onKeyDown={(e) => {
            if (!isUnfolded && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onSelectInDeck(idx);
            }
          }}
          aria-label={!isUnfolded ? `Open ${work.title} details` : undefined}
          initial={false}
          animate={{
            y: activeLift ? -32 : 0,
            scale: activeLift ? 1.065 : 1,
            rotate: activeLift ? -cfg.rotate : 0,
            opacity: dimOther ? 0.54 : 1,
          }}
          transition={{
            duration: 0.24,
            ease: EASE_HERO,
          }}
          className={`relative h-full w-full overflow-hidden rounded-2xl border bg-[#0A0C12] text-left shadow-[0_26px_80px_rgba(0,0,0,0.85)] transition-colors duration-200 ${
            !isUnfolded ? 'cursor-pointer' : ''
          } ${
            activeLift || isHighlighted
              ? 'border-white/45 shadow-[0_30px_90px_rgba(66,133,244,0.24)]'
              : 'border-white/15 hover:border-white/25'
          }`}
        >
          <span
            className={`google-gradient-bar pointer-events-none absolute inset-x-0 top-0 z-30 h-[2.5px] transition-opacity duration-200 ${
              activeLift || isHighlighted ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          />

          <motion.div
            initial={false}
            animate={{
              width: isUnfolded ? artEndW : portraitW,
              height: isUnfolded ? artEndH : Math.round(portraitH * 0.68),
            }}
            transition={morphTransition}
            className={`absolute top-0 left-0 overflow-hidden ${
              isUnfolded && isDesktop
                ? 'border-r border-white/10'
                : isUnfolded
                  ? 'border-b border-white/10'
                  : ''
            }`}
          >
            <ProjectArtwork art={work.art} />
            <motion.span
              initial={false}
              animate={{ opacity: isUnfolded ? 1 : 0 }}
              transition={{ duration: 0.35, delay: isUnfolded ? morphDelay + 0.3 : 0 }}
              className="pointer-events-none absolute bottom-3.5 left-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400"
            >
              {work.metrics[0]?.value} · {work.metrics[0]?.label}
            </motion.span>
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0A0C12] to-transparent transition-opacity duration-200 ${
                !isUnfolded ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            />
          </motion.div>

          <motion.div
            initial={false}
            animate={{
              opacity: isUnfolded ? 0 : 1,
              y: isUnfolded ? 10 : 0,
            }}
            transition={{
              duration: 0.28,
              delay: isUnfolded ? morphDelay : morphDelay + 0.25,
              ease: EASE_HERO,
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-3 pt-1 pb-3 sm:px-5 sm:pb-5"
          >
            <h3 className="text-sm font-bold tracking-tight text-white sm:text-lg">
              {work.title}
            </h3>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-400 sm:mt-1 sm:text-xs sm:leading-relaxed">
              {work.shortDesc}
            </p>
          </motion.div>

          <motion.div
            initial={false}
            animate={{
              opacity: isUnfolded ? 1 : 0,
              x: isDesktop ? (isUnfolded ? 0 : 28) : 0,
              y: !isDesktop ? (isUnfolded ? 0 : 20) : 0,
            }}
            transition={{
              duration: 0.46,
              delay: isUnfolded ? morphDelay + 0.2 : 0,
              ease: EASE_HERO,
            }}
            style={
              isDesktop
                ? {
                    left: artEndW,
                    top: 0,
                    width: containerW - artEndW,
                    height: slotHeight,
                  }
                : {
                    left: 0,
                    top: artEndH,
                    width: containerW,
                    height: slotHeight - artEndH,
                  }
            }
            className={`absolute overflow-hidden ${
              isUnfolded ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <ExpandedDetailsContent work={work} idx={idx} />
          </motion.div>
        </motion.article>
      </motion.div>
    </div>
  );
}

export default function HeroProjectsStage({ revealed }: HeroProjectsStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stickyFrameRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const textColRef = useRef<HTMLDivElement | null>(null);
  const portraitBoxRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const programmaticScrollLockUntil = useRef<number>(0);

  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [viewportH, setViewportH] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900
  );
  const [containerW, setContainerW] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.min(1160, window.innerWidth - 48) : 1140
  );
  const [cardsOffsetInSticky, setCardsOffsetInSticky] = useState<number>(210);

  const [isAct3Active, setIsAct3Active] = useState<boolean>(false);
  const [isUnfolded, setIsUnfolded] = useState<boolean>(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedProjectId, setFocusedProjectId] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => {
      setIsDesktopViewport(mq.matches);
      setViewportH(window.innerHeight);
    };
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useLayoutEffect(() => {
    const listEl = listRef.current;
    const frameEl = stickyFrameRef.current;
    if (!listEl) return;

    const measure = () => {
      const nextW = Math.round(listEl.getBoundingClientRect().width);
      if (nextW > 0) setContainerW(nextW);

      if (frameEl) {
        const frameTop = frameEl.getBoundingClientRect().top;
        const listTop = listEl.getBoundingClientRect().top;
        const offset = Math.round(listTop - frameTop);
        if (offset > 0) setCardsOffsetInSticky(offset);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(listEl);
    if (frameEl) ro.observe(frameEl);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.38,
  });

  // Scroll-synced convergence bridge from last project card -> Achievements Ring
  const { scrollYProgress: bridgeRaw } = useScroll({
    target: bridgeRef,
    offset: ['start end', 'end start'],
  });
  const bridgeHorizonScaleX = useTransform(bridgeRaw, [0.1, 0.55], [0.9, 0.04]);
  const bridgeHorizonOpacity = useTransform(bridgeRaw, [0.05, 0.3, 0.65], [0, 0.9, 0]);
  const bridgeBeamScaleY = useTransform(bridgeRaw, [0.18, 0.62], [0, 1]);
  const bridgeDotOpacity = useTransform(bridgeRaw, [0.18, 0.35, 0.72], [0, 1, 0.85]);

  // --------------------------------------------------------------------------
  // Extended 3-Act Choreography inside ONE sticky stage (500svh total runway)
  // 0.00..0.07: Act 1 Hero Card
  // 0.07..0.24: Act 1 -> Act 2 (Hero shell dissolves; Portrait shrinks & centers; Continuous sideways marquee)
  // 0.24..0.43: Extended Act 2 Resting Hold (~76svh of scroll so Page 2 breathes cleanly)
  // 0.43..0.55: Act 2 -> Act 3 In-Place Morph (Portrait recedes softly while Projects Fanned Deck blooms)
  // 0.55..1.00: Extended Act 3 Fanned Deck Hold (~180svh of scroll before unfolding)
  // Past 1.00: Self-completing forward & reverse unfold into stacked rows below
  // --------------------------------------------------------------------------
  const cardChromeOpacity = useTransform(smoothProgress, [0.05, 0.20], [1, 0]);
  const copyOpacity = useTransform(smoothProgress, [0.03, 0.16], [1, 0]);
  const copyY = useTransform(smoothProgress, [0.03, 0.19], [0, -44]);

  const mobileShrunkScale = viewportH < 740 ? 0.56 : 0.64;
  const portraitScale = useTransform(
    smoothProgress,
    [0.06, 0.24],
    [1, isDesktopViewport ? 0.46 : mobileShrunkScale]
  );
  const portraitX = useTransform(
    smoothProgress,
    [0.06, 0.24],
    ['0%', isDesktopViewport ? '-50%' : '0%']
  );
  const portraitY = useTransform(
    smoothProgress,
    [0.06, 0.24],
    ['0%', isDesktopViewport ? '1%' : viewportH < 740 ? '-27%' : '-24%']
  );
  const portraitRadius = useTransform(smoothProgress, [0.06, 0.23], [0, 22]);
  const scrimOpacity = useTransform(smoothProgress, [0.05, 0.21], [1, 0]);
  const shrunkFrameOpacity = useTransform(smoothProgress, [0.14, 0.25], [0, 1]);

  // Act 2 -> Act 3 in-place dissolve of Act 2 Portrait & Quotes
  const act2GroupOpacity = useTransform(smoothProgress, [0.43, 0.54], [1, 0]);
  const act2GroupScale = useTransform(smoothProgress, [0.43, 0.55], [1, 0.84]);
  const act2GroupY = useTransform(smoothProgress, [0.43, 0.55], [0, -38]);

  const marqueeEnterOpacity = useTransform(smoothProgress, [0.13, 0.25], [0, 1]);
  const marqueeExitOpacity = useTransform(smoothProgress, [0.44, 0.57], [1, 0]);
  const marqueeOpacity = useTransform(
    [marqueeEnterOpacity, marqueeExitOpacity],
    ([a, b]: number[]) => a * b
  );
  const marqueeScale = useTransform(smoothProgress, [0.13, 0.28], [0.94, 1]);
  const row1X = useTransform(smoothProgress, [0.12, 0.56], ['6%', '-12%']);
  const row2X = useTransform(smoothProgress, [0.12, 0.56], ['-12%', '6%']);
  const row3X = useTransform(smoothProgress, [0.12, 0.56], ['3%', '-10%']);

  const topLabelOpacity = useTransform(smoothProgress, [0.21, 0.29, 0.43, 0.52], [0, 1, 1, 0]);
  const topLabelY = useTransform(smoothProgress, [0.21, 0.29, 0.43, 0.52], [14, 0, 0, -16]);
  const signLineScale = useTransform(smoothProgress, [0.22, 0.31], [0, 1]);
  const bottomQuoteOpacity = useTransform(smoothProgress, [0.23, 0.31, 0.43, 0.52], [0, 1, 1, 0]);
  const bottomQuoteY = useTransform(smoothProgress, [0.23, 0.31, 0.43, 0.52], [20, 0, 0, -14]);

  // Act 3 In-Place Bloom directly inside the same sticky stage
  const act3Opacity = useTransform(smoothProgress, [0.45, 0.56], [0, 1]);
  const act3Scale = useTransform(smoothProgress, [0.45, 0.56], [0.88, 1]);
  const act3Y = useTransform(smoothProgress, [0.45, 0.56], [38, 0]);

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const nextAct3 = v >= 0.46;
    if (nextAct3 !== isAct3Active) {
      setIsAct3Active(nextAct3);
    }
  });

  // Trigger forward unfold right after the extended fanned arc hold ends,
  // and reverse smoothly back into the fanned arc on upward scroll (with hysteresis).
  const evaluateUnfoldTrigger = useCallback(() => {
    if (prefersReducedMotion) return;
    if (Date.now() < programmaticScrollLockUntil.current) return;

    const stageEl = stageRef.current;
    if (!stageEl) return;

    const stageBottom = stageEl.getBoundingClientRect().bottom;
    const vh = window.innerHeight || 800;

    setIsUnfolded((prev) => {
      if (!prev && stageBottom <= vh - 24) return true;
      if (prev && stageBottom >= vh + 48) return false;
      return prev;
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    evaluateUnfoldTrigger();
    window.addEventListener('scroll', evaluateUnfoldTrigger, { passive: true });
    window.addEventListener('resize', evaluateUnfoldTrigger, { passive: true });
    return () => {
      window.removeEventListener('scroll', evaluateUnfoldTrigger);
      window.removeEventListener('resize', evaluateUnfoldTrigger);
    };
  }, [evaluateUnfoldTrigger, prefersReducedMotion]);

  useEffect(() => {
    if (isUnfolded || !isAct3Active) {
      setHoveredIdx(null);
    }
  }, [isUnfolded, isAct3Active]);

  const active = revealed || Boolean(prefersReducedMotion);

  const isDesktop = containerW >= 740;
  const compactLaptop = viewportH < 760;
  const portraitW =
    containerW >= 1024
      ? compactLaptop
        ? 222
        : 248
      : isDesktop
        ? 200
        : Math.max(134, Math.min(176, Math.round(containerW * 0.42)));
  const portraitH =
    containerW >= 1024
      ? compactLaptop
        ? 334
        : 372
      : isDesktop
        ? 302
        : Math.round(portraitW * 1.48);

  const slotHeight = isDesktop ? 368 : 560;
  const slotGap = isDesktop ? 28 : 24;
  const slotPitch = slotHeight + slotGap;

  const metrics: LayoutMetrics = {
    containerW,
    isDesktop,
    portraitW,
    portraitH,
    slotHeight,
    slotGap,
    artEndW: isDesktop ? Math.round(containerW * 0.39) : containerW,
    artEndH: isDesktop ? slotHeight : 186,
  };

  const stepX =
    containerW >= 1024
      ? compactLaptop
        ? 136
        : 148
      : isDesktop
        ? 108
        : Math.max(38, Math.round((containerW - portraitW) * 0.24));

  const arcConfigs: ArcConfig[] = [
    { x: -stepX * 2, y: compactLaptop ? 56 : 66, rotate: -13, z: 10 },
    { x: -stepX, y: compactLaptop ? 20 : 24, rotate: -6.5, z: 25 },
    { x: 0, y: 0, rotate: 0, z: 45 },
    { x: stepX, y: compactLaptop ? 20 : 24, rotate: 6.5, z: 25 },
    { x: stepX * 2, y: compactLaptop ? 56 : 66, rotate: 13, z: 10 },
  ];

  const totalRowsHeight = CASE_STUDIES.length * slotPitch - slotGap;
  const stickyHeight = Math.max(520, viewportH);
  const trailingSpacerPx = Math.max(
    110,
    cardsOffsetInSticky + totalRowsHeight + 48 - stickyHeight
  );

  const handleSelectInDeck = (idx: number) => {
    const work = CASE_STUDIES[idx];
    const stageEl = stageRef.current;
    if (!work || !stageEl) return;

    programmaticScrollLockUntil.current = Date.now() + 1000;
    setIsUnfolded(true);
    setHoveredIdx(null);
    setFocusedProjectId(work.id);

    const stageRect = stageEl.getBoundingClientRect();
    const stageTopDoc = window.scrollY + stageRect.top;
    const stickyEndScrollY = stageTopDoc + stageRect.height - stickyHeight;
    const cardTargetDocY = stickyEndScrollY + cardsOffsetInSticky + idx * slotPitch;

    const desiredScrollY =
      idx === 0
        ? stickyEndScrollY + 48
        : Math.max(
            stickyEndScrollY + 48,
            cardTargetDocY - Math.max(88, Math.round((viewportH - slotHeight) * 0.34))
          );

    window.scrollTo({ top: desiredScrollY, behavior: 'smooth' });

    window.setTimeout(() => {
      setFocusedProjectId((prev) => (prev === work.id ? null : prev));
    }, 2400);
  };

  const handleListMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isUnfolded || !isAct3Active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - rect.top;

    if (relY < -40 || relY > portraitH + 110) {
      if (hoveredIdx !== null) setHoveredIdx(null);
      return;
    }

    let nearest = 2;
    let bestDist = Infinity;
    arcConfigs.forEach((cfg, idx) => {
      const d = Math.abs(relX - cfg.x);
      if (d < bestDist) {
        bestDist = d;
        nearest = idx;
      }
    });

    if (bestDist < stepX * 0.95) {
      setHoveredIdx(nearest);
    } else {
      setHoveredIdx(null);
    }
  };

  if (prefersReducedMotion) {
    return (
      <>
        <section id="about" className="relative flex min-h-[100svh] w-full items-stretch bg-[#050507]">
          <div className="relative flex w-full flex-col md:flex-row">
            <div className="flex w-full shrink-0 flex-col justify-center px-7 py-12 sm:px-12 md:w-[50%] md:pl-14 lg:pl-24 md:pr-6">
              <div className="max-w-[540px]">
                <p className="font-mono text-xs tracking-wide text-zinc-400">
                  {PROFILE.handle} · {PROFILE.location}
                </p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  {PROFILE.name}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-zinc-300">{PROFILE.lead}</p>
              </div>
            </div>
            <div className="relative flex-1 min-h-[340px] w-full overflow-hidden md:h-auto md:w-[50%]">
              <img
                src={PROFILE.portraitSrc}
                alt={PROFILE.portraitAlt}
                className="h-full w-full object-cover grayscale contrast-[1.12]"
              />
              <div
                className="pointer-events-none absolute inset-y-0 left-0 hidden w-[28%] bg-gradient-to-r from-[#050507] via-[#050507]/65 to-transparent md:block"
                aria-hidden="true"
              />
            </div>
          </div>
        </section>

        <section id="works" className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6">
          <div className="mb-10 text-center">
            <p className="google-gradient-text font-mono text-xs font-medium uppercase tracking-[0.26em]">
              Featured Builds &amp; Research
            </p>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight text-white">
              Projects in Focus
            </h2>
          </div>
          <div className="space-y-7">
            {CASE_STUDIES.map((work, idx) => (
              <article
                key={work.id}
                id={`project-detail-${work.id}`}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A0C12]"
              >
                <div className="grid md:grid-cols-12 md:items-stretch">
                  <div className="min-h-[210px] border-b border-white/10 md:col-span-5 md:min-h-[320px] md:border-r md:border-b-0">
                    <ProjectArtwork art={work.art} showCaption />
                  </div>
                  <div className="md:col-span-7">
                    <ExpandedDetailsContent work={work} idx={idx} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </>
    );
  }

  return (
    <div id="about" className="relative bg-[#06070B]">
      {/* Unified 3-Act Sticky Runway (500svh gives generous scroll holds on Act 2 and Act 3 Fanned Arc) */}
      <div ref={stageRef} className="relative h-[500svh]">
        {/* Navbar anchor for #works positioned squarely inside the extended Fanned Arc Hold */}
        <div
          id="works"
          style={{ top: '310svh' }}
          className="pointer-events-none absolute left-0 h-px w-px"
          aria-hidden="true"
        />

        {/* Sticky viewport: overflow-x-clip keeps sticky active while letting unfolded rows extend downward */}
        <div
          ref={stickyFrameRef}
          className="sticky top-0 h-[100svh] w-full overflow-x-clip"
        >
          {/* Background Act 2 Continuous Sideways Marquee Layer (clipped independently) */}
          <motion.div
            style={{ opacity: marqueeOpacity, scale: marqueeScale }}
            className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-center gap-2 overflow-hidden select-none"
            aria-hidden="true"
          >
            <motion.div style={{ x: row1X }} className="overflow-hidden">
              <motion.div
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 30, ease: 'linear', repeat: Infinity }}
                className="flex w-max whitespace-nowrap text-[clamp(3.2rem,9.5vw,8.8rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-white/[0.05]"
              >
                <span className="pr-10">
                  PYTHON DEV · ETHICAL HACKER · SOURCE AUDITING · RUST ·
                </span>
                <span className="pr-10">
                  PYTHON DEV · ETHICAL HACKER · SOURCE AUDITING · RUST ·
                </span>
              </motion.div>
            </motion.div>

            <motion.div style={{ x: row2X }} className="overflow-hidden">
              <motion.div
                animate={{ x: ['-50%', '0%'] }}
                transition={{ duration: 26, ease: 'linear', repeat: Infinity }}
                className="flex w-max whitespace-nowrap text-[clamp(3.4rem,10.5vw,9.6rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] opacity-18 google-gradient-text"
              >
                <span className="pr-10">
                  PYTML · HAZEN · BIOKYN · K LANGUAGE · AR-EXTENSIONS ·
                </span>
                <span className="pr-10">
                  PYTML · HAZEN · BIOKYN · K LANGUAGE · AR-EXTENSIONS ·
                </span>
              </motion.div>
            </motion.div>

            <motion.div style={{ x: row3X }} className="overflow-hidden">
              <motion.div
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 36, ease: 'linear', repeat: Infinity }}
                className="flex w-max whitespace-nowrap text-[clamp(3rem,8.5vw,7.8rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-white/[0.04]"
              >
                <span className="pr-10">
                  THIRUVANANTHAPURAM · KERALA · WEBASSEMBLY · VOPRF · COMPILERS ·
                </span>
                <span className="pr-10">
                  THIRUVANANTHAPURAM · KERALA · WEBASSEMBLY · VOPRF · COMPILERS ·
                </span>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Act 1 & Act 2 Foreground Layer — Full-Bleed Screen Filling */}
          <div
            className={`absolute inset-0 z-10 flex items-stretch justify-center ${
              isAct3Active ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Act 2 Top Eyebrow */}
            <motion.div
              style={{ opacity: topLabelOpacity, y: topLabelY }}
              className="pointer-events-none absolute inset-x-0 top-6 z-20 flex flex-col items-center text-center sm:top-8"
            >
              <span className="google-gradient-text font-mono text-[11px] font-medium uppercase tracking-[0.26em]">
                Message from {PROFILE.handle} · 2026
              </span>
              <motion.div
                style={{ scaleX: signLineScale }}
                className="mt-2.5 h-px w-28 origin-center bg-[linear-gradient(90deg,transparent,#4285F4,#EA4335,#FBBC05,#34A853,transparent)]"
              />
            </motion.div>

            {/* Act 1 Full-Screen Stage + Shrinking Portrait */}
            <motion.div
              ref={cardRef}
              initial={{ opacity: 0, y: 12 }}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.72, delay: 0.12, ease: EASE_HERO }}
              style={{
                opacity: act2GroupOpacity,
                scale: act2GroupScale,
                y: act2GroupY,
              }}
              className="relative z-10 h-full w-full"
            >
              <motion.div
                style={{ opacity: cardChromeOpacity }}
                className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050507]"
                aria-hidden="true"
              >
                <HeroContourBackdrop cardRef={cardRef} paused={!active} />
              </motion.div>

              <motion.div
                style={{ opacity: copyOpacity }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-multiply"
              >
                <HeroTextFluidOverlay textColRef={textColRef} cardRef={cardRef} paused={!active} />
              </motion.div>

              <div className="relative z-10 flex h-full w-full flex-col md:flex-row">
                <motion.div
                  ref={textColRef}
                  style={{ opacity: copyOpacity, y: copyY }}
                  className="relative z-10 flex w-full shrink-0 flex-col justify-center px-7 pt-10 pb-2 sm:px-12 sm:pt-12 md:h-full md:w-[50%] md:py-12 md:pl-14 lg:pl-24 md:pr-6"
                >
                  <div className="max-w-[540px]">
                    <div className="mb-2.5 overflow-hidden">
                      <motion.p
                        initial={{ y: '100%', opacity: 0 }}
                        animate={active ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
                        transition={{ duration: 0.6, delay: 0.18, ease: EASE_HERO }}
                        className="font-mono text-xs tracking-wide text-zinc-400"
                      >
                        {PROFILE.handle} <span aria-hidden="true">·</span> {PROFILE.location}
                      </motion.p>
                    </div>

                    <h1
                      className="text-[clamp(2.4rem,5.4vw,4.9rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white"
                      style={{ textWrap: 'balance' }}
                    >
                      <span className="block overflow-hidden pb-1">
                        <motion.span
                          className="block"
                          initial={{ y: '108%', opacity: 0 }}
                          animate={active ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
                          transition={{ duration: 0.76, delay: 0.25, ease: EASE_HERO }}
                        >
                          {PROFILE.name}
                        </motion.span>
                      </span>
                    </h1>

                    <motion.p
                      initial={{ y: 18, opacity: 0 }}
                      animate={active ? { y: 0, opacity: 1 } : { y: 18, opacity: 0 }}
                      transition={{ duration: 0.7, delay: 0.38, ease: EASE_HERO }}
                      className="mt-3 max-w-[36ch] text-[15px] sm:text-[17px] lg:mt-5 lg:text-[19px] leading-[1.55] text-zinc-300"
                    >
                      {PROFILE.lead}
                    </motion.p>
                  </div>
                </motion.div>

                <motion.div
                  style={{
                    scale: portraitScale,
                    x: portraitX,
                    y: portraitY,
                    borderRadius: portraitRadius,
                    willChange: 'transform',
                  }}
                  className="relative flex-1 min-h-0 w-full overflow-hidden md:h-full md:w-[50%] md:flex-none"
                >
                  <motion.div
                    style={{ opacity: shrunkFrameOpacity, borderRadius: portraitRadius }}
                    className="pointer-events-none absolute inset-0 z-30 border border-white/25 shadow-[0_32px_90px_rgba(0,0,0,0.88)]"
                    aria-hidden="true"
                  >
                    <div className="google-gradient-bar absolute inset-x-0 bottom-0 h-[2px] opacity-85" />
                  </motion.div>

                  <motion.div
                    className="absolute inset-0 flex items-start justify-center pt-1 md:block md:h-full md:w-full md:pt-0 [container-type:size]"
                    initial={{ opacity: 0 }}
                    animate={active ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ duration: 0.9, delay: 0.2, ease: EASE_HERO }}
                  >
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
                          paused={!active}
                        />

                        <motion.div
                          style={{ opacity: scrimOpacity }}
                          className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-[30%] md:block bg-gradient-to-r from-[#050507] via-[#050507]/65 to-transparent"
                          aria-hidden="true"
                        />
                        <motion.div
                          style={{ opacity: scrimOpacity }}
                          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[14%] md:hidden bg-gradient-to-b from-[#050507] via-[#050507]/45 to-transparent"
                          aria-hidden="true"
                        />
                        <motion.div
                          style={{ opacity: scrimOpacity }}
                          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[12%] bg-gradient-to-t from-[#050507] to-transparent"
                          aria-hidden="true"
                        />
                      </div>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#090A0D] text-zinc-500">
                        <span className="font-mono text-sm">{PROFILE.handle}</span>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>

            {/* Act 2 Bottom Statement */}
            <motion.div
              style={{ opacity: bottomQuoteOpacity, y: bottomQuoteY }}
              className="pointer-events-none absolute inset-x-0 bottom-6 z-20 mx-auto max-w-[38ch] px-6 text-center sm:bottom-9"
            >
              <p className="text-base sm:text-xl font-medium tracking-tight text-zinc-200">
                Deconstructing systems down to the wire.{' '}
                <span className="google-gradient-text font-semibold">
                  If it&apos;s code, I can fix it.
                </span>
              </p>
            </motion.div>
          </div>

          {/* Act 3 Layer: Blooms IN-PLACE inside the same sticky stage -> extends into unfolded stack below */}
          <motion.div
            style={{
              opacity: act3Opacity,
              scale: act3Scale,
              y: act3Y,
            }}
            className={`relative z-30 mx-auto w-full max-w-[1160px] px-4 pt-6 sm:px-6 sm:pt-10 ${
              isAct3Active ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="mb-8 text-center sm:mb-10">
              <p className="google-gradient-text font-mono text-xs font-medium uppercase tracking-[0.26em]">
                Featured Builds &amp; Research
              </p>
              <h2
                className="mt-2.5 text-[clamp(2.2rem,5.5vw,4.6rem)] font-black uppercase leading-[0.92] tracking-[-0.04em] text-white"
                style={{ textWrap: 'balance' }}
              >
                Projects in Focus
              </h2>
              <motion.p
                initial={false}
                animate={{ opacity: isUnfolded ? 0 : 1, y: isUnfolded ? -6 : 0 }}
                transition={{ duration: 0.25 }}
                className="mt-2.5 text-xs text-zinc-400 sm:text-sm"
              >
                Hover near a card to lift it, click to jump straight in, or keep scrolling to unfold each build.
              </motion.p>
            </div>

            <div
              ref={listRef}
              onMouseMove={handleListMouseMove}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ gap: `${slotGap}px` }}
              className="relative flex flex-col"
            >
              {CASE_STUDIES.map((work, idx) => (
                <MorphingProjectCard
                  key={work.id}
                  work={work}
                  idx={idx}
                  cfg={arcConfigs[idx]}
                  metrics={metrics}
                  slotTop={idx * slotPitch}
                  isUnfolded={isUnfolded}
                  isHovered={hoveredIdx === idx}
                  isAnyHovered={hoveredIdx !== null}
                  isHighlighted={focusedProjectId === work.id}
                  onSelectInDeck={handleSelectInDeck}
                  onHoverIdx={setHoveredIdx}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Natural flow runway spacer occupied smoothly by the unfolded project stack */}
      <div
        style={{ height: `${trailingSpacerPx}px` }}
        className="pointer-events-none w-full"
        aria-hidden="true"
      />

      {/* Seamless Optical Convergence Bridge into Achievements Timeline Ring */}
      <div
        ref={bridgeRef}
        className="pointer-events-none relative mx-auto flex h-44 max-w-[1160px] flex-col items-center justify-start overflow-hidden px-4 sm:h-52 sm:px-6"
        aria-hidden="true"
      >
        {/* Collapsing horizontal horizon bar */}
        <motion.div
          style={{ scaleX: bridgeHorizonScaleX, opacity: bridgeHorizonOpacity }}
          className="google-gradient-bar h-[1.5px] w-full origin-center will-change-transform"
        />

        {/* Center convergence spark */}
        <motion.div
          style={{ opacity: bridgeDotOpacity }}
          className="-mt-1.5 h-3 w-3 rounded-full bg-white shadow-[0_0_20px_5px_rgba(66,133,244,0.85)]"
        />

        {/* Vertical Google-gradient beam descending straight into Timeline Ring */}
        <motion.div
          style={{ scaleY: bridgeBeamScaleY }}
          className="h-full w-[2px] origin-top bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] will-change-transform"
        />
      </div>
    </div>
  );
}
