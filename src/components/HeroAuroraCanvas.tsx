import React, { useEffect, useRef } from 'react';

interface HeroAuroraCanvasProps {
  /** Scroll fraction (0 at top of hero, 1 once scrolled past hero) */
  nightProgress?: number;
}

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;

uniform vec2 uRes;
uniform float uTime;
uniform float uNight;
uniform float uIntro;

const float TAU = 6.283185307179586;

// Six-sinusoid domain warp inspired by giga.ai fluid wall shader
vec2 warpField(vec2 uv, float ph) {
  float t = TAU * ph;
  vec2 d = vec2(0.0);
  d.x += 0.55 * sin(TAU * (1.10 * uv.y) + t);
  d.y += 0.50 * sin(TAU * (0.90 * uv.x + 0.37) - t);
  d.x += 0.28 * sin(TAU * (2.30 * uv.x + 1.70 * uv.y + 0.11) + 2.0 * t);
  d.y += 0.26 * sin(TAU * (1.90 * uv.y - 2.10 * uv.x + 0.63) + 2.0 * t);
  d.x += 0.13 * sin(TAU * (4.10 * uv.y + 0.29) - 3.0 * t);
  d.y += 0.12 * sin(TAU * (3.70 * uv.x + 0.81) + 3.0 * t);
  return d;
}

// FOSS Cell Emerald -> Teal -> Cyan -> Deep Obsidian spectrum
vec3 fossSpectrum(float s, float y) {
  vec3 cTop    = vec3(0.06, 0.20, 0.15); // Muted moss slate
  vec3 cGreen  = vec3(0.00, 0.68, 0.34); // Emerald FOSS core
  vec3 cNeon   = vec3(0.04, 0.86, 0.45); // Vivid Matrix glow
  vec3 cCyan   = vec3(0.00, 0.62, 0.72); // Cyber cyan accent
  vec3 cDeep   = vec3(0.05, 0.14, 0.20); // Midnight slate
  vec3 cVoid   = vec3(0.035, 0.039, 0.051); // #090a0d

  float wave = clamp(s, 0.0, 1.0);
  vec3 mid = mix(cGreen, cCyan, smoothstep(0.25, 0.78, wave));
  mid = mix(mid, cNeon, 0.28 * smoothstep(0.55, 0.95, wave));

  // Vertical composition from top header haze down into #090a0d
  vec3 col = mix(cTop, mid, smoothstep(0.0, 0.42, y));
  col = mix(col, cDeep, smoothstep(0.42, 0.78, y));
  col = mix(col, cVoid, smoothstep(0.72, 0.98, y));
  return col;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y); // 0 at top, 1 at bottom

  // Fluted vertical glass reeds aligned across the 12-column site lattice
  float cols = max(8.0, floor(uRes.x / 120.0));
  float colCoord = uv.x * cols;
  float colIndex = floor(colCoord);
  float colFrac = fract(colCoord) - 0.5;

  // Reed refraction displacement
  float reedStrength = smoothstep(0.0, 1.0, uIntro) * (1.0 - 0.65 * uNight);
  float reedBend = colFrac * 0.035 * reedStrength;

  // Subtle caustic edge highlight at reed seams
  float seamDist = abs(colFrac);
  float seamGlow = smoothstep(0.44, 0.50, seamDist) * 0.08 * reedStrength * (1.0 - smoothstep(0.55, 0.95, uv.y));

  float phase = fract(uTime * 0.028);
  vec2 warped = uv + vec2(reedBend, 0.0) + 0.055 * warpField(uv + vec2(colIndex * 0.03, 0.0), phase);

  // Subtle traveling light caustic
  float pulse = 0.5 + 0.5 * sin(TAU * (warped.x * 1.15 - warped.y * 0.55 + phase));
  vec3 col = fossSpectrum(pulse * 0.85 + 0.15 * sin(warped.y * 5.0 + TAU * phase), uv.y);

  // Add subtle chromatic split at fluted reed seams
  col += vec3(0.0, 0.55, 0.35) * seamGlow;
  col += vec3(0.0, 0.40, 0.55) * seamGlow * 0.5 * (1.0 + colFrac);

  // Smoothly dim toward #090a0d on scroll
  vec3 voidCol = vec3(0.035, 0.039, 0.051);
  col = mix(col, voidCol, clamp(uNight * 0.88, 0.0, 0.92));

  // Fine high-frequency film dither to prevent gradient banding
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col += dither * (1.5 / 255.0);

  o = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export const HeroAuroraCanvas: React.FC<HeroAuroraCanvasProps> = ({ nightProgress = 0 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nightRef = useRef(nightProgress);

  useEffect(() => {
    nightRef.current = nightProgress;
  }, [nightProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uNight = gl.getUniformLocation(prog, 'uNight');
    const uIntro = gl.getUniformLocation(prog, 'uIntro');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    const start = performance.now();
    let visible = true;

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const draw = (now: number) => {
      if (visible && !document.hidden) {
        const elapsed = (now - start) / 1000;
        const intro = Math.min(1, elapsed / 1.2);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, reduceMotion ? 4.2 : elapsed);
        gl.uniform1f(uNight, nightRef.current);
        gl.uniform1f(uIntro, reduceMotion ? 1.0 : intro);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
