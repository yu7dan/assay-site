"use client";

import Link from "next/link";
import { useState } from "react";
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
  Activity,
  BarChart3,
  Check,
  ChevronDown,
  GitBranch,
  Globe,
  MessageCircle,
  Share2,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { SubnetAvatar } from "@/components/subnet-avatar";
import type { SeriesPoint } from "@/lib/subnet-series";
import type { SubnetRow } from "../types";

type MetricKey =
  | "earning_miners"
  | "top1_pct"
  | "earning_gini"
  | "earning_fraction_pct";

const METRICS: {
  key: MetricKey;
  label: string;
  short: string;
  unit: string;
  color: string;
}[] = [
  {
    key: "earning_miners",
    label: "Paid Miners",
    short: "Paid Miners",
    unit: "",
    color: "#009e52",
  },
  {
    key: "top1_pct",
    label: "Top-1 Share",
    short: "Top-1",
    unit: "%",
    color: "#ff551a",
  },
  {
    key: "earning_gini",
    label: "Earning Gini*",
    short: "Gini*",
    unit: "",
    color: "#d4820a",
  },
  {
    key: "earning_fraction_pct",
    label: "Earning Fraction",
    short: "Fraction",
    unit: "%",
    color: "#2563eb",
  },
];

function safeUrl(u: string | null | undefined): string | null {
  const s = (u ?? "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

export function DetailCanvas({
  row,
  rank,
  rankTotal,
  series,
  peers,
}: {
  row: SubnetRow;
  rank: number;
  /** Rows this rank was computed over — never a typed network size. */
  rankTotal: number;
  series: SeriesPoint[];
  peers: SubnetRow[];
}) {
  const [metric, setMetric] = useState<MetricKey>("earning_miners");
  const [chartType, setChartType] = useState<"line" | "bar">("line");
  const [shared, setShared] = useState(false);
  const [peersOpen, setPeersOpen] = useState(false);

  const hasSeries = series.length >= 2;
  const mMeta = METRICS.find((m) => m.key === metric) ?? METRICS[0];
  const repoUrl = safeUrl(row.github_repo);
  const siteUrl = safeUrl(row.subnet_url);
  const discUrl = safeUrl(row.discord);

  const paid = row.paid_miners ?? 0;
  const reg = row.registered ?? 0;
  const maxSlots = row.max_slots ?? 0;
  const freeSlots = row.free_slots ?? 0;
  const unpaid = Math.max(0, reg - paid);
  const paidPct = reg > 0 ? (paid / reg) * 100 : 0;
  const unpaidPct = 100 - paidPct;
  const t1Pct = row.top1_share !== null ? row.top1_share * 100 : null;

  const intradayReads = series.filter((p) => p.granularity === "intraday").length;
  const dailyReads = series.length - intradayReads;
  const readSummary =
    intradayReads > 0 && dailyReads > 0
      ? `${intradayReads} intraday + ${dailyReads} daily`
      : intradayReads > 0
        ? `${intradayReads} intraday`
        : `${dailyReads} daily`;

  // Real multi-day delta — no interpolation, no forecasts.
  const firstVal = hasSeries ? series[0][metric] : 0;
  const lastVal = hasSeries ? series[series.length - 1][metric] : 0;
  const diffVal = lastVal - firstVal;
  const diffPct = firstVal ? ((diffVal / firstVal) * 100).toFixed(1) : "0.0";
  const isNegDelta = metric === "top1_pct" ? diffVal > 0 : diffVal < 0;
  const deltaDecimals = metric === "earning_gini" ? 2 : 1;
  const deltaFlat =
    Math.abs(diffVal) < (metric === "earning_gini" ? 0.005 : 0.05);

  const peerData = peers.map((p) => ({
    netuid: p.netuid,
    label: `SN${p.netuid}`,
    name: p.name,
    tao: Number((p.miner_tao ?? 0).toFixed(2)),
    paid: p.paid_miners ?? 0,
    isCurrent: p.netuid === row.netuid,
  }));

  return (
    <div>
      {/* Asset Header */}
      <div className="uni-head">
        <div className="uni-id">
          <div className="uni-emblem">
            <SubnetAvatar netuid={row.netuid} name={row.name} />
          </div>
          <div className="uni-title-row">
            <h1>{row.name}</h1>
            <span className="uni-ticker">SN{row.netuid}</span>
          </div>
        </div>

        <div className="uni-head-icons">
          {repoUrl ? (
            <a
              className="uni-ic-btn"
              href={repoUrl}
              target="_blank"
              rel="noreferrer"
              title="GitHub Repository"
              aria-label="GitHub Repository"
            >
              <GitBranch size={17} strokeWidth={1.85} />
            </a>
          ) : null}
          {siteUrl ? (
            <a
              className="uni-ic-btn"
              href={siteUrl}
              target="_blank"
              rel="noreferrer"
              title="Official Website"
              aria-label="Official Website"
            >
              <Globe size={17} strokeWidth={1.85} />
            </a>
          ) : null}
          {discUrl ? (
            <a
              className="uni-ic-btn"
              href={discUrl}
              target="_blank"
              rel="noreferrer"
              title="Discord"
              aria-label="Discord"
            >
              <MessageCircle size={17} strokeWidth={1.85} />
            </a>
          ) : null}
          <button
            type="button"
            className="uni-ic-btn"
            title="Copy subnet link"
            aria-label="Copy subnet link"
            onClick={() => {
              if (typeof window !== "undefined") {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
              }
              setShared(true);
              setTimeout(() => setShared(false), 1600);
            }}
          >
            {shared ? (
              <Check size={17} strokeWidth={2.1} color="var(--pos-text)" />
            ) : (
              <Share2 size={16} strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>

      {/* Hero Metric Readout — always the plotted series, never a different metric */}
      {hasSeries ? (
        <>
          <div className="uni-price tabular">
            {metric === "earning_gini" ? lastVal.toFixed(2) : lastVal}
            {mMeta.unit} <small>{mMeta.label}</small>
          </div>
          <div
            className={`uni-delta ${deltaFlat ? "flat" : isNegDelta ? "neg" : ""}`}
          >
            <span>
              {deltaFlat ? (
                "= no change"
              ) : (
                <>
                  {diffVal > 0 ? "▲" : "▼"} {diffVal > 0 ? "+" : ""}
                  {diffVal.toFixed(deltaDecimals)}
                  {mMeta.unit} ({diffPct}%)
                </>
              )}
            </span>
            <span className="muted">
              across {series.length} on-chain observations
            </span>
            {series.length === 2 ? (
              <span className="uni-thin-flag">2 reads only</span>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <div className="uni-price tabular">
            {(row.miner_tao ?? 0).toFixed(2)} τ <small>/ epoch</small>
          </div>
          <div className="uni-delta">
            <span>Rank #{rank} of {rankTotal} subnets</span>
            <span className="muted">· single Finney snapshot</span>
          </div>
        </>
      )}

      {/* Frameless Chart — one form for every subnet (line ⟷ bar only) */}
      <div className="uni-chart-wrap">
        {hasSeries && chartType === "line" ? (
          <ResponsiveContainer width="100%" height={265}>
            <AreaChart
              data={series}
              margin={{ top: 14, right: 6, left: 6, bottom: 4 }}
            >
              <defs>
                <linearGradient id="uniAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={mMeta.color} stopOpacity={0.26} />
                  <stop offset="100%" stopColor={mMeta.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--hairline)"
                strokeDasharray="3 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                padding={{ left: 18, right: 18 }}
                minTickGap={14}
              />
              <YAxis
                orientation="right"
                tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--hairline-strong)",
                  borderRadius: 12,
                  fontSize: 12.5,
                  color: "var(--ink-1)",
                  boxShadow: "var(--shadow-md)",
                }}
                formatter={(val) => [`${val}${mMeta.unit}`, mMeta.label]}
                labelFormatter={(lbl, payload) => {
                  const pt = payload?.[0]?.payload as SeriesPoint | undefined;
                  if (!pt) return String(lbl);
                  return pt.block !== null
                    ? `${pt.label} UTC · Block #${pt.block.toLocaleString("en-US")}`
                    : `${pt.label} · daily Finney snapshot`;
                }}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={mMeta.color}
                strokeWidth={2.4}
                fill="url(#uniAreaGrad)"
                isAnimationActive={false}
                dot={{ r: 3.5, fill: mMeta.color, strokeWidth: 0 }}
                activeDot={{ r: 5.5, fill: mMeta.color }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : hasSeries ? (
          <ResponsiveContainer width="100%" height={265}>
            <BarChart
              data={series}
              margin={{ top: 14, right: 6, left: 6, bottom: 4 }}
            >
              <CartesianGrid
                stroke="var(--hairline)"
                strokeDasharray="3 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                padding={{ left: 18, right: 18 }}
                minTickGap={14}
              />
              <YAxis
                orientation="right"
                tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                cursor={{ fill: "var(--bg-subtle)" }}
                contentStyle={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--hairline-strong)",
                  borderRadius: 12,
                  fontSize: 12.5,
                  color: "var(--ink-1)",
                }}
                formatter={(val) => [`${val}${mMeta.unit}`, mMeta.label]}
                labelFormatter={(lbl, payload) => {
                  const pt = payload?.[0]?.payload as SeriesPoint | undefined;
                  if (!pt) return String(lbl);
                  return pt.block !== null
                    ? `${pt.label} UTC · Block #${pt.block.toLocaleString("en-US")}`
                    : `${pt.label} · daily Finney snapshot`;
                }}
              />
              <Bar
                dataKey={metric}
                fill={mMeta.color}
                radius={[8, 8, 2, 2]}
                maxBarSize={46}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="uni-chart-empty">
            No multi-day Finney observation recorded for SN{row.netuid} yet —
            the next <code>assay scan</code> run will add the first point.
          </div>
        )}
      </div>

      {/* Control Strip Directly Beneath Chart (Exact Uniswap Pattern) */}
      <div className="uni-ctrl-bar">
        <div className="uni-ctrl-l">
          <div className="uni-pill-group">
            <span className="uni-pbtn" data-on="true">
              {hasSeries ? `${series.length} reads` : "No reads"}
            </span>
            <span className="uni-pbtn">{readSummary}</span>
          </div>
        </div>

        {hasSeries ? (
          <div className="uni-ctrl-r">
            <div className="uni-pill-group">
              <button
                type="button"
                className="uni-pbtn"
                data-on={chartType === "line"}
                onClick={() => setChartType("line")}
                title="Line chart"
                aria-label="Line chart"
              >
                <TrendingUp size={14} strokeWidth={2} />
              </button>
              <button
                type="button"
                className="uni-pbtn"
                data-on={chartType === "bar"}
                onClick={() => setChartType("bar")}
                title="Bar chart"
                aria-label="Bar chart"
              >
                <BarChart3 size={14} strokeWidth={2} />
              </button>
            </div>

            <div className="uni-pill-group">
              {METRICS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className="uni-pbtn"
                  data-on={metric === m.key}
                  onClick={() => setMetric(m.key)}
                >
                  {m.short}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Frameless 4-Column Core Stats Strip */}
      <div className="uni-stats-4 tabular">
        <div className="u-stat">
          <label>Miner Payout / ep</label>
          <strong>{(row.miner_tao ?? 0).toFixed(2)} τ</strong>
        </div>
        <div className="u-stat">
          <label>Alpha Price</label>
          <strong>
            {row.alpha_price ? `${row.alpha_price.toFixed(5)} τ` : "—"}
          </strong>
        </div>
        <div className="u-stat">
          <label>Top-1 Miner Share</label>
          <strong className={t1Pct !== null && t1Pct > 50 ? "neg" : "pos"}>
            {paid >= 2 && t1Pct !== null
              ? `${t1Pct.toFixed(1)}%`
              : paid === 1
                ? "100%"
                : "—"}
          </strong>
        </div>
        <div className="u-stat">
          <label>Earning Gini* (G*)</label>
          <strong
            className={
              row.earning_gini !== null && row.earning_gini > 0.7 ? "warn" : ""
            }
          >
            {paid >= 2 && row.earning_gini !== null
              ? row.earning_gini.toFixed(2)
              : "—"}
          </strong>
        </div>
      </div>

      {/* Uniswap-Style Split Ratio Bar (Paid vs Unpaid Registered UIDs) */}
      <section className="uni-ratio-sec tabular">
        <div className="uni-ratio-head">
          <span>Miner Supply Breadth</span>
          {/* The date is the read's, not the page's: this board is the 12-02
              export, but a row whose sample was too thin carries an older one.
              The fallback used to be the literal `2026-12-02`, which would
              print that date over a row that recorded none. */}
          <span className="mono" style={{ fontSize: 12 }}>
            Finney {row.sampled ?? "date not recorded"}
          </span>
        </div>
        <div className="uni-ratio-big">{reg} Registered UIDs</div>
        <div className="uni-split-bar">
          <div
            className="uni-split-pos"
            style={{ width: `${Math.max(paid > 0 ? 3 : 0, paidPct).toFixed(1)}%` }}
          />
          <div
            className="uni-split-neg"
            style={{
              width: `${Math.max(unpaid > 0 ? 3 : 0, unpaidPct).toFixed(1)}%`,
            }}
          />
        </div>
        <div className="uni-ratio-foot">
          <div className="rf-pos">
            <span>
              <b>{paid} Paid Miners</b> ({paidPct.toFixed(1)}%)
            </span>
            <span className="rf-meta">
              <Users size={13} strokeWidth={2} /> {row.validators ?? 0} validators
            </span>
          </div>
          <div className="rf-neg">
            <span>
              <b>{unpaid} Unpaid UIDs</b> ({unpaidPct.toFixed(1)}%)
            </span>
            <span className="rf-meta">
              {freeSlots > 0
                ? `${freeSlots} open slots`
                : `Full cap (${maxSlots})`}
            </span>
          </div>
        </div>
      </section>

      {/* About & Verified On-Chain Links */}
      <section className="uni-about">
        <h2 className="uni-sec-h2">About</h2>
        <p>
          {(row.about ?? "").trim() ||
            `${row.name} (SN${row.netuid}) is an active Bittensor Finney subnet distributing ${(row.miner_tao ?? 0).toFixed(2)} τ per epoch to ${paid} earning miner UIDs across ${row.validators ?? 0} active validators. All structural metrics are read directly from Finney metagraph state without yield forecasts.`}
        </p>
        <div className="uni-link-pills">
          <a
            className="uni-lpill"
            href={`https://taostats.io/subnets/${row.netuid}/chart`}
            target="_blank"
            rel="noreferrer"
          >
            <Activity size={13} strokeWidth={2} />
            Taostats
          </a>
          {repoUrl ? (
            <a
              className="uni-lpill"
              href={repoUrl}
              target="_blank"
              rel="noreferrer"
            >
              <GitBranch size={13} strokeWidth={2} />
              GitHub
            </a>
          ) : (
            <span className="uni-lpill warn">
              <ShieldAlert size={13} strokeWidth={2} />
              No On-Chain Repo
            </span>
          )}
          {siteUrl ? (
            <a
              className="uni-lpill"
              href={siteUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Globe size={13} strokeWidth={2} />
              Website
            </a>
          ) : null}
          {discUrl ? (
            <a
              className="uni-lpill"
              href={discUrl}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={13} strokeWidth={2} />
              Discord
            </a>
          ) : null}
        </div>
      </section>

      {/* Observed reads — one table shape for every subnet */}
      <section className="uni-ledger">
        <h2 className="uni-sec-h2">Observed Finney Reads</h2>
        {hasSeries ? (
          <table className="uni-tbl tabular">
            <thead>
              <tr>
                <th>Observed</th>
                <th>Source</th>
                <th>Block</th>
                <th className="r">Paid Miners</th>
                <th className="r">Earning %</th>
                <th className="r">Top-1 Share</th>
                <th className="r">Earning Gini*</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((pt) => (
                <tr key={`${pt.observed_at}-${pt.granularity}`}>
                  <td className="mono" style={{ color: "var(--ink-2)" }}>
                    {pt.block !== null ? `${pt.label} UTC` : pt.observed_at}
                  </td>
                  <td>
                    <span
                      className={`uni-src-chip ${
                        pt.granularity === "daily" ? "daily" : ""
                      }`}
                    >
                      {pt.granularity === "daily" ? "scan · daily" : "history · 12h"}
                    </span>
                  </td>
                  <td className="mono">
                    {pt.block !== null
                      ? `#${pt.block.toLocaleString("en-US")}`
                      : "—"}
                  </td>
                  <td className="r uni-tag-pos">{pt.earning_miners}</td>
                  <td className="r">{pt.earning_fraction_pct}%</td>
                  <td className="r">{pt.top1_pct}%</td>
                  <td className="r mono">{pt.earning_gini.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="doc-p" style={{ marginTop: 10 }}>
            No multi-day observation recorded yet.{" "}
            <code>assay scan --netuid {row.netuid}</code> appends the first point.
          </p>
        )}
      </section>

      {/* Secondary: rank & peer payout comparison (collapsible, no longer the hero chart) */}
      {peerData.length > 0 ? (
        <section className="uni-peers">
          <button
            type="button"
            className="uni-peers-toggle"
            onClick={() => setPeersOpen((v) => !v)}
            aria-expanded={peersOpen}
          >
            <span>
              Rank #{rank} of {rankTotal} — compare adjacent subnets by epoch
              payout
            </span>
            <ChevronDown
              size={15}
              strokeWidth={2}
              style={{
                transform: peersOpen ? "rotate(180deg)" : "none",
                transition: "transform 180ms ease",
              }}
              aria-hidden
            />
          </button>

          {peersOpen ? (
            <div className="uni-peers-body">
              <div style={{ width: "100%", height: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={peerData}
                    margin={{ top: 12, right: 6, left: 6, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="var(--hairline)"
                      strokeDasharray="3 4"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      orientation="right"
                      tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                      unit="τ"
                    />
                    <Tooltip
                      cursor={{ fill: "var(--bg-subtle)" }}
                      contentStyle={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--hairline-strong)",
                        borderRadius: 12,
                        fontSize: 12.5,
                        color: "var(--ink-1)",
                      }}
                      formatter={(val, _name, item) => {
                        const p = item?.payload as {
                          name?: string;
                          paid?: number;
                        };
                        return [
                          `${val} τ/ep · ${p?.paid ?? 0} paid miners`,
                          p?.name ?? "Subnet",
                        ];
                      }}
                    />
                    <Bar dataKey="tao" radius={[8, 8, 2, 2]} maxBarSize={52} isAnimationActive={false}>
                      {peerData.map((entry) => (
                        <Cell
                          key={entry.netuid}
                          fill={
                            entry.isCurrent
                              ? "var(--accent)"
                              : "var(--bg-hover)"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <table className="uni-tbl tabular">
                <thead>
                  <tr>
                    <th>Subnet</th>
                    <th className="r">Payout / ep</th>
                    <th className="r">Paid Miners</th>
                    <th className="r">Top-1 Share</th>
                    <th className="r">Slots</th>
                  </tr>
                </thead>
                <tbody>
                  {peers.map((p) => {
                    const pPaid = p.paid_miners ?? 0;
                    return (
                      <tr
                        key={p.netuid}
                        style={
                          p.netuid === row.netuid
                            ? { background: "var(--accent-soft)" }
                            : undefined
                        }
                      >
                        <td>
                          <Link
                            href={`/subnets/${p.netuid}`}
                            style={{
                              color: "inherit",
                              textDecoration: "none",
                              fontWeight: 600,
                            }}
                          >
                            {p.name}{" "}
                            <span
                              className="mono"
                              style={{ color: "var(--ink-3)", fontWeight: 500 }}
                            >
                              SN{p.netuid}
                            </span>
                          </Link>
                        </td>
                        <td className="r">
                          <b>{(p.miner_tao ?? 0).toFixed(2)} τ</b>
                        </td>
                        <td className="r uni-tag-pos">{pPaid}</td>
                        <td className="r">
                          {pPaid >= 2 && p.top1_share !== null
                            ? `${(p.top1_share * 100).toFixed(1)}%`
                            : "—"}
                        </td>
                        <td className="r mono">
                          {p.registered ?? 0}/{p.max_slots ?? 0}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
