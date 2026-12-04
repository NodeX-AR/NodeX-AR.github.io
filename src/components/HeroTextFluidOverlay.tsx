import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  BASE_VERTEX,
  VEL_CODEC,
  computeSubRect,
  createProgram,
  initFluidSimulation,
} from './fluidEngine';

interface HeroTextFluidOverlayProps {
  /** When true the render loop idles (used while the intro plays). */
  paused?: boolean;
  textColRef: React.RefObject<HTMLDivElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
}

const TEXT_COMPOSITE_FRAGMENT = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D uVelocity;
  uniform vec4 uTextRect;
  uniform float uTime;
  ${VEL_CODEC}

  void main() {
    // Sample card-wide Navier-Stokes field directly in card UVs
    vec2 fluidUv = vec2(0.015 + uv.x * 0.97, 0.015 + uv.y * 0.97);
    vec2 vel = readVel(uVelocity, fluidUv);
    float len = length(vel);

    vec2 velNorm = vel * 0.5 + 0.5;
    vec3 fColor = mix(vec3(1.0), vec3(velNorm.x, velNorm.y, 1.0), len);
    float invR = 1.0 - fColor.r;

    // Crisp curling liquid ribbons without flooding the full viewport
    float fluidSignal = max(invR, len * 0.42);

    float edgeRipple =
      sin(uv.x * 20.0 + uTime * 1.3) * cos(uv.y * 12.0 - uTime * 1.0) * 0.008;
    float field = fluidSignal + edgeRipple * smoothstep(0.05, 0.16, fluidSignal);

    float revealMask = smoothstep(0.096, 0.122, field);

    // Restrict Google 4-color gradient multiply effect smoothly to the text column only
    // so the portrait column remains untouched (1,1,1 = no-op in multiply blend)
    float inX = smoothstep(uTextRect.x - 0.01, uTextRect.x + 0.01, uv.x) *
                (1.0 - smoothstep(uTextRect.x + uTextRect.z - 0.01, uTextRect.x + uTextRect.z + 0.01, uv.x));
    float inY = smoothstep(uTextRect.y - 0.01, uTextRect.y + 0.01, uv.y) *
                (1.0 - smoothstep(uTextRect.y + uTextRect.w - 0.01, uTextRect.y + uTextRect.w + 0.01, uv.y));
    float textZone = inX * inY;

    // Google 4-color gradient (Blue, Red, Yellow, Green) mapped across fluid advection
    vec3 colBlue = vec3(0.26, 0.52, 0.96);   // #4285F4
    vec3 colRed = vec3(0.92, 0.26, 0.21);    // #EA4335
    vec3 colYellow = vec3(0.98, 0.74, 0.02); // #FBBC05
    vec3 colGreen = vec3(0.20, 0.66, 0.33);  // #34A853

    float tColor = mod(uv.x * 3.1 + uv.y * 0.7 + uTime * 0.28, 4.0);
    vec3 googleGrad = mix(colBlue, colRed, smoothstep(0.0, 1.0, tColor));
    googleGrad = mix(googleGrad, colYellow, smoothstep(1.0, 2.0, tColor));
    googleGrad = mix(googleGrad, colGreen, smoothstep(2.0, 3.0, tColor));
    googleGrad = mix(googleGrad, colBlue, smoothstep(3.0, 4.0, tColor));

    vec3 outColor = mix(vec3(1.0), googleGrad, revealMask * textZone * min(1.0, len * 2.8 + 0.52));

    gl_FragColor = vec4(outColor, 1.0);
  }
`;

export default function HeroTextFluidOverlay({
  textColRef,
  cardRef,
  paused = false,
}: HeroTextFluidOverlayProps) {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const textCol = textColRef.current;
    const cardEl = cardRef.current;
    if (!canvas || !textCol || !cardEl) return;

    const sim = initFluidSimulation(canvas, cardEl);
    if (!sim) return;
    const { gl } = sim;

    const progComposite = createProgram(gl, BASE_VERTEX, TEXT_COMPOSITE_FRAGMENT);
    if (!progComposite) {
      sim.dispose();
      return;
    }

    let cardW = cardEl.clientWidth || 900;
    let cardH = cardEl.clientHeight || 500;
    let textRect = computeSubRect(cardEl, textCol);

    const syncSize = () => {
      cardW = cardEl.clientWidth || 900;
      cardH = cardEl.clientHeight || 500;
      textRect = computeSubRect(cardEl, textCol);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(cardW * dpr));
      canvas.height = Math.max(1, Math.round(cardH * dpr));
      sim.resize(cardW, cardH);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(textCol);
    ro.observe(cardEl);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(cardEl);

    const uComp = {
      uVelocity: gl.getUniformLocation(progComposite, 'uVelocity'),
      uTextRect: gl.getUniformLocation(progComposite, 'uTextRect'),
      uTime: gl.getUniformLocation(progComposite, 'uTime'),
      uEncodeBias: gl.getUniformLocation(progComposite, 'uEncodeBias'),
    };

    let rafId = 0;
    let lastSimTime = 0;

    const renderFrame = (now: number) => {
      if (!pausedRef.current && inView) {
        if (!prefersReducedMotion && now - lastSimTime >= 15) {
          lastSimTime = now;
          sim.step(now, cardW, cardH);
        }

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.disable(gl.BLEND);
        gl.clearColor(1, 1, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(progComposite);
        sim.bindQuad(progComposite);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sim.getVelocityTexture());
        gl.uniform1i(uComp.uVelocity, 0);
        gl.uniform4f(uComp.uTextRect, textRect[0], textRect[1], textRect[2], textRect[3]);
        gl.uniform1f(uComp.uTime, prefersReducedMotion ? 1.0 : now * 0.001);
        gl.uniform1f(uComp.uEncodeBias, sim.useEncodeBias);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      gl.deleteProgram(progComposite);
      sim.dispose();
    };
  }, [cardRef, textColRef, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full mix-blend-multiply"
      aria-hidden="true"
    />
  );
}
