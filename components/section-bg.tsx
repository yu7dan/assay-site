"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

const DotGrid = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.DotGrid),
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

export type BgKind = "dots" | "warp" | "rays" | "cells" | "grain" | "noise";

export function SectionBg({
  kind,
  phase = 0,
}: {
  kind: BgKind;
  phase?: number;
}) {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  const bg = isLight ? "#faf8f4" : "#090c10";
  const ink = isLight ? "#17172a" : "#475569";
  const furnace = isLight ? "#e44a0a" : "#ff5a1f";

  return (
    <div className="section-bg" aria-hidden>
      {kind === "dots" ? (
        <DotGrid
          width="100%"
          height="100%"
          colorBack={bg}
          colorFill={ink}
          colorStroke={bg}
          size={1.8 + Math.abs(phase) * 1.1}
          gapX={34 - phase * 8}
          gapY={34 - phase * 8}
          strokeWidth={0}
          sizeRange={0.3 + Math.abs(phase) * 0.18}
          opacityRange={isLight ? 0.45 : 0.35}
        />
      ) : kind === "warp" ? (
        <GrainGradient
          width="100%"
          height="100%"
          colorBack={bg}
          colors={
            isLight
              ? ["#faf8f4", "#f4eee2", "#ede4d4"]
              : ["#090c10", "#0e1520", "#131c2a"]
          }
          softness={0.95}
          intensity={0.28 + Math.abs(phase) * 0.1}
          noise={0.14 + Math.abs(phase) * 0.05}
          shape="wave"
          style={{ opacity: isLight ? 0.8 : 0.72 }}
        />
      ) : kind === "rays" ? (
        <GodRays
          width="100%"
          height="100%"
          colorBack={bg}
          colorBloom={isLight ? "#f8ddc8" : "#26120a"}
          colors={isLight ? [furnace, "#f0a06a"] : [furnace, "#38bdf8"]}
          intensity={isLight ? 0.38 : 0.24}
          density={0.32}
          bloom={isLight ? 0.45 : 0.32}
          spotty={0.35}
          midIntensity={0.25}
          midSize={0.5}
          style={{ opacity: isLight ? 0.55 : 0.4 }}
        />
      ) : kind === "cells" ? (
        <Voronoi
          width="100%"
          height="100%"
          colors={
            isLight
              ? ["#f8f4ec", "#f2ece0", "#eae2d3"]
              : ["#0b0f16", "#0f1520", "#141d2b"]
          }
          colorGap={bg}
          colorGlow={isLight ? "#ffffff" : "#1e293b"}
          gap={0.015 + Math.abs(phase) * 0.025}
          glow={0.08 + Math.abs(phase) * 0.08}
          distortion={0.15 + phase * 0.1}
          stepsPerColor={2}
          style={{ opacity: isLight ? 0.6 : 0.55 }}
        />
      ) : kind === "grain" ? (
        <GrainGradient
          width="100%"
          height="100%"
          colorBack={bg}
          colors={
            isLight
              ? ["#faf8f4", "#f4efe6", "#ece4d6"]
              : ["#090c10", "#101622", "#1a1310"]
          }
          softness={0.86 - Math.abs(phase) * 0.1}
          intensity={0.32 + phase * 0.14}
          noise={0.16 + Math.abs(phase) * 0.06}
          shape="wave"
          style={{ opacity: isLight ? 0.65 : 0.72 }}
        />
      ) : (
        <NeuroNoise
          width="100%"
          height="100%"
          colorBack={bg}
          colorMid={isLight ? "#ece5d8" : "#121a28"}
          colorFront={isLight ? "#f3c9ae" : "#3b1b12"}
          brightness={isLight ? 0.7 : 0.55}
          contrast={0.55}
          style={{ opacity: isLight ? 0.7 : 0.52 }}
        />
      )}
    </div>
  );
}
