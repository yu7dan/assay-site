"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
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
 *
 * Four destinations, two of them groups. A group gets a menu because it holds
 * more than one page; `Docs` and `Roadmap` get none because `Docs` is a
 * container that organises itself in its own sidebar and `Roadmap` is one page.
 * A dropdown over a single link is a second click for nothing.
 */
type Destination = {
  label: string;
  href: string;
  /** Present when this destination opens a menu. */
  menu?: { label: string; href: string; blurb: string }[];
};

const items: Destination[] = [
  {
    label: "Subnets",
    href: "/subnets",
    menu: [
      {
        label: "The network",
        href: "/subnets",
        blurb: "Every subnet, staged by what a new miner would find",
      },
      {
        label: "Supply structure",
        href: "/subnets/supply",
        blurb: "The raw scan: paid miners, concentration, direction",
      },
    ],
  },
  {
    label: "Tools",
    href: "/tools/check",
    menu: [
      {
        label: "Check a rule",
        href: "/tools/check",
        blurb: "Point it at a repository and run the seven adversaries",
      },
      {
        label: "Command reference",
        href: "/docs/cli",
        blurb: "The thirteen commands, their exit codes and what they mean",
      },
      {
        label: "GitHub Action",
        href: "/docs/ci",
        blurb: "Run the harness in CI and write the report into the job summary",
      },
    ],
  },
  { label: "Docs", href: "/docs" },
  { label: "Roadmap", href: "/roadmap" },
];

const SPRING = { stiffness: 320, damping: 26, mass: 0.6 };

function DockItem({
  item,
  current,
  pointerX,
}: {
  item: Destination;
  current: boolean;
  pointerX: ReturnType<typeof useMotionValue<number>>;
}) {
  const [el, setEl] = useState<HTMLAnchorElement | null>(null);
  const [centre, setCentre] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // A menu closes on a short delay so the pointer can cross the gap between the
  // item and the panel. Closing on mouseleave with no grace period makes the
  // menu unreachable for anyone who does not move in a straight line.
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  useEffect(() => () => cancelClose(), []);

  const hasMenu = Boolean(item.menu?.length);

  return (
    <div
      className="dock-slot"
      onMouseEnter={() => {
        if (!hasMenu) return;
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <motion.a
        href={item.href}
        ref={setEl}
        className="dock-item"
        data-current={current}
        aria-current={current ? "page" : undefined}
        aria-haspopup={hasMenu ? "menu" : undefined}
        aria-expanded={hasMenu ? open : undefined}
        style={{ scale }}
      >
        {item.label}
        {hasMenu ? (
          <ChevronDown
            size={11}
            strokeWidth={2.4}
            className="dock-caret"
            aria-hidden
          />
        ) : null}
      </motion.a>

      {hasMenu && open ? (
        <div className="dock-menu" role="menu">
          {item.menu!.map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              role="menuitem"
              className="dock-menu-item"
              onClick={() => setOpen(false)}
            >
              <span className="dock-menu-label">{entry.label}</span>
              <span className="dock-menu-blurb">{entry.blurb}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SiteNav({ current }: { current?: string }) {
  // A single pointer position shared by every item: each one reads the same
  // value and works out its own distance, which is what makes the row feel like
  // one surface rather than four independent links.
  const pointerX = useMotionValue(9999);

  // `current` may name a page inside a group — `/subnets/supply` should light up
  // `Subnets`. Match on the group's own href as a prefix, not on equality.
  const isCurrent = (href: string) =>
    current === href || (href !== "/" && (current ?? "").startsWith(href + "/"));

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
              item={item}
              current={isCurrent(item.href)}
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
