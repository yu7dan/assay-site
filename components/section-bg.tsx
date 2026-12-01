"use client";

import dynamic from "next/dynamic";

/**
 * Section backgrounds, one shader per section, each chosen for what it says.
 *
 * The hero already has a WebGL Bayer-dither field — that one is the owner's and
 * stays untouched. Everything below it was flat paper, which is why the page had
 * texture in its first screen and then went quiet for five thousand pixels.
 *
 * These come from `@paper-design/shaders-react`, the 31-shader library the
 * reference site's "着色器" section indexes. Each is used low and behind, masked
 * toward the edges, so it reads as a surface rather than as a picture: the page
 * still reads as a document and the motion is felt more than watched.
 *
 * Prop names are the library's real ones — `colorFill`, `gapX`, `gapY`,
 * `colorBack`, `colorBloom` — read from its type declarations. Guessing at
 * `colors` produced a TypeScript error, which is the good outcome; guessing at a
 * prop the types accept would have rendered nothing and said nothing.
 */
const DotGrid = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.DotGrid),
  { ssr: false },
);
const Warp = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.Warp),
  { ssr: false },
);
const GodRays = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.GodRays),
  { ssr: false },
);
const Voronoi = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.Voronoi),
  { ssr: false },
);
const GrainGradient = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.GrainGradient),
  { ssr: false },
);
const NeuroNoise = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.NeuroNoise),
  { ssr: false },
);

const INK = "#17172a";
const PAPER = "#fdfcfa";
const FURNACE = "#e44a0a";

export type BgKind = "dots" | "warp" | "rays" | "cells" | "grain" | "noise";

/**
 * `phase` is the section's position in the viewport, −1 (just entering) → +1
 * (just leaving). Each shader maps it onto the two or three parameters that make
 * its own motion legible, so the surface keeps moving across the whole pass
 * instead of playing once and settling.
 */
export function SectionBg({ kind, phase = 0 }: { kind: BgKind; phase?: number }) {
  return (
    <div className="section-bg" aria-hidden>
      {kind === "dots" ? (
        /* A measured grid. Reads as instrumentation rather than ornament, which
           is what the scan section is: a table of readings. */
        <DotGrid
          width="100%"
          height="100%"
          colorBack={PAPER}
          colorFill={INK}
          colorStroke={PAPER}
          size={2 + Math.abs(phase) * 1.4}
          gapX={34 - phase * 10}
          gapY={34 - phase * 10}
          strokeWidth={0}
          sizeRange={0.35 + Math.abs(phase) * 0.2}
          opacityRange={0.5}
        />
      ) : kind === "warp" ? (
        /* A soft grain field rather than a fluid. Warp's distortion reads as
           blobs at any opacity — colour pools in shapes big enough to look like
           objects behind the cards, which competes with them. GrainGradient is a
           continuous ground: it reads as paper with a living texture, which is
           what this section needs behind seven cards that are already the
           subject. */
        <GrainGradient
          width="100%"
          height="100%"
          colorBack={PAPER}
          colors={["#fdfcfa", "#faf5ec", "#f4ece0"]}
          softness={0.95}
          intensity={0.3 + Math.abs(phase) * 0.12}
          noise={0.16 + Math.abs(phase) * 0.06}
          shape="wave"
          style={{ opacity: 0.85 }}
        />
      ) : kind === "rays" ? (
        /* Rays from one source — the status section, which is about what this
           project can and cannot prove. */
        <GodRays
          width="100%"
          height="100%"
          colorBack={PAPER}
          colorBloom="#f8ddc8"
          colors={[FURNACE, "#f0a06a"]}
          intensity={0.42}
          density={0.35}
          bloom={0.5}
          spotty={0.4}
          midIntensity={0.3}
          midSize={0.55}
          style={{ opacity: 0.6 }}
        />
      ) : kind === "cells" ? (
        /* Cell structure — three surfaces, three containers. */
        <Voronoi
          width="100%"
          height="100%"
          colors={["#f8f4ec", "#f2ece0", "#eae2d3"]}
          colorGap={PAPER}
          colorGlow="#ffffff"
          gap={0.015 + Math.abs(phase) * 0.03}
          glow={0.1 + Math.abs(phase) * 0.1}
          distortion={0.16 + phase * 0.12}
          stepsPerColor={2}
          style={{ opacity: 0.62 + Math.abs(phase) * 0.1 }}
        />
      ) : kind === "grain" ? (
        /* Soft grain — the closing CTA, where the page should settle rather than
           announce. */
        <GrainGradient
          width="100%"
          height="100%"
          colorBack={PAPER}
          colors={["#fdfcfa", "#f6f2ea", "#efe8db"]}
          softness={0.86 - Math.abs(phase) * 0.1}
          intensity={0.34 + phase * 0.16}
          noise={0.18 + Math.abs(phase) * 0.08}
          shape="wave"
          style={{ opacity: 0.62 + Math.abs(phase) * 0.14 }}
        />
      ) : (
        /* Neural noise — the adversaries section: interference, which is what an
           attacker is. */
        <NeuroNoise
          width="100%"
          height="100%"
          colorBack={PAPER}
          colorMid="#ece5d8"
          colorFront="#f3c9ae"
          brightness={0.7}
          contrast={0.55}
          style={{ opacity: 0.72 }}
        />
      )}
    </div>
  );
}
