"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Boxes, Check, Code2, Copy } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { ASSAY_VERSION } from "@/lib/version";

const PRODUCT = [
  { label: "Subnet Trenches — live market", href: "/subnets" },
  { label: "Supply structure — 130 subnets", href: "/subnets/supply" },
  { label: "Check — adversarial workbench", href: "/tools/check" },
  { label: "Reports — dated measurements", href: "/reports" },
  { label: "Roadmap", href: "/roadmap" },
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
    label: "PyPI",
    href: "https://pypi.org/project/assay-bittensor/",
    external: true,
  },
  {
    label: "Issues",
    href: "https://github.com/yu7dan/assay/issues",
    external: true,
  },
  {
    label: "MIT licence",
    href: "https://github.com/yu7dan/assay/blob/main/LICENSE",
    external: true,
  },
];

function Column({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string; external?: boolean }[];
}) {
  return (
    <div className="foot-col">
      <p className="foot-col-title">{title}</p>
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            {item.external ? (
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="hvr-underline-from-left"
              >
                {item.label}
                <ArrowUpRight size={11} strokeWidth={2} aria-hidden />
              </a>
            ) : (
              <Link href={item.href} className="hvr-underline-from-left">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const [copied, setCopied] = useState(false);

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText("pip install assay-bittensor");
    } catch {
      /* fallback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <div className="foot-top">
          <div className="foot-brand">
            <Link href="/" className="foot-brand-row" aria-label="as2ay home">
              <BrandMark size={44} />
              <span className="foot-word">as2ay</span>
            </Link>
            <p>
              On-chain Bittensor subnet terminal and adversarial incentive
              auditor. Open source, MIT, non-custodial, and explicit about what
              it has not proven.
            </p>
            <div className="foot-social">
              <a
                href="https://github.com/yu7dan/assay"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="foot-circle"
              >
                <Code2 size={15} strokeWidth={1.8} aria-hidden />
              </a>
              <a
                href="https://pypi.org/project/assay-bittensor/"
                target="_blank"
                rel="noreferrer"
                aria-label="PyPI"
                className="foot-circle"
              >
                <Boxes size={15} strokeWidth={1.8} aria-hidden />
              </a>
            </div>
          </div>

          <Column title="Product" items={PRODUCT} />
          <Column title="Tools & Docs" items={START} />
          <Column title="Project" items={PROJECT} />
        </div>

        <div className="foot-install">
          <span className="foot-install-label">Install</span>
          <code className="foot-install-cmd">pip install assay-bittensor</code>
          <span className="foot-install-ver">v{ASSAY_VERSION}</span>
          <button
            type="button"
            className="foot-install-copy"
            onClick={copyInstall}
            aria-label={copied ? "Copied" : "Copy install command"}
          >
            {copied ? (
              <>
                <Check size={12} strokeWidth={2.4} /> Copied
              </>
            ) : (
              <>
                <Copy size={12} strokeWidth={2} /> Copy
              </>
            )}
          </button>
        </div>

        <div className="foot-legal">
          <p>
            © 2026 as2ay · MIT · assay-bittensor {ASSAY_VERSION}
          </p>
          <p className="foot-legal-right">Structure, not forecasts.</p>
        </div>
      </div>
    </footer>
  );
}
