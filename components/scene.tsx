"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { SectionBg, type BgKind } from "./section-bg";

/**
 * A scene: one section whose background, content and feedback all read the same
 * scroll value.
 *
 * The first attempt at "narrative" gave each block its own entrance animation —
 * a fade and a rise, seven times with different numbers. That is choreography,
 * not narrative: each block performed alone and the background was a separate
 * picture behind it.
 *
 * What makes a scroll feel authored is that one value drives everything at once.
 * A section knows how far through the viewport it is, from 0 (just entering) to
 * 1 (just leaving). That number moves the shader's parameters, offsets the
 * content against the background at a different rate, and decides what has
 * resolved. The reader is not watching an animation play; they are scrubbing a
 * single continuous state.
 *
 * `useScroll` gives the raw progress. It is mirrored into state at ~1% steps
 * because the shader props take plain numbers, not motion values — a shader
 * uniform update per frame is fine, a React render per frame is not.
 */
export function Scene({
  children,
  bg,
  className,
  strength = 1,
}: {
  children: ReactNode;
  bg: BgKind;
  className?: string;
  /** How far the background travels across the section. 1 is the default arc. */
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const [p, setP] = useState(0.5);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const rounded = Math.round(v * 100) / 100;
    setP((prev) => (Math.abs(prev - rounded) >= 0.01 ? rounded : prev));
  });

  // 0 → 1 across the section becomes −1 → 1 around its middle, which is what the
  // shader wants: a value that grows as the section arrives and keeps growing as
  // it leaves, so the surface never stops moving under the reader.
  const phase = (p - 0.5) * 2 * strength;

  // Content drifts against the background. Different rate, so the two layers
  // separate in depth instead of moving as one sheet of paper.
  const contentY = useTransform(scrollYProgress, [0, 1], [26 * strength, -26 * strength]);
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.16, 0.84, 1],
    [0.35, 1, 1, 0.35],
  );

  return (
    <div ref={ref} className={`scene ${className ?? ""}`.trim()} data-bg={bg}>
      <SectionBg kind={bg} phase={phase} />
      <motion.div className="scene-content" style={{ y: contentY, opacity: contentOpacity }}>
        {children}
      </motion.div>
    </div>
  );
}
