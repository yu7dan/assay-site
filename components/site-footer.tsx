"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Boxes,
  Check,
  Code2,
  Copy,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { BrandMark } from "./brand-mark";
import { ASSAY_VERSION } from "@/lib/version";

const PRODUCT = [
  { label: "Subnet Market", sub: "130 live subnets", href: "/subnets" },
  { label: "Supply structure", sub: "Gini* & reversals", href: "/subnets/supply" },
  { label: "Mechanism check", sub: "7 adversaries", href: "/tools/check" },
  { label: "Dated reports", sub: "SHA-256 cited", href: "/reports" },
  { label: "Roadmap", sub: "Phase 01–04", href: "/roadmap" },
];

const START = [
  { label: "Quickstart", href: "/docs/quickstart" },
  { label: "Command reference (13)", href: "/tools/cli" },
  { label: "GitHub Action", href: "/tools/ci" },
  { label: "Writing an adapter", href: "/docs/writing-an-adapter" },
  { label: "Documentation", href: "/docs" },
];

const PROJECT = [
  { label: "GitHub", href: "https://github.com/yu7dan/assay", external: true },
  {
    label: "PyPI package",
    href: "https://pypi.org/project/assay-bittensor/",
    external: true,
  },
  {
    label: "Issue tracker",
    href: "https://github.com/yu7dan/assay/issues",
    external: true,
  },
  {
    label: "MIT licence",
    href: "https://github.com/yu7dan/assay/blob/main/LICENSE",
    external: true,
  },
];

const INSTALL_TABS = [
  { id: "pip", label: "pip", cmd: "pip install assay-bittensor" },
  { id: "uvx", label: "uvx", cmd: "uvx --from assay-bittensor assay health" },
  { id: "chain", label: "+chain", cmd: "pip install 'assay-bittensor[chain]'" },
] as const;

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: { label: string; sub?: string; href: string; external?: boolean }[];
}) {
  return (
    <div className="ft-col">
      <p className="ft-col-title">{title}</p>
      <ul className="ft-list">
        {items.map((item) => (
          <li key={item.href}>
            {item.external ? (
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="ft-link"
              >
                <span className="ft-link-bar" aria-hidden />
                <span className="ft-link-lbl">{item.label}</span>
                <ArrowUpRight
                  size={12}
                  strokeWidth={2}
                  className="ft-link-arr"
                  aria-hidden
                />
              </a>
            ) : (
              <Link href={item.href} className="ft-link">
                <span className="ft-link-bar" aria-hidden />
                <span className="ft-link-lbl">{item.label}</span>
                {item.sub ? (
                  <span className="ft-link-sub">{item.sub}</span>
                ) : null}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const [tab, setTab] = useState<(typeof INSTALL_TABS)[number]["id"]>("pip");
  const [copied, setCopied] = useState(false);

  const activeCmd =
    INSTALL_TABS.find((t) => t.id === tab)?.cmd ?? INSTALL_TABS[0].cmd;

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(activeCmd);
    } catch {
      /* fallback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const scrollTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="ft-root">
      {/* Upper status & quick-install architectural strip */}
      <div className="ft-ribbon">
        <div className="ft-wrap ft-ribbon-in">
          <div className="ft-status">
            <span className="ft-pulse" aria-hidden />
            <span className="ft-status-k">FINNEY SNAPSHOT</span>
            <span className="ft-status-sep" aria-hidden>/</span>
            <span className="ft-status-v">130 Subnets · 200.65 τ/ep</span>
            <span className="ft-status-sep" aria-hidden>/</span>
            <span className="ft-status-v">v{ASSAY_VERSION}</span>
          </div>

          <div className="ft-dock">
            <div className="ft-dock-tabs" role="tablist" aria-label="Install method">
              {INSTALL_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className="ft-dock-tab"
                  data-on={tab === t.id}
                  onClick={() => {
                    setTab(t.id);
                    setCopied(false);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="ft-dock-cmd">
              <Terminal size={12} className="ft-dock-ic" aria-hidden />
              <code>{activeCmd}</code>
            </div>

            <button
              type="button"
              className="ft-dock-copy"
              data-copied={copied}
              onClick={copyInstall}
              aria-label={copied ? "Copied" : "Copy install command"}
            >
              {copied ? (
                <>
                  <Check size={12} strokeWidth={2.5} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={12} strokeWidth={2} />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="ft-top-btn"
              onClick={scrollTop}
              aria-label="Scroll back to top"
              title="Back to top"
            >
              <ArrowUp size={13} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>

      {/* Main architectural 4-column body */}
      <div className="ft-wrap ft-body">
        <div className="ft-brand">
          <Link href="/" className="ft-brand-lockup" aria-label="as2ay home">
            <BrandMark size={44} />
            <div className="ft-brand-meta">
              <span className="ft-word">as2ay</span>
              <span className="ft-tagline">BITTENSOR AUDIT &amp; MARKET</span>
            </div>
          </Link>

          <p className="ft-desc">
            On-chain Bittensor subnet discovery, direct non-custodial wallet
            staking, and seven scripted adversaries to test incentive
            mechanisms before emission leaves.
          </p>

          <div className="ft-invariants">
            <span>
              <ShieldCheck size={11} strokeWidth={2.2} aria-hidden />
              Non-Custodial
            </span>
            <span>Chain-Verifiable</span>
            <span>MIT</span>
          </div>

          <div className="ft-socials">
            <a
              href="https://github.com/yu7dan/assay"
              target="_blank"
              rel="noreferrer"
              className="ft-soc-btn"
              aria-label="GitHub repository"
            >
              <Code2 size={14} strokeWidth={2} aria-hidden />
              <span>GitHub</span>
            </a>
            <a
              href="https://pypi.org/project/assay-bittensor/"
              target="_blank"
              rel="noreferrer"
              className="ft-soc-btn"
              aria-label="PyPI package"
            >
              <Boxes size={14} strokeWidth={2} aria-hidden />
              <span>PyPI</span>
            </a>
            <Link href="/docs" className="ft-soc-btn" aria-label="Documentation">
              <BookOpen size={14} strokeWidth={2} aria-hidden />
              <span>Docs</span>
            </Link>
          </div>
        </div>

        <FooterColumn title="Product" items={PRODUCT} />
        <FooterColumn title="Engineering" items={START} />
        <FooterColumn title="Project" items={PROJECT} />
      </div>

      {/* Monumental recessed Silkscreen pixel wordmark + legal rail */}
      <div className="ft-monolith" aria-hidden="true">
        <div className="ft-wrap ft-monolith-in">
          <span className="ft-monolith-word">as2ay</span>
        </div>
      </div>

      <div className="ft-legal">
        <div className="ft-wrap ft-legal-in">
          <p>
            © 2026 as2ay · MIT Licence · <code>assay-bittensor</code> v
            {ASSAY_VERSION}
          </p>
          <p className="ft-legal-right">
            Verified chain structure — never yield forecasts, never custody.
          </p>
        </div>
      </div>
    </footer>
  );
}
