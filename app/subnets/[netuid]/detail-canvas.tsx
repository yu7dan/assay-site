"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Globe,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  bandOf,
  discordInfo,
  fmt,
  hostOf,
  occupancyPct,
  repoSlug,
  safeExternalUrl,
  type SubnetRow,
} from "../types";
import type { SeriesPoint } from "@/lib/subnet-series";

type SeriesMetric =
  | "earning_miners"
  | "top1_pct"
  | "earning_gini"
  | "earning_fraction_pct";

const METRIC_META: Record<
  SeriesMetric,
  { label: string; color: string; unit: string }
> = {
  earning_miners: { label: "Paid Miners", color: "#22c55e", unit: " UIDs" },
  top1_pct: { label: "Top-1 Share", color: "#f59e0b", unit: "%" },
  earning_gini: { label: "Earning Gini*", color: "#ff5a1f", unit: "" },
  earning_fraction_pct: {
    label: "Earning Fraction",
    color: "#38bdf8",
    unit: "%",
  },
};

const AUDITED_IDS = new Set([22, 34, 44]);

export function DetailCanvas({
  row,
  series,
  peers,
  payoutRank,
  totalSubnets,
}: {
  row: SubnetRow;
  series: SeriesPoint[];
  peers: SubnetRow[];
  payoutRank: number;
  totalSubnets: number;
}) {
  const [metric, setMetric] = useState<SeriesMetric>("earning_miners");
  const [tab, setTab] = useState<"supply" | "identity" | "miners">("supply");
  const [copiedReg, setCopiedReg] = useState(false);

  const repoUrl = safeExternalUrl(row.github_repo);
  const siteUrl = safeExternalUrl(row.subnet_url);
  const disc = discordInfo(row.discord);
  const slug = repoSlug(row.github_repo);
  const band = bandOf(row.paid_miners);
  const occ = occupancyPct(row);
  const paidCount = row.paid_miners ?? 0;
  const paidRatio =
    row.registered && row.registered > 0
      ? Math.min(100, (paidCount / row.registered) * 100)
      : 0;
  const top1Comparable = paidCount >= 2 && row.top1_share !== null;
  const top1Pct = top1Comparable ? (row.top1_share ?? 0) * 100 : null;
  const giniComparable = paidCount >= 2 && row.earning_gini !== null;
  const giniVal = giniComparable ? row.earning_gini : null;

  const hasSeries = series.length >= 2;
  const mMeta = METRIC_META[metric];

  const peerData = peers.map((p) => ({
    label: `SN${p.netuid}`,
    name: p.name,
    netuid: p.netuid,
    tao: Number((p.miner_tao ?? 0).toFixed(2)),
    paid: p.paid_miners ?? 0,
    isCurrent: p.netuid === row.netuid,
  }));

  const regCmd = `btcli subnets register --netuid ${row.netuid}`;
  const copyReg = async () => {
    try {
      await navigator.clipboard.writeText(regCmd);
    } catch {
      /* ignore */
    }
    setCopiedReg(true);
    setTimeout(() => setCopiedReg(false), 1600);
  };

  return (
    <div className="sd-canvas">
      {/* Dynamic Data Chart Card */}
      <section className="sd-chart-card" aria-label="On-chain data chart">
        <div className="sd-chart-head">
          <div>
            <span className="sd-kicker">
              {hasSeries
                ? `MULTI-DAY FINNEY STREAM · ${series.length} ON-CHAIN READS`
                : `NETWORK POSITIONING · RANK #${payoutRank} OF ${totalSubnets} · DAY-1 STREAM`}
            </span>
            <h2 className="sd-chart-title">
              {hasSeries
                ? `${mMeta.label} over observed Finney blocks`
                : `Miner-half payout vs adjacent subnets (τ/epoch)`}
            </h2>
          </div>

          {hasSeries ? (
            <div className="sd-metric-pills" role="tablist">
              {(Object.keys(METRIC_META) as SeriesMetric[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={metric === k}
                  className="sd-mpill"
                  data-on={metric === k}
                  onClick={() => setMetric(k)}
                >
                  {METRIC_META[k].label}
                </button>
              ))}
            </div>
          ) : (
            <span className="sd-stream-tag">
              Multi-day stream recording · Finney {row.sampled ?? "2026-12-02"}
            </span>
          )}
        </div>

        <div className="sd-chart-box">
          {hasSeries ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart
                data={series}
                margin={{ top: 12, right: 14, left: -12, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="sdAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={mMeta.color}
                      stopOpacity={0.32}
                    />
                    <stop
                      offset="100%"
                      stopColor={mMeta.color}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="var(--line)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--line-strong)",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "var(--ink)",
                  }}
                  formatter={(val) => [`${val}${mMeta.unit}`, mMeta.label]}
                  labelFormatter={(lbl, payload) => {
                    const pt = payload?.[0]?.payload as SeriesPoint | undefined;
                    return pt
                      ? `${lbl} UTC · Block #${pt.block.toLocaleString("en-US")}`
                      : String(lbl);
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke={mMeta.color}
                  strokeWidth={2.4}
                  fill="url(#sdAreaGrad)"
                  animationDuration={360}
                  dot={{ r: 3.5, fill: mMeta.color, strokeWidth: 0 }}
                  activeDot={{ r: 5.5, fill: mMeta.color }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={peerData}
                margin={{ top: 14, right: 14, left: -10, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="var(--line)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="τ"
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-hover)" }}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--line-strong)",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "var(--ink)",
                  }}
                  formatter={(val, _name, item) => {
                    const p = item?.payload as { name?: string; paid?: number };
                    return [
                      `${val} τ/ep · ${p?.paid ?? 0} paid miners`,
                      p?.name ?? "Subnet",
                    ];
                  }}
                />
                <Bar
                  dataKey="tao"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={52}
                  animationDuration={360}
                >
                  {peerData.map((entry) => (
                    <Cell
                      key={entry.netuid}
                      fill={entry.isCurrent ? "#ff5a1f" : "#374151"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Deep Telemetry & Identity Tabs */}
      <section className="sd-tabs-card">
        <div className="sd-subtabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "supply"}
            className="sd-subtab"
            data-on={tab === "supply"}
            onClick={() => setTab("supply")}
          >
            Supply &amp; Risk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "identity"}
            className="sd-subtab"
            data-on={tab === "identity"}
            onClick={() => setTab("identity")}
          >
            Identity &amp; Audit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "miners"}
            className="sd-subtab"
            data-on={tab === "miners"}
            onClick={() => setTab("miners")}
          >
            For Miners
          </button>
        </div>

        {/* Tab 1: Supply & Risk */}
        {tab === "supply" ? (
          <div className="sd-tab-body">
            <div className="sd-kpi-grid">
              <div className="sd-kpi accent">
                <span>Miner Payout / Epoch</span>
                <strong>{fmt.tao(row.miner_tao)} τ</strong>
                <small>
                  Rank #{payoutRank}/{totalSubnets} ·{" "}
                  {row.share_of_network !== null
                    ? `${(row.share_of_network * 100).toFixed(2)}% of network`
                    : "—"}
                </small>
              </div>
              <div className="sd-kpi">
                <span>Alpha Price</span>
                <strong>{fmt.alpha(row.alpha_price)} τ</strong>
                <small>1 subnet α in TAO</small>
              </div>
              <div className="sd-kpi">
                <span>Paid Miners</span>
                <strong className={`tone-${band}`}>
                  {fmt.int(row.paid_miners)}
                </strong>
                <small>
                  of {fmt.int(row.registered)} registered ·{" "}
                  {row.validators ?? 0} validators
                </small>
              </div>
              <div className="sd-kpi">
                <span>Earning Gini* (G*)</span>
                <strong
                  className={
                    giniVal === null
                      ? "tone-dim"
                      : giniVal >= 0.75
                        ? "tone-red"
                        : giniVal >= 0.45
                          ? "tone-amber"
                          : "tone-green"
                  }
                >
                  {fmt.gini(giniVal)}
                </strong>
                <small>
                  {giniVal === null
                    ? "requires ≥2 paid miners"
                    : giniVal >= 0.75
                      ? "highly concentrated"
                      : giniVal >= 0.45
                        ? "moderately skewed"
                        : "broadly distributed"}
                </small>
              </div>
              <div className="sd-kpi">
                <span>Top-1 Share</span>
                <strong
                  className={
                    top1Pct === null
                      ? paidCount === 1
                        ? "tone-red"
                        : "tone-dim"
                      : top1Pct >= 50
                        ? "tone-red"
                        : top1Pct >= 20
                          ? "tone-amber"
                          : "tone-green"
                  }
                >
                  {top1Pct !== null
                    ? `${top1Pct.toFixed(1)}%`
                    : paidCount === 1
                      ? "100%"
                      : "—"}
                </strong>
                <small>largest single earning UID</small>
              </div>
              <div className="sd-kpi">
                <span>Slot Capacity</span>
                <strong>
                  {fmt.int(row.registered)} / {fmt.int(row.max_slots)}
                </strong>
                <small>
                  {row.free_slots
                    ? `${fmt.int(row.free_slots)} open slots`
                    : "Full cap"}
                </small>
              </div>
            </div>

            <div className="sd-gauges">
              <div className="sd-gauge">
                <div className="sd-g-top">
                  <span>Slot Occupancy</span>
                  <b>
                    {occ.toFixed(1)}% ·{" "}
                    {row.free_slots ? `${row.free_slots} free` : "FULL"}
                  </b>
                </div>
                <div className="sd-g-track">
                  <span
                    className={`sd-g-fill ${
                      row.stage === "nearly-full"
                        ? "amber"
                        : row.free_slots
                          ? "green"
                          : "orange"
                    }`}
                    style={{ width: `${occ}%` }}
                  />
                </div>
              </div>

              <div className="sd-gauge">
                <div className="sd-g-top">
                  <span>Registered UIDs Earning Positive Incentive</span>
                  <b>{paidRatio.toFixed(1)}%</b>
                </div>
                <div className="sd-g-track">
                  <span
                    className={`sd-g-fill ${
                      paidRatio >= 35
                        ? "green"
                        : paidRatio >= 10
                          ? "amber"
                          : "red"
                    }`}
                    style={{ width: `${paidRatio}%` }}
                  />
                </div>
              </div>
            </div>

            {row.stage === "held" || row.stage === "void" || !repoUrl ? (
              <div className="sd-risk-box">
                <AlertTriangle size={15} />
                <div>
                  <strong>Structural risk flag on SN{row.netuid}</strong>
                  <p>
                    {row.stage === "held"
                      ? "Only 1 miner UID received positive emission this epoch (single-UID monopoly)."
                      : row.stage === "void"
                        ? "Zero miner UIDs received positive incentive this epoch — emission went to validators only."
                        : "This subnet has not published a GitHub repository in SubtensorModule.Identities, preventing independent code verification."}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Tab 2: On-Chain Identity & Audit */}
        {tab === "identity" ? (
          <div className="sd-tab-body">
            <p className="sd-about">
              {row.about ||
                "No description published in SubtensorModule.Identities for this subnet."}
            </p>

            <div className="sd-id-links">
              {repoUrl ? (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sd-id-btn"
                >
                  <Code2 size={14} />
                  <span>{slug || "GitHub repository"}</span>
                  <ArrowUpRight size={12} />
                </a>
              ) : (
                <span className="sd-id-miss">
                  <ShieldAlert size={14} /> No GitHub repository published
                </span>
              )}

              {siteUrl ? (
                <a
                  href={siteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sd-id-btn"
                >
                  <Globe size={14} />
                  <span>{hostOf(siteUrl) || "Website"}</span>
                  <ArrowUpRight size={12} />
                </a>
              ) : null}

              {disc ? (
                disc.url ? (
                  <a
                    href={disc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-id-btn"
                  >
                    <MessageCircle size={14} />
                    <span>Discord</span>
                    <ArrowUpRight size={12} />
                  </a>
                ) : (
                  <span className="sd-id-btn">
                    <MessageCircle size={14} />
                    <span>{disc.label}</span>
                  </span>
                )
              ) : null}
            </div>

            {AUDITED_IDS.has(row.netuid) ? (
              <div className="sd-audit-banner">
                <ShieldCheck size={16} />
                <div>
                  <strong>Mechanism source audit available</strong>
                  <p>
                    SN{row.netuid}&apos;s scoring logic has been reproduced and
                    tested against all 7 scripted adversaries.
                  </p>
                </div>
                <Link href="/tools/check" className="sd-id-btn">
                  <span>Inspect audit</span>
                  <ArrowUpRight size={12} />
                </Link>
              </div>
            ) : (
              <div className="sd-audit-note">
                Want to run the 7-adversary mechanism suite on SN{row.netuid}
                &apos;s validator repo? Run <code>assay check .</code> locally
                or explore our{" "}
                <Link href="/tools/check">interactive audit workbench</Link>.
              </div>
            )}
          </div>
        ) : null}

        {/* Tab 3: For Miners (secondary path, kept away from stakers) */}
        {tab === "miners" ? (
          <div className="sd-tab-body">
            <div className="sd-miner-row">
              <div>
                <span className="sd-kicker">MINER UID REGISTRATION</span>
                <p className="sd-miner-desc">
                  Current Finney registration burn fee:{" "}
                  <b>{fmt.burn(row.burn_tao)} τ</b> (
                  {row.free_slots
                    ? `${fmt.int(row.free_slots)} open slots available`
                    : "subnet at full cap — new registration replaces lowest-incentive UID"}
                  ).
                </p>
              </div>
            </div>

            <div className="sd-reg-cmd">
              <Terminal size={13} className="ic" />
              <code>{regCmd}</code>
              <button type="button" onClick={copyReg}>
                {copiedReg ? (
                  <>
                    <Check size={12} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={12} /> Copy
                  </>
                )}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
