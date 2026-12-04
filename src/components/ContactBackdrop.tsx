import { memo, useEffect } from 'react';
import {
  motion,
  type MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

interface ContactBackdropProps {
  /** Scroll progress of the Contact stage (0..1). Drives gentle parallax / rotation. */
  progress: MotionValue<number>;
}

// Fine film grain as an inline SVG (static, no runtime cost).
const GRAIN_URL = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

const FADE_EDGES =
  'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)';

/**
 * "Signal chart" backdrop for the Contact stage: a rotating orbital graticule with degree ticks,
 * satellites on their own orbits, radar pulses and a slow sweep emanating from the rings, a
 * parallax dot-matrix, drifting aurora, cursor-reactive light, HUD frame + film grain.
 * Everything animates with transforms/opacity only (compositor-friendly).
 */
function ContactBackdropImpl({ progress }: ContactBackdropProps) {
  // Scroll-linked parallax / rotation
  const dotsY = useTransform(progress, [0, 1], [0, -240]);
  const dotsAccentY = useTransform(progress, [0, 1], [0, -420]);
  const chartRotate = useTransform(progress, [0, 1], [-24, 66]);
  const chartScale = useTransform(progress, [0, 0.5, 1], [0.92, 1.04, 0.98]);

  // Cursor-reactive light
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 70, damping: 18, mass: 0.6 });

  useEffect(() => {
    mx.set(window.innerWidth / 2 - 260);
    my.set(window.innerHeight / 2 - 260);
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX - 260);
      my.set(e.clientY - 260);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  return (
    <div
      className="cbd-root pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{ WebkitMaskImage: FADE_EDGES, maskImage: FADE_EDGES }}
      aria-hidden="true"
    >
      {/* Base vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 62% at 50% 50%, #0B0E18 0%, #070911 52%, #040508 100%)',
        }}
      />

      {/* Drifting aurora (radial gradients, no blur filters) */}
      <div
        className="cbd-drift-a absolute -top-[18%] -left-[14%] h-[78%] w-[62%]"
        style={{
          background:
            'radial-gradient(closest-side, rgba(66,133,244,0.17), rgba(66,133,244,0.05) 55%, transparent 100%)',
        }}
      />
      <div
        className="cbd-drift-b absolute -right-[16%] -bottom-[22%] h-[82%] w-[64%]"
        style={{
          background:
            'radial-gradient(closest-side, rgba(234,67,53,0.13), rgba(251,188,5,0.05) 55%, transparent 100%)',
        }}
      />
      <div
        className="cbd-drift-c absolute top-[38%] -right-[8%] h-[46%] w-[34%]"
        style={{
          background:
            'radial-gradient(closest-side, rgba(52,168,83,0.10), transparent 100%)',
        }}
      />

      {/* Parallax dot-matrix: fine field + sparse accent nodes, both radially masked */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 62% 56% at 50% 50%, #000 0%, rgba(0,0,0,0.55) 45%, transparent 82%)',
          maskImage:
            'radial-gradient(ellipse 62% 56% at 50% 50%, #000 0%, rgba(0,0,0,0.55) 45%, transparent 82%)',
        }}
      >
        <motion.div
          style={{
            y: dotsY,
            backgroundImage:
              'radial-gradient(circle, rgba(255,255,255,0.20) 0.9px, transparent 1.3px)',
            backgroundSize: '28px 28px',
          }}
          className="absolute -inset-x-0 -inset-y-[260px] will-change-transform"
        />
        <motion.div
          style={{
            y: dotsAccentY,
            backgroundImage:
              'radial-gradient(circle, rgba(66,133,244,0.55) 1.5px, transparent 2.4px)',
            backgroundSize: '112px 112px',
            backgroundPosition: '14px 14px',
          }}
          className="absolute -inset-x-0 -inset-y-[440px] will-change-transform"
        />
      </div>

      {/* Radar pulses emanating from behind the rings */}
      <div className="absolute inset-0">
        {[
          { delay: '0s', color: 'rgba(66,133,244,0.55)' },
          { delay: '3.4s', color: 'rgba(234,67,53,0.45)' },
          { delay: '6.8s', color: 'rgba(52,168,83,0.45)' },
        ].map((p) => (
          <div
            key={p.delay}
            className="cbd-pulse absolute inset-0 m-auto rounded-full"
            style={{
              width: 'min(92vmin, 820px)',
              height: 'min(92vmin, 820px)',
              border: `1px solid ${p.color}`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Slow radar sweep (conic wedge masked to an annulus) */}
      <div
        className="cbd-sweep absolute inset-0 m-auto rounded-full"
        style={{
          width: 'min(118vmin, 1080px)',
          height: 'min(118vmin, 1080px)',
          background:
            'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(66,133,244,0.04) 332deg, rgba(251,188,5,0.06) 352deg, rgba(52,168,83,0.13) 359deg, transparent 360deg)',
          WebkitMaskImage:
            'radial-gradient(circle, transparent 30%, #000 31%, #000 68%, transparent 70%)',
          maskImage:
            'radial-gradient(circle, transparent 30%, #000 31%, #000 68%, transparent 70%)',
        }}
      />

      {/* Orbital graticule: degree ticks, orbits, tilted ellipse, satellites. Scroll rotates it. */}
      <motion.div
        style={{ rotate: chartRotate, scale: chartScale }}
        className="absolute inset-0 m-auto will-change-transform"
        // size set inline so it centres via margin:auto
      >
        <div
          className="absolute inset-0 m-auto"
          style={{ width: 'min(150vmin, 1380px)', height: 'min(150vmin, 1380px)' }}
        >
          <svg viewBox="-500 -500 1000 1000" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id="cbd-g" x1="-1" y1="-1" x2="1" y2="1">
                <stop offset="0" stopColor="#4285F4" />
                <stop offset="0.35" stopColor="#EA4335" />
                <stop offset="0.68" stopColor="#FBBC05" />
                <stop offset="1" stopColor="#34A853" />
              </linearGradient>
            </defs>

            {/* concentric range rings */}
            {[130, 215, 305, 405].map((r) => (
              <circle key={r} r={r} stroke="rgba(255,255,255,0.055)" strokeWidth="1" />
            ))}
            <circle r={260} stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="2 9" />

            {/* radial spokes */}
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="0"
                y1="-130"
                x2="0"
                y2="-470"
                stroke="rgba(255,255,255,0.035)"
                strokeWidth="1"
                transform={`rotate(${i * 30})`}
              />
            ))}

            {/* degree tick ring: minor every 3°, major every 30° */}
            <circle
              r={470}
              pathLength={360}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="8"
              strokeDasharray="0.35 2.65"
              transform="rotate(-0.17)"
            />
            <circle
              r={470}
              pathLength={360}
              stroke="rgba(255,255,255,0.30)"
              strokeWidth="14"
              strokeDasharray="0.5 29.5"
              transform="rotate(-0.25)"
            />
            <circle r={455} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

            {/* cardinal labels */}
            {[
              ['000', 0, -488],
              ['090', 488, 4],
              ['180', 0, 498],
              ['270', -488, 4],
            ].map(([t, x, y]) => (
              <text
                key={String(t)}
                x={x as number}
                y={y as number}
                textAnchor="middle"
                fill="rgba(255,255,255,0.32)"
                fontSize="13"
                letterSpacing="3"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {t}
              </text>
            ))}

            {/* tilted transfer ellipse in Google spectrum */}
            <ellipse
              rx="430"
              ry="158"
              stroke="url(#cbd-g)"
              strokeWidth="1.2"
              strokeDasharray="3 11"
              opacity="0.38"
              transform="rotate(-24)"
            />

            {/* satellites: each on its own orbit with a comet trail */}
            <g className="cbd-sat" style={{ animationDuration: '46s' }}>
              <circle r={305} stroke="#4285F4" strokeWidth="1.6" strokeLinecap="round" pathLength={360} strokeDasharray="34 326" opacity="0.55" />
              <circle cx={305 * Math.cos((34 * Math.PI) / 180)} cy={305 * Math.sin((34 * Math.PI) / 180)} r="9" fill="rgba(66,133,244,0.25)" />
              <circle cx={305 * Math.cos((34 * Math.PI) / 180)} cy={305 * Math.sin((34 * Math.PI) / 180)} r="3.4" fill="#fff" />
            </g>
            <g className="cbd-sat cbd-sat-rev" style={{ animationDuration: '34s' }}>
              <circle r={215} stroke="#EA4335" strokeWidth="1.6" strokeLinecap="round" pathLength={360} strokeDasharray="26 334" opacity="0.5" />
              <circle cx={215 * Math.cos((26 * Math.PI) / 180)} cy={215 * Math.sin((26 * Math.PI) / 180)} r="8" fill="rgba(234,67,53,0.25)" />
              <circle cx={215 * Math.cos((26 * Math.PI) / 180)} cy={215 * Math.sin((26 * Math.PI) / 180)} r="3" fill="#fff" />
            </g>
            <g className="cbd-sat" style={{ animationDuration: '62s' }}>
              <circle r={405} stroke="#34A853" strokeWidth="1.6" strokeLinecap="round" pathLength={360} strokeDasharray="22 338" opacity="0.5" />
              <circle cx={405 * Math.cos((22 * Math.PI) / 180)} cy={405 * Math.sin((22 * Math.PI) / 180)} r="8" fill="rgba(52,168,83,0.25)" />
              <circle cx={405 * Math.cos((22 * Math.PI) / 180)} cy={405 * Math.sin((22 * Math.PI) / 180)} r="3" fill="#fff" />
            </g>
          </svg>
        </div>
      </motion.div>

      {/* Cursor-reactive light */}
      <motion.div
        style={{
          x: sx,
          y: sy,
          background:
            'radial-gradient(circle, rgba(66,133,244,0.13), rgba(52,168,83,0.05) 48%, transparent 70%)',
        }}
        className="absolute top-0 left-0 hidden h-[520px] w-[520px] will-change-transform md:block"
      />

      {/* HUD frame: corner brackets + telemetry */}
      <div className="absolute inset-4 sm:inset-6 md:inset-8">
        <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-white/25" />
        <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-white/25" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-white/25" />
        <span className="absolute right-0 bottom-0 h-5 w-5 border-r border-b border-white/25" />

        <div className="absolute top-2 left-8 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-500 sm:flex">
          <span className="cbd-blink h-1.5 w-1.5 rounded-full bg-[#34A853]" />
          CH·01 — Open Channel
        </div>
        <div className="absolute top-2 right-8 hidden font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-500 sm:block">
          8.5241°N · 76.9366°E
        </div>
        <div className="absolute bottom-2 left-8 hidden font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-600 sm:block">
          Signal ▮▮▮▮▯
        </div>
        <div className="absolute right-8 bottom-2 hidden font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-600 sm:block">
          NodeX-AR / 2026
        </div>
      </div>

      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: GRAIN_URL, backgroundSize: '220px 220px' }}
      />
    </div>
  );
}

export default memo(ContactBackdropImpl);
