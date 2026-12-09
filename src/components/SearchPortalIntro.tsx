import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Mic, Plus } from 'lucide-react';

interface SearchPortalIntroProps {
  onComplete: () => void;
  onZoomStart?: () => void;
}

const TARGET_QUERY = 'Aswanth R';

// Timeline (seconds)
const T = {
  dots0: 0.1,
  dots1: 0.72,
  morph1: 1.36,
  slide0: 1.6,
  slide1: 2.4,
  bar0: 2.25,
  bar1: 2.85,
  zoomIn: 3.55,
  type0: 3.7,
  charStep: 0.14,
  typeHold: 5.2,
  zoomOut: 6.0,
  tilt: 6.85,
  cur0: 6.45,
  cur1: 7.5,
  click: 7.62,
  dive0: 7.8,
  zoomStart: 8.65,
  end: 9.2,
} as const;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInDive = (x: number) => Math.pow(x, 1.35);

interface CamKey {
  t: number;
  fx: number;
  fy: number;
  s: number;
  ry: number;
  rx: number;
  e?: (x: number) => number;
}

interface Layout {
  stageW: number;
  stageH: number;
  logoCy: number;
  barLeft: number;
  barTop: number;
  barW: number;
  barH: number;
  textX0: number;
  textW: number;
  iconX: number;
  iconY: number;
  lensX: number;
  lensY: number;
  btn: { x: number; y: number; w: number; h: number };
  lab: { x: number; y: number; w: number; h: number };
  keys: CamKey[];
}

const GOOGLE = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];

export default function SearchPortalIntro({ onComplete, onZoomStart }: SearchPortalIntroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const dotsRef = useRef<SVGGElement | null>(null);
  const multiRef = useRef<SVGGElement | null>(null);
  const multiInnerRef = useRef<SVGGElement | null>(null);
  const blueGRef = useRef<SVGPathElement | null>(null);
  const oogleRef = useRef<SVGGElement | null>(null);
  const clipRectRef = useRef<SVGRectElement | null>(null);
  const barWrapRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const btnRingRef = useRef<HTMLSpanElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const rigLensRef = useRef<HTMLSpanElement | null>(null);
  const sceneBarRef = useRef<HTMLDivElement | null>(null);
  const sceneBarInRef = useRef<HTMLDivElement | null>(null);
  const scenePillRef = useRef<HTMLDivElement | null>(null);
  const scenePillInRef = useRef<HTMLDivElement | null>(null);
  const sceneLabelRef = useRef<HTMLSpanElement | null>(null);
  const rippleRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const lensInnerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const sceneIconRef = useRef<SVGSVGElement | null>(null);
  const ringRefs = useRef<Array<HTMLDivElement | null>>([]);
  const streakRef = useRef<HTMLDivElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);

  const layoutRef = useRef<Layout | null>(null);
  const doneRef = useRef(false);
  const zoomStartedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onZoomStartRef = useRef(onZoomStart);
  onCompleteRef.current = onComplete;
  onZoomStartRef.current = onZoomStart;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (!zoomStartedRef.current) {
      zoomStartedRef.current = true;
      onZoomStartRef.current?.();
    }
    onCompleteRef.current();
  }, []);

  /** Measure every anchor once (identity transform) in stage coordinates. */
  const measure = useCallback(() => {
    const rig = rigRef.current;
    const stage = stageRef.current;
    const bar = barRef.current;
    const text = textRef.current;
    const icon = iconRef.current;
    const logo = logoRef.current;
    const meas = measureRef.current;
    if (!rig || !stage || !bar || !text || !icon || !logo || !meas || !btnRef.current || !labelRef.current) return;

    // Transform-independent layout: offsetLeft/Top ignore every CSS transform (tilt, zoom, the bar's reveal
    // animation, hover scale), so a resize mid-animation can never skew the measured anchors.
    const pos = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let n: HTMLElement | null = el;
      while (n && n !== stage) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };
    const sr = { width: stage.offsetWidth, height: stage.offsetHeight };
    const br = pos(bar);
    const lr = pos(logo);
    const tr = pos(text);
    const ir = pos(icon);
    const bt = pos(btnRef.current as HTMLElement);
    const lb = pos(labelRef.current as HTMLElement);
    const textW = meas.offsetWidth;

    const vw = window.innerWidth;
    const stageW = sr.width;
    const stageH = sr.height;
    const cx = stageW / 2;
    const logoCy = lr.y + lr.h / 2;
    const barLeft = br.x;
    const barTop = br.y;
    const barCy = barTop + br.h / 2;
    const textX0 = tr.x;
    const iconX = ir.x + ir.w / 2;
    const iconY = ir.y + ir.h / 2;
    // centre of the magnifier's circle (cx 10.5, cy 10.5 in a 24-unit viewBox)
    const lensX = ir.x + ir.w * (10.5 / 24);
    const lensY = ir.y + ir.h * (10.5 / 24);
    const sType = Math.min(3.3, Math.max(2, vw / 340));
    const stageCy = stageH / 2;

    const keys: CamKey[] = [
      { t: 0, fx: cx, fy: logoCy, s: 1.5, ry: 0, rx: 0 },
      { t: 2.9, fx: cx, fy: stageCy, s: 1, ry: 0, rx: 0, e: easeInOutSine },
      { t: T.zoomIn + 0.25, fx: textX0 + 52, fy: barCy, s: sType, ry: 0, rx: 0 },
      { t: T.typeHold, fx: textX0 + textW + 110, fy: barCy, s: sType, ry: 0, rx: 0, e: easeInOutSine },
      { t: T.zoomOut, fx: cx, fy: barCy - 6, s: 1.0, ry: 0, rx: 0 },
      { t: T.tilt + 0.55, fx: cx + br.w * 0.14, fy: barCy, s: 1.12, ry: -30, rx: 7 },
      { t: T.click, fx: lensX, fy: lensY, s: 2.6, ry: 0, rx: 0 },
      { t: T.dive0, fx: lensX, fy: lensY, s: 2.6, ry: 0, rx: 0 },
      { t: T.end, fx: lensX, fy: lensY, s: 600, ry: 0, rx: 0, e: easeInDive },
    ];

    layoutRef.current = {
      stageW,
      stageH,
      logoCy,
      barLeft,
      barTop,
      barW: br.w,
      barH: br.h,
      textX0,
      textW,
      iconX,
      iconY,
      lensX,
      lensY,
      btn: { x: bt.x, y: bt.y, w: bt.w, h: bt.h },
      lab: { x: lb.x, y: lb.y, w: lb.w, h: lb.h },
      keys,
    };
  }, []);

  useLayoutEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measure]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      const id = window.setTimeout(finish, 450);
      return () => window.clearTimeout(id);
    }

    let raf = 0;
    let start = 0;
    let lastCount = -1;
    const setT = (el: Element | null, v: string) => {
      if (el) (el as HTMLElement | SVGElement).style.transform = v;
    };

    const cameraAt = (t: number) => {
      const L = layoutRef.current;
      if (!L) return null;
      const ks = L.keys;
      if (t <= ks[0].t) return ks[0];
      for (let i = 0; i < ks.length - 1; i++) {
        const a = ks[i];
        const b = ks[i + 1];
        if (t >= a.t && t <= b.t) {
          const raw = (t - a.t) / Math.max(0.0001, b.t - a.t);
          const x = (b.e ?? easeInOut)(raw);
          return {
            fx: lerp(a.fx, b.fx, x),
            fy: lerp(a.fy, b.fy, x),
            s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), x)),
            ry: lerp(a.ry, b.ry, x),
            rx: lerp(a.rx, b.rx, x),
          };
        }
      }
      return ks[ks.length - 1];
    };

    const frame = (now: number) => {
      if (!start) start = now;
      const t = (now - start) / 1000;
      const L = layoutRef.current;
      if (L && !doneRef.current) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        /* ---------- Logo: dots -> G -> G slides left, "oogle" slides out from BEHIND it ---------- */
        const dIn = easeInOut(seg(t, T.dots0, T.dots1));
        const morph = easeInOut(seg(t, T.dots1, T.morph1));
        const slideP = easeInOut(seg(t, T.slide0, T.slide1));
        const gx = 102 * (1 - slideP); // current x-offset of the blue G
        if (dotsRef.current) {
          const rot = lerp(0, 220, dIn) + lerp(0, 70, morph);
          const sc = lerp(0.7, 1, dIn) * lerp(1, 0.78, morph);
          dotsRef.current.setAttribute('transform', `rotate(${rot} 136 35) translate(136 35) scale(${sc}) translate(-136 -35)`);
          dotsRef.current.style.opacity = String(dIn * (1 - clamp01(morph * 1.6)));
        }
        if (multiRef.current && multiInnerRef.current) {
          const fade = 1 - clamp01((slideP - 0.12) / 0.4);
          const gOp = morph * fade;
          multiRef.current.setAttribute('transform', `translate(${-102 * slideP} 0)`);
          multiRef.current.style.opacity = String(gOp);
          const gs = lerp(0.55, 1, easeOutCubic(morph)) * (1 + 0.05 * Math.sin(Math.PI * morph));
          multiInnerRef.current.setAttribute(
            'transform',
            `translate(136 35) rotate(${lerp(-140, 0, morph)}) scale(${gs}) translate(-136 -35) translate(102 1) scale(1.4167)`
          );
        }
        if (blueGRef.current) {
          blueGRef.current.setAttribute('transform', `translate(${gx} 0)`);
          blueGRef.current.style.opacity = String(clamp01((slideP - 0.1) / 0.35));
        }
        if (oogleRef.current) {
          oogleRef.current.setAttribute('transform', `translate(${-165 * (1 - slideP)} 0)`);
          oogleRef.current.style.opacity = String(slideP > 0.001 ? 1 : 0);
        }
        // The visible window for "oogle" starts exactly at the G's moving right edge, so the two never overlap.
        if (clipRectRef.current) {
          clipRectRef.current.setAttribute('x', String(67.6 + gx));
        }

        /* ---------- Bar reveal ---------- */
        const b = easeInOut(seg(t, T.bar0, T.bar1));
        if (barWrapRef.current) {
          barWrapRef.current.style.opacity = String(b);
          setT(barWrapRef.current, `translate3d(0,${(1 - b) * 18}px,0) scale(${0.96 + 0.04 * b})`);
        }

        /* ---------- Typing (text swaps only when the letter count changes) ---------- */
        const count = Math.max(0, Math.min(TARGET_QUERY.length, Math.floor((t - T.type0) / T.charStep) + 1));
        const typedCount = t < T.type0 ? 0 : count;
        if (typedCount !== lastCount && textRef.current) {
          textRef.current.textContent = TARGET_QUERY.slice(0, typedCount);
          lastCount = typedCount;
        }
        if (caretRef.current) {
          const show = t > T.bar0 && t < T.zoomOut + 0.2;
          caretRef.current.style.opacity = show ? (Math.floor(t * 2.2) % 2 === 0 || (t > T.type0 && t < T.type0 + 1.3) ? '1' : '0') : '0';
        }

        /* ---------- Cursor (lives in the stage space, so it tracks the icon through every tilt) ---------- */
        if (cursorRef.current) {
          const p = easeInOut(seg(t, T.cur0, T.cur1));
          const sx = L.barLeft + L.barW * 0.3;
          const sy = L.barTop + L.barH + 120;
          const cx1 = L.barLeft + L.barW * 0.62;
          const cy1 = L.barTop + L.barH + 78;
          const ex = L.iconX - 3.5;
          const ey = L.iconY - 2.5;
          const x = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * cx1 + p * p * ex;
          const y = (1 - p) * (1 - p) * sy + 2 * (1 - p) * p * cy1 + p * p * ey;
          const press = seg(t, T.click, T.click + 0.26);
          const sc = t >= T.click && press < 1 ? 1 - 0.18 * Math.sin(Math.PI * press) : 1;
          const op = clamp01(seg(t, T.cur0, T.cur0 + 0.3)) * (1 - clamp01(seg(t, T.dive0 + 0.15, T.dive0 + 0.4)));
          cursorRef.current.style.opacity = String(op);
          setT(cursorRef.current, `translate3d(${x}px,${y}px,0) rotate(${(1 - p) * -10}deg) scale(${sc})`);
        }

        /* ---------- Button hover / press / ripple ---------- */
        const hover = easeInOut(seg(t, T.cur1 - 0.35, T.cur1));
        if (btnRingRef.current) btnRingRef.current.style.opacity = String(hover);
        if (btnRef.current) {
          const press = seg(t, T.click, T.click + 0.3);
          const sc = 1 + 0.05 * hover - (t >= T.click && press < 1 ? 0.12 * Math.sin(Math.PI * press) : 0);
          setT(btnRef.current, `scale(${sc})`);
        }
        if (rippleRef.current) {
          const r = seg(t, T.click, T.click + 0.55);
          rippleRef.current.style.opacity = r > 0 && r < 1 ? String(0.9 * (1 - r)) : '0';
          setT(rippleRef.current, `scale(${1 + 1.3 * easeOutCubic(r)})`);
        }

        /* ---------- Camera ---------- */
        const cam = cameraAt(t);
        if (cam && rigRef.current) {
          const P = 900;
          rigRef.current.style.transform =
            `translate(${vw / 2}px,${vh / 2}px) perspective(${P}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) ` +
            `scale(${cam.s}) translate(${-cam.fx}px,${-cam.fy}px)`;
        }

        /* ---------- Hand-over + tunnel (screen space, sized in real pixels every frame) ---------- */
        const d = clamp01((t - T.dive0) / (T.end - T.dive0));
        // Hand over from the camera rig to the crisp screen-space scene once the zoom is deep enough
        const sNow = cam ? cam.s : 1;
        const handover = easeInOut(clamp01((Math.log(sNow) - Math.log(10)) / (Math.log(13) - Math.log(10))));
        if (rigLensRef.current) rigLensRef.current.style.opacity = String(easeInOut(clamp01((t - T.click - 0.1) / 0.35)));
        if (sceneRef.current) sceneRef.current.style.opacity = String(handover);
        if (rigRef.current) rigRef.current.style.visibility = handover >= 1 ? 'hidden' : 'visible';
        if (cam && handover > 0 && lensRef.current && lensInnerRef.current && sceneIconRef.current) {
          const sc = cam.s;
          const W = 16 * sc; // on-screen size of the 16px icon
          const D = W / 2; // lens diameter (12 of 24 icon units)
          const cx0 = vw / 2;
          const cy0 = vh / 2;
          const ic = sceneIconRef.current;
          ic.style.width = `${W}px`;
          ic.style.height = `${W}px`;
          ic.style.left = `${cx0 - W * (10.5 / 24)}px`;
          ic.style.top = `${cy0 - W * (10.5 / 24)}px`;
          const lens = lensRef.current;
          lens.style.width = `${D}px`;
          lens.style.height = `${D}px`;
          lens.style.left = `${cx0 - D / 2}px`;
          lens.style.top = `${cy0 - D / 2}px`;
          lensInnerRef.current.style.transform = `scale(${D / 400})`;
          // Pill + bar replica at true pixel size (dropped once they're far off-screen)
          const near = sc < 45;
          const place = (el: HTMLElement | null, x: number, y: number, w: number, h: number) => {
            if (!el) return;
            el.style.display = near ? 'block' : 'none';
            if (!near) return;
            el.style.left = `${cx0 + (x - L.lensX) * sc}px`;
            el.style.top = `${cy0 + (y - L.lensY) * sc}px`;
            el.style.width = `${w * sc}px`;
            el.style.height = `${h * sc}px`;
          };
          place(sceneBarRef.current, L.barLeft, L.barTop, L.barW, L.barH);
          place(scenePillRef.current, L.btn.x, L.btn.y, L.btn.w, L.btn.h);
          if (near) {
            const bi = sceneBarInRef.current;
            const pi = scenePillInRef.current;
            if (bi) {
              const o = 1.5 * sc;
              bi.style.inset = `${o}px`;
            }
            if (pi) pi.style.inset = `${1.5 * sc}px`;
            const lab = sceneLabelRef.current;
            if (lab) {
              lab.style.fontSize = `${13 * sc}px`;
              lab.style.lineHeight = `${L.lab.h * sc}px`;
              lab.style.left = `${cx0 + (L.lab.x - L.lensX) * sc}px`;
              lab.style.top = `${cy0 + (L.lab.y - L.lensY) * sc}px`;
              lab.style.display = 'block';
            }
          } else if (sceneLabelRef.current) {
            sceneLabelRef.current.style.display = 'none';
          }
        }
        ringRefs.current.forEach((el, i) => {
          if (!el) return;
          const q = (((t - T.dive0) * 0.9 + i / 6) % 1 + 1) % 1; // endless forward motion
          el.style.opacity = String(Math.sin(Math.PI * q) * 0.9);
          setT(el, `translate(-50%,-50%) scale(${0.03 + 1.1 * Math.pow(q, 1.6)})`);
        });
        if (streakRef.current) {
          setT(streakRef.current, `translate(-50%,-50%) rotate(${(t - T.dive0) * 38}deg) scale(1.5)`);
        }
        if (coreRef.current) {
          const q = clamp01((d - 0.35) / 0.6);
          coreRef.current.style.opacity = String(0.25 + 0.75 * easeInOut(q));
          setT(coreRef.current, `translate(-50%,-50%) scale(${0.12 + 0.5 * easeOutCubic(q)})`);
        }
        if (rootRef.current) {
          rootRef.current.style.opacity = String(1 - easeInOut(clamp01((d - 0.9) / 0.1)));
        }

        if (!zoomStartedRef.current && t >= T.zoomStart) {
          zoomStartedRef.current = true;
          onZoomStartRef.current?.();
        }
        if (t >= T.end) {
          finish();
          return;
        }
      }
      raf = window.requestAnimationFrame(frame);
    };

    // Wait a frame so the first measurement (fonts/layout) is settled.
    raf = window.requestAnimationFrame(() => {
      measure();
      raf = window.requestAnimationFrame(frame);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [finish, measure]);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 overflow-hidden bg-[#06070B] text-[#E8EAED] select-none"
      aria-label="Google Search intro"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 45%, rgba(66, 133, 244, 0.08) 0%, rgba(6, 7, 11, 0) 62%)' }}
        aria-hidden="true"
      />

      {/* Camera rig: positioned by transform only (origin 0 0), focus point is mapped to the screen centre */}
      <div ref={rigRef} className="absolute top-0 left-0" style={{ transformOrigin: '0 0', transform: 'translate(-9999px,-9999px)' }}>
        <div ref={stageRef} className="relative flex flex-col items-center" style={{ width: 'min(660px, calc(100vw - 32px))' }}>
          {/* ---- Logo ---- */}
          <div ref={logoRef} className="relative mb-7 h-[74px] w-[220px] sm:h-[92px] sm:w-[272px]" aria-label="Google">
            <svg viewBox="0 0 272 92" shapeRendering="geometricPrecision" className="h-full w-full overflow-visible">
              <defs>
                <clipPath id="oogle-right-reveal" clipPathUnits="userSpaceOnUse">
                  <rect ref={clipRectRef} x="169.6" y="-10" width="260" height="112" />
                </clipPath>
              </defs>

              <g ref={dotsRef} style={{ opacity: 0 }}>
                {[
                  [0, -24],
                  [24, 0],
                  [0, 24],
                  [-24, 0],
                ].map(([dx, dy], i) => (
                  <circle key={i} cx={136 + dx} cy={35 + dy} r={7} fill={GOOGLE[i]} />
                ))}
              </g>

              <g ref={multiRef} style={{ opacity: 0 }}>
                <g ref={multiInnerRef}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </g>
              </g>

              {/* "oogle" – only visible to the right of the G's moving edge */}
              <g clipPath="url(#oogle-right-reveal)">
                <g ref={oogleRef} style={{ opacity: 0 }} transform="translate(-165 0)">
                  <path fill="#EA4335" d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" />
                  <path fill="#FBBC05" d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" />
                  <path fill="#4285F4" d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z" />
                  <path fill="#34A853" d="M225 3v65h-9.5V3h9.5z" />
                  <path fill="#EA4335" d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z" />
                </g>
              </g>

              {/* Blue wordmark G (drawn last so it always sits in front of "oogle") */}
              <path
                ref={blueGRef}
                style={{ opacity: 0 }}
                transform="translate(102 0)"
                fill="#4285F4"
                d="M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91S16.32.47 35.29.47c10.24 0 17.97 3.87 23.6 8.9l-6.63 6.63c-3.87-3.61-8.98-6.05-16.97-6.05-12.77 0-23.27 10.41-23.27 23.35s10.5 23.35 23.27 23.35c8.48 0 13.31-3.4 16.38-6.47 2.52-2.52 4.11-6.13 4.7-11.17H35.29z"
              />
            </svg>
          </div>

          {/* ---- Search bar + buttons ---- */}
          <div ref={barWrapRef} className="relative w-full" style={{ opacity: 0 }}>
            {/* soft Google-colour underglow (static gradient, no blur filter) */}
            <div
              className="pointer-events-none absolute -inset-x-4 -top-2 h-[74px] rounded-full opacity-25"
              style={{
                background:
                  'radial-gradient(60% 100% at 18% 50%, #4285F4 0%, transparent 70%), radial-gradient(60% 100% at 50% 60%, #EA4335 0%, transparent 70%), radial-gradient(60% 100% at 82% 50%, #34A853 0%, transparent 70%)',
              }}
              aria-hidden="true"
            />
            <div
              ref={barRef}
              className="relative rounded-full p-[1.5px] shadow-[0_14px_40px_rgba(0,0,0,0.5)]"
              style={{ background: 'conic-gradient(from 200deg at 50% 50%, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)' }}
            >
              <div className="relative flex h-[52px] w-full items-center rounded-full bg-[#14161D] pr-2 pl-4">
                <span className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#C4C7C5]" aria-hidden="true">
                  <Plus className="h-[19px] w-[19px]" strokeWidth={2} />
                </span>

                <div className="relative flex flex-1 items-center overflow-hidden text-[16px] font-normal text-[#E8EAED] sm:text-[17px]">
                  <span ref={textRef} className="whitespace-pre tracking-[-0.005em]" />
                  <span ref={caretRef} className="ml-[2px] inline-block h-[19px] w-[1.5px] bg-[#E8EAED]" style={{ opacity: 0 }} aria-hidden="true" />
                  <span ref={measureRef} className="pointer-events-none invisible absolute whitespace-pre tracking-[-0.005em]" aria-hidden="true">
                    {TARGET_QUERY}
                  </span>
                </div>

                <div className="ml-2 flex shrink-0 items-center gap-1.5">
                  <span className="hidden h-9 w-9 items-center justify-center rounded-full text-[#E8EAED]/85 sm:flex" aria-hidden="true">
                    <Mic className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </span>
                  <span className="hidden h-9 w-9 items-center justify-center rounded-full text-[#E8EAED]/85 sm:flex" aria-hidden="true">
                    <svg viewBox="0 0 24 24" shapeRendering="geometricPrecision" className="h-[18px] w-[18px]" fill="currentColor">
                      <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" />
                      <path d="M18.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M9.4 4.5 7.9 6.2H5.5A2.5 2.5 0 0 0 3 8.7v8.8A2.5 2.5 0 0 0 5.5 20h7.8v-1.8H5.5a.7.7 0 0 1-.7-.7V8.7c0-.39.31-.7.7-.7h3.2l1.5-1.7h3.6l1.5 1.7h3.2c.39 0 .7.31.7.7v3.6H21V8.7a2.5 2.5 0 0 0-2.5-2.5h-2.4l-1.5-1.7H9.4Z"
                      />
                    </svg>
                  </span>

                  <button
                    ref={btnRef}
                    type="button"
                    onClick={finish}
                    aria-label="Search Aswanth R in AI Mode"
                    className="relative flex h-[38px] shrink-0 items-center justify-center rounded-full p-[1.5px] text-[13px] font-medium text-[#E8EAED]"
                  >
                    <span className="pointer-events-none absolute inset-0 rounded-full bg-white/14" aria-hidden="true" />
                    <span
                      ref={btnRingRef}
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{ opacity: 0, background: 'linear-gradient(125deg, #4285F4 0%, #EA4335 35%, #FBBC05 70%, #34A853 100%)' }}
                      aria-hidden="true"
                    />
                    <span className="relative z-10 flex h-full items-center gap-1.5 rounded-full bg-[#1E212B] px-3.5">
                      <span ref={iconRef} className="relative inline-block h-[16px] w-[16px] shrink-0">
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="geometricPrecision"
                          className="h-full w-full"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="10.5" cy="10.5" r="6" />
                          <path d="m15 15 4.5 4.5" />
                          <path d="M17.5 3.5v3M16 5h3" strokeWidth="1.8" className="text-[#8AB4F8]" />
                        </svg>
                        <span
                          ref={rigLensRef}
                          className="pointer-events-none absolute rounded-full"
                          style={{
                            opacity: 0,
                            width: 8,
                            height: 8,
                            left: 3,
                            top: 3,
                            background: 'radial-gradient(circle, #cfe0ff 0%, #4285F4 30%, #0a1a3a 62%, #05070f 100%)',
                          }}
                          aria-hidden="true"
                        />
                      </span>
                      <span ref={labelRef} className="whitespace-nowrap">AI Mode</span>
                    </span>
                    <span
                      ref={rippleRef}
                      className="pointer-events-none absolute inset-0 z-20 rounded-full border-2 border-[#8AB4F8]"
                      style={{ opacity: 0 }}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <span className="rounded-[6px] border border-white/10 bg-[#15171E] px-4 py-2 text-[13.5px] font-normal text-[#E8EAED]">Google Search</span>
              <span className="rounded-[6px] border border-white/10 bg-[#15171E] px-4 py-2 text-[13.5px] font-normal text-[#E8EAED]">I&apos;m Feeling Lucky</span>
            </div>
          </div>

          {/* ---- Cursor: same coordinate space as the icon ---- */}
          <div ref={cursorRef} className="pointer-events-none absolute top-0 left-0 z-40" style={{ opacity: 0 }}>
            <svg width="28" height="32" viewBox="0 0 28 32" fill="none" className="drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
              <path d="M3.5 2.5L23.5 14.8L14.2 16.9L19.1 25.6L15.6 27.5L10.7 18.8L3.5 24.4V2.5Z" fill="#FFFFFF" stroke="#202124" strokeWidth="2.2" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* ---- Dive scene (screen space). The camera hands over to this once the button fills the view, so the
           icon + tunnel are re-drawn at their true pixel size every frame and never go soft or pixelated. ---- */}
      <div ref={sceneRef} className="pointer-events-none absolute inset-0 z-30" style={{ opacity: 0, background: '#06070B' }} aria-hidden="true">
        <div ref={sceneBarRef} className="absolute rounded-full" style={{ background: 'conic-gradient(from 200deg at 50% 50%, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)' }}>
          <div ref={sceneBarInRef} className="absolute rounded-full bg-[#14161D]" />
        </div>
        <div ref={scenePillRef} className="absolute rounded-full" style={{ background: 'linear-gradient(125deg, #4285F4 0%, #EA4335 35%, #FBBC05 70%, #34A853 100%)' }}>
          <div ref={scenePillInRef} className="absolute rounded-full bg-[#1E212B]" />
        </div>
        <span ref={sceneLabelRef} className="absolute font-medium whitespace-nowrap text-[#E8EAED]">AI Mode</span>
        <div ref={lensRef} className="absolute overflow-hidden rounded-full" style={{ background: 'radial-gradient(circle, #0a1a3a 0%, #070d1f 55%, #05070f 100%)' }}>
          <div ref={lensInnerRef} className="absolute top-0 left-0 h-[400px] w-[400px]" style={{ transformOrigin: '0 0' }}>
          <div
            ref={streakRef}
            className="absolute top-1/2 left-1/2 h-[900px] w-[900px] rounded-full"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(138,180,248,0) 0deg 7deg, rgba(138,180,248,0.30) 7deg 8deg, rgba(234,67,53,0) 8deg 15deg, rgba(251,188,5,0.20) 15deg 16deg, rgba(52,168,83,0) 16deg 24deg)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 8%, #000 40%, transparent 70%)',
              maskImage: 'radial-gradient(circle, transparent 8%, #000 40%, transparent 70%)',
            }}
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              ref={(el) => {
                ringRefs.current[i] = el;
              }}
              className="absolute top-1/2 left-1/2 h-[400px] w-[400px] rounded-full"
              style={{
                border: `5px solid ${GOOGLE[i % 4]}`,
                boxShadow: `0 0 40px ${GOOGLE[i % 4]}99, inset 0 0 40px ${GOOGLE[i % 4]}55`,
              }}
            />
          ))}
          <div
            ref={coreRef}
            className="absolute top-1/2 left-1/2 h-[400px] w-[400px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(190,215,255,0.9) 0%, rgba(66,133,244,0.45) 35%, rgba(66,133,244,0) 70%)' }}
          />

          </div>
        </div>
        <svg
          ref={sceneIconRef}
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="absolute text-[#E8EAED]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="m15 15 4.5 4.5" />
          <path d="M17.5 3.5v3M16 5h3" strokeWidth="1.8" className="text-[#8AB4F8]" />
        </svg>
      </div>

    </div>
  );
}
