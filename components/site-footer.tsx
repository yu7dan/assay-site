"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { ASSAY_VERSION } from "@/lib/version";

export function SiteFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const cmd = "pip install assay-bittensor";
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="as-footer">
      <div className="as-footer-in">
        <div className="as-footer-grid">
          <div>
            <Link href="/" className="as-brand" aria-label="as2ay home">
              <span
                className="as-brand-box"
                style={{ width: 40, height: 40, borderRadius: 11 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/assay-small.png"
                  alt="as2ay"
                  style={{ width: 30, height: 30 }}
                />
              </span>
              <span className="as-brand-word" style={{ fontSize: 22 }}>
                as2ay
              </span>
            </Link>
            <p className="as-footer-desc">
              On-chain Bittensor subnet discovery, native non-custodial wallet
              staking, and adversarial incentive mechanism auditing.
            </p>
            <div className="as-footer-cli">
              <span>pip install assay-bittensor</span>
              <button
                type="button"
                className="as-cli-copy"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check size={12} strokeWidth={2.2} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={12} strokeWidth={2} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="as-footer-col">
            <h4>Product</h4>
            <ul>
              <li>
                <Link href="/subnets">Subnet Markets</Link>
              </li>
              <li>
                <Link href="/subnets/19">SN19 Stake Detail</Link>
              </li>
              <li>
                <Link href="/tools/check">Developer Audit Studio</Link>
              </li>
              <li>
                <Link href="/subnets/supply">Supply 130 Research</Link>
              </li>
              <li>
                <Link href="/roadmap">Protocol Roadmap</Link>
              </li>
            </ul>
          </div>

          <div className="as-footer-col">
            <h4>Developers</h4>
            <ul>
              <li>
                <Link href="/docs">Quickstart Guide</Link>
              </li>
              <li>
                <Link href="/tools/check">Mechanism Sandbox</Link>
              </li>
              <li>
                <Link href="/tools/cli">CLI Playground (13)</Link>
              </li>
              <li>
                <Link href="/tools/ci">GitHub Action CI</Link>
              </li>
              <li>
                <Link href="/reports">Dated Audit Reports</Link>
              </li>
            </ul>
          </div>

          <div className="as-footer-col">
            <h4>Project</h4>
            <ul>
              <li>
                <a
                  href="https://github.com/yu7dan/assay"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub ↗
                </a>
              </li>
              <li>
                <a
                  href="https://pypi.org/project/assay-bittensor/"
                  target="_blank"
                  rel="noreferrer"
                >
                  PyPI Package ↗
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/yu7dan/assay/issues"
                  target="_blank"
                  rel="noreferrer"
                >
                  Issue Tracker ↗
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/yu7dan/assay/blob/main/LICENSE"
                  target="_blank"
                  rel="noreferrer"
                >
                  MIT Licence ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="as-footer-monolith" aria-hidden="true">
          <span>AS2AY</span>
        </div>

        <div className="as-footer-legal">
          <span>
            © 2026 as2ay · MIT Licence · assay-bittensor v{ASSAY_VERSION}
          </span>
          <span>
            Verified chain structure — never yield forecasts, never custody.
          </span>
        </div>
      </div>
    </footer>
  );
}
