"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, ChevronDown, Moon, Search, Sun } from "lucide-react";
import { BrandLockup } from "./brand-lockup";
import { useCommandPalette } from "./command-palette";
import { ASSAY_VERSION } from "@/lib/version";

type Destination = {
  label: string;
  href: string;
  menu?: { label: string; href: string; blurb: string; tag?: string }[];
};

const items: Destination[] = [
  {
    label: "Subnets",
    href: "/subnets",
    menu: [
      {
        label: "Subnet Trenches",
        href: "/subnets",
        blurb: "GMGN-style 3-column live market & 130-subnet screener",
        tag: "LIVE",
      },
      {
        label: "Supply structure",
        href: "/subnets/supply",
        blurb: "130-subnet distributions, Gini*, and SN2/SN28 trend reversals",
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
        blurb: "Interactive 5-subnet adversarial mechanism workbench",
      },
      {
        label: "Command reference",
        href: "/tools/cli",
        blurb: "Searchable catalog of all 13 commands & exit codes",
      },
      {
        label: "GitHub Action",
        href: "/tools/ci",
        blurb: "Interactive workflow builder & PR verdict summary",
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

  const distance = useTransform(pointerX, (x) =>
    centre === null ? 999 : x - centre,
  );
  const scaleRaw = useTransform(distance, (d) => {
    const falloff = 120;
    const near = Math.max(0, 1 - Math.abs(d) / falloff);
    return 1 + near * 0.14;
  });
  const scale = useSpring(scaleRaw, SPRING);

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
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
              <span className="dock-menu-head">
                <span className="dock-menu-label">{entry.label}</span>
                {entry.tag ? (
                  <span className="dock-menu-tag">{entry.tag}</span>
                ) : null}
              </span>
              <span className="dock-menu-blurb">{entry.blurb}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const emptySubscribe = () => () => {};

export function SiteNav({ current }: { current?: string }) {
  const pointerX = useMotionValue(9999);
  const { resolvedTheme, setTheme } = useTheme();
  const { toggle: togglePalette } = useCommandPalette();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isLight = mounted && resolvedTheme === "light";

  const isCurrent = (href: string) =>
    current === href ||
    (href !== "/" && (current ?? "").startsWith(href + "/")) ||
    (href === "/tools/check" && (current ?? "").startsWith("/tools/"));

  return (
    <header
      className="dock-wrap"
      onMouseMove={(e) => pointerX.set(e.clientX)}
      onMouseLeave={() => pointerX.set(9999)}
    >
      <div className="dock">
        <Link href="/" className="dock-brand" aria-label="as2ay, home">
          <BrandLockup size={42} href={null} />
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
          <button
            type="button"
            className="dock-cmdk"
            onClick={togglePalette}
            aria-label="Open global search (Command+K)"
            title="Search subnets, commands & docs (⌘K)"
          >
            <Search size={13} strokeWidth={2.2} aria-hidden />
            <span className="dock-cmdk-text">Search</span>
            <kbd className="dock-cmdk-kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            className="dock-theme-btn"
            onClick={() => setTheme(isLight ? "dark" : "light")}
            aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
            title={isLight ? "Dark trading mode" : "Light paper mode"}
          >
            {isLight ? (
              <Moon size={14} strokeWidth={2} aria-hidden />
            ) : (
              <Sun size={14} strokeWidth={2} aria-hidden />
            )}
          </button>

          <span className="dock-ver">v{ASSAY_VERSION}</span>

          <a
            href="https://github.com/yu7dan/assay"
            target="_blank"
            rel="noreferrer"
            className="dock-repo"
            aria-label="Source on GitHub"
            title="GitHub repository"
          >
            <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}
