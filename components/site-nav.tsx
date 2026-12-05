"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  History,
  Layers,
  Menu,
  Moon,
  Radar,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useCommandPalette } from "./command-palette";

const emptySubscribe = () => () => {};

const DOCS_MENU = [
  {
    href: "/docs/evidence/findings",
    icon: Radar,
    title: "Findings in Real Code",
    sub: "Four rules where an adversary got THROUGH in shipped subnet scoring rules",
  },
  {
    href: "/changes",
    icon: History,
    title: "Changes in the four rules",
    sub: "What changed in the published source of the four reproduced rules",
  },
  {
    href: "/owner",
    icon: BookOpen,
    title: "The owner path, in ten minutes",
    sub: "Point assay at your own rule and read the report",
  },
  {
    href: "/prereg",
    icon: Radar,
    title: "Pre-registered tests",
    sub: "Two claims fixed before their window, with commit and hash",
  },
  {
    href: "/docs",
    icon: BookOpen,
    title: "Developer Guides",
    sub: "Quickstart, six adversaries + an honest baseline, adapters & exit 0–4",
  },
  {
    href: "/subnets/supply",
    icon: BarChart3,
    title: "Supply Research",
    sub: "Interactive Finney miner breadth & Gini* study",
  },
  {
    href: "/roadmap",
    icon: Layers,
    title: "Protocol Roadmap",
    sub: "Commercial flywheel & Phase 01–04 trajectory",
  },
  {
    href: "/reports",
    icon: ShieldCheck,
    title: "Dated Audit Reports",
    sub: "SHA-256 verifiable chain reads & subnet audits",
  },
];

export function SiteNav({ current = "/" }: { current?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { setOpen: setCmdkOpen } = useCommandPalette();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";

  const [scrolled, setScrolled] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [mobOpen, setMobOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const isMarkets =
    current === "/subnets" ||
    (current.startsWith("/subnets/") && current !== "/subnets/supply");
  const isTools = current.startsWith("/tools");
  const isDocsGroup =
    current.startsWith("/docs") ||
    current === "/subnets/supply" ||
    current === "/roadmap" ||
    current.startsWith("/reports");

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDropOpen(false), 140);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  return (
    <>
      <header className={`as-nav ${scrolled ? "scrolled" : ""}`}>
        <div className="as-nav-in">
          <div className="as-nav-l">
            <Link href="/" className="as-brand" aria-label="assay home">
              <span className="as-brand-box">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/assay-small.png" alt="assay" />
              </span>
              <span className="as-brand-word">assay</span>
            </Link>

            <nav className="as-nav-links" aria-label="Primary navigation">
              <Link
                href="/subnets"
                className="as-nav-link"
                data-active={isMarkets}
              >
                Subnets
              </Link>
              <Link
                href="/tools/check"
                className="as-nav-link"
                data-active={isTools}
              >
                Tools
              </Link>

              <div
                ref={dropRef}
                className="as-drop"
                data-open={dropOpen}
                onMouseEnter={() => {
                  cancelClose();
                  setDropOpen(true);
                }}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  className="as-drop-btn"
                  data-active={isDocsGroup}
                  aria-expanded={dropOpen}
                  aria-haspopup="menu"
                  onClick={() => setDropOpen((v) => !v)}
                >
                  <span>Docs</span>
                  <ChevronDown size={13} strokeWidth={2.1} aria-hidden />
                </button>

                <div className="as-drop-menu" role="menu">
                  {DOCS_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="as-nd-item"
                        role="menuitem"
                        onClick={() => setDropOpen(false)}
                      >
                        <span className="as-nd-ic">
                          <Icon size={15} strokeWidth={1.9} aria-hidden />
                        </span>
                        <div className="as-nd-copy">
                          <strong>{item.title}</strong>
                          <span>{item.sub}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>
          </div>

          <div className="as-nav-r">
            <button
              type="button"
              className="as-search-btn"
              onClick={() => setCmdkOpen(true)}
              aria-label="Search subnets and docs"
            >
              <Search size={15} strokeWidth={1.9} aria-hidden />
              <span>Search subnets…</span>
              <kbd>⌘K</kbd>
            </button>

            <div className="as-theme-pill" role="group" aria-label="Theme switch">
              <button
                type="button"
                data-on={!isDark}
                onClick={() => setTheme("light")}
                aria-label="Switch to light mode"
                title="Light Flagship"
              >
                <Sun size={15} strokeWidth={1.9} aria-hidden />
              </button>
              <button
                type="button"
                data-on={isDark}
                onClick={() => setTheme("dark")}
                aria-label="Switch to dark mode"
                title="Soft Obsidian"
              >
                <Moon size={15} strokeWidth={1.9} aria-hidden />
              </button>
            </div>

            <Link href="/subnets" className="as-cta-pill">
              Browse subnets
            </Link>

            <button
              type="button"
              className="as-mob-btn"
              onClick={() => setMobOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobOpen}
            >
              {mobOpen ? (
                <X size={18} strokeWidth={2} />
              ) : (
                <Menu size={18} strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="as-mob-drawer" data-open={mobOpen}>
        <Link
          href="/subnets"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Subnets</span>
        </Link>
        <Link
          href="/tools/check"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Developer Audit Studio</span>
        </Link>
        <Link
          href="/docs/evidence/findings"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Findings in Real Code</span>
        </Link>
        <Link
          href="/changes"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Changes in the four rules</span>
        </Link>
        <Link
          href="/owner"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>The owner path, in ten minutes</span>
        </Link>
        <Link
          href="/prereg"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Pre-registered tests</span>
        </Link>
        <Link
          href="/docs"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Developer Guides</span>
        </Link>
        <Link
          href="/subnets/supply"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Supply Research</span>
        </Link>
        <Link
          href="/roadmap"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Protocol Roadmap</span>
        </Link>
        <Link
          href="/reports"
          className="as-mob-link"
          onClick={() => setMobOpen(false)}
        >
          <span>Dated Audit Reports</span>
        </Link>
      </div>
    </>
  );
}
