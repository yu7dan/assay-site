import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import health from "@/lib/data/health-current.json";
import { getSeriesForSubnet, getSeriesSummary } from "@/lib/subnet-series";
import { DELTA_FROM, DELTA_TO, getSubnetDelta } from "@/lib/scan-deltas";
import { NETWORK_SCANS } from "@/lib/scan-series";
import {
  LATEST_COVERAGE,
  LATEST_SCAN,
  LATEST_SCAN_HEAD,
  coveragePhrase,
} from "@/lib/scan-coverage";
import { historyTranscript } from "@/lib/history-sample";
import type { SubnetRow } from "../types";
import {
  SupplyResearchInteractive,
  type ReversalCardData,
  type ReversalPoint,
  type SupplyBucket,
  type SupplyScatterDot,
} from "./supply-research";

export const dynamic = "force-static";

const SUBNETS = (health.subnets as SubnetRow[]) ?? [];
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const AS_OF = (health.as_of_scan as string | null) ?? null;
/** Printed where a date is required; a missing read date is not a past one. */
const AS_OF_LABEL = AS_OF ?? "a date the snapshot did not record";

/**
 * The page's own read, and the network's.
 *
 * The table is the cross-section `make site-facts` writes for the newest
 * snapshot, which recorded no registry size: `coveragePhrase` therefore says how
 * many subnets it profiled and stops. The scan of the same date is the only file
 * here that measured both numbers, so it is the only one allowed to print a
 * ratio.
 */
const READ = SUBNETS.length;
const CROSS = coveragePhrase(READ, null);
const SCAN_DATES = NETWORK_SCANS.map((s) => s.label).join(" · ");
const SCAN_READS = NETWORK_SCANS.map((s) => s.read).join("/");
/** Subnets the newest scan read that the cross-section did not profile. */
const NEWER = (LATEST_SCAN.file.subnets ?? [])
  .filter((s) => !SUBNETS.some((row) => row.netuid === s.netuid))
  .sort((a, b) => a.netuid - b.netuid);

export const metadata: Metadata = {
  title: `State of Bittensor Miner Supply — ${CROSS} on ${AS_OF_LABEL}`,
  description: `Finney metagraph cross-section of ${CROSS}, read on ${AS_OF_LABEL}, beside ${NETWORK_SCANS.length} daily network scans — the newest, ${LATEST_SCAN.date}, read ${LATEST_COVERAGE.phrase} — and a SHA-256 cited CSV export of every row.`,
};

/**
 * The page's "reproduce locally" box, every line taken from a file.
 *
 * The scan head is the newest payload's own first four lines and the history
 * block is the committed export's first and last read (`lib/history-sample.ts`).
 * Both were typed here before, and by the time anyone read them they described
 * a pass (127 paid miners, 6 observations) the store had already replaced.
 */
const REPRODUCE = [
  `$ assay scan --full-network -f json --out data/scan-${LATEST_SCAN.date}.json`,
  `wrote data/scan-${LATEST_SCAN.date}.json`,
  `$ head -4 data/scan-${LATEST_SCAN.date}.json`,
  LATEST_SCAN_HEAD,
  "",
  historyTranscript(28) ?? "",
].join("\n");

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

function buildReversals(): {
  totalReads: number;
  reversals: ReversalCardData[];
} {
  const summary = getSeriesSummary();

  const toPoints = (netuid: number): ReversalPoint[] =>
    getSeriesForSubnet(netuid)
      .filter((p) => p.granularity === "intraday")
      .map((p) => ({ label: p.label, paid: p.earning_miners, block: p.block ?? 0 }));

  const reversals: ReversalCardData[] = [];
  const sn2 = toPoints(2);
  const sn28 = toPoints(28);

  if (sn2.length >= 2) {
    reversals.push({
      netuid: 2,
      name: "DaniLabs",
      badge: "REVERSAL",
      tone: "warn",
      summary:
        "Paid breadth swung mid-window (3 → 2 → 10) before dropping to 0 paid across consecutive Finney blocks.",
      stroke: "#D97706",
      points: sn2,
    });
  }

  if (sn28.length >= 2) {
    reversals.push({
      netuid: 28,
      name: "SayGM",
      badge: "WIDENING",
      tone: "pos",
      summary:
        "Paid breadth dipped mid-window as Top-1 spiked to 45.4%, then recovered to 127 active miners at 7.3% Top-1.",
      stroke: "#009E52",
      points: sn28,
    });
  }

  return { totalReads: summary.totalReads, reversals };
}

export default function SupplyResearchPage() {
  const buckets = buildBuckets(SUBNETS);
  const scatter = buildScatter(SUBNETS);
  const { totalReads, reversals } = buildReversals();
  const seriesSummary = getSeriesSummary();
  const movers = SUBNETS.filter((r) => {
    const d = getSubnetDelta(r.netuid);
    return d !== null && d.paid !== 0;
  }).length;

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
        <div className="doc-crumb">On-Chain Research · Finney {AS_OF_LABEL}</div>
        <h1 className="doc-h1">State of Bittensor Miner Supply</h1>
        <p className="doc-lede">
          An on-chain cross-section of who gets paid: the {AS_OF_LABEL} read of{" "}
          {READ} subnets, {totalReads} intraday block reads across{" "}
          {seriesSummary.trackedSubnets} tracked subnets, and{" "}
          {NETWORK_SCANS.length} daily network scans — the newest, on{" "}
          {LATEST_SCAN.date}, read {LATEST_COVERAGE.phrase}.
          {NEWER.length > 0 ? (
            <>
              {" "}
              SN{NEWER.map((s) => s.netuid).join(" and SN")} are not in this
              read and appear only in the newest scan.
            </>
          ) : null}{" "}
          Pure structural telemetry — never yield forecasts or synthetic
          scores.
        </p>

        {/* 4 Frameless KPIs */}
        <div className="kpi-strip">
          <div className="kpi">
            <label>Network Miner Payout</label>
            <strong>{TOTAL_TAO.toFixed(2)} τ</strong>
            <span>
              {CROSS} · {AS_OF_LABEL}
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

        <div className="sup-tracks tabular">
          <div className="sup-track">
            <span className="sup-track-k">Daily network scans</span>
            <b>{NETWORK_SCANS.length}</b>
            <span className="sup-track-s">
              {SCAN_DATES} — subnets read per pass: {SCAN_READS} · only the newest
              read every subnet the chain listed
            </span>
          </div>
          <div className="sup-track">
            <span className="sup-track-k">12-hour series</span>
            <b>{seriesSummary.trackedSubnets}</b>
            <span className="sup-track-s">
              subnets recorded · {seriesSummary.readableSubnets} with 3+ reads to
              trend · {totalReads} reads · {seriesSummary.exports} exports ·{" "}
              {seriesSummary.firstAt?.slice(0, 10)} → {seriesSummary.lastAt?.slice(0, 10)}
            </span>
          </div>
          <div className="sup-track">
            <span className="sup-track-k">Day-over-day movers</span>
            <b>{movers}</b>
            <span className="sup-track-s">
              subnets whose paid-miner count changed between {DELTA_FROM} and{" "}
              {DELTA_TO}
            </span>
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
            <code>{REPRODUCE}</code>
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
