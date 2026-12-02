"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const vertexShader = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Dual-theme Bayer-threshold WebGL dither field:
// Dark (#0a0b0d): molten furnace orange & cold steel cyan pulses along the flanks
// Light (#faf8f4): warm terracotta apricot & soft indigo slate mist over warm paper
const fragmentShader = `
precision mediump float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDark;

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
  float centerDist = abs(uv.x - 0.5) * 2.0;
  float sideField = smoothstep(0.08, 0.44, centerDist);
  float verticalFade = smoothstep(0.0, 0.18, uv.y) * (1.0 - smoothstep(0.80, 1.0, uv.y));
  float wave = 0.52
    + 0.26 * sin(uv.x * 11.5 + sin(uv.y * 5.2 - uTime * 0.72) * 2.3 + cos(uv.y * 3.4 + uTime * 0.38))
    + 0.20 * cos(uv.x * 6.8 - uv.y * 7.2 + uTime * 0.50);
  float cloud = smoothstep(0.24, 0.76, wave);
  float strength = sideField * verticalFade * cloud;
  float threshold = (bayer4(floor(gl_FragCoord.xy / 6.0)) + 0.5) / 16.0;
  float squares = step(threshold, strength);

  // Light warm paper palette: cool slate mist -> warm furnace apricot
  vec3 lightCool = vec3(0.45, 0.53, 0.78);
  vec3 lightWarm = vec3(0.92, 0.36, 0.10);
  vec3 lightTint = mix(lightCool, lightWarm, smoothstep(0.06, 0.94, uv.x));

  // Dark obsidian palette: crisp steel blue -> molten furnace orange
  vec3 darkCool = vec3(0.22, 0.52, 0.86);
  vec3 darkWarm = vec3(1.0, 0.38, 0.14);
  vec3 darkTint = mix(darkCool, darkWarm, smoothstep(0.06, 0.94, uv.x));

  vec3 tint = mix(lightTint, darkTint, uDark);
  float alpha = mix(0.28, 0.50, uDark);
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

export function HeroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const darkRef = useRef(1.0);
  const drawNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    darkRef.current = resolvedTheme === "light" ? 0.0 : 1.0;
    drawNowRef.current?.();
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

    const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const position = gl.createBuffer();
    if (!position) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, position);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);

    const positionLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    const resolutionLocation = gl.getUniformLocation(program, "uResolution");
    const timeLocation = gl.getUniformLocation(program, "uTime");
    const darkLocation = gl.getUniformLocation(program, "uDark");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastFrame = 0;
    let lastTime = 0;

    const draw = (time: number) => {
      lastTime = time;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLocation, reducedMotion.matches ? 1.8 : time * 0.001 + 1.8);
      gl.uniform1f(darkLocation, darkRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    drawNowRef.current = () => draw(lastTime);

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(bounds.width * ratio));
      canvas.height = Math.max(1, Math.floor(bounds.height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      draw(lastTime);
    };

    const animate = (time: number) => {
      if (time - lastFrame >= 33) {
        draw(time);
        lastFrame = time;
      }
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(animate);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    if (!reducedMotion.matches) frame = window.requestAnimationFrame(animate);

    const onMotionChange = () => {
      window.cancelAnimationFrame(frame);
      if (reducedMotion.matches) draw(lastTime);
      else frame = window.requestAnimationFrame(animate);
    };
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      drawNowRef.current = null;
      observer.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
      window.cancelAnimationFrame(frame);
      gl.deleteBuffer(position);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return <canvas className="hm-hero-canvas" ref={canvasRef} aria-hidden="true" />;
}
