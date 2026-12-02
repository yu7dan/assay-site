"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

export type BucketPoint = {
  bucket: string;
  count: number;
  tao: number;
  color: string;
};

export type ScatterPoint = {
  netuid: number;
  name: string;
  stage: string;
  paid: number;
  top1Pct: number;
  tao: number;
  tier: "wide" | "narrow" | "held";
};

export type HistoryPoint = {
  pass: string;
  label: string;
  block: number;
  paid: number;
  top1Pct: number | null;
  gini: number;
};

export type ReversalSeries = {
  netuid: number;
  name: string;
  headline: string;
  note: string;
  points: HistoryPoint[];
};

const TIER_COLORS: Record<"wide" | "narrow" | "held", string> = {
  wide: "#10b981",
  narrow: "#f59e0b",
  held: "#ef4444",
};

export function SupplyCharts({
  buckets,
  scatter,
  reversals,
}: {
  buckets: BucketPoint[];
  scatter: ScatterPoint[];
  reversals: ReversalSeries[];
}) {
  const [barMetric, setBarMetric] = useState<"count" | "tao">("count");
  const [activeSn, setActiveSn] = useState<number>(reversals[0]?.netuid ?? 2);

  const selectedSeries = useMemo(
    () => reversals.find((s) => s.netuid === activeSn) ?? reversals[0],
    [reversals, activeSn],
  );

  const scatterByTier = useMemo(
    () => ({
      wide: scatter.filter((p) => p.tier === "wide"),
      narrow: scatter.filter((p) => p.tier === "narrow"),
      held: scatter.filter((p) => p.tier === "held"),
    }),
    [scatter],
  );

  return (
    <div className="sup-charts">
      {/* ── Row 1: Histogram + Scatter side-by-side on desktop ─────────────── */}
      <div className="sup-chart-grid">
        {/* Chart 1: Paid-Miner Distribution across all 130 Subnets */}
        <section className="sup-card">
          <div className="sup-card-head">
            <div>
              <span className="sup-card-kicker">CHART 01 · 130-SUBNET DISTRIBUTION</span>
              <h3 className="sup-card-title">Paid-miner breadth across the network</h3>
            </div>
            <div className="sup-seg">
              <button
                type="button"
                data-on={barMetric === "count"}
                onClick={() => setBarMetric("count")}
              >
                Subnets
              </button>
              <button
                type="button"
                data-on={barMetric === "tao"}
                onClick={() => setBarMetric("tao")}
              >
                TAO / ep
              </button>
            </div>
          </div>

          <p className="sup-card-desc">
            {barMetric === "count"
              ? "75 of 130 subnets pay five or fewer miner UIDs; 45 paid zero miners on this epoch."
              : "Those 75 narrow/held/void subnets still absorb 83.83 TAO (41.8%) of total miner payout per epoch."}
          </p>

          <div className="sup-plot">
            <ResponsiveContainer width="100%" height={270}>
              <BarChart
                data={buckets}
                margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="var(--line)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="bucket"
                  tick={{ fill: "var(--ink-2)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit={barMetric === "tao" ? "τ" : ""}
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-hover)", opacity: 0.45 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as BucketPoint;
                    return (
                      <div className="sup-tt">
                        <strong>{p.bucket}</strong>
                        <span>{p.count} subnets</span>
                        <span>{p.tao.toFixed(2)} TAO / epoch</span>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey={barMetric}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={44}
                >
                  {buckets.map((entry) => (
                    <Cell key={entry.bucket} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Top-1 Concentration vs TAO Payout Scatter */}
        <section className="sup-card">
          <div className="sup-card-head">
            <div>
              <span className="sup-card-kicker">CHART 02 · CONCENTRATION VS PAYOUT</span>
              <h3 className="sup-card-title">Top-1 miner share vs. TAO distributed</h3>
            </div>
            <div className="sup-legend-inline">
              <span><i style={{ background: TIER_COLORS.wide }} />20+</span>
              <span><i style={{ background: TIER_COLORS.narrow }} />6–19</span>
              <span><i style={{ background: TIER_COLORS.held }} />≤5</span>
            </div>
          </div>

          <p className="sup-card-desc">
            High-payout competitive subnets sit top-left (SN19 22.5τ @ 16.7%).
            Captured emission sits right (SN4 11.3τ @ 70%, SN120 5.1τ @ 100%).
          </p>

          <div className="sup-plot">
            <ResponsiveContainer width="100%" height={270}>
              <ScatterChart margin={{ top: 10, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="top1Pct"
                  name="Top-1 share"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: "var(--ink-2)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="tao"
                  name="Payout"
                  unit="τ"
                  tick={{ fill: "var(--ink-3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="paid" range={[40, 220]} />
                <ReferenceLine
                  x={50}
                  stroke="rgba(239,68,68,0.45)"
                  strokeDasharray="4 4"
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3", stroke: "var(--line-strong)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as ScatterPoint;
                    return (
                      <div className="sup-tt">
                        <strong>
                          SN{p.netuid} · {p.name}
                        </strong>
                        <span>Payout: {p.tao.toFixed(2)} TAO / epoch</span>
                        <span>Top-1 share: {p.top1Pct.toFixed(1)}%</span>
                        <span>
                          Paid miners: {p.paid} ({p.stage})
                        </span>
                      </div>
                    );
                  }}
                />
                <Scatter
                  name="20+ paid"
                  data={scatterByTier.wide}
                  fill={TIER_COLORS.wide}
                  fillOpacity={0.85}
                />
                <Scatter
                  name="6–19 paid"
                  data={scatterByTier.narrow}
                  fill={TIER_COLORS.narrow}
                  fillOpacity={0.85}
                />
                <Scatter
                  name="≤5 held"
                  data={scatterByTier.held}
                  fill={TIER_COLORS.held}
                  fillOpacity={0.82}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* ── Row 2: Full-Width Historical Reversal Tracker (SN2 / SN28 / SN1 / SN14) */}
      {selectedSeries ? (
        <section className="sup-card sup-card-wide">
          <div className="sup-card-head">
            <div>
              <span className="sup-card-kicker">
                CHART 03 · HISTORICAL SERIES (series-2026-12-02.csv · 182 READS)
              </span>
              <h3 className="sup-card-title">{selectedSeries.headline}</h3>
            </div>

            <div className="sup-seg sup-seg-sn">
              {reversals.map((s) => (
                <button
                  key={s.netuid}
                  type="button"
                  data-on={s.netuid === selectedSeries.netuid}
                  onClick={() => setActiveSn(s.netuid)}
                >
                  SN{s.netuid} · {s.name}
                </button>
              ))}
            </div>
          </div>

          <p className="sup-card-desc">{selectedSeries.note}</p>

          <div className="sup-plot">
            <ResponsiveContainer width="100%" height={290}>
              <ComposedChart
                data={selectedSeries.points}
                margin={{ top: 12, right: 16, left: -8, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="var(--line)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--ink-2)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="paid"
                  orientation="left"
                  tick={{ fill: "#38bdf8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="share"
                  orientation="right"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: "#ff5a1f", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as HistoryPoint;
                    return (
                      <div className="sup-tt">
                        <strong>
                          Pass {p.pass} · Block {p.block.toLocaleString("en-US")}
                        </strong>
                        <span>Timestamp: {p.label}</span>
                        <span>Paid miners: {p.paid}</span>
                        <span>
                          Top-1 share:{" "}
                          {p.top1Pct !== null
                            ? `${p.top1Pct.toFixed(1)}%`
                            : "— (paid < 2, uncomparable)"}
                        </span>
                        <span>gini*: {p.gini.toFixed(3)}</span>
                      </div>
                    );
                  }}
                />
                <Bar
                  yAxisId="paid"
                  dataKey="paid"
                  name="Paid miners"
                  fill="rgba(56, 189, 248, 0.36)"
                  stroke="#38bdf8"
                  strokeWidth={1}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={42}
                />
                <Line
                  yAxisId="share"
                  type="monotone"
                  dataKey="top1Pct"
                  name="Top-1 share (%)"
                  stroke="#ff5a1f"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#ff5a1f", strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="sup-chart-foot">
            <span>
              <i style={{ background: "#38bdf8" }} /> Left axis: Paid miners (UIDs with incentive &gt; 0)
            </span>
            <span>
              <i style={{ background: "#ff5a1f" }} /> Right axis: Top-1 share % (omitted where paid &lt; 2; share of a set of 1 is arithmetic, not measurement)
            </span>
          </div>
        </section>
      ) : null}
    </div>
  );
}
