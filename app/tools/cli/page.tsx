import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { ShikiCode } from "@/components/shiki-code";
import { FACT_COMMANDS, FACT_VERSION } from "@/lib/facts";
import { CliCatalog } from "./cli-catalog";

export const metadata: Metadata = {
  title: "Command reference — 13 assay CLI commands",
  description:
    "Searchable interactive reference for all 13 assay CLI commands, flags, JSON outputs, and exit codes.",
};

export const dynamic = "force-static";

const INSTALL_SNIPPET = `# Run immediately with zero global install
uvx --from assay-bittensor assay run my_mechanism.py

# Or install the CLI into your project environment
pip install assay-bittensor

# Optional extra for live Finney chain reads & btauth/1 signature checks
pip install 'assay-bittensor[chain]'`;

const EXITS = [
  ["0", "All 7 scenarios ran and held", "green"],
  ["1", "All 7 ran and at least one adversary broke the rule", "red"],
  ["2", "No scoring function found in the target repository", "amber"],
  ["3", "Rule found, could not reproduce — wrote signature scaffold", "amber"],
  ["4", "Only the empty-submission lower-bound probe ran", "blue"],
] as const;

export default function CliPage() {
  return (
    <>
      <SiteNav current="/tools/cli" />
      <main>
        <Band gap={5} measure={1180}>
          <header className="wb-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <span>Tools</span>
              <span aria-hidden>/</span>
              <span aria-current="page">Command reference</span>
            </nav>

            <div className="wb-head-row">
              <div>
                <p className="wb-kicker">
                  assay v{FACT_VERSION} · {FACT_COMMANDS} commands · Python 3.10–3.13
                </p>
                <h1 className="wb-title">Command reference</h1>
                <p className="wb-sub">
                  Search, filter, copy, and expand flags + machine-readable JSON
                  outputs across all {FACT_COMMANDS} commands. Every command
                  supports <code>--format json</code> and <code>--out</code>.
                </p>
              </div>
              <div className="wb-head-links">
                <Link href="/tools/check" className="tr-head-cta">
                  <span>Open check workbench</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href="/docs/cli" className="wb-pill-link">
                  <span>Deep CLI docs</span>
                </Link>
              </div>
            </div>
          </header>

          <ShikiCode
            code={INSTALL_SNIPPET}
            lang="bash"
            caption="Quick installation"
          />

          <Suspense fallback={null}>
            <CliCatalog />
          </Suspense>
        </Band>

        <Band divided variant="muted" gap={4} measure={1180}>
          <BandEyebrow>exit codes · machine contract</BandEyebrow>
          <div className="chk-exit-grid">
            {EXITS.map(([code, meaning, tone]) => (
              <div key={code} className={`chk-exit-card tone-${tone}`}>
                <div className="chk-exit-top">
                  <span className={`chk-exit-num tone-${tone}`}>
                    exit {code}
                  </span>
                </div>
                <p>{meaning}</p>
              </div>
            ))}
          </div>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
