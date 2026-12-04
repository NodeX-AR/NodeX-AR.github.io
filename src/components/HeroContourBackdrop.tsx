import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface HeroContourBackdropProps {
  /** When true the render loop idles (used while the intro plays). */
  paused?: boolean;
  cardRef: React.RefObject<HTMLDivElement | null>;
}

const CONTOUR_VS = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Replicates landonorris.com backgroundNoise (f9) + 4-neighbor contour edge detector
const CONTOUR_FS = `
  precision highp float;
  varying vec2 vUv;
  uniform float uAspect;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPace;
  uniform vec2 uTexel;

  vec4 permute(vec4 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }
  vec4 taylorInvSqrt(vec4 r) {
    return 1.79284291400159 - 0.85373472095314 * r;
  }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float sampleBand(vec2 sampleUv) {
    vec2 uv = sampleUv;
    uv.x *= uAspect;

    vec2 mouse = uMouse * 0.5 + 0.5;
    mouse.x *= uAspect;
    float cursor = 1.0 - distance(mouse, uv) * 2.6;
    cursor *= uPace;
    cursor = clamp(cursor, -0.45, 1.0);

    float distort = 0.5 + snoise(vec3(uv.x, uv.y, uTime * 0.008)) * 0.5;
    float n = 0.5 + snoise(vec3(
      (uv.x + cursor * 0.14 + distort * 0.5),
      (uv.y + cursor * 0.14 + distort * 0.5),
      uTime * 0.075
    )) * 0.5;
    n = fract(n * 3.0);
    return step(0.5, n);
  }

  void main() {
    float c = sampleBand(vUv);
    float r = sampleBand(vUv + vec2(uTexel.x, 0.0));
    float l = sampleBand(vUv - vec2(uTexel.x, 0.0));
    float u = sampleBand(vUv + vec2(0.0, uTexel.y));
    float d = sampleBand(vUv - vec2(0.0, uTexel.y));

    float line = (r != c || l != c || u != c || d != c) ? 1.0 : 0.0;
    float softZone = c * 0.018;

    // Fade gently near left/right text padding so typography reads razor-sharp
    vec3 tint = vec3(0.76, 0.72, 0.94);
    float alpha = line * 0.085 + softZone;
    gl_FragColor = vec4(tint, alpha);
  }
`;

export default function HeroContourBackdrop({ cardRef, paused = false }: HeroContourBackdropProps) {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, CONTOUR_VS);
    const fs = compile(gl.FRAGMENT_SHADER, CONTOUR_FS);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uAspect = gl.getUniformLocation(prog, 'uAspect');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uPace = gl.getUniformLocation(prog, 'uPace');
    const uTexel = gl.getUniformLocation(prog, 'uTexel');

    let w = card.clientWidth || 900;
    let h = card.clientHeight || 500;
    const syncSize = () => {
      w = card.clientWidth || 900;
      h = card.clientHeight || 500;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(card);

    let targetX = 0;
    let targetY = 0;
    let easedX = 0;
    let easedY = 0;
    let targetPace = 0;
    let easedPace = 0;
    let lastPtrX = 0;
    let lastPtrY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
      const delta = Math.hypot(nx - lastPtrX, ny - lastPtrY);
      lastPtrX = nx;
      lastPtrY = ny;
      targetX = Math.max(-1.2, Math.min(1.2, nx));
      targetY = Math.max(-1.2, Math.min(1.2, ny));
      targetPace = Math.min(1.2, targetPace + delta * 3.5);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(card);

    let rafId = 0;
    const render = (now: number) => {
      if (!pausedRef.current && inView) {
        easedX += (targetX - easedX) * 0.04;
        easedY += (targetY - easedY) * 0.04;
        targetPace *= 0.94;
        easedPace += (targetPace - easedPace) * 0.06;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uAspect, w / Math.max(1, h));
        gl.uniform1f(uTime, prefersReducedMotion ? 1.0 : now * 0.001);
        gl.uniform2f(uMouse, easedX, easedY);
        gl.uniform1f(uPace, easedPace);
        gl.uniform2f(uTexel, 1 / Math.max(1, canvas.width), 1 / Math.max(1, canvas.height));
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [cardRef, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
