import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import health from "@/lib/data/health-2026-12-02.json";
import type { SubnetRow } from "@/app/subnets/types";
import { RoadmapInteractive } from "./roadmap-interactive";

export const metadata: Metadata = {
  title: "Commercial Flywheel & Protocol Roadmap — as2ay",
  description:
    "Four-stage proof-gated trajectory from open 130-subnet Finney telemetry and adversarial auditing to ecosystem monetization and a legally firewalled risk & capital arm.",
};

export const dynamic = "force-static";

const SUBNETS = (health.subnets as SubnetRow[]) ?? [];
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;

function countSeriesRows(): number {
  try {
    const csv = readFileSync(
      join(process.cwd(), "reports", "series-2026-12-02.csv"),
      "utf8",
    );
    return Math.max(0, csv.trim().split("\n").length - 1);
  } catch {
    return 182;
  }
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
          on-chain proof — starting with open {SUBNETS.length}-subnet discovery
          and adversarial audits today, scaling into ecosystem monetization, and
          culminating in a legally firewalled risk &amp; capital arm.
        </p>

        <RoadmapInteractive
          metrics={{
            subnetCount: SUBNETS.length,
            totalTao: TOTAL_TAO.toFixed(2),
            repoCount,
            noRepoCount,
            seriesRows,
          }}
        />

        <div className="doc-pager">
          <Link href="/subnets/supply" className="pager-card">
            <span>On-Chain Research</span>
            <strong>← Supply 130 Research</strong>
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
