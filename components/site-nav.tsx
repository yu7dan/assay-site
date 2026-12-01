"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { BrandLockup } from "./brand-lockup";
import { ASSAY_VERSION } from "@/lib/version";

/**
 * The masthead, built to the spec of `Animated Top Dock`:
 *
 *   "Sable's proximity-spring menu … the authored centred dock, a modern command
 *    bar, a fitted pixel-terminal strip."
 *
 * The device that makes a dock feel alive is proximity: an item grows as the
 * pointer approaches, not only when it is over it. Motion supplies the spring;
 * this file supplies the distance-to-pointer and the scale curve.
 *
 * Structure is a floating pill rather than a full-bleed bar — a dock reads as an
 * object, a bar reads as a frame — with the brand at the far left, destinations
 * centred, and the version plus repository at the right.
 */
const items = [
  { label: "Network", href: "/network" },
  { label: "Data", href: "/data" },
  { label: "Check", href: "/check" },
  { label: "Reports", href: "/reports" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "Docs", href: "/docs" },
];

const SPRING = { stiffness: 320, damping: 26, mass: 0.6 };

function DockItem({
  href,
  label,
  current,
  pointerX,
}: {
  href: string;
  label: string;
  current: boolean;
  pointerX: ReturnType<typeof useMotionValue<number>>;
}) {
  const [el, setEl] = useState<HTMLAnchorElement | null>(null);
  const [centre, setCentre] = useState<number | null>(null);

  useEffect(() => {
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setCentre(r.left + r.width / 2);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [el]);

  // Distance from the pointer to this item's centre → a scale between 1 and 1.28.
  const distance = useTransform(pointerX, (x) =>
    centre === null ? 999 : x - centre,
  );
  const scaleRaw = useTransform(distance, (d) => {
    const falloff = 120;
    const near = Math.max(0, 1 - Math.abs(d) / falloff);
    return 1 + near * 0.28;
  });
  const scale = useSpring(scaleRaw, SPRING);

  return (
    <motion.a
      href={href}
      ref={setEl}
      className="dock-item"
      data-current={current}
      aria-current={current ? "page" : undefined}
      style={{ scale }}
    >
      {label}
    </motion.a>
  );
}

export function SiteNav({ current }: { current?: string }) {
  // A single pointer position shared by every item: each one reads the same
  // value and works out its own distance, which is what makes the row feel like
  // one surface rather than four independent links.
  const pointerX = useMotionValue(9999);

  return (
    <header
      className="dock-wrap"
      onMouseMove={(e) => pointerX.set(e.clientX)}
      onMouseLeave={() => pointerX.set(9999)}
    >
      <div className="dock">
        <Link href="/" className="dock-brand" aria-label="as2ay, home">
          <BrandLockup size={30} />
        </Link>

        <nav className="dock-links" aria-label="Primary">
          {items.map((item) => (
            <DockItem
              key={item.href}
              href={item.href}
              label={item.label}
              current={current === item.href}
              pointerX={pointerX}
            />
          ))}
        </nav>

        <div className="dock-end">
          <span className="dock-ver">{ASSAY_VERSION}</span>
          <a
            href="https://github.com/yu7dan/assay"
            target="_blank"
            rel="noreferrer"
            className="dock-repo"
            aria-label="Source on GitHub"
          >
            <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}
