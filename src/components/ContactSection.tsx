import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SCROLL_SPRING } from '../lib/motionConfig';
import {
  ArrowUpRight,
  Copy,
  Mail,
  Terminal,
} from 'lucide-react';
import { PROFILE, VERIFIED_LINKS } from '../data/portfolioData';
import { Magnetic } from './MagneticCursor';
import ContactBackdrop from './ContactBackdrop';

const TOPICS = ['Open Source', 'Security Research', 'Collaboration'] as const;
type TopicOption = (typeof TOPICS)[number];
type CardTab = 'whoami' | 'compose';
type StagePhase = 'ring' | 'card1' | 'orbit';

interface ProfileMeta {
  subtitle: string;
  handle: string;
  logo: ReactNode;
}

const PROFILE_META: Record<string, ProfileMeta> = {
  GitHub: {
    subtitle: '69 repositories & core open-source commits',
    handle: '@NodeX-AR',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
  Bugcrowd: {
    subtitle: 'NASA VDP Hall of Fame & security advisories',
    handle: 'h/NodeX-AR',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2.5 20.2 7.25v9.5L12 21.5l-8.2-4.75v-9.5L12 2.5Z" />
        <ellipse cx="12" cy="13.2" rx="3.1" ry="4.1" />
        <path d="M9.6 9.6c.5-1.2 1.4-1.9 2.4-1.9s1.9.7 2.4 1.9" />
        <path d="M12 9.4v7.9" />
        <path d="M8.9 11.7 6.5 10.4M8.9 14.7l-2.4 1.3M15.1 11.7l2.4-1.3M15.1 14.7l2.4 1.3" />
      </svg>
    ),
  },
  LinkedIn: {
    subtitle: 'Engineering credentials & open-source record',
    handle: 'in/nodex-ar',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="3.5" />
        <path d="M8 10.8V17" />
        <circle cx="8" cy="7.6" r="0.65" fill="currentColor" stroke="none" />
        <path d="M12 17v-6.2" />
        <path d="M12 13c0-1.6 1.1-2.4 2.4-2.4s2.3.8 2.3 2.6V17" />
      </svg>
    ),
  },
  'X / Twitter': {
    subtitle: 'Real-time software releases & research notes',
    handle: '@NodeX_AR',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 4l11.733 16h4.267l-11.733-16Z" />
        <path d="M4 20l6.768-6.768M13.228 10.772 20 4" />
      </svg>
    ),
  },
  ORCID: {
    subtitle: 'Persistent research & publication identifier',
    handle: '0009-0007-1619-374X',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="8.2" cy="8.1" r="0.7" fill="currentColor" stroke="none" />
        <path d="M8.2 10.6v5.7" />
        <path d="M11.6 16.3V8.5h2.2c2.3 0 3.7 1.5 3.7 3.9s-1.4 3.9-3.7 3.9h-2.2Z" />
      </svg>
    ),
  },
  'Google Dev': {
    subtitle: 'Verified Google Developer profile & badges',
    handle: 'g.dev/nodexar',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9.5 6.5 3.5 12l6 5.5" />
        <path d="M9.5 10.2 6.8 12l2.7 1.8" />
        <path d="M14.5 6.5 20.5 12l-6 5.5" />
        <path d="M14.5 10.2 17.2 12l-2.7 1.8" />
      </svg>
    ),
  },
  Wikidata: {
    subtitle: 'Official structured public knowledge entity',
    handle: 'Q140290370',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M3.5 6v12M20.5 6v12" strokeWidth="1.4" />
        <path d="M6.5 6.5v11" strokeWidth="2.1" />
        <path d="M9.5 6.5v11" strokeWidth="1.2" />
        <path d="M12 6.5v11" strokeWidth="2.1" />
        <path d="M15 6.5v11" strokeWidth="1.2" />
        <path d="M17.5 6.5v11" strokeWidth="2.1" />
      </svg>
    ),
  },
  'about.me': {
    subtitle: 'Verified biographical directory profile',
    handle: 'about.me/aswanthr',
    logo: (
      <svg
        viewBox="0 0 24 24"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="10.2" cy="11.2" r="4.4" />
        <path d="M14.6 6.8v8.8" />
        <circle cx="18.6" cy="14.7" r="1.05" fill="currentColor" stroke="none" />
        <path d="M4.5 19.2h15" />
      </svg>
    ),
  },
};

function formatKolkataTime(now: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);
}

const RAW_COMMAND = PROFILE.terminalCommand.replace(/^\$\s*/, '');

const MARQUEE_TOP = [
  'CURL -SL A-R.IS-A.DEV/WHOAMI',
  'ASWANTH R',
  'NODEX-AR',
  'PYTHON & RUST',
  'SECURITY RESEARCH',
];

const MARQUEE_BOTTOM = [
  'OPEN SOURCE',
  'NASA VDP HOF',
  'WIKIDATA Q140290370',
  'THIRUVANANTHAPURAM',
  'KERALA · INDIA',
];

interface AnimatedCopyButtonProps {
  copied: boolean;
  idleLabel: string;
  copiedLabel?: string;
  onClick: () => void;
  variant?: 'compact' | 'pill';
}

function AnimatedCopyButton({
  copied,
  idleLabel,
  copiedLabel = 'Copied',
  onClick,
  variant = 'pill',
}: AnimatedCopyButtonProps) {
  const heightCls = variant === 'compact' ? 'h-8 px-3' : 'min-h-[36px] px-4 py-1.5';

  return (
    <Magnetic strength={0.3}>
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.03 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        aria-live="polite"
        className={`relative inline-flex shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border font-mono text-[11px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4] ${heightCls} ${
          copied
            ? 'border-[#34A853]/80 bg-[#34A853]/20 text-[#4ADE80] shadow-[0_0_24px_rgba(52,168,83,0.42)]'
            : variant === 'compact'
              ? 'border-white/12 bg-white/5 text-zinc-200 hover:border-white/35 hover:bg-white/10 hover:text-white'
              : 'border-white/15 bg-[#090B11] text-zinc-200 hover:border-white/40 hover:text-white'
        }`}
      >
        {/* Expanding Emerald Click Ripple */}
        <AnimatePresence>
          {copied ? (
            <motion.span
              key="copy-burst"
              initial={{ scale: 0.35, opacity: 0.85 }}
              animate={{ scale: 2.1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 rounded-full bg-[#34A853]/45"
              aria-hidden="true"
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied-state"
              initial={{ opacity: 0, y: 5, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -5, scale: 0.88 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 inline-flex items-center gap-1.5"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 text-[#4ADE80]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <motion.path
                  d="M3.2 8.4L6.4 11.6L12.8 4.4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="font-semibold tracking-tight">{copiedLabel}</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle-state"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 inline-flex items-center gap-1.5"
            >
              <Copy className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              <span>{idleLabel}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </Magnetic>
  );
}

interface OrbitalSatelliteNodeProps {
  label: string;
  targetX: number;
  targetY: number;
  satelliteSpread: MotionValue<number>;
  isSelected: boolean;
  prefersReducedMotion: boolean | null;
  logo: ReactNode;
  onSelect: () => void;
}

function OrbitalSatelliteNode({
  label,
  targetX,
  targetY,
  satelliteSpread,
  isSelected,
  prefersReducedMotion,
  logo,
  onSelect,
}: OrbitalSatelliteNodeProps) {
  const x = useTransform(satelliteSpread, (s) => targetX * s);
  const y = useTransform(satelliteSpread, (s) => targetY * s);

  return (
    <motion.div
      style={
        prefersReducedMotion
          ? { transform: `translate3d(${targetX}px, ${targetY}px, 0)` }
          : { x, y }
      }
      className="absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <Magnetic strength={0.34}>
        <motion.button
          type="button"
          onMouseEnter={onSelect}
          onFocus={onSelect}
          onClick={onSelect}
          whileTap={{ scale: 0.92 }}
          aria-label={`Select ${label}`}
          aria-pressed={isSelected}
          className={`group relative flex h-11 w-11 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color,box-shadow] duration-200 md:h-14 md:w-14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4] ${
            isSelected
              ? 'scale-[1.16] border-white bg-white text-zinc-950 shadow-[0_0_30px_rgba(66,133,244,0.65)]'
              : 'border-white/18 bg-[#080A0F] text-zinc-300 hover:scale-110 hover:border-white/60 hover:text-white'
          }`}
        >
          {isSelected && !prefersReducedMotion ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none -inset-1.5 absolute rounded-full border border-dashed border-[#4285F4]/65"
                aria-hidden="true"
              />
              <motion.span
                animate={{ scale: [1, 1.38, 1], opacity: [0.45, 0, 0.45] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none -inset-1 absolute rounded-full border border-white/35"
                aria-hidden="true"
              />
            </>
          ) : null}
          <motion.span
            animate={
              isSelected && !prefersReducedMotion
                ? { scale: [1, 1.14, 1], rotate: [0, -7, 5, 0] }
                : { scale: 1, rotate: 0 }
            }
            whileHover={prefersReducedMotion ? undefined : { scale: 1.12, rotate: -6 }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            className="h-5 w-5 md:h-6 md:w-6"
          >
            {logo}
          </motion.span>
        </motion.button>
      </Magnetic>
    </motion.div>
  );
}

export default function ContactSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cmdCardRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<CardTab>('whoami');
  const [selectedTopic, setSelectedTopic] = useState<TopicOption>('Open Source');
  const [senderName, setSenderName] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [manualLocked, setManualLocked] = useState<boolean>(false);
  const [stagePhase, setStagePhase] = useState<StagePhase>('ring');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [localTime, setLocalTime] = useState<string>(() =>
    formatKolkataTime(new Date())
  );

  // Live cursor spotlight inside Card 1
  const mouseX = useMotionValue(320);
  const mouseY = useMotionValue(140);
  const spotlightBg = useMotionTemplate`radial-gradient(460px circle at ${mouseX}px ${mouseY}px, rgba(66, 133, 244, 0.14), rgba(234, 67, 53, 0.06) 45%, transparent 76%)`;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(formatKolkataTime(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedIdxRef = useRef<number>(0);
  const spokeAngleRef = useRef<number>(-90);
  const spokeTarget = useMotionValue<number>(-90);
  const spokeRotate = useSpring(spokeTarget, {
    stiffness: 150,
    damping: 22,
    mass: 0.45,
  });

  const selectOrbitIndex = (idx: number, fromUser: boolean) => {
    if (fromUser) setManualLocked(true);
    if (selectedIdxRef.current === idx) return;
    selectedIdxRef.current = idx;

    const stepDeg = 360 / VERIFIED_LINKS.length;
    const targetBase = -90 + idx * stepDeg;
    const curr = spokeAngleRef.current;
    const diff = ((((targetBase - curr) % 360) + 540) % 360) - 180;
    const nextAngle = curr + diff;
    spokeAngleRef.current = nextAngle;
    spokeTarget.set(nextAngle);
    setSelectedIdx(idx);
  };

  // =========================================================================
  // UNIFIED ONE-PAGER FINALE STAGE (h-[900svh]) — CONTINUOUS SLIDE-TRACK + RING COIL:
  // 0.00..0.19 -> Top line coils Ring 1 (OPEN CHANNEL) at center
  // 0.19..0.29 -> Ring 1 clips off & slides UP (-78vh) while Bridge Line 1 leads Ring 2 UP (+78vh -> 0vh)
  // 0.29..0.45 -> Ring 2 + Card 1 (whoami) hold centered & interactive
  // 0.45..0.55 -> Ring 2 clips off & slides UP (-78vh) while Bridge Line 2 leads Ring 3 UP (+78vh -> 0vh)
  // 0.55..0.88 -> Ring 3 + 8-Station Orbital Profiles hold centered & interactive
  // 0.88..1.00 -> Ring 3 dismantles & slides UP while reverse Exit Line drops to bottom
  // =========================================================================
  const { scrollYProgress: stageRaw } = useScroll({
    target: stageRef,
    offset: ['start end', 'end end'],
  });

  const stageSmooth = useSpring(stageRaw, SCROLL_SPRING);

  // Track pointer-events phase + gentle auto-cycle across extended orbital scroll
  useMotionValueEvent(stageSmooth, 'change', (p) => {
    const nextPhase: StagePhase =
      p < 0.26 ? 'ring' : p < 0.51 ? 'card1' : 'orbit';
    setStagePhase((prev) => (prev !== nextPhase ? nextPhase : prev));

    if (!manualLocked && p >= 0.6) {
      const norm = Math.min(0.999, Math.max(0, (p - 0.6) / 0.28));
      const autoIdx = Math.floor(norm * VERIFIED_LINKS.length);
      selectOrbitIndex(autoIdx, false);
    }
  });

  // ---- Ring geometry (CSS lengths) shared by every connector line so each line starts/ends
  // exactly on a ring's edge. Ring 1 / Ring 2 radii are viewport-clamped; Ring 3 is the orbital arena.
  const RING1_R = 'min(31.94vw, 163.8px)'; // r=172 of a min(78vw,400px) 420-viewBox, at scale 1
  const RING2_R = 'min(44.8vw, 228.87px)'; // r=224 of a min(92vw,470px) 460-viewBox
  const ring3RadiusPx = ((isDesktop ? 454 : 268) * 220) / 460; // r=220 of the 460-viewBox arena

  // Phase A: Ring 1 (OPEN CHANNEL) — the incoming line stays attached to the Timeline spine above
  // while the page scrolls (stage pins at progress ~0.111), then is absorbed into the ring as it coils.
  const leadStringRetractY = useTransform(stageSmooth, [0.115, 0.175], [1, 0]);
  const leadStringOpacity = useTransform(stageSmooth, [0.0, 0.175, 0.19], [1, 1, 0]);
  const incomingTipY = useTransform(stageSmooth, [0.0, 0.108], ['0%', '100%']);
  const incomingTipOpacity = useTransform(
    stageSmooth,
    [0.0, 0.02, 0.09, 0.118],
    [0, 1, 1, 0]
  );

  const ring1GroupY = useTransform(
    stageSmooth,
    [0.0, 0.19, 0.29],
    ['0vh', '0vh', '-78vh']
  );
  const ring1GroupOpacity = useTransform(
    stageSmooth,
    [0.015, 0.07, 0.21, 0.28],
    [0.35, 1, 1, 0]
  );
  // Ring 1 draws in from 12 o'clock (where the incoming line lands) ...
  const coilOffset = useTransform(stageSmooth, [0.115, 0.188], [100, 0]);
  const coilRingOpacity = useTransform(stageSmooth, [0.11, 0.125, 0.19, 0.195], [0, 1, 1, 0]);
  // ... and later unwinds back into 6 o'clock, where the bridge line departs.
  const ring1UncoilOffset = useTransform(stageSmooth, [0.195, 0.255], [0, 100]);
  const ring1UncoilOpacity = useTransform(stageSmooth, [0.19, 0.195, 0.25, 0.265], [0, 1, 1, 0]);
  const segRingOpacity = useTransform(
    stageSmooth,
    [0.145, 0.18, 0.21, 0.25],
    [0, 0.9, 0.7, 0]
  );
  const outerRingRotate = useTransform(stageSmooth, [0.075, 0.27], [38, -28]);
  const ringScale = useTransform(
    stageSmooth,
    [0.03, 0.16, 0.22, 0.28],
    [0.92, 1, 1, 0.94]
  );
  const junctionSparkOpacity = useTransform(
    stageSmooth,
    [0.105, 0.125, 0.19, 0.23],
    [0, 1, 1, 0]
  );

  // Lead line height tracks the ring's live 12 o'clock edge (the ring scales 0.92 -> 1).
  const leadStringHeight = useMotionTemplate`calc(50% - ${RING1_R} * ${ringScale} + 1px)`;

  // Connecting Bridge Line 1: always spans exactly Ring 1's 6 o'clock edge -> Ring 2's 12 o'clock edge
  // (top/height are derived from both rings' live positions, so it can never detach from either).
  // It is drawn out of Ring 1 as the ring unwinds, then absorbed into Ring 2 as that ring coils in.

  // Phase B: Ring 2 + Card 1 ($ curl whoami) — Slides UP together (+78vh -> 0vh -> -78vh)
  const ring2GroupY = useTransform(
    stageSmooth,
    [0.21, 0.3, 0.45, 0.54],
    ['78vh', '0vh', '0vh', '-78vh']
  );
  const ring2GroupOpacity = useTransform(
    stageSmooth,
    [0.21, 0.28, 0.46, 0.53],
    [0, 1, 1, 0]
  );
  // Ring 2 coils in from 12 o'clock, then unwinds into 6 o'clock (where Bridge 2 departs).
  const card1RingCoilOffset = useTransform(stageSmooth, [0.275, 0.35], [100, 0]);
  const card1CoilOpacity = useTransform(stageSmooth, [0.445, 0.45], [1, 0]);
  const card1UncoilOffset = useTransform(stageSmooth, [0.45, 0.51], [0, 100]);
  const card1UncoilOpacity = useTransform(stageSmooth, [0.445, 0.45, 0.505, 0.52], [0, 1, 1, 0]);

  // Sideways moving ribbons subtly anchor backdrop depth across Card 1 & Orbital Wheel
  const ribbonsOpacity = useTransform(
    stageSmooth,
    [0.28, 0.35, 0.55, 0.88, 0.94],
    [0, 0.85, 0.65, 0.4, 0]
  );

  // Connecting Bridge Line 2: spans Ring 2's 6 o'clock edge -> Ring 3's 12 o'clock edge (see Bridge 1).

  // Phase C: Ring 3 + Orbital Profiles — Slides UP together (+78vh -> 0vh), holds, dismantles & slides UP
  const ring3GroupY = useTransform(
    stageSmooth,
    [0.47, 0.56, 0.88, 0.97],
    ['78vh', '0vh', '0vh', '-58vh']
  );
  const ring3GroupOpacity = useTransform(
    stageSmooth,
    [0.47, 0.54, 0.89, 0.96],
    [0, 1, 1, 0]
  );
  // Ring 3 coils in from 12 o'clock (Bridge 2 lands there), then unwinds into 6 o'clock where the exit line leaves.
  const orbitRingCoilOffset = useTransform(stageSmooth, [0.535, 0.61], [100, 0]);
  const orbitCoilOpacity = useTransform(stageSmooth, [0.875, 0.88], [0.72, 0]);
  const orbitUncoilOffset = useTransform(stageSmooth, [0.88, 0.94], [0, 100]);
  const orbitUncoilOpacity = useTransform(stageSmooth, [0.875, 0.88, 0.935, 0.955], [0, 0.72, 0.72, 0]);
  const satelliteSpread = useTransform(stageSmooth, [0.54, 0.63], [0, 1]);
  const wheelOuterRotate = useTransform(stageSmooth, [0.54, 0.94], [-18, 32]);

  // ---- Bridge lines (declared after all three ring groups so they can read every ring's live Y) ----
  const bridge1Top = useMotionTemplate`calc(50% + ${ring1GroupY} + ${RING1_R} * ${ringScale})`;
  const bridge1Height = useMotionTemplate`max(0px, calc(${ring2GroupY} - ${ring1GroupY} - ${RING1_R} * ${ringScale} - ${RING2_R}))`;
  const bridge1ScaleY = useTransform(stageSmooth, [0.195, 0.245], [0, 1]);
  const bridge1Retract = useTransform(stageSmooth, [0.285, 0.34], [1, 0]);
  const bridge1Opacity = useTransform(stageSmooth, [0.19, 0.2, 0.34, 0.35], [0, 1, 1, 0]);
  const bridge1TipY = useTransform(stageSmooth, [0.195, 0.245], ['0%', '100%']);
  const bridge1TipOpacity = useTransform(stageSmooth, [0.195, 0.2, 0.24, 0.26], [0, 1, 1, 0]);

  const bridge2Top = useMotionTemplate`calc(50% + ${ring2GroupY} + ${RING2_R})`;
  const bridge2Height = useMotionTemplate`max(0px, calc(${ring3GroupY} - ${ring2GroupY} - ${RING2_R} - ${ring3RadiusPx}px))`;
  const bridge2ScaleY = useTransform(stageSmooth, [0.455, 0.505], [0, 1]);
  const bridge2Retract = useTransform(stageSmooth, [0.545, 0.6], [1, 0]);
  const bridge2Opacity = useTransform(stageSmooth, [0.45, 0.46, 0.6, 0.61], [0, 1, 1, 0]);
  const bridge2TipY = useTransform(stageSmooth, [0.455, 0.505], ['0%', '100%']);
  const bridge2TipOpacity = useTransform(stageSmooth, [0.455, 0.46, 0.5, 0.52], [0, 1, 1, 0]);

  // Reverse Ending Line Animation: leaves Ring 3's 6 o'clock edge, drops to a clean T-junction with
  // the rainbow bar at the bottom, then drains into the bar (so it never floats detached from anything).
  const exitLineScaleY = useTransform(stageSmooth, [0.9, 0.945], [0, 1]);
  const exitLineRetract = useTransform(stageSmooth, [0.958, 0.985], [1, 0]);
  const exitLineOpacity = useTransform(
    stageSmooth,
    [0.895, 0.92, 0.985, 1.0],
    [0, 1, 1, 0]
  );
  const exitLineOnlyOpacity = useTransform(stageSmooth, [0.895, 0.9, 0.985, 0.99], [0, 1, 1, 0]);
  const exitTipY = useTransform(stageSmooth, [0.9, 0.945], ['0%', '100%']);
  const exitTipOpacity = useTransform(stageSmooth, [0.9, 0.905, 0.985, 0.99], [0, 1, 1, 0]);
  const exitBarScaleX = useTransform(stageSmooth, [0.945, 0.985], [0, 1]);
  const exitLineTop = useMotionTemplate`calc(50% + ${ring3GroupY} + ${ring3RadiusPx}px)`;

  const mailtoHref = useMemo(() => {
    const subjectPrefix = `[${selectedTopic}]`;
    const subject = senderName.trim()
      ? `${subjectPrefix} Inquiry from ${senderName.trim()}`
      : `${subjectPrefix} Hello Aswanth`;
    const bodyLines = [
      messageText.trim() ||
        `Hi Aswanth,\n\nReaching out regarding ${selectedTopic.toLowerCase()}.`,
      senderName.trim() ? `\n— ${senderName.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;
  }, [messageText, selectedTopic, senderName]);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(RAW_COMMAND);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      setCopiedCmd(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cmdCardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleSelectOrbitNode = (idx: number) => {
    selectOrbitIndex(idx, true);
  };

  const activeLink = VERIFIED_LINKS[selectedIdx] ?? VERIFIED_LINKS[0];
  const activeMeta = PROFILE_META[activeLink.label] ?? {
    subtitle: 'Verified profile',
    handle: activeLink.url,
    logo: <ArrowUpRight className="h-6 w-6" aria-hidden="true" />,
  };

  const orbitRadiusPx = isDesktop ? 196 : 108;
  const arenaSizePx = isDesktop ? 454 : 268;
  const arenaCenterPx = arenaSizePx / 2;
  const halfSectorRad = (15 * Math.PI) / 180; // 30-degree sector (-15deg to +15deg)
  const sx = arenaCenterPx + orbitRadiusPx * Math.cos(halfSectorRad);
  const syTop = arenaCenterPx - orbitRadiusPx * Math.sin(halfSectorRad);
  const syBottom = arenaCenterPx + orbitRadiusPx * Math.sin(halfSectorRad);
  const sectorPathD = `M ${arenaCenterPx} ${arenaCenterPx} L ${sx.toFixed(2)} ${syTop.toFixed(2)} A ${orbitRadiusPx} ${orbitRadiusPx} 0 0 1 ${sx.toFixed(2)} ${syBottom.toFixed(2)} Z`;

  const card1Content = (
    <div
      ref={cmdCardRef}
      onPointerMove={handleCardPointerMove}
      className="relative z-20 mx-auto flex w-full max-w-[560px] flex-col items-center justify-center px-4 py-8 text-center"
    >
      {/* Concentric Google-Gradient Orbital Halo Framing the Hub */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(92vw,470px)] w-[min(92vw,470px)] -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(8,10,16,0.96) 48%, rgba(6,7,11,0.82) 72%, rgba(6,7,11,0) 100%)',
          }}
        />
        {!prefersReducedMotion ? (
          <motion.div
            className="absolute inset-4 rounded-full opacity-90"
            style={{ background: spotlightBg }}
          />
        ) : null}
        <motion.svg
          viewBox="0 0 460 460"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
          className="h-full w-full"
          fill="none"
        >
          <circle
            cx="230"
            cy="230"
            r="224"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
          <circle
            cx="230"
            cy="230"
            r="204"
            stroke="url(#radial-hub-grad)"
            strokeWidth="1.5"
            strokeDasharray="14 10 56 12"
            opacity="0.72"
          />
          <defs>
            <linearGradient
              id="radial-hub-grad"
              x1="26"
              y1="26"
              x2="434"
              y2="434"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4285F4" />
              <stop offset="0.33" stopColor="#EA4335" />
              <stop offset="0.66" stopColor="#FBBC05" />
              <stop offset="1" stopColor="#34A853" />
            </linearGradient>
          </defs>
        </motion.svg>
      </div>

      {/* Header Micro-Line Matching Circular Stage Aesthetic */}
      <div className="flex items-center justify-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-zinc-400">
        <Terminal className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
        <span>{PROFILE.handle}</span>
        <span className="text-zinc-600">·</span>
        <span className="tabular-nums text-zinc-500">{localTime} IST</span>
      </div>

      {/* Centered Google-Spectrum Ringed Command Bar */}
      <div className="relative mt-5 w-full max-w-[420px] rounded-full p-[1.5px] shadow-[0_18px_48px_rgba(0,0,0,0.7)]">
        <div
          className="google-gradient-bar pointer-events-none absolute inset-0 rounded-full opacity-75"
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between gap-2 rounded-full bg-[#090B11] py-2 pr-2 pl-4">
          <div className="min-w-0 truncate font-mono text-xs sm:text-[13px]">
            <span className="google-gradient-text mr-2 font-bold select-none">
              $
            </span>
            <code className="font-semibold tracking-tight text-white">
              {RAW_COMMAND}
            </code>
          </div>
          <AnimatedCopyButton
            copied={copiedCmd}
            idleLabel="Copy"
            copiedLabel="Copied!"
            onClick={handleCopyCommand}
            variant="compact"
          />
        </div>
      </div>

      {/* Understated Mode Switch */}
      <div
        className="mt-5 flex items-center justify-center gap-6"
        role="tablist"
        aria-label="Contact channel mode"
      >
        <Magnetic strength={0.22}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'whoami'}
            onClick={() => setActiveTab('whoami')}
            className={`relative pb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
              activeTab === 'whoami'
                ? 'text-white'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            whoami
            {activeTab === 'whoami' ? (
              <span className="google-gradient-bar absolute inset-x-0 bottom-0 h-[1.5px]" />
            ) : null}
          </button>
        </Magnetic>
        <Magnetic strength={0.22}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'compose'}
            onClick={() => setActiveTab('compose')}
            className={`relative pb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
              activeTab === 'compose'
                ? 'text-white'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            Message
            {activeTab === 'compose' ? (
              <span className="google-gradient-bar absolute inset-x-0 bottom-0 h-[1.5px]" />
            ) : null}
          </button>
        </Magnetic>
      </div>

      {activeTab === 'whoami' ? (
        <div className="mt-5 flex flex-col items-center">
          <Magnetic strength={0.18}>
            <a
              href={`mailto:${PROFILE.email}`}
              className="text-base font-bold tracking-tight text-white transition-colors hover:text-[#8AB4F8] sm:text-lg"
            >
              {PROFILE.email}
            </a>
          </Magnetic>

          <p className="mt-1.5 font-mono text-[11px] text-zinc-400">
            NASA VDP Hall of Fame · PSF Fellow Nominee
          </p>

          <div className="mt-5 flex items-center justify-center gap-3">
            <AnimatedCopyButton
              copied={copiedEmail}
              idleLabel="Copy Email"
              copiedLabel="Copied!"
              onClick={handleCopyEmail}
              variant="pill"
            />
            <Magnetic strength={0.3}>
              <a
                href={`mailto:${PROFILE.email}`}
                className="group relative inline-flex min-h-[36px] items-center gap-1.5 overflow-hidden rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4]"
              >
                <Mail className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-6" aria-hidden="true" />
                <span>Write</span>
                <span
                  className="google-gradient-bar pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>
            </Magnetic>
          </div>
        </div>
      ) : (
        <div className="mt-4 w-full max-w-[340px] space-y-3 text-left">
          <div
            className="flex flex-wrap items-center justify-center gap-3"
            role="group"
            aria-label="Inquiry focus"
          >
            {TOPICS.map((topic) => {
              const isSelected = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`whitespace-nowrap border-b pb-0.5 font-mono text-[10.5px] transition-colors ${
                    isSelected
                      ? 'border-white font-semibold text-white'
                      : 'border-transparent text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            aria-label="Your name"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your name"
            className="w-full border-b border-white/15 bg-transparent py-1.5 text-center text-xs text-white placeholder:text-zinc-600 focus:border-[#4285F4] focus:outline-none"
          />
          <input
            type="text"
            aria-label="Brief message"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Project scope, advisory, or note..."
            className="w-full border-b border-white/15 bg-transparent py-1.5 text-center text-xs text-white placeholder:text-zinc-600 focus:border-[#4285F4] focus:outline-none"
          />

          <div className="flex items-center justify-center pt-1">
            <Magnetic strength={0.3}>
              <a
                href={mailtoHref}
                className="group relative inline-flex min-h-[36px] items-center gap-1.5 overflow-hidden rounded-full bg-white px-5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-900 hover:text-white"
              >
                <span>Send Note</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                <span
                  className="google-gradient-bar pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>
            </Magnetic>
          </div>
        </div>
      )}
    </div>
  );

  // =========================================================================
  // BESPOKE 8-STATION ORBITAL CHRONOGRAPH ARENA (30° GRADIENT SECTOR)
  // =========================================================================
  const orbitalArena = (
    <div className="relative z-20 mx-auto flex w-full max-w-[1060px] flex-col items-center justify-center px-2">
      {/* Orbital Dial Arena */}
      <div
        className="relative flex items-center justify-center"
        style={{
          width: arenaSizePx,
          height: arenaSizePx,
        }}
      >
        {/* Coiling Entry Ring for Orbital Profiles (forms from Drop Line 2 at 12 o'clock) */}
        {!prefersReducedMotion ? (
          <svg
            viewBox="0 0 460 460"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <motion.circle
              cx="230"
              cy="230"
              r="220"
              pathLength={100}
              strokeDasharray="100 100"
              stroke="url(#orbital-dial-grad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              transform="rotate(-90 230 230)"
              style={{ strokeDashoffset: orbitRingCoilOffset, opacity: orbitCoilOpacity }}
            />
            {/* Unwinds into 6 o'clock where the exit line leaves */}
            <motion.circle
              cx="230"
              cy="230"
              r="220"
              pathLength={100}
              strokeDasharray="100 100"
              stroke="url(#orbital-dial-grad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              transform="rotate(90 230 230)"
              style={{ strokeDashoffset: orbitUncoilOffset, opacity: orbitUncoilOpacity }}
            />
          </svg>
        ) : null}

        {/* Continuous Living Segmented Outer Chronograph Ring (scroll-reactive + ambient rotation) */}
        <motion.div
          style={
            prefersReducedMotion ? undefined : { rotate: wheelOuterRotate }
          }
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <motion.svg
            viewBox="0 0 460 460"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="h-full w-full"
            fill="none"
          >
            <circle
              cx="230"
              cy="230"
              r="220"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <circle
              cx="230"
              cy="230"
              r="198"
              stroke="url(#orbital-dial-grad)"
              strokeWidth="1.6"
              strokeDasharray="10 12 48 10"
              opacity="0.78"
            />
            <defs>
              <linearGradient
                id="orbital-dial-grad"
                x1="32"
                y1="32"
                x2="428"
                y2="428"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#4285F4" />
                <stop offset="0.33" stopColor="#EA4335" />
                <stop offset="0.66" stopColor="#FBBC05" />
                <stop offset="1" stopColor="#34A853" />
              </linearGradient>
            </defs>
          </motion.svg>
        </motion.div>

        {/* Counter-Rotating Inner Fine Reticle Ring */}
        <motion.svg
          viewBox="0 0 460 460"
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="230"
            cy="230"
            r="142"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
            strokeDasharray="4 7"
          />
        </motion.svg>

        {/* Sweeping 30-Degree Google-Gradient Radar Sector — Shortest-Path Rotation */}
        <motion.div
          style={{
            rotate: prefersReducedMotion ? -90 : spokeRotate,
          }}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full will-change-transform"
          aria-hidden="true"
        >
          <svg
            viewBox={`0 0 ${arenaSizePx} ${arenaSizePx}`}
            className="h-full w-full"
            fill="none"
          >
            <defs>
              <linearGradient
                id="orbital-sector-fill"
                x1={arenaCenterPx}
                y1={arenaCenterPx}
                x2={arenaCenterPx + orbitRadiusPx}
                y2={arenaCenterPx}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#4285F4" stopOpacity="0.06" />
                <stop offset="38%" stopColor="#EA4335" stopOpacity="0.18" />
                <stop offset="72%" stopColor="#FBBC05" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#34A853" stopOpacity="0.34" />
              </linearGradient>
              <linearGradient
                id="orbital-sector-edge"
                x1={arenaCenterPx}
                y1={arenaCenterPx}
                x2={arenaCenterPx + orbitRadiusPx}
                y2={arenaCenterPx}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#4285F4" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#EA4335" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#34A853" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path
              d={sectorPathD}
              fill="url(#orbital-sector-fill)"
              stroke="url(#orbital-sector-edge)"
              strokeWidth="1"
            />
          </svg>
        </motion.div>

        {/* 8 Orbiting Satellite Line-Art Logo Nodes */}
        {VERIFIED_LINKS.map((item, idx) => {
          const meta = PROFILE_META[item.label] ?? {
            subtitle: 'Verified profile',
            handle: item.url,
            logo: <ArrowUpRight className="h-5 w-5" aria-hidden="true" />,
          };
          const angleRad =
            ((-90 + idx * (360 / VERIFIED_LINKS.length)) * Math.PI) / 180;
          const targetX = Math.cos(angleRad) * orbitRadiusPx;
          const targetY = Math.sin(angleRad) * orbitRadiusPx;

          return (
            <OrbitalSatelliteNode
              key={item.label}
              label={item.label}
              targetX={targetX}
              targetY={targetY}
              satelliteSpread={satelliteSpread}
              isSelected={selectedIdx === idx}
              prefersReducedMotion={prefersReducedMotion}
              logo={meta.logo}
              onSelect={() => handleSelectOrbitNode(idx)}
            />
          );
        })}

        {/* Desktop Center Core Focal Display Inside the Ring */}
        <div className="relative z-30 hidden h-[252px] w-[252px] flex-col items-center justify-center rounded-full border border-white/15 bg-[#07090E] p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.9)] md:flex">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeLink.label}
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <motion.div
                className="mb-2.5 flex h-10 w-10 items-center justify-center text-white"
                initial={prefersReducedMotion ? undefined : { scale: 0.72, rotate: -10 }}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: 1, rotate: 0, y: [0, -2.5, 0] }
                }
                transition={{
                  scale: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                  rotate: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
                }}
              >
                {activeMeta.logo}
              </motion.div>

              <h3 className="text-lg font-black tracking-tight text-white">
                {activeLink.label}
              </h3>

              <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                {activeMeta.handle}
              </p>

              <p className="mt-2 line-clamp-2 max-w-[20ch] text-[11px] leading-snug text-zinc-500">
                {activeMeta.subtitle}
              </p>

              <Magnetic strength={0.28}>
                <a
                  href={activeLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative mt-3.5 inline-flex min-h-[36px] items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4]"
                >
                  <span>Open Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  <span
                    className="google-gradient-bar pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </Magnetic>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Center Logo Hub (Compact inside 268px ring; text sits cleanly below) */}
        <div className="relative z-30 flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full border border-white/15 bg-[#07090E] p-3 text-center shadow-2xl md:hidden">
          <motion.div
            key={`mob-${activeLink.label}`}
            initial={prefersReducedMotion ? undefined : { scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="h-8 w-8 text-white"
          >
            {activeMeta.logo}
          </motion.div>
          <span className="mt-1 font-mono text-[10px] tabular-nums text-zinc-400">
            {String(selectedIdx + 1).padStart(2, '0')} /{' '}
            {String(VERIFIED_LINKS.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Mobile Active Profile Readout Panel */}
      <div className="mt-4 w-full max-w-[360px] rounded-2xl border border-white/12 bg-[#080A0F] p-4 text-center md:hidden">
        <div className="flex items-baseline justify-center gap-2">
          <h3 className="text-base font-bold text-white">{activeLink.label}</h3>
          <span className="font-mono text-[11px] text-zinc-400">
            {activeMeta.handle}
          </span>
        </div>
        <p className="mt-1 text-xs text-zinc-400">{activeMeta.subtitle}</p>
        <a
          href={activeLink.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-zinc-950"
        >
          <span>Open {activeLink.label}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );

  return (
    <section
      id="contact"
      className="relative overflow-x-clip bg-gradient-to-b from-[#06070B] via-[#06070B] to-[#050508]"
    >
      {/* =====================================================================
          1. UNIFIED ONE-PAGER FINALE CHOREOGRAPHY:
             String -> Ring -> Card 1 (whoami) -> Orbital Verified Network
         ===================================================================== */}
      {!prefersReducedMotion ? (
        <div ref={stageRef} className="relative h-[900svh]">
          <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-4 sm:px-6">
            {/* Custom "signal chart" backdrop behind every ring / card */}
            <ContactBackdrop progress={stageSmooth} />

            {/* Incoming Vertical Timeline String feeding cleanly into 12 o'clock */}
            <motion.div
              style={{
                height: leadStringHeight,
                opacity: leadStringOpacity,
              }}
              className="pointer-events-none absolute top-0 left-1/2 z-10 w-[2px] -translate-x-1/2"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleY: leadStringRetractY }}
                className="h-full w-full origin-bottom bg-[linear-gradient(180deg,#34A853,#FBBC05,#EA4335,#4285F4)] will-change-transform"
              />
              <motion.div
                style={{ top: incomingTipY, opacity: incomingTipOpacity }}
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_4px_rgba(66,133,244,0.8)]"
              />
            </motion.div>

            {/* GROUP 1: Ring 1 + OPEN CHANNEL — Slides UP together as Ring 1 clips off */}
            <motion.div
              style={{ y: ring1GroupY, opacity: ring1GroupOpacity }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
              aria-hidden="true"
            >
              <motion.div
                style={{ scale: ringScale }}
                className="relative flex items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="0 0 420 420"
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
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                  />
                  <motion.circle
                    cx="210"
                    cy="210"
                    r="172"
                    pathLength={100}
                    strokeDasharray="100 100"
                    stroke="url(#contact-recoil-grad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    transform="rotate(-90 210 210)"
                    style={{ strokeDashoffset: coilOffset, opacity: coilRingOpacity }}
                  />
                  {/* Unwinds back into 6 o'clock (starts there) where the bridge line departs */}
                  <motion.circle
                    cx="210"
                    cy="210"
                    r="172"
                    pathLength={100}
                    strokeDasharray="100 100"
                    stroke="url(#contact-recoil-grad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    transform="rotate(90 210 210)"
                    style={{ strokeDashoffset: ring1UncoilOffset, opacity: ring1UncoilOpacity }}
                  />
                  <defs>
                    <linearGradient
                      id="contact-recoil-grad"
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
                </svg>

                <motion.svg
                  viewBox="0 0 420 420"
                  style={{ rotate: outerRingRotate, opacity: segRingOpacity }}
                  className="absolute inset-0 h-[min(78vw,400px)] w-[min(78vw,400px)] will-change-transform"
                  fill="none"
                >
                  <circle
                    cx="210"
                    cy="210"
                    r="172"
                    stroke="url(#contact-seg-grad)"
                    strokeWidth="2.1"
                    strokeDasharray="16 10 86 14"
                  />
                  <defs>
                    <linearGradient
                      id="contact-seg-grad"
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

                <motion.div
                  style={{ opacity: junctionSparkOpacity }}
                  className="absolute top-[9%] left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_20px_5px_rgba(66,133,244,0.85)]"
                />
              </motion.div>

              <div className="pointer-events-none absolute z-10 w-full max-w-[700px] px-4 text-center">
                <h2
                  className="text-[clamp(2.2rem,5.8vw,4.1rem)] font-black uppercase leading-[0.9] tracking-[-0.04em] text-white"
                  style={{ textWrap: 'balance' }}
                >
                  Open{' '}
                  <span className="google-gradient-text block sm:inline">
                    Channel
                  </span>
                </h2>
              </div>
            </motion.div>

            {/* Kinetic Sideways Ribbons (Pure GPU CSS Keyframes) */}
            <motion.div
              style={{ opacity: ribbonsOpacity }}
              className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-20 overflow-hidden sm:gap-28"
              aria-hidden="true"
            >
              <div className="flex w-max whitespace-nowrap">
                <div className="animate-marquee flex items-center gap-10">
                  {[...MARQUEE_TOP, ...MARQUEE_TOP].map((item, i) => (
                    <span
                      key={`top-${i}`}
                      className="font-mono text-2xl font-black uppercase tracking-[0.14em] text-white/[0.045] sm:text-4xl"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex w-max whitespace-nowrap">
                <div className="animate-marquee-reverse flex items-center gap-10">
                  {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((item, i) => (
                    <span
                      key={`bot-${i}`}
                      className="font-mono text-2xl font-black uppercase tracking-[0.14em] text-[#4285F4]/[0.07] sm:text-4xl"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Connecting Bridge Line 1: Travels smoothly between Ring 1 (6 o'clock) and Ring 2 (12 o'clock) */}
            <motion.div
              style={{
                top: bridge1Top,
                height: bridge1Height,
                opacity: bridge1Opacity,
              }}
              className="pointer-events-none absolute left-1/2 z-10 w-[2px] -translate-x-1/2"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleY: bridge1ScaleY }}
                className="h-full w-full origin-top will-change-transform"
              >
                <motion.div
                  style={{ scaleY: bridge1Retract }}
                  className="h-full w-full origin-bottom bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] will-change-transform"
                />
              </motion.div>
              <motion.div
                style={{ top: bridge1TipY, opacity: bridge1TipOpacity }}
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_4px_rgba(66,133,244,0.85)]"
              />
            </motion.div>

            {/* GROUP 2: Ring 2 + Card 1 ($ curl whoami) — Slides UP together (+78vh -> 0vh -> -78vh) */}
            <motion.div
              style={{ y: ring2GroupY, opacity: ring2GroupOpacity }}
              className={`absolute inset-x-4 z-20 flex items-center justify-center will-change-transform sm:inset-x-6 ${
                stagePhase === 'card1'
                  ? 'pointer-events-auto'
                  : 'pointer-events-none'
              }`}
            >
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 460 460"
                  className="h-[min(92vw,470px)] w-[min(92vw,470px)]"
                  fill="none"
                >
                  <defs>
                    <linearGradient
                      id="card1-coil-grad"
                      x1="26"
                      y1="26"
                      x2="434"
                      y2="434"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#4285F4" />
                      <stop offset="0.33" stopColor="#EA4335" />
                      <stop offset="0.66" stopColor="#FBBC05" />
                      <stop offset="1" stopColor="#34A853" />
                    </linearGradient>
                  </defs>
                  <motion.circle
                    cx="230"
                    cy="230"
                    r="224"
                    pathLength={100}
                    strokeDasharray="100 100"
                    stroke="url(#card1-coil-grad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    transform="rotate(-90 230 230)"
                    style={{ strokeDashoffset: card1RingCoilOffset, opacity: card1CoilOpacity }}
                  />
                  <motion.circle
                    cx="230"
                    cy="230"
                    r="224"
                    pathLength={100}
                    strokeDasharray="100 100"
                    stroke="url(#card1-coil-grad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    transform="rotate(90 230 230)"
                    style={{ strokeDashoffset: card1UncoilOffset, opacity: card1UncoilOpacity }}
                  />
                </svg>
              </div>
              {card1Content}
            </motion.div>

            {/* Connecting Bridge Line 2: Travels smoothly between Ring 2 (6 o'clock) and Ring 3 (12 o'clock) */}
            <motion.div
              style={{
                top: bridge2Top,
                height: bridge2Height,
                opacity: bridge2Opacity,
              }}
              className="pointer-events-none absolute left-1/2 z-10 w-[2px] -translate-x-1/2"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleY: bridge2ScaleY }}
                className="h-full w-full origin-top will-change-transform"
              >
                <motion.div
                  style={{ scaleY: bridge2Retract }}
                  className="h-full w-full origin-bottom bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] will-change-transform"
                />
              </motion.div>
              <motion.div
                style={{ top: bridge2TipY, opacity: bridge2TipOpacity }}
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_4px_rgba(66,133,244,0.85)]"
              />
            </motion.div>

            {/* GROUP 3: Ring 3 + 8-Station Orbital Chronograph Wheel — Slides UP together (+78vh -> 0vh -> -58vh) */}
            <motion.div
              style={{ y: ring3GroupY, opacity: ring3GroupOpacity }}
              className={`absolute inset-x-2 z-20 flex items-center justify-center will-change-transform sm:inset-x-6 ${
                stagePhase === 'orbit'
                  ? 'pointer-events-auto'
                  : 'pointer-events-none'
              }`}
            >
              {orbitalArena}
            </motion.div>

            {/* Reverse Ending Line Animation: Ring 3 dismantles -> Line drops down to bottom edge + rainbow bar */}
            <motion.div
              style={{
                top: exitLineTop,
                opacity: exitLineOnlyOpacity,
              }}
              className="pointer-events-none absolute bottom-[17px] left-1/2 z-10 w-[2px] -translate-x-1/2"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleY: exitLineScaleY }}
                className="h-full w-full origin-top will-change-transform"
              >
                <motion.div
                  style={{ scaleY: exitLineRetract }}
                  className="h-full w-full origin-bottom bg-[linear-gradient(180deg,#4285F4,#EA4335,#FBBC05,#34A853)] will-change-transform"
                />
              </motion.div>
              <motion.div
                style={{ top: exitTipY, opacity: exitTipOpacity }}
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_4px_rgba(66,133,244,0.85)]"
              />
            </motion.div>

            <motion.div
              style={{ scaleX: exitBarScaleX, opacity: exitLineOpacity }}
              className="google-gradient-bar pointer-events-none absolute bottom-4 left-1/2 z-10 h-[2px] w-[min(76vw,480px)] -translate-x-1/2 origin-center rounded-full will-change-transform"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1160px] space-y-14 px-4 py-16 sm:px-6">
          {card1Content}
          {orbitalArena}
        </div>
      )}
    </section>
  );
}
