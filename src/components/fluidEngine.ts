// ============================================================================
// Shared WebGL Navier-Stokes Ping-Pong FBO Fluid Engine (landonorris.com style)
// Supports WebGL2 RGBA16F, WebGL1 HalfFloat/Float, and RGBA8 biased fallback.
// ============================================================================

export const BASE_VERTEX = `
  attribute vec2 aPos;
  varying vec2 uv;
  void main() {
    uv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

export const FACE_VERTEX = `
  attribute vec2 aPos;
  uniform vec2 boundarySpace;
  varying vec2 uv;
  void main() {
    vec2 scale = 1.0 - boundarySpace * 2.0;
    vec2 pos = aPos * scale;
    uv = 0.5 + pos * 0.5;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

export const BOUNDARY_VERTEX = `
  attribute vec2 aPos;
  uniform vec2 px;
  varying vec2 uv;
  void main() {
    vec2 pos = aPos;
    uv = 0.5 + pos * 0.5;
    vec2 n = sign(pos);
    pos = abs(pos) - px;
    pos *= n;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

export const SPLAT_VERTEX = `
  attribute vec2 aPos;
  uniform vec2 center;
  uniform vec2 scale;
  uniform vec2 px;
  varying vec2 vUv;
  void main() {
    vec2 pos = aPos * scale * 2.0 * px + center;
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

export const VEL_CODEC = `
  uniform float uEncodeBias;
  vec2 readVel(sampler2D tex, vec2 p) {
    vec2 raw = texture2D(tex, clamp(p, 0.0, 1.0)).xy;
    return uEncodeBias > 0.5 ? (raw - 0.5) * 14.0 : raw;
  }
  vec4 writeVel(vec2 v) {
    if (uEncodeBias > 0.5) {
      vec2 enc = clamp(v / 14.0 + 0.5, 0.0, 1.0);
      return vec4(enc, 0.5, 1.0);
    }
    return vec4(v, 0.0, 1.0);
  }
  float readScalar(sampler2D tex, vec2 p) {
    float raw = texture2D(tex, clamp(p, 0.0, 1.0)).r;
    return uEncodeBias > 0.5 ? (raw - 0.5) * 24.0 : raw;
  }
  vec4 writeScalar(float s) {
    if (uEncodeBias > 0.5) {
      float enc = clamp(s / 24.0 + 0.5, 0.0, 1.0);
      return vec4(enc, enc, enc, 1.0);
    }
    return vec4(s, 0.0, 0.0, 1.0);
  }
`;

const ADVECTION_FRAGMENT = `
  precision highp float;
  uniform sampler2D velocity;
  uniform float dt;
  uniform float dissipation;
  uniform bool isBFECC;
  uniform vec2 fboSize;
  varying vec2 uv;
  ${VEL_CODEC}

  void main() {
    vec2 ratio = max(fboSize.x, fboSize.y) / fboSize;
    if (!isBFECC) {
      vec2 vel = readVel(velocity, uv);
      vec2 uv2 = uv - vel * dt * ratio;
      vec2 newVel = readVel(velocity, uv2) * dissipation;
      gl_FragColor = writeVel(newVel);
    } else {
      vec2 spot_new = uv;
      vec2 vel_old = readVel(velocity, uv);
      vec2 spot_old = spot_new - vel_old * dt * ratio;
      vec2 vel_new1 = readVel(velocity, spot_old);
      vec2 spot_new2 = spot_old + vel_new1 * dt * ratio;
      vec2 err = spot_new2 - spot_new;
      vec2 spot_new3 = spot_new - err * 0.5;
      vec2 vel_2 = readVel(velocity, spot_new3);
      vec2 spot_old2 = spot_new3 - vel_2 * dt * ratio;
      vec2 newVel2 = readVel(velocity, spot_old2) * dissipation;
      gl_FragColor = writeVel(newVel2);
    }
  }
`;

const EXTERNAL_FORCE_FRAGMENT = `
  precision highp float;
  uniform sampler2D velocity;
  uniform vec2 force;
  uniform vec2 center;
  uniform vec2 scale;
  uniform vec2 px;
  varying vec2 vUv;
  ${VEL_CODEC}

  void main() {
    vec2 circle = (vUv - 0.5) * 2.0;
    float d = 1.0 - min(length(circle), 1.0);
    d *= d;
    vec2 screenUv = gl_FragCoord.xy * px;
    vec2 baseVel = readVel(velocity, screenUv);
    gl_FragColor = writeVel(baseVel + force * d);
  }
`;

const DIVERGENCE_FRAGMENT = `
  precision highp float;
  uniform sampler2D velocity;
  uniform float dt;
  uniform vec2 px;
  varying vec2 uv;
  ${VEL_CODEC}

  void main() {
    float x0 = readVel(velocity, uv - vec2(px.x, 0.0)).x;
    float x1 = readVel(velocity, uv + vec2(px.x, 0.0)).x;
    float y0 = readVel(velocity, uv - vec2(0.0, px.y)).y;
    float y1 = readVel(velocity, uv + vec2(0.0, px.y)).y;
    float divergence = (x1 - x0 + y1 - y0) * 0.5;
    gl_FragColor = writeScalar(divergence / max(dt, 0.0001));
  }
`;

const POISSON_FRAGMENT = `
  precision highp float;
  uniform sampler2D pressure;
  uniform sampler2D divergence;
  uniform float straightness;
  uniform vec2 px;
  varying vec2 uv;
  ${VEL_CODEC}

  void main() {
    float p0 = readScalar(pressure, uv + vec2(px.x * 2.0, 0.0));
    float p1 = readScalar(pressure, uv - vec2(px.x * 2.0, 0.0));
    float p2 = readScalar(pressure, uv + vec2(0.0, px.y * 2.0));
    float p3 = readScalar(pressure, uv - vec2(0.0, px.y * 2.0));
    float div = readScalar(divergence, uv);
    float newP = (p0 + p1 + p2 + p3) / (4.0 + straightness) - div;
    gl_FragColor = writeScalar(newP);
  }
`;

const PRESSURE_FRAGMENT = `
  precision highp float;
  uniform sampler2D pressure;
  uniform sampler2D velocity;
  uniform vec2 px;
  uniform float dt;
  varying vec2 uv;
  ${VEL_CODEC}

  void main() {
    float p0 = readScalar(pressure, uv + vec2(px.x, 0.0));
    float p1 = readScalar(pressure, uv - vec2(px.x, 0.0));
    float p2 = readScalar(pressure, uv + vec2(0.0, px.y));
    float p3 = readScalar(pressure, uv - vec2(0.0, px.y));
    vec2 v = readVel(velocity, uv);
    vec2 gradP = vec2(p0 - p1, p2 - p3) * 0.5;
    v = v - gradP * dt;
    gl_FragColor = writeVel(v);
  }
`;

export function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createProgram(
  gl: WebGLRenderingContext,
  vsSrc: string,
  fsSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

interface FBO {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

function createFBO(
  gl: WebGLRenderingContext,
  width: number,
  height: number,
  internalFormat: number,
  format: number,
  type: number
): FBO | null {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  if (!texture || !framebuffer) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(framebuffer);
    return null;
  }
  return { texture, framebuffer, width, height };
}

function resizeFBO(
  gl: WebGLRenderingContext,
  fbo: FBO,
  width: number,
  height: number,
  internalFormat: number,
  format: number,
  type: number
) {
  fbo.width = width;
  fbo.height = height;
  gl.bindTexture(gl.TEXTURE_2D, fbo.texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
}

export interface FluidSimulationHandle {
  gl: WebGLRenderingContext;
  quadBuffer: WebGLBuffer;
  useEncodeBias: number;
  bindQuad: (prog: WebGLProgram) => void;
  resize: (cardW: number, cardH: number) => void;
  step: (nowMs: number, cardW: number, cardH: number) => void;
  getVelocityTexture: () => WebGLTexture;
  dispose: () => void;
}

export function initFluidSimulation(
  canvas: HTMLCanvasElement,
  cardEl: HTMLElement
): FluidSimulationHandle | null {
  const opts: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
  };
  const gl2 = canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null;
  const gl: WebGLRenderingContext | null = gl2 || canvas.getContext('webgl', opts);
  if (!gl) return null;

  let fboInternalFormat: number = gl.RGBA;
  const fboFormat: number = gl.RGBA;
  let fboType: number = gl.UNSIGNED_BYTE;
  let useEncodeBias = 1.0;

  if (gl2) {
    const extColorFloat = gl2.getExtension('EXT_color_buffer_float');
    const extHalfFloat = gl2.getExtension('EXT_color_buffer_half_float');
    gl2.getExtension('OES_texture_float_linear');
    if (extColorFloat || extHalfFloat) {
      fboInternalFormat = gl2.RGBA16F;
      fboType = gl2.HALF_FLOAT;
      useEncodeBias = 0.0;
    }
  } else {
    const extHalf = gl.getExtension('OES_texture_half_float');
    const extHalfLin = gl.getExtension('OES_texture_half_float_linear');
    const extFloat = gl.getExtension('OES_texture_float');
    const extFloatLin = gl.getExtension('OES_texture_float_linear');
    if (extHalf && extHalfLin) {
      fboInternalFormat = gl.RGBA;
      fboType = extHalf.HALF_FLOAT_OES;
      useEncodeBias = 0.0;
    } else if (extFloat && extFloatLin) {
      fboInternalFormat = gl.RGBA;
      fboType = gl.FLOAT;
      useEncodeBias = 0.0;
    }
  }

  const progAdvect = createProgram(gl, FACE_VERTEX, ADVECTION_FRAGMENT);
  const progForce = createProgram(gl, SPLAT_VERTEX, EXTERNAL_FORCE_FRAGMENT);
  const progDiv = createProgram(gl, BOUNDARY_VERTEX, DIVERGENCE_FRAGMENT);
  const progPoisson = createProgram(gl, BOUNDARY_VERTEX, POISSON_FRAGMENT);
  const progPressure = createProgram(gl, BOUNDARY_VERTEX, PRESSURE_FRAGMENT);

  if (!progAdvect || !progForce || !progDiv || !progPoisson || !progPressure) {
    return null;
  }

  const quadBuffer = gl.createBuffer();
  if (!quadBuffer) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const bindQuad = (prog: WebGLProgram) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    const loc = gl.getAttribLocation(prog, 'aPos');
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }
  };

  const calcFboDims = (w: number, h: number) => ({
    w: Math.max(96, Math.min(240, Math.round(w * 0.22))),
    h: Math.max(96, Math.min(220, Math.round(h * 0.22))),
  });

  let fboDims = calcFboDims(cardEl.clientWidth || 800, cardEl.clientHeight || 500);
  let vel0 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
  let vel1 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
  let divFbo = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
  let press0 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
  let press1 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);

  if (!vel0 || !vel1 || !divFbo || !press0 || !press1) {
    [vel0, vel1, divFbo, press0, press1].forEach((f) => {
      if (f) {
        gl.deleteTexture(f.texture);
        gl.deleteFramebuffer(f.framebuffer);
      }
    });
    fboInternalFormat = gl.RGBA;
    fboType = gl.UNSIGNED_BYTE;
    useEncodeBias = 1.0;
    vel0 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
    vel1 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
    divFbo = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
    press0 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
    press1 = createFBO(gl, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
  }

  if (!vel0 || !vel1 || !divFbo || !press0 || !press1) return null;

  const clearFBO = (fbo: FBO) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.framebuffer);
    gl.viewport(0, 0, fbo.width, fbo.height);
    if (useEncodeBias > 0.5) {
      gl.clearColor(0.5, 0.5, 0.5, 1.0);
    } else {
      gl.clearColor(0, 0, 0, 1);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  clearFBO(vel0);
  clearFBO(vel1);
  clearFBO(divFbo);
  clearFBO(press0);
  clearFBO(press1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const uAdvect = {
    velocity: gl.getUniformLocation(progAdvect, 'velocity'),
    dt: gl.getUniformLocation(progAdvect, 'dt'),
    dissipation: gl.getUniformLocation(progAdvect, 'dissipation'),
    isBFECC: gl.getUniformLocation(progAdvect, 'isBFECC'),
    fboSize: gl.getUniformLocation(progAdvect, 'fboSize'),
    boundarySpace: gl.getUniformLocation(progAdvect, 'boundarySpace'),
    uEncodeBias: gl.getUniformLocation(progAdvect, 'uEncodeBias'),
  };
  const uForce = {
    velocity: gl.getUniformLocation(progForce, 'velocity'),
    force: gl.getUniformLocation(progForce, 'force'),
    center: gl.getUniformLocation(progForce, 'center'),
    scale: gl.getUniformLocation(progForce, 'scale'),
    px: gl.getUniformLocation(progForce, 'px'),
    uEncodeBias: gl.getUniformLocation(progForce, 'uEncodeBias'),
  };
  const uDiv = {
    velocity: gl.getUniformLocation(progDiv, 'velocity'),
    dt: gl.getUniformLocation(progDiv, 'dt'),
    px: gl.getUniformLocation(progDiv, 'px'),
    uEncodeBias: gl.getUniformLocation(progDiv, 'uEncodeBias'),
  };
  const uPoisson = {
    pressure: gl.getUniformLocation(progPoisson, 'pressure'),
    divergence: gl.getUniformLocation(progPoisson, 'divergence'),
    straightness: gl.getUniformLocation(progPoisson, 'straightness'),
    px: gl.getUniformLocation(progPoisson, 'px'),
    uEncodeBias: gl.getUniformLocation(progPoisson, 'uEncodeBias'),
  };
  const uPressure = {
    pressure: gl.getUniformLocation(progPressure, 'pressure'),
    velocity: gl.getUniformLocation(progPressure, 'velocity'),
    px: gl.getUniformLocation(progPressure, 'px'),
    dt: gl.getUniformLocation(progPressure, 'dt'),
    uEncodeBias: gl.getUniformLocation(progPressure, 'uEncodeBias'),
  };

  const SIM = {
    iterationsPoisson: 5,
    dissipation: 0.974, // Smooth, controlled trails without flooding the whole canvas
    mouseForce: 52,
    straightness: 0.58,
    dt: 0.015,
  };

  const input = {
    isMoving: false,
    lastMoveAt: -9999,
    coordsX: 0,
    coordsY: 0,
    coordsOldX: 0,
    coordsOldY: 0,
    hasInitMouse: false,
    idleOldX: 0,
    idleOldY: 0,
    splashOldX: 0,
    splashOldY: 0,
    hasSplashInit: false,
  };

  const handlePointer = (clientX: number, clientY: number) => {
    const rect = cardEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    const margin = 48;

    if (
      lx >= -margin &&
      lx <= rect.width + margin &&
      ly >= -margin &&
      ly <= rect.height + margin
    ) {
      const nx = Math.max(-1, Math.min(1, (lx / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, 1 - (ly / rect.height) * 2));

      if (!input.hasInitMouse) {
        input.coordsOldX = nx;
        input.coordsOldY = ny;
        input.hasInitMouse = true;
      }
      input.coordsX = nx;
      input.coordsY = ny;
      input.isMoving = true;
      input.lastMoveAt = performance.now();
    }
  };

  const onPointerMove = (e: PointerEvent) => handlePointer(e.clientX, e.clientY);
  const onPointerDown = (e: PointerEvent) => handlePointer(e.clientX, e.clientY);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  const resize = (cardW: number, cardH: number) => {
    const nextDims = calcFboDims(cardW, cardH);
    if (nextDims.w !== fboDims.w || nextDims.h !== fboDims.h) {
      fboDims = nextDims;
      resizeFBO(gl, vel0!, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
      resizeFBO(gl, vel1!, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
      resizeFBO(gl, divFbo!, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
      resizeFBO(gl, press0!, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
      resizeFBO(gl, press1!, fboDims.w, fboDims.h, fboInternalFormat, fboFormat, fboType);
      clearFBO(vel0!);
      clearFBO(vel1!);
      clearFBO(press0!);
      clearFBO(press1!);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  };

  const step = (nowMs: number, cardW: number, cardH: number) => {
    if (input.isMoving && nowMs - input.lastMoveAt > 1800) {
      input.isMoving = false;
      input.idleOldX = 0;
      input.idleOldY = 0;
    }

    const tSec = nowMs * 0.001;
    const isDesktop = cardW > cardH;

    let splatX = 0;
    let splatY = 0;
    let diffX = 0;
    let diffY = 0;

    if (input.isMoving) {
      splatX = input.coordsX;
      splatY = input.coordsY;
      diffX = input.coordsX - input.coordsOldX;
      diffY = input.coordsY - input.coordsOldY;
      input.coordsOldX = input.coordsX;
      input.coordsOldY = input.coordsY;
    } else {
      // Calm continuous organic sweep across text & portrait
      const ix = isDesktop
        ? Math.sin(tSec * 0.52) * 0.74 + Math.sin(tSec * 0.24) * 0.14
        : Math.sin(tSec * 0.65) * 0.62;
      const iy = isDesktop
        ? Math.sin(tSec * 1.04 + 0.6) * 0.42 + 0.05
        : Math.cos(tSec * 0.54) * 0.58 + 0.05;

      if (input.idleOldX === 0 && input.idleOldY === 0) {
        input.idleOldX = ix;
        input.idleOldY = iy;
      }
      splatX = ix;
      splatY = iy;
      diffX = ix - input.idleOldX;
      diffY = iy - input.idleOldY;
      input.idleOldX = ix;
      input.idleOldY = iy;
    }

    // Occasional restrained random splash whip (active only ~0.48s every 3.4s)
    const period = 3.4;
    const burstCycle = Math.floor(tSec / period);
    const burstElapsed = tSec % period;
    const burstActive = !input.isMoving && burstElapsed < 0.48;
    let splashX = 0;
    let splashY = 0;
    let splashDx = 0;
    let splashDy = 0;

    if (burstActive) {
      const burstU = burstElapsed / 0.48;
      const h1 = Math.sin(burstCycle * 45.164 + 2.1) * 19384.21;
      const h2 = Math.sin(burstCycle * 93.719 + 0.7) * 31917.87;
      const rx = (h1 - Math.floor(h1)) * 2 - 1;
      const ry = (h2 - Math.floor(h2)) * 2 - 1;
      splashX = Math.max(-0.85, Math.min(0.85, rx * 0.55 + Math.cos(burstU * Math.PI) * (rx > 0 ? -0.45 : 0.45)));
      splashY = Math.max(-0.8, Math.min(0.8, ry * 0.5 + Math.sin(burstU * Math.PI * 1.2) * 0.26));

      if (!input.hasSplashInit || burstU < 0.08) {
        input.splashOldX = splashX - (rx > 0 ? -0.025 : 0.025);
        input.splashOldY = splashY;
        input.hasSplashInit = true;
      }
      splashDx = (splashX - input.splashOldX) * 0.58;
      splashDy = (splashY - input.splashOldY) * 0.58;
      input.splashOldX = splashX;
      input.splashOldY = splashY;
    } else {
      input.hasSplashInit = false;
    }

    const jump = Math.hypot(diffX, diffY);
    if (jump > 0.24) {
      diffX = (diffX / jump) * 0.11;
      diffY = (diffY / jump) * 0.11;
    }

    const cellX = 1 / fboDims.w;
    const cellY = 1 / fboDims.h;
    const cursorSize = Math.max(7.2, Math.min(10.8, Math.round(Math.min(fboDims.w, fboDims.h) * 0.088)));
    const fx = (diffX * 0.5) * SIM.mouseForce;
    const fy = (diffY * 0.5) * SIM.mouseForce;

    gl.disable(gl.BLEND);

    // 1. Advection (BFECC) : vel0 -> vel1
    gl.bindFramebuffer(gl.FRAMEBUFFER, vel1!.framebuffer);
    gl.viewport(0, 0, fboDims.w, fboDims.h);
    gl.useProgram(progAdvect);
    bindQuad(progAdvect);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, vel0!.texture);
    gl.uniform1i(uAdvect.velocity, 0);
    gl.uniform1f(uAdvect.dt, SIM.dt);
    gl.uniform1f(uAdvect.dissipation, SIM.dissipation);
    gl.uniform1i(uAdvect.isBFECC, 1);
    gl.uniform2f(uAdvect.fboSize, fboDims.w, fboDims.h);
    gl.uniform2f(uAdvect.boundarySpace, cellX, cellY);
    gl.uniform1f(uAdvect.uEncodeBias, useEncodeBias);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 2. External Force Splat with 2-step interpolation + secondary random splash jet
    const forceMag = Math.hypot(fx, fy);
    let activeVel = vel1!;
    if (forceMag > 0.0005) {
      const steps = Math.hypot(diffX, diffY) > 0.06 ? 2 : 1;
      const padX = cursorSize * cellX;
      const padY = cursorSize * cellY;

      for (let s = 0; s < steps; s++) {
        const readFbo = s === 0 ? vel1! : vel0!;
        const writeFbo = readFbo === vel1 ? vel0! : vel1!;
        const tLerp = 1 - s / steps;
        const stepX = splatX - diffX * tLerp * 0.5;
        const stepY = splatY - diffY * tLerp * 0.5;

        gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo.framebuffer);
        gl.viewport(0, 0, fboDims.w, fboDims.h);
        gl.useProgram(progAdvect);
        bindQuad(progAdvect);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, readFbo.texture);
        gl.uniform1i(uAdvect.velocity, 0);
        gl.uniform1f(uAdvect.dt, 0.0);
        gl.uniform1f(uAdvect.dissipation, 1.0);
        gl.uniform1i(uAdvect.isBFECC, 0);
        gl.uniform2f(uAdvect.fboSize, fboDims.w, fboDims.h);
        gl.uniform2f(uAdvect.boundarySpace, 0.0, 0.0);
        gl.uniform1f(uAdvect.uEncodeBias, useEncodeBias);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        const clampedX = Math.min(Math.max(stepX, -1 + padX + cellX * 2), 1 - padX - cellX * 2);
        const clampedY = Math.min(Math.max(stepY, -1 + padY + cellY * 2), 1 - padY - cellY * 2);

        const curlJitter = Math.sin(tSec * 6.4 + stepX * 4.5 + s) * 0.18;
        const sFx = (fx - fy * curlJitter) / steps;
        const sFy = (fy + fx * curlJitter) / steps;

        gl.useProgram(progForce);
        bindQuad(progForce);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, readFbo.texture);
        gl.uniform1i(uForce.velocity, 0);
        gl.uniform2f(uForce.force, sFx, sFy);
        gl.uniform2f(uForce.center, clampedX, clampedY);
        gl.uniform2f(uForce.scale, cursorSize, cursorSize);
        gl.uniform2f(uForce.px, cellX, cellY);
        gl.uniform1f(uForce.uEncodeBias, useEncodeBias);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        activeVel = writeFbo;
      }
    }

    // Secondary random splash burst across left/right sides
    const s2Fx = splashDx * 0.42 * SIM.mouseForce;
    const s2Fy = splashDy * 0.42 * SIM.mouseForce;
    if (Math.hypot(s2Fx, s2Fy) > 0.001) {
      const s2Size = cursorSize * 0.85;
      const padX2 = s2Size * cellX;
      const padY2 = s2Size * cellY;
      const readFbo2 = activeVel;
      const writeFbo2 = readFbo2 === vel1 ? vel0! : vel1!;

      gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo2.framebuffer);
      gl.viewport(0, 0, fboDims.w, fboDims.h);
      gl.useProgram(progAdvect);
      bindQuad(progAdvect);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readFbo2.texture);
      gl.uniform1i(uAdvect.velocity, 0);
      gl.uniform1f(uAdvect.dt, 0.0);
      gl.uniform1f(uAdvect.dissipation, 1.0);
      gl.uniform1i(uAdvect.isBFECC, 0);
      gl.uniform2f(uAdvect.fboSize, fboDims.w, fboDims.h);
      gl.uniform2f(uAdvect.boundarySpace, 0.0, 0.0);
      gl.uniform1f(uAdvect.uEncodeBias, useEncodeBias);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      const cx2 = Math.min(Math.max(splashX, -1 + padX2 + cellX * 2), 1 - padX2 - cellX * 2);
      const cy2 = Math.min(Math.max(splashY, -1 + padY2 + cellY * 2), 1 - padY2 - cellY * 2);

      gl.useProgram(progForce);
      bindQuad(progForce);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readFbo2.texture);
      gl.uniform1i(uForce.velocity, 0);
      gl.uniform2f(uForce.force, s2Fx, s2Fy);
      gl.uniform2f(uForce.center, cx2, cy2);
      gl.uniform2f(uForce.scale, s2Size, s2Size);
      gl.uniform2f(uForce.px, cellX, cellY);
      gl.uniform1f(uForce.uEncodeBias, useEncodeBias);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      activeVel = writeFbo2;
    }

    // 3. Divergence : activeVel -> divFbo
    gl.bindFramebuffer(gl.FRAMEBUFFER, divFbo!.framebuffer);
    gl.viewport(0, 0, fboDims.w, fboDims.h);
    gl.useProgram(progDiv);
    bindQuad(progDiv);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, activeVel.texture);
    gl.uniform1i(uDiv.velocity, 0);
    gl.uniform1f(uDiv.dt, SIM.dt);
    gl.uniform2f(uDiv.px, cellX, cellY);
    gl.uniform1f(uDiv.uEncodeBias, useEncodeBias);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 4. Poisson Pressure Relaxation
    let pOut = press1!;
    gl.useProgram(progPoisson);
    bindQuad(progPoisson);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, divFbo!.texture);
    gl.uniform1i(uPoisson.divergence, 1);
    gl.uniform1f(uPoisson.straightness, SIM.straightness);
    gl.uniform2f(uPoisson.px, cellX, cellY);
    gl.uniform1f(uPoisson.uEncodeBias, useEncodeBias);

    for (let i = 0; i < SIM.iterationsPoisson; i++) {
      const pIn = i % 2 === 0 ? press0! : press1!;
      pOut = i % 2 === 0 ? press1! : press0!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, pOut.framebuffer);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pIn.texture);
      gl.uniform1i(uPoisson.pressure, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    // 5. Pressure Projection -> finalVel
    const finalVel = activeVel === vel0 ? vel1! : vel0!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, finalVel.framebuffer);
    gl.viewport(0, 0, fboDims.w, fboDims.h);
    gl.useProgram(progPressure);
    bindQuad(progPressure);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pOut.texture);
    gl.uniform1i(uPressure.pressure, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, activeVel.texture);
    gl.uniform1i(uPressure.velocity, 1);
    gl.uniform2f(uPressure.px, cellX, cellY);
    gl.uniform1f(uPressure.dt, SIM.dt);
    gl.uniform1f(uPressure.uEncodeBias, useEncodeBias);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (finalVel !== vel0) {
      const tmp = vel0;
      vel0 = vel1;
      vel1 = tmp;
    }
  };

  return {
    gl,
    quadBuffer,
    useEncodeBias,
    bindQuad,
    resize,
    step,
    getVelocityTexture: () => vel0!.texture,
    dispose: () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      [vel0, vel1, divFbo, press0, press1].forEach((f) => {
        if (f) {
          gl.deleteTexture(f.texture);
          gl.deleteFramebuffer(f.framebuffer);
        }
      });
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(progAdvect);
      gl.deleteProgram(progForce);
      gl.deleteProgram(progDiv);
      gl.deleteProgram(progPoisson);
      gl.deleteProgram(progPressure);
    },
  };
}

// Compute sub-rectangle of childEl inside cardEl in WebGL bottom-left [0,1] UV coords
export function computeSubRect(cardEl: HTMLElement, childEl: HTMLElement): [number, number, number, number] {
  const card = cardEl.getBoundingClientRect();
  const child = childEl.getBoundingClientRect();
  if (card.width <= 0 || card.height <= 0) return [0, 0, 1, 1];
  const x = (child.left - card.left) / card.width;
  const y = (card.bottom - child.bottom) / card.height;
  const w = child.width / card.width;
  const h = child.height / card.height;
  return [x, y, w, h];
}
