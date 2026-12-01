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

export function SectionBg({ kind }: { kind: BgKind }) {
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
          size={2}
          gapX={28}
          gapY={28}
          strokeWidth={0}
          sizeRange={0.35}
          opacityRange={0.55}
        />
      ) : kind === "warp" ? (
        /* Fluid, slow, warm — the mechanism section, where the argument is that
           a rule produces a shape over time. */
        <Warp
          width="100%"
          height="100%"
          colors={[PAPER, "#f6efe4", "#f2d3b8", FURNACE]}
          proportion={0.55}
          softness={0.85}
          distortion={0.22}
          swirl={0.35}
          swirlIterations={8}
          shapeScale={1.4}
          style={{ opacity: 0.72 }}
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
          colors={["#efe8db", "#e4dbcb", "#d8ccb8"]}
          colorGap={PAPER}
          colorGlow="#ffffff"
          gap={0.03}
          glow={0.2}
          distortion={0.28}
          stepsPerColor={2}
          style={{ opacity: 0.6 }}
        />
      ) : kind === "grain" ? (
        /* Soft grain — the closing CTA, where the page should settle rather than
           announce. */
        <GrainGradient
          width="100%"
          height="100%"
          colorBack={PAPER}
          colors={["#fdfcfa", "#f6f2ea", "#efe8db"]}
          softness={0.9}
          intensity={0.4}
          noise={0.22}
          shape="wave"
          style={{ opacity: 0.72 }}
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
