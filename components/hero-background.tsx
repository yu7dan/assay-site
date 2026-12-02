"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const vertexShader = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision mediump float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDark;
uniform float uFull;

float bayer2(vec2 p) {
  float x = mod(p.x + p.y, 2.0);
  return x * 2.0 + mod(p.y, 2.0);
}

float bayer4(vec2 p) {
  vec2 low = mod(p, 2.0);
  vec2 high = floor(mod(p, 4.0) * 0.5);
  return 4.0 * bayer2(low) + bayer2(high);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float sideEdge = smoothstep(0.06, 0.40, abs(uv.x - 0.5) * 2.0);
  float sideFull = 0.78 + 0.22 * smoothstep(0.0, 0.45, abs(uv.x - 0.5) * 2.0);
  float sideField = mix(sideEdge, sideFull, uFull);
  float verticalFade = smoothstep(0.0, 0.14, uv.y) * (1.0 - smoothstep(0.84, 1.0, uv.y));
  float wave = 0.52
    + 0.26 * sin(uv.x * 11.0 + sin(uv.y * 5.0 - uTime * 0.65) * 2.15 + cos(uv.y * 3.4 + uTime * 0.35))
    + 0.21 * cos(uv.x * 6.8 - uv.y * 7.2 + uTime * 0.48);
  float cloud = smoothstep(0.24, 0.76, wave);
  float strength = sideField * verticalFade * cloud;
  float threshold = (bayer4(floor(gl_FragCoord.xy / 6.0)) + 0.5) / 16.0;
  float squares = step(threshold, strength);

  vec3 lCool = vec3(0.46, 0.40, 0.96);
  vec3 lWarm = vec3(1.0, 0.36, 0.14);
  vec3 dCool = vec3(0.32, 0.50, 0.96);
  vec3 dWarm = vec3(1.0, 0.40, 0.14);

  vec3 lTint = mix(lCool, lWarm, smoothstep(0.06, 0.94, uv.x));
  vec3 dTint = mix(dCool, dWarm, smoothstep(0.06, 0.94, uv.x));
  vec3 tint = mix(lTint, dTint, uDark);
  float alpha = mix(0.34, 0.42, uDark);
  gl_FragColor = vec4(tint, squares * alpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
) {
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

export function HeroBackground({
  className = "story-canvas",
  fullCoverage = true,
}: {
  className?: string;
  fullCoverage?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const darkRef = useRef(0.0);

  useEffect(() => {
    darkRef.current = resolvedTheme === "dark" ? 1.0 : 0.0;
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const pos = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uDark = gl.getUniformLocation(program, "uDark");
    const uFull = gl.getUniformLocation(program, "uFull");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;
    let lastDraw = 0;

    const renderFrame = (ms: number) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, ms * 0.001 + 2.1);
      gl.uniform1f(uDark, darkRef.current);
      gl.uniform1f(uFull, fullCoverage ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      renderFrame(lastDraw);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    if (!reduced) {
      const tick = (now: number) => {
        if (now - lastDraw >= 33) {
          lastDraw = now;
          renderFrame(now);
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [fullCoverage]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
