import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import health from "@/lib/data/health-2026-12-02.json";
import logoMap from "@/lib/data/subnet-logos.json";
import type { SubnetRow } from "@/app/subnets/types";
import { getSeriesSummary } from "@/lib/subnet-series";
import { LATEST_COVERAGE, LATEST_SCAN } from "@/lib/scan-coverage";
import { RoadmapInteractive } from "./roadmap-interactive";

export const metadata: Metadata = {
  title: "Commercial Flywheel & Protocol Roadmap — as2ay",
  description:
    "Four-stage proof-gated trajectory from open, whole-network Finney telemetry and adversarial auditing to ecosystem monetization and a legally firewalled risk & capital arm.",
};

export const dynamic = "force-static";

const SUBNETS = (health.subnets as SubnetRow[]) ?? [];

function countSeriesRows(): number {
  // Read through the same merged loader the subnet pages use, so this figure
  // follows every new dated export instead of a hardcoded 182.
  return getSeriesSummary().totalReads;
}

export default function RoadmapPage() {
  const repoCount = SUBNETS.filter(
    (s) => s.github_repo && s.github_repo.trim().length > 0,
  ).length;
  const noRepoCount = SUBNETS.length - repoCount;
  const seriesRows = countSeriesRows();

  const toc = [
    { id: "flywheel", label: "1. 4-Stage Flywheel" },
    { id: "phases", label: "2. Phase 01–04 Deliverables" },
    { id: "principles", label: "3. Operating Principles" },
  ];

  return (
    <>
      <SiteNav />
      <DocsShell activeHref="/roadmap" toc={toc}>
        <div className="doc-crumb">Protocol &amp; Vision · Proof-Gated Trajectory</div>
        <h1 className="doc-h1">Commercial Flywheel &amp; Protocol Roadmap</h1>
        <p className="doc-lede">
          Every phase unlocks only after the preceding layer earns verifiable
          on-chain proof — starting with open, whole-network discovery ({LATEST_COVERAGE.phrase})
          and adversarial audits today, scaling into ecosystem monetization, and
          culminating in a legally firewalled risk &amp; capital arm.
        </p>

        <RoadmapInteractive
          metrics={{
            subnetCount: SUBNETS.length,
            coverage: LATEST_COVERAGE.phrase,
            coverageDate: LATEST_SCAN.date,
            repoCount,
            noRepoCount,
            logoCount: Object.keys(logoMap).length,
            seriesRows,
          }}
        />

        <div className="doc-pager">
          <Link href="/subnets/supply" className="pager-card">
            <span>On-Chain Research</span>
            <strong>← Supply Research</strong>
          </Link>
          <Link href="/reports" className="pager-card r">
            <span>Verifiable Archive</span>
            <strong>Dated Audit Reports →</strong>
          </Link>
        </div>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
