"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";

/* ── 1. Refined One-Line Copyable CLI Bar ─────────────────────────────────── */

const CLI_MODES = [
  {
    id: "install",
    label: "Install",
    cmd: "pip install assay-bittensor && assay health",
    note: "Zero runtime deps · reads Finney on-chain directly",
  },
  {
    id: "check",
    label: "Audit repo",
    cmd: "assay check .",
    note: "Runs all 7 adversaries · exit 0–4 for CI",
  },
  {
    id: "scan",
    label: "Scan 130 SN",
    cmd: "assay scan --all --format json",
    note: "Full 130/130 payout & Gini* structure snapshot",
  },
] as const;

export function HeroCliBar() {
  const [modeId, setModeId] = useState<(typeof CLI_MODES)[number]["id"]>("install");
  const [copied, setCopied] = useState(false);

  const active = CLI_MODES.find((m) => m.id === modeId) ?? CLI_MODES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.cmd);
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="hm-cli">
      <div className="hm-cli-tabs" role="tablist" aria-label="CLI command presets">
        {CLI_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={modeId === m.id}
            className="hm-cli-tab"
            data-on={modeId === m.id}
            onClick={() => {
              setModeId(m.id);
              setCopied(false);
            }}
          >
            {m.label}
          </button>
        ))}
        <span className="hm-cli-note">{active.note}</span>
      </div>

      <div className="hm-cli-line">
        <span className="hm-cli-prompt" aria-hidden>
          $
        </span>
        <code className="hm-cli-code">{active.cmd}</code>
        <button
          type="button"
          className="hm-cli-copy"
          data-copied={copied}
          onClick={handleCopy}
          aria-label={copied ? "Copied command" : "Copy command"}
        >
          {copied ? (
            <Check size={13} strokeWidth={2.5} />
          ) : (
            <Copy size={13} strokeWidth={2} />
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}

/* ── 2. Clean 2×4 Interactive Adversary Grid ──────────────────────────────── */

export type AdversarySpec = {
  id: string;
  kind: "baseline" | "adversary";
  what: string;
  qualityOnly: string;
  qualityBroke: boolean;
  hardened: string;
  closedBy: string;
};

export function AdversaryGrid({ items }: { items: AdversarySpec[] }) {
  const [activeId, setActiveId] = useState<string>(items[2]?.id ?? items[0]?.id ?? "");

  return (
    <div className="hm-adv-grid" role="list">
      {items.map((item, idx) => {
        const isActive = activeId === item.id;
        const isBase = item.kind === "baseline";
        return (
          <button
            key={item.id}
            type="button"
            role="listitem"
            className="hm-adv-card"
            data-active={isActive}
            data-base={isBase}
            onMouseEnter={() => setActiveId(item.id)}
            onFocus={() => setActiveId(item.id)}
            onClick={() => setActiveId(item.id)}
          >
            <div className="hm-adv-top">
              <span className="hm-adv-num">0{idx + 1}</span>
              <span className={`hm-adv-tag ${isBase ? "base" : "atk"}`}>
                {isBase ? (
                  <>
                    <ShieldCheck size={10} strokeWidth={2.4} />
                    baseline
                  </>
                ) : (
                  <>
                    <ShieldAlert size={10} strokeWidth={2.4} />
                    adversary
                  </>
                )}
              </span>
            </div>

            <h3 className="hm-adv-name">{item.id}</h3>
            <p className="hm-adv-what">{item.what}</p>

            <div className="hm-adv-foot">
              <span className="hm-adv-delta">
                <em className={item.qualityBroke ? "bad" : "good"}>
                  {item.qualityOnly}
                </em>
                <span aria-hidden>→</span>
                <em className="good">{item.hardened}</em>
              </span>
              <span className="hm-adv-fix">{item.closedBy}</span>
            </div>
          </button>
        );
      })}

      {/* 8th tile completes the crisp 2×4 grid */}
      <Link href="/tools/check" className="hm-adv-cta">
        <div className="hm-adv-top">
          <span className="hm-adv-num">CI</span>
          <span className="hm-adv-tag ci">
            <Terminal size={10} strokeWidth={2.4} />
            exit 0–4
          </span>
        </div>
        <h3 className="hm-adv-name">Run all 7 in CI</h3>
        <p className="hm-adv-what">
          Inspect real reports across 5 Bittensor subnets or wire{" "}
          <code>assay check .</code> into your PR gate.
        </p>
        <span className="hm-adv-go">
          <span>Open workbench</span>
          <ArrowRight size={13} strokeWidth={2.3} />
        </span>
      </Link>
    </div>
  );
}

/* ── 3. Dual-Theme High-Contrast FAQ Accordion ────────────────────────────── */

export type FaqItem = { q: string; a: string };

export function TerminalFaq({
  eyebrow,
  title,
  body,
  cta,
  ctaHref,
  items,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  ctaHref: string;
  items: FaqItem[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="hm-faq">
      <div className="hm-faq-left">
        <span className="hm-eyebrow">{eyebrow}</span>
        <h2 className="hm-h2">{title}</h2>
        <p className="hm-lede">{body}</p>
        <Link href={ctaHref} className="hm-btn-sec">
          <span>{cta}</span>
          <ArrowRight size={13} strokeWidth={2.2} />
        </Link>
      </div>

      <div className="hm-faq-right">
        {items.map((item, i) => {
          const isOpen = openIdx === i;
          return (
            <div className="hm-faq-item" key={item.q} data-open={isOpen}>
              <button
                type="button"
                className="hm-faq-q"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <span className="hm-faq-ic" aria-hidden>
                  {isOpen ? (
                    <Minus size={14} strokeWidth={2.2} />
                  ) : (
                    <Plus size={14} strokeWidth={2.2} />
                  )}
                </span>
              </button>
              {isOpen ? <p className="hm-faq-a">{item.a}</p> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
