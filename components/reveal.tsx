"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Scroll-in reveal, using Motion's own API rather than hand-written keyframes.
 *
 * The owner's standing instruction is that I should not design animation myself
 * — the evidence for that is a dozen rounds of tiny hand-tuned CSS transitions
 * that never looked right. Motion ships the easing curves, the viewport
 * observer, the reduced-motion handling and the interruption behaviour; this
 * file only says which property moves and by how much.
 *
 * `once` so a section does not re-animate when the reader scrolls back up: a page
 * that keeps re-playing its entrance is a page that will not sit still.
 *
 */
export function Reveal({
  children,
  delay = 0,
  y = 14,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A row of children that arrive one after another. */
export function RevealList({
  children,
  stagger = 0.06,
  className,
}: {
  children: ReactNode[];
  stagger?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {children.map((child, i) => (
        <Reveal key={i} delay={i * stagger}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}
