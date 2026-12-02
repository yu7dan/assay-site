"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const vertexShader = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Theme-aware Bayer-threshold dither field:
// Dark mode: molten furnace orange & cold steel silver over #090C10
// Light mode: warm furnace apricot & cool slate mist over warm paper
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
  float sideField = smoothstep(0.04, 0.30, abs(uv.x - 0.5) * 2.0);
  float verticalFade = smoothstep(0.02, 0.14, uv.y) * (1.0 - smoothstep(0.84, 0.99, uv.y));
  float wave = 0.5
    + 0.28 * sin(uv.x * 13.0 + sin(uv.y * 5.8 - uTime * 0.78) * 2.45 + cos(uv.y * 3.8 + uTime * 0.42))
    + 0.22 * cos(uv.x * 7.2 - uv.y * 7.8 + uTime * 0.56);
  float cloud = smoothstep(0.28, 0.74, wave);
  float strength = sideField * verticalFade * cloud;
  float threshold = (bayer4(floor(gl_FragCoord.xy / 7.0)) + 0.5) / 16.0;
  float squares = step(threshold, strength);

  vec3 lightCool = vec3(0.80, 0.83, 0.98);
  vec3 lightWarm = vec3(1.0, 0.78, 0.66);
  vec3 lightTint = mix(lightCool, lightWarm, smoothstep(0.0, 1.0, uv.x));

  vec3 darkCool = vec3(0.40, 0.54, 0.78);
  vec3 darkWarm = vec3(1.0, 0.42, 0.16);
  vec3 darkTint = mix(darkCool, darkWarm, smoothstep(0.05, 0.95, uv.x));

  vec3 tint = mix(lightTint, darkTint, uDark);
  float alpha = mix(0.36, 0.34, uDark);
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

  useEffect(() => {
    darkRef.current = resolvedTheme === "light" ? 0.0 : 1.0;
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

    const draw = (time: number) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLocation, reducedMotion.matches ? 0 : time * 0.001);
      gl.uniform1f(darkLocation, darkRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(bounds.width * ratio));
      canvas.height = Math.max(1, Math.floor(bounds.height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      draw(0);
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
      if (reducedMotion.matches) draw(0);
      else frame = window.requestAnimationFrame(animate);
    };
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
      window.cancelAnimationFrame(frame);
      gl.deleteBuffer(position);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return <canvas className="hero-dither" ref={canvasRef} aria-hidden="true" />;
}
