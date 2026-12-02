import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { OutputBlock } from "@/components/output-block";
import { latestReportLinks } from "@/lib/reports";
import health from "@/lib/data/health-2026-12-02.json";
import type { SubnetRow } from "../types";
import {
  SupplyCharts,
  type BucketPoint,
  type HistoryPoint,
  type ReversalSeries,
  type ScatterPoint,
} from "./supply-charts";

export const metadata: Metadata = {
  title: "Supply structure — 130 Bittensor subnets",
  description:
    "Full 130-subnet payout breadth, Top-1 concentration vs. TAO emission scatter, and historical trend reversals (SN2, SN28) from live Finney chain observations.",
};

export const dynamic = "force-static";

const SUBNETS = (health.subnets as SubnetRow[]) ?? [];
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const AS_OF = (health.as_of_scan as string) ?? "2026-12-02";

function buildBuckets(rows: SubnetRow[]): BucketPoint[] {
  const defs: { label: string; color: string; match: (p: number) => boolean }[] = [
    { label: "0 paid", color: "#64748b", match: (p) => p === 0 },
    { label: "1 paid", color: "#ef4444", match: (p) => p === 1 },
    { label: "2–5", color: "#f97316", match: (p) => p >= 2 && p <= 5 },
    { label: "6–19", color: "#f59e0b", match: (p) => p >= 6 && p <= 19 },
    { label: "20–99", color: "#10b981", match: (p) => p >= 20 && p <= 99 },
    { label: "100+", color: "#38bdf8", match: (p) => p >= 100 },
  ];
  return defs.map((d) => {
    const matched = rows.filter((r) => d.match(r.paid_miners ?? 0));
    return {
      bucket: d.label,
      count: matched.length,
      tao: Number(
        matched.reduce((s, r) => s + (r.miner_tao ?? 0), 0).toFixed(2),
      ),
      color: d.color,
    };
  });
}

function buildScatter(rows: SubnetRow[]): ScatterPoint[] {
  return rows
    .filter((r) => (r.paid_miners ?? 0) >= 1 && (r.miner_tao ?? 0) > 0)
    .map((r) => {
      const paid = r.paid_miners ?? 0;
      const tier = paid >= 20 ? "wide" : paid >= 6 ? "narrow" : "held";
      return {
        netuid: r.netuid,
        name: r.name,
        stage: r.stage,
        paid,
        top1Pct: Number((((r.top1_share ?? 0) * 100)).toFixed(1)),
        tao: Number((r.miner_tao ?? 0).toFixed(2)),
        tier,
      };
    });
}

function parseSeriesCsv(): { totalReads: number; trackedSubnets: number; reversals: ReversalSeries[] } {
  const csvPath = join(process.cwd(), "reports", "series-2026-12-02.csv");
  let text = "";
  try {
    text = readFileSync(csvPath, "utf8");
  } catch {
    return { totalReads: 0, trackedSubnets: 0, reversals: [] };
  }

  const lines = text.trim().split("\n").slice(1);
  const bySn = new Map<number, { name: string; points: HistoryPoint[] }>();

  for (const line of lines) {
    const cols = line.split(",");
    if (cols.length < 14) continue;
    const netuid = Number(cols[0]);
    if (!Number.isFinite(netuid)) continue;
    const ts = cols[1];
    const block = Number(cols[2]);
    const name = cols[3];
    const paid = Number(cols[6]);
    const gini = Number(cols[8]);
    const top1Raw = Number(cols[9]);
    const pass = cols[13];

    if (!bySn.has(netuid)) bySn.set(netuid, { name, points: [] });
    bySn.get(netuid)!.points.push({
      pass,
      label: ts.replace("2026-", "").replace("T", " ").replace("Z", ""),
      block: Number.isFinite(block) ? block : 0,
      paid: Number.isFinite(paid) ? paid : 0,
      top1Pct: paid >= 2 && Number.isFinite(top1Raw) ? Number((top1Raw * 100).toFixed(1)) : null,
      gini: Number.isFinite(gini) ? gini : 0,
    });
  }

  const featured: { netuid: number; headline: string; note: string }[] = [
    {
      netuid: 2,
      headline: "SN2 DaniLabs — narrowed (3→2), flipped wide (→10), then went zero",
      note: "Pass 2–5 looked like steady capture (3→2 paid, top-1 rose 33.6%→50.5%). Pass 6 reversed completely to 10 paid miners (12.4% top-1), and pass 7 dropped to 0 paid. Every single intermediate read was accurate at its block.",
    },
    {
      netuid: 28,
      headline: "SN28 SayGM — mid-window concentration spike reversed to 7.3%",
      note: "Top-1 share spiked from 10.4% to 45.4% on pass 4 while paid miners fell to 114, then unwound across passes 5–7 to 127 paid miners at 7.3% top-1 share.",
    },
    {
      netuid: 1,
      headline: "SN1 Apex — thin 2–3 miner set decompressing from 70.1% to 40.1%",
      note: "Across 245 registered slots only 2–3 miners earned per epoch, yet adding a third paid UID cut the dominant miner's share by 30 percentage points.",
    },
    {
      netuid: 14,
      headline: "SN14 Cacheon — why MIN_PAID_FOR_SHARE = 2 exists",
      note: "Paid miners oscillated 0 · 2 · 1 · 3 · 2 · 3. At 0 and 1 paid miners, top-1 share is arithmetic (0% or 100%), not a market measurement, so those points are deliberately broken rather than interpolated.",
    },
  ];

  const reversals: ReversalSeries[] = [];
  for (const f of featured) {
    const entry = bySn.get(f.netuid);
    if (entry && entry.points.length > 0) {
      reversals.push({
        netuid: f.netuid,
        name: entry.name,
        headline: f.headline,
        note: f.note,
        points: entry.points,
      });
    }
  }

  return {
    totalReads: lines.length,
    trackedSubnets: bySn.size,
    reversals,
  };
}

const ARCHETYPE_IDS = [19, 51, 28, 4, 120, 82, 110];

const ARCHETYPE_NOTES: Record<number, { label: string; tone: "green" | "amber" | "red" | "blue" }> = {
  19: { label: "top payout · broad", tone: "green" },
  51: { label: "high alpha · competitive", tone: "green" },
  28: { label: "wide · reversed down", tone: "green" },
  4: { label: "thin supply · 2 paid", tone: "red" },
  120: { label: "1-UID monopoly", tone: "red" },
  82: { label: "98.8% full · 1 slot left", tone: "amber" },
  110: { label: "void · 0 miners paid", tone: "red" },
};

export default function SupplyPage() {
  const buckets = buildBuckets(SUBNETS);
  const scatter = buildScatter(SUBNETS);
  const { totalReads, trackedSubnets, reversals } = parseSeriesCsv();
  const reportLinks = latestReportLinks();

  const paidVals = SUBNETS.map((r) => r.paid_miners ?? 0).sort((a, b) => a - b);
  const medianPaid = paidVals[Math.floor(paidVals.length / 2)] ?? 0;
  const zeroPaid = SUBNETS.filter((r) => (r.paid_miners ?? 0) === 0).length;
  const wideCount = SUBNETS.filter((r) => (r.paid_miners ?? 0) >= 20).length;

  const archetypes = ARCHETYPE_IDS.map((id) =>
    SUBNETS.find((s) => s.netuid === id),
  ).filter((s): s is SubnetRow => Boolean(s));

  return (
    <>
      <SiteNav current="/subnets/supply" />
      <main>
        <Band gap={5} measure={1240}>
          {/* Header with corrected breadcrumb: Subnets / Supply structure */}
          <header className="wb-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <Link href="/subnets">Subnets</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">Supply structure</span>
            </nav>

            <div className="wb-head-row">
              <div>
                <p className="wb-kicker">
                  assay scan · assay history · {SUBNETS.length}/130 subnets · {AS_OF}
                </p>
                <h1 className="wb-title">
                  What Bittensor&apos;s miner supply actually looks like.
                </h1>
                <p className="wb-sub">
                  Full on-chain cross-section of all {SUBNETS.length} subnets
                  plus {totalReads} time-series reads across {trackedSubnets}{" "}
                  tracked subnets. Structural observations only — never a price
                  signal or yield forecast.
                </p>
              </div>
              <div className="wb-head-links">
                <Link href="/subnets" className="tr-head-cta">
                  <span>Open Subnet Trenches</span>
                  <ArrowRight size={14} />
                </Link>
                {reportLinks.map((rl) => (
                  <Link key={rl.href} href={rl.href} className="wb-pill-link">
                    <span>{rl.label}</span>
                    <ExternalLink size={12} />
                  </Link>
                ))}
              </div>
            </div>
          </header>

          {/* Top 4 Quantitative KPIs from 2026-12-02 130-subnet read */}
          <div className="sup-kpi-row">
            <div className="sup-kpi">
              <span className="sup-kpi-label">Network miner payout</span>
              <strong className="sup-kpi-val">{TOTAL_TAO.toFixed(2)} τ</strong>
              <span className="sup-kpi-sub">across {SUBNETS.length} subnets (0 unread)</span>
            </div>
            <div className="sup-kpi">
              <span className="sup-kpi-label">Median paid miners</span>
              <strong className="sup-kpi-val">{medianPaid}</strong>
              <span className="sup-kpi-sub">half the network pays ≤ {medianPaid} UIDs</span>
            </div>
            <div className="sup-kpi">
              <span className="sup-kpi-label">Broad supply (20+ paid)</span>
              <strong className="sup-kpi-val tone-green">{wideCount} / {SUBNETS.length}</strong>
              <span className="sup-kpi-sub">competitive multi-miner markets</span>
            </div>
            <div className="sup-kpi">
              <span className="sup-kpi-label">Zero miners paid</span>
              <strong className="sup-kpi-val tone-red">{zeroPaid} / {SUBNETS.length}</strong>
              <span className="sup-kpi-sub">validators emit, 0 miner UIDs paid</span>
            </div>
          </div>

          {/* Interactive Recharts Financial Chart Deck */}
          <SupplyCharts
            buckets={buckets}
            scatter={scatter}
            reversals={reversals}
          />
        </Band>

        {/* Archetype Breakdown Table (Real 2026-12-02 rows linking to /subnets?sn=X) */}
        <Band divided gap={5} measure={1240}>
          <div className="wb-section-head">
            <BandEyebrow>seven archetypes from the {AS_OF} full scan</BandEyebrow>
            <h2 className="wb-h2">
              Same emission dashboard, completely different supply reality.
            </h2>
          </div>

          <div className="sc-wrap">
            <div className="sc-scroll">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Subnet</th>
                    <th>Archetype</th>
                    <th>Payout / Ep</th>
                    <th>Paid Miners</th>
                    <th>Slots</th>
                    <th>Top-1 Share</th>
                    <th>Inspect</th>
                  </tr>
                </thead>
                <tbody>
                  {archetypes.map((r) => {
                    const meta = ARCHETYPE_NOTES[r.netuid];
                    return (
                      <tr key={r.netuid} className="sc-row">
                        <td>
                          <div className="sc-sn">
                            <span className="sc-sn-id">SN{r.netuid}</span>
                            <span className="sc-sn-name">{r.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`wb-tag wb-tag-${meta.tone}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td>
                          <span className="sc-tao-val">
                            {(r.miner_tao ?? 0).toFixed(2)} τ
                          </span>
                        </td>
                        <td>
                          <span className="sc-num">{r.paid_miners ?? 0}</span>
                        </td>
                        <td>
                          <span className="sc-dim">
                            {r.registered}/{r.max_slots}
                          </span>
                        </td>
                        <td>
                          <span className="sc-num">
                            {(r.paid_miners ?? 0) >= 2 && r.top1_share !== null
                              ? `${(r.top1_share * 100).toFixed(1)}%`
                              : (r.paid_miners ?? 0) === 1
                                ? "100%"
                                : "—"}
                          </span>
                        </td>
                        <td>
                          <Link
                            href={`/subnets?sn=${r.netuid}`}
                            className="wb-inline-link"
                          >
                            Open drawer →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Band>

        {/* Methodology & Hard Boundaries */}
        <Band divided variant="muted" gap={5} measure={1240}>
          <div className="sup-method-grid">
            <div className="sup-card">
              <span className="sup-card-kicker">METHODOLOGY · GINI* VS GINI_ALL</span>
              <h3 className="sup-card-title">Why we ignore registered-slot Gini</h3>
              <p className="sup-method-p">
                Across Bittensor, <code>gini_all</code> (every registered UID)
                hovers between <code>0.94</code> and <code>0.99</code> on nearly
                every subnet because hundreds of slots sit idle or hold
                validator permits. <code>gini*</code> restricts the denominator
                to UIDs with <code>incentive &gt; 0</code> — separating healthy
                markets (SN22, SN5) from single-UID captures (SN120, SN15).
              </p>
              <p className="sup-method-p">
                In <code>assay rate</code>, catastrophic dimensions impose hard
                ceilings instead of getting averaged away: a subnet with 1–5
                paid miners or ≥90% Top-1 share can never be labelled “broad
                supply”, regardless of other sub-scores.
              </p>
            </div>

            <div className="sup-card">
              <span className="sup-card-kicker">REPRODUCE LOCALLY</span>
              <h3 className="sup-card-title">Zero custody, read-only chain pulls</h3>
              <OutputBlock
                title="assay scan + history"
                code={`$ assay scan --top 131
  130 / 130 subnets read · 0 unread · 200.65 TAO/epoch

$ assay history --netuid 28
  6 observations · blocks 9,611,792 → 9,628,937
  paid miners   120 → 127   (widening)
  top-1 share   22.7% → 7.3%  (peaked 45.4% mid-window)`}
              />
            </div>
          </div>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
