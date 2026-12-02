"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, ChevronDown, Moon, Search, Sun } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { useCommandPalette } from "./command-palette";
import { ASSAY_VERSION } from "@/lib/version";

type Destination = {
  label: string;
  href: string;
  menu?: { label: string; href: string; blurb: string; tag?: string }[];
};

const NAV_ITEMS: Destination[] = [
  {
    label: "Subnets",
    href: "/subnets",
    menu: [
      {
        label: "Subnet Market",
        href: "/subnets",
        blurb: "Live 130-subnet discovery, supply health & direct wallet staking",
        tag: "LIVE",
      },
      {
        label: "Supply structure",
        href: "/subnets/supply",
        blurb: "130-subnet payout distributions, Gini*, and SN2/SN28 reversals",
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

function NavItem({
  item,
  current,
}: {
  item: Destination;
  current: boolean;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  useEffect(() => () => cancelClose(), []);

  const hasMenu = Boolean(item.menu?.length);

  return (
    <div
      className="tnav-slot"
      onMouseEnter={() => {
        if (!hasMenu) return;
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <Link
        href={item.href}
        className="tnav-item"
        data-current={current}
        aria-current={current ? "page" : undefined}
        aria-haspopup={hasMenu ? "menu" : undefined}
        aria-expanded={hasMenu ? open : undefined}
      >
        <span>{item.label}</span>
        {hasMenu ? (
          <ChevronDown
            size={11}
            strokeWidth={2.2}
            className="tnav-caret"
            aria-hidden
          />
        ) : null}
      </Link>

      {hasMenu && open ? (
        <div className="tnav-menu" role="menu">
          {item.menu!.map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              role="menuitem"
              className="tnav-menu-item"
              onClick={() => setOpen(false)}
            >
              <span className="tnav-menu-head">
                <span className="tnav-menu-label">{entry.label}</span>
                {entry.tag ? (
                  <span className="tnav-menu-tag">{entry.tag}</span>
                ) : null}
              </span>
              <span className="tnav-menu-blurb">{entry.blurb}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const emptySubscribe = () => () => {};

export function SiteNav({ current }: { current?: string }) {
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
    <header className="tnav">
      <div className="tnav-inner">
        <div className="tnav-left">
          <Link href="/" className="tnav-brand" aria-label="as2ay, home">
            <BrandMark size={30} />
            <span className="tnav-word">as2ay</span>
          </Link>

          <span className="tnav-sep" aria-hidden />

          <nav className="tnav-links" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavItem
                key={item.href}
                item={item}
                current={isCurrent(item.href)}
              />
            ))}
          </nav>
        </div>

        <div className="tnav-end">
          <Link
            href="/subnets"
            className="tnav-live"
            title="Live Finney snapshot — 130 subnets"
          >
            <span className="tnav-live-dot" aria-hidden />
            <span>130 SN</span>
          </Link>

          <button
            type="button"
            className="tnav-search"
            onClick={togglePalette}
            aria-label="Open global search (Command+K)"
            title="Search 130 subnets, CLI commands & docs (⌘K)"
          >
            <Search size={13} strokeWidth={2.2} aria-hidden />
            <span className="tnav-search-text">Search SN, CLI…</span>
            <kbd className="tnav-search-kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            className="tnav-icon-btn"
            onClick={() => setTheme(isLight ? "dark" : "light")}
            aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
            title={isLight ? "Switch to dark terminal" : "Switch to light paper"}
          >
            {isLight ? (
              <Moon size={14} strokeWidth={2} aria-hidden />
            ) : (
              <Sun size={14} strokeWidth={2} aria-hidden />
            )}
          </button>

          <span className="tnav-ver">v{ASSAY_VERSION}</span>

          <a
            href="https://github.com/yu7dan/assay"
            target="_blank"
            rel="noreferrer"
            className="tnav-icon-btn tnav-repo"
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
