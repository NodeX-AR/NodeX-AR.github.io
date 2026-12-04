import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  BASE_VERTEX,
  VEL_CODEC,
  computeSubRect,
  createProgram,
  initFluidSimulation,
} from './fluidEngine';

interface FluidPortraitOverlayProps {
  /** When true the render loop idles (used while the intro plays). */
  paused?: boolean;
  overlaySrc: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
}

const PORTRAIT_COMPOSITE_FRAGMENT = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D uVelocity;
  uniform sampler2D uPortrait;
  uniform vec2 uRes;
  uniform vec2 uImgRes;
  uniform vec4 uSubRect;
  uniform float uTime;
  ${VEL_CODEC}

  void main() {
    // Map local portrait UV into unified Hero card simulation UVs
    vec2 cardUv = uSubRect.xy + uv * uSubRect.zw;
    vec2 fluidUv = vec2(0.015 + cardUv.x * 0.97, 0.015 + cardUv.y * 0.97);
    vec2 vel = readVel(uVelocity, fluidUv);
    float len = length(vel);

    // Exact tN velocity-to-color transform from landonorris.com
    vec2 velNorm = vel * 0.5 + 0.5;
    vec3 fColor = mix(vec3(1.0), vec3(velNorm.x, velNorm.y, 1.0), len);
    float invR = 1.0 - fColor.r;

    // Sleek curling liquid ribbons revealing portrait overlay cleanly
    float fluidSignal = max(invR, len * 0.42);

    float edgeRipple =
      sin(cardUv.x * 20.0 + uTime * 1.3) * cos(cardUv.y * 12.0 - uTime * 1.0) * 0.008;
    float field = fluidSignal + edgeRipple * smoothstep(0.05, 0.16, fluidSignal);

    float revealMask = smoothstep(0.096, 0.122, field);

    // Match CSS object-cover object-center + verified 1.5% facial landmark alignment
    vec2 screenTopUv = vec2(uv.x, 1.0 - uv.y);
    float aspect = uRes.x / max(uRes.y, 1.0);
    float imgAspect = uImgRes.x / max(uImgRes.y, 1.0);
    vec2 coverScale = aspect > imgAspect
      ? vec2(1.0, imgAspect / aspect)
      : vec2(aspect / imgAspect, 1.0);
    vec2 texUv = (screenTopUv - 0.5) * coverScale + 0.5;
    texUv = (texUv - vec2(0.5, 0.35)) / 1.015 + vec2(0.5, 0.35);
    texUv.y -= 0.008;

    vec4 overlayColor = texture2D(uPortrait, clamp(texUv, 0.0, 1.0));
    gl_FragColor = vec4(overlayColor.rgb, revealMask);
  }
`;

export default function FluidPortraitOverlay({
  overlaySrc,
  containerRef,
  cardRef,
  paused = false,
}: FluidPortraitOverlayProps) {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const cardEl = cardRef.current;
    if (!canvas || !container || !cardEl) return;

    const sim = initFluidSimulation(canvas, cardEl);
    if (!sim) return;
    const { gl } = sim;

    const progComposite = createProgram(gl, BASE_VERTEX, PORTRAIT_COMPOSITE_FRAGMENT);
    if (!progComposite) {
      sim.dispose();
      return;
    }

    const portraitTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, portraitTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let imgW = 1254;
    let imgH = 1254;
    let imageReady = false;
    let rafId = 0;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.naturalWidth <= 0) return;
      imgW = img.naturalWidth;
      imgH = img.naturalHeight;
      gl.bindTexture(gl.TEXTURE_2D, portraitTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imageReady = true;
      if (prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };
    img.src = overlaySrc;

    let boxW = container.clientWidth || 400;
    let boxH = container.clientHeight || 400;
    let cardW = cardEl.clientWidth || 900;
    let cardH = cardEl.clientHeight || 500;
    let subRect = computeSubRect(cardEl, container);

    const syncSize = () => {
      boxW = container.clientWidth || 400;
      boxH = container.clientHeight || 400;
      cardW = cardEl.clientWidth || 900;
      cardH = cardEl.clientHeight || 500;
      subRect = computeSubRect(cardEl, container);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(boxW * dpr));
      canvas.height = Math.max(1, Math.round(boxH * dpr));
      sim.resize(cardW, cardH);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);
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
      uPortrait: gl.getUniformLocation(progComposite, 'uPortrait'),
      uRes: gl.getUniformLocation(progComposite, 'uRes'),
      uImgRes: gl.getUniformLocation(progComposite, 'uImgRes'),
      uSubRect: gl.getUniformLocation(progComposite, 'uSubRect'),
      uTime: gl.getUniformLocation(progComposite, 'uTime'),
      uEncodeBias: gl.getUniformLocation(progComposite, 'uEncodeBias'),
    };

    let lastSimTime = 0;

    const renderFrame = (now: number) => {
      if (imageReady && !pausedRef.current && inView) {
        if (!prefersReducedMotion && now - lastSimTime >= 15) {
          lastSimTime = now;
          sim.step(now, cardW, cardH);
        }

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(progComposite);
        sim.bindQuad(progComposite);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sim.getVelocityTexture());
        gl.uniform1i(uComp.uVelocity, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, portraitTex);
        gl.uniform1i(uComp.uPortrait, 1);
        gl.uniform2f(uComp.uRes, boxW, boxH);
        gl.uniform2f(uComp.uImgRes, imgW, imgH);
        gl.uniform4f(uComp.uSubRect, subRect[0], subRect[1], subRect[2], subRect[3]);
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
      gl.deleteTexture(portraitTex);
      gl.deleteProgram(progComposite);
      sim.dispose();
    };
  }, [cardRef, containerRef, overlaySrc, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
