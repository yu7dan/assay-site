import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import health from "@/lib/data/health-2026-12-02.json";
import type { SubnetRow } from "../types";
import {
  SupplyResearchInteractive,
  type ReversalCardData,
  type ReversalPoint,
  type SupplyBucket,
  type SupplyScatterDot,
} from "./supply-research";

export const metadata: Metadata = {
  title: "State of Bittensor Miner Supply (130/130) — On-Chain Research",
  description:
    "Complete Finney metagraph cross-section across all 130 active Bittensor subnets plus 182 consecutive multi-day block observations.",
};

export const dynamic = "force-static";

const SUBNETS = (health.subnets as SubnetRow[]) ?? [];
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const AS_OF = (health.as_of_scan as string) ?? "2026-12-02";

function buildBuckets(rows: SubnetRow[]): SupplyBucket[] {
  const defs: { label: string; color: string; match: (p: number) => boolean }[] = [
    { label: "0 paid", color: "#64748b", match: (p) => p === 0 },
    { label: "1 paid", color: "#E5484D", match: (p) => p === 1 },
    { label: "2–5", color: "#F97316", match: (p) => p >= 2 && p <= 5 },
    { label: "6–19", color: "#D97706", match: (p) => p >= 6 && p <= 19 },
    { label: "20–99", color: "#009E52", match: (p) => p >= 20 && p <= 99 },
    { label: "100+", color: "#2563EB", match: (p) => p >= 100 },
  ];
  return defs.map((d) => {
    const matched = rows.filter((r) => d.match(r.paid_miners ?? 0));
    return {
      label: d.label,
      count: matched.length,
      tao: Number(
        matched.reduce((s, r) => s + (r.miner_tao ?? 0), 0).toFixed(2),
      ),
      color: d.color,
    };
  });
}

function buildScatter(rows: SubnetRow[]): SupplyScatterDot[] {
  return rows
    .filter((r) => (r.paid_miners ?? 0) >= 1 && (r.miner_tao ?? 0) > 0)
    .map((r) => {
      const paid = r.paid_miners ?? 0;
      const tier = paid >= 20 ? "wide" : paid >= 6 ? "narrow" : "held";
      return {
        netuid: r.netuid,
        name: r.name,
        paid,
        top1Pct: Number(((r.top1_share ?? 0) * 100).toFixed(1)),
        tao: Number((r.miner_tao ?? 0).toFixed(2)),
        tier,
      };
    });
}

function parseReversals(): { totalReads: number; reversals: ReversalCardData[] } {
  const csvPath = join(process.cwd(), "reports", "series-2026-12-02.csv");
  let text = "";
  try {
    text = readFileSync(csvPath, "utf8");
  } catch {
    return { totalReads: 0, reversals: [] };
  }

  const lines = text.trim().split("\n").slice(1);
  const bySn = new Map<number, { name: string; points: ReversalPoint[] }>();

  for (const line of lines) {
    const cols = line.split(",");
    if (cols.length < 14) continue;
    const netuid = Number(cols[0]);
    if (!Number.isFinite(netuid)) continue;
    const ts = cols[1];
    const block = Number(cols[2]);
    const name = cols[3];
    const paid = Number(cols[6]);

    const shortLabel = ts
      .replace("2026-", "")
      .replace("-", "/")
      .replace("T", " ")
      .replace("Z", "")
      .slice(0, 11);

    if (!bySn.has(netuid)) bySn.set(netuid, { name, points: [] });
    bySn.get(netuid)!.points.push({
      label: shortLabel,
      paid: Number.isFinite(paid) ? paid : 0,
      block: Number.isFinite(block) ? block : 0,
    });
  }

  const sn2 = bySn.get(2);
  const sn28 = bySn.get(28);
  const reversals: ReversalCardData[] = [];

  if (sn2 && sn2.points.length >= 2) {
    reversals.push({
      netuid: 2,
      name: sn2.name,
      badge: "REVERSAL",
      tone: "warn",
      summary:
        "Paid breadth swung mid-window (3 → 2 → 10) before dropping to 0 paid across consecutive Finney blocks.",
      stroke: "#D97706",
      points: sn2.points,
    });
  }

  if (sn28 && sn28.points.length >= 2) {
    reversals.push({
      netuid: 28,
      name: sn28.name,
      badge: "WIDENING",
      tone: "pos",
      summary:
        "Paid breadth dipped mid-window as Top-1 spiked to 45.4%, then recovered to 127 active miners at 7.3% Top-1.",
      stroke: "#009E52",
      points: sn28.points,
    });
  }

  return { totalReads: lines.length, reversals };
}

export default function SupplyResearchPage() {
  const buckets = buildBuckets(SUBNETS);
  const scatter = buildScatter(SUBNETS);
  const { totalReads, reversals } = parseReversals();

  const sortedPaid = [...SUBNETS]
    .map((r) => r.paid_miners ?? 0)
    .sort((a, b) => a - b);
  const medianPaid =
    sortedPaid.length > 0
      ? sortedPaid[Math.floor(sortedPaid.length / 2)]
      : 0;
  const broadCount = SUBNETS.filter((r) => (r.paid_miners ?? 0) >= 20).length;
  const zeroCount = SUBNETS.filter((r) => (r.paid_miners ?? 0) === 0).length;
  const narrowCount = SUBNETS.filter((r) => (r.paid_miners ?? 0) <= 5).length;

  const toc = [
    { id: "breadth", label: "1. Breadth distribution" },
    { id: "scatter", label: "2. Top-1 vs. TAO payout" },
    { id: "reversals", label: "3. SN2 & SN28 reversals" },
    { id: "methodology", label: "4. Gini* methodology" },
  ];

  return (
    <>
      <SiteNav />
      <DocsShell activeHref="/subnets/supply" toc={toc}>
        <div className="doc-crumb">On-Chain Research · Finney {AS_OF}</div>
        <h1 className="doc-h1">
          State of Bittensor Miner Supply ({SUBNETS.length}/{SUBNETS.length})
        </h1>
        <p className="doc-lede">
          Complete Finney metagraph cross-section across all {SUBNETS.length}{" "}
          active subnets plus {totalReads} consecutive multi-day block
          observations. Pure structural telemetry — never yield forecasts or
          synthetic scores.
        </p>

        {/* 4 Frameless KPIs */}
        <div className="kpi-strip">
          <div className="kpi">
            <label>Network Miner Payout</label>
            <strong>{TOTAL_TAO.toFixed(2)} τ</strong>
            <span>
              {SUBNETS.length}/{SUBNETS.length} subnets read
            </span>
          </div>
          <div className="kpi">
            <label>Median Paid Miners</label>
            <strong>{medianPaid}</strong>
            <span>half pay ≤ {medianPaid} UIDs</span>
          </div>
          <div className="kpi">
            <label>Broad Supply (20+)</label>
            <strong className="pos">
              {broadCount} / {SUBNETS.length}
            </strong>
            <span>competitive markets</span>
          </div>
          <div className="kpi">
            <label>Zero Miners Paid</label>
            <strong className="neg">
              {zeroCount} / {SUBNETS.length}
            </strong>
            <span>0 earning miner UIDs</span>
          </div>
        </div>

        <SupplyResearchInteractive
          buckets={buckets}
          scatter={scatter}
          reversals={reversals}
          narrowCount={narrowCount}
          totalCount={SUBNETS.length}
        />

        {/* 4. Methodology */}
        <h2 className="doc-h2" id="methodology">
          4. Gini* methodology &amp; local reproduction
        </h2>
        <p className="doc-p">
          Across Bittensor, <code>gini_all</code> (every registered UID) hovers
          between <code>0.94</code> and <code>0.99</code> on nearly every subnet
          because hundreds of slots sit idle or hold validator permits.{" "}
          <code>gini*</code> restricts the denominator to UIDs with{" "}
          <code>incentive &gt; 0</code> — separating broad competitive markets
          (SN22, SN19, SN5) from single-UID emission capture.
        </p>

        <div className="code-box-dark">
          <div className="code-box-head">
            <span>Reproduce locally · Finney read-only</span>
            <span>assay-bittensor</span>
          </div>
          <pre>
            <code>{`$ assay scan --top 131
  130 / 130 subnets read · 0 unread · ${TOTAL_TAO.toFixed(2)} TAO/epoch

$ assay history --netuid 28
  6 observations · blocks 9,611,792 → 9,628,937
  paid miners   120 → 127   (widening)
  top-1 share   22.7% → 7.3%  (peaked 45.4% mid-window)`}</code>
          </pre>
        </div>

        {/* Bottom Prev / Next Pager */}
        <div className="doc-pager">
          <Link href="/docs/quickstart" className="pager-card">
            <span>Developer Guides</span>
            <strong>← Quickstart (60s)</strong>
          </Link>
          <Link href="/roadmap" className="pager-card r">
            <span>Protocol &amp; Vision</span>
            <strong>Roadmap &amp; Flywheel →</strong>
          </Link>
        </div>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
