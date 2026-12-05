"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SubnetAvatar } from "@/components/subnet-avatar";

export type SupplyBucket = {
  label: string;
  count: number;
  tao: number;
  color: string;
};

export type SupplyScatterDot = {
  netuid: number;
  name: string;
  paid: number;
  top1Pct: number;
  tao: number;
  tier: "wide" | "narrow" | "held";
};

export type ReversalPoint = {
  label: string;
  paid: number;
  block: number;
};

export type ReversalCardData = {
  netuid: number;
  name: string;
  badge: string;
  tone: "warn" | "pos";
  summary: string;
  stroke: string;
  points: ReversalPoint[];
};

const TIER_COLOR: Record<SupplyScatterDot["tier"], string> = {
  wide: "#009E52",
  narrow: "#D97706",
  held: "#E5484D",
};

function Sparkline({
  points,
  stroke,
  gradId,
}: {
  points: ReversalPoint[];
  stroke: string;
  gradId: string;
}) {
  if (points.length < 2) return null;
  const W = 280;
  const H = 82;
  const padX = 8;
  const padY = 10;
  const maxVal = Math.max(...points.map((p) => p.paid), 1);
  const minVal = Math.min(...points.map((p) => p.paid), 0);
  const span = Math.max(maxVal - minVal, 1);

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * (W - padX * 2);
    const y = padY + (1 - (p.paid - minVal) / span) * (H - padY * 2);
    return { x, y };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(H - padY).toFixed(1)} L${coords[0].x.toFixed(1)},${(H - padY).toFixed(1)} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", height: 82, display: "block" }}
      role="img"
      aria-label="Multi-day paid miner trajectory"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.22" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.map((c, idx) => (
        <circle
          key={idx}
          cx={c.x}
          cy={c.y}
          r={idx === coords.length - 1 ? 3.5 : 2.2}
          fill={stroke}
        />
      ))}
    </svg>
  );
}

export function SupplyResearchInteractive({
  buckets,
  scatter,
  reversals,
  narrowCount,
  totalCount,
}: {
  buckets: SupplyBucket[];
  scatter: SupplyScatterDot[];
  reversals: ReversalCardData[];
  narrowCount: number;
  totalCount: number;
}) {
  const router = useRouter();
  const [barMode, setBarMode] = useState<"count" | "tao">("count");
  const maxReads = Math.max(...reversals.map((r) => r.points.length), 0);

  const defaultDot =
    scatter.find((d) => d.netuid === 19) ??
    scatter.reduce(
      (best, cur) => (cur.tao > best.tao ? cur : best),
      scatter[0],
    );
  const [activeDot, setActiveDot] = useState<SupplyScatterDot | undefined>(
    defaultDot,
  );

  const maxBar = Math.max(
    ...buckets.map((b) => (barMode === "count" ? b.count : b.tao)),
    1,
  );

  // Scatter dimensions
  const SW = 680;
  const SH = 228;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const maxTao = Math.max(Math.ceil(Math.max(...scatter.map((d) => d.tao), 24) / 8) * 8, 24);
  const yTicks = [0, Math.round(maxTao / 3), Math.round((maxTao * 2) / 3), maxTao];

  return (
    <>
      {/* 1. Breadth distribution */}
      <h2 className="doc-h2" id="breadth">
        1. Paid-miner breadth distribution
      </h2>
      <div className="res-card">
        <div className="res-head">
          <div>
            <h3>
              {narrowCount} of {totalCount} subnets pay 5 or fewer miner UIDs
            </h3>
            <p>
              Toggle between subnet count and share of epoch TAO emission.
            </p>
          </div>
          <div className="seg-mini" role="tablist" aria-label="Distribution metric">
            <button
              type="button"
              role="tab"
              aria-selected={barMode === "count"}
              data-on={barMode === "count"}
              onClick={() => setBarMode("count")}
            >
              Subnets
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={barMode === "tao"}
              data-on={barMode === "tao"}
              onClick={() => setBarMode("tao")}
            >
              TAO / ep
            </button>
          </div>
        </div>

        <div className="bars-box">
          {buckets.map((b) => {
            const val = barMode === "count" ? b.count : b.tao;
            const pct = Math.max((val / maxBar) * 140, 8);
            return (
              <div className="b-col" key={b.label}>
                <span className="b-num">
                  {barMode === "count" ? b.count : `${b.tao.toFixed(1)}τ`}
                </span>
                <div
                  className="b-bar"
                  style={{ height: `${pct}px`, background: b.color }}
                  title={`${b.label}: ${b.count} subnets · ${b.tao.toFixed(2)} τ/ep`}
                />
                <span className="b-lbl">{b.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Top-1 concentration vs epoch TAO */}
      <h2 className="doc-h2" id="scatter">
        2. Top-1 concentration vs. epoch TAO payout
      </h2>
      <div className="res-card">
        <div className="res-head">
          <div>
            <h3>Hover any subnet dot to inspect · click to open its detail</h3>
            <p>
              Competitive broad markets sit top-left; concentrated emission sits
              right.
            </p>
          </div>
        </div>

        {activeDot ? (
          <div style={{ marginBottom: 14 }}>
            <Link
              href={`/subnets/${activeDot.netuid}`}
              className="sc-hud"
              style={{ textDecoration: "none" }}
            >
              <span className="sc-hud-logo">
                <SubnetAvatar
                  netuid={activeDot.netuid}
                  name={activeDot.name}
                  size={20}
                  radius={5}
                />
              </span>
              <span>
                <strong style={{ color: "var(--ink-1)" }}>
                  SN{activeDot.netuid}
                </strong>{" "}
                {activeDot.name} · {activeDot.tao.toFixed(2)}τ · Top-1{" "}
                {activeDot.top1Pct.toFixed(1)}% · {activeDot.paid} paid →
              </span>
            </Link>
          </div>
        ) : null}

        <div style={{ width: "100%", overflowX: "auto" }}>
          <svg
            viewBox={`0 0 ${SW} ${SH}`}
            style={{ width: "100%", minWidth: 420, height: "auto", display: "block" }}
            role="img"
            aria-label="Top-1 share versus epoch TAO scatter plot across active Bittensor subnets"
          >
            {/* Horizontal grid lines */}
            {yTicks.map((yt) => {
              const y =
                padT + (1 - yt / maxTao) * (SH - padT - padB);
              return (
                <g key={yt}>
                  <line
                    x1={padL}
                    x2={SW - padR}
                    y1={y}
                    y2={y}
                    stroke="var(--hairline)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--ink-3)"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {yt}τ
                  </text>
                </g>
              );
            })}

            {/* 50% vertical reference guide */}
            {(() => {
              const x50 = padL + 0.5 * (SW - padL - padR);
              return (
                <line
                  x1={x50}
                  x2={x50}
                  y1={padT}
                  y2={SH - padB}
                  stroke="rgba(229, 72, 77, 0.32)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
              );
            })()}

            {/* X-axis ticks */}
            {[0, 25, 50, 75, 100].map((xt) => {
              const x = padL + (xt / 100) * (SW - padL - padR);
              return (
                <text
                  key={xt}
                  x={x}
                  y={SH - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--ink-3)"
                  fontFamily="var(--font-mono), monospace"
                >
                  {xt}%
                </text>
              );
            })}

            {/* Dots */}
            {scatter.map((d) => {
              const clampedTop1 = Math.max(0, Math.min(100, d.top1Pct));
              const clampedTao = Math.max(0, Math.min(maxTao, d.tao));
              const cx = padL + (clampedTop1 / 100) * (SW - padL - padR);
              const cy =
                padT + (1 - clampedTao / maxTao) * (SH - padT - padB);
              const isSelected = activeDot?.netuid === d.netuid;
              const fill = TIER_COLOR[d.tier];
              return (
                <g
                  key={d.netuid}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setActiveDot(d)}
                  onFocus={() => setActiveDot(d)}
                  onClick={() => router.push(`/subnets/${d.netuid}`)}
                >
                  {isSelected ? (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={10}
                      fill={fill}
                      fillOpacity={0.18}
                    />
                  ) : null}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 5.8 : 4.2}
                    fill={fill}
                    fillOpacity={isSelected ? 1 : 0.85}
                    stroke={isSelected ? "var(--bg-page)" : "none"}
                    strokeWidth={isSelected ? 2 : 0}
                  >
                    <title>
                      {`SN${d.netuid} ${d.name} · ${d.tao.toFixed(2)}τ · Top-1 ${d.top1Pct.toFixed(1)}% · ${d.paid} paid`}
                    </title>
                  </circle>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 3. Multi-day supply reversals */}
      <h2 className="doc-h2" id="reversals">
        3. Multi-day supply reversals (SN2 &amp; SN28)
      </h2>
      <p className="doc-p">
        Single-epoch snapshots miss mid-window supply collapses and recoveries.
        Multi-day Finney streams ({maxReads} consecutive block reads) capture
        real structural shifts, exported as SHA-256 cited CSV.
      </p>

      <div className="rev-grid">
        {reversals.map((rev) => {
          const first = rev.points[0];
          const last = rev.points[rev.points.length - 1];
          return (
            <div className="rev-box" key={rev.netuid}>
              <div className="rev-top">
                <Link
                  href={`/subnets/${rev.netuid}`}
                  style={{
                    textDecoration: "none",
                    color: "var(--ink-1)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <SubnetAvatar
                    netuid={rev.netuid}
                    name={rev.name}
                    size={22}
                    radius={6}
                  />
                  <strong>
                    SN{rev.netuid} · {rev.name}
                  </strong>
                </Link>
                <span
                  className={`code-badge ${rev.tone === "pos" ? "ok" : "warn"}`}
                >
                  {rev.badge}
                </span>
              </div>
              <p>{rev.summary}</p>
              <Sparkline
                points={rev.points}
                stroke={rev.stroke}
                gradId={`rev-grad-${rev.netuid}`}
              />
              {first && last ? (
                <div
                  style={{
                    marginTop: 8,
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: "var(--font-mono), ui-monospace, monospace",
                    fontSize: 11,
                    color: "var(--ink-3)",
                  }}
                >
                  <span>
                    {first.label} ({first.paid}p)
                  </span>
                  <span>
                    {last.label} ({last.paid}p)
                  </span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </>
  );
}
