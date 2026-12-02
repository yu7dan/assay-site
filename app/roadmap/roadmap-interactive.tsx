"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";

export type RoadmapDeliverable = {
  title: string;
  body: string;
  metric: string;
  href?: string;
  cta?: string;
};

export type RoadmapPhase = {
  num: "01" | "02" | "03" | "04";
  shortLabel: string;
  name: string;
  status: "LIVE" | "IN PROGRESS" | "NEXT" | "HORIZON";
  tone: "live" | "active" | "next" | "horizon";
  flywheelCopy: string;
  hubMetric: string;
  thesis: string;
  callout?: string;
  items: RoadmapDeliverable[];
};

const TONE_COLOR: Record<RoadmapPhase["tone"], string> = {
  live: "#22c55e",
  active: "#f59e0b",
  next: "#ff5a1f",
  horizon: "#38bdf8",
};

const ORBIT_NODES: {
  num: RoadmapPhase["num"];
  x: number;
  y: number;
  label: string;
  sub: string;
}[] = [
  { num: "01", x: 190, y: 46, label: "01 Open Entry", sub: "130 SN · Free" },
  { num: "02", x: 326, y: 170, label: "02 Track Record", sub: "Multi-day proof" },
  { num: "03", x: 190, y: 294, label: "03 Monetization", sub: "Routing · API" },
  { num: "04", x: 54, y: 170, label: "04 Risk & Capital", sub: "Firewalled Arm" },
];

function PhaseArtwork({ num }: { num: RoadmapPhase["num"] }) {
  if (num === "01") {
    // 13x5 precision dot matrix representing 130 Finney subnets (2 per dot)
    const dots: { x: number; y: number; fill: string }[] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 13; c++) {
        const idx = r * 13 + c;
        const fill =
          idx < 17
            ? "#22c55e"
            : idx < 28
              ? "#f59e0b"
              : idx < 42
                ? "#ff5a1f"
                : "#ef4444";
        dots.push({ x: 10 + c * 15.5, y: 12 + r * 12.5, fill });
      }
    }
    return (
      <svg
        className="rm-art"
        viewBox="0 0 210 74"
        fill="none"
        aria-hidden="true"
      >
        {dots.map((d, i) => (
          <rect
            key={i}
            x={d.x}
            y={d.y}
            width="9"
            height="7"
            rx="2"
            fill={d.fill}
            opacity={0.78}
          />
        ))}
      </svg>
    );
  }

  if (num === "02") {
    // Multi-day telemetry waveform with anomaly detection node
    return (
      <svg
        className="rm-art"
        viewBox="0 0 210 74"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rmWave" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="8" y1="22" x2="202" y2="22" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
        <line x1="8" y1="48" x2="202" y2="48" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
        <path
          d="M10 56 C32 54, 42 42, 62 40 C82 38, 92 20, 114 24 C132 28, 142 52, 160 32 C175 16, 188 18, 200 14 L200 66 L10 66 Z"
          fill="url(#rmWave)"
        />
        <path
          d="M10 56 C32 54, 42 42, 62 40 C82 38, 92 20, 114 24 C132 28, 142 52, 160 32 C175 16, 188 18, 200 14"
          stroke="#f59e0b"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="114" cy="24" r="4" fill="#f59e0b" />
        <circle cx="160" cy="32" r="4" fill="#22c55e" />
        <circle cx="200" cy="14" r="4.5" fill="#f59e0b" />
      </svg>
    );
  }

  if (num === "03") {
    // Open-ecosystem routing topology hub
    return (
      <svg
        className="rm-art"
        viewBox="0 0 210 74"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M42 37 C72 37, 86 15, 132 15 M42 37 L132 37 M42 37 C72 37, 86 59, 132 59"
          stroke="#ff5a1f"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          className="rm-flow-dash"
        />
        <rect x="10" y="21" width="38" height="32" rx="7" fill="rgba(255,90,31,0.16)" stroke="#ff5a1f" strokeWidth="1.4" />
        <text x="29" y="40" textAnchor="middle" fill="#ff7a45" fontSize="8.5" fontFamily="monospace" fontWeight="700">OPEN</text>

        <rect x="132" y="6" width="68" height="18" rx="4" fill="rgba(255,255,255,0.04)" stroke="currentColor" strokeOpacity="0.2" />
        <text x="166" y="18" textAnchor="middle" fill="currentColor" fillOpacity="0.78" fontSize="8" fontFamily="monospace">ROUTING</text>

        <rect x="132" y="28" width="68" height="18" rx="4" fill="rgba(255,255,255,0.04)" stroke="currentColor" strokeOpacity="0.2" />
        <text x="166" y="40" textAnchor="middle" fill="currentColor" fillOpacity="0.78" fontSize="8" fontFamily="monospace">BOUNTIES</text>

        <rect x="132" y="50" width="68" height="18" rx="4" fill="rgba(255,255,255,0.04)" stroke="currentColor" strokeOpacity="0.2" />
        <text x="166" y="62" textAnchor="middle" fill="currentColor" fillOpacity="0.78" fontSize="8" fontFamily="monospace">DATA API</text>
      </svg>
    );
  }

  // Phase 04: Dual-chamber Audit-Capital Firewall diagram
  return (
    <svg
      className="rm-art"
      viewBox="0 0 210 74"
      fill="none"
      aria-hidden="true"
    >
      <rect x="8" y="12" width="84" height="50" rx="7" fill="rgba(34,197,94,0.09)" stroke="#22c55e" strokeWidth="1.3" />
      <text x="50" y="34" textAnchor="middle" fill="#22c55e" fontSize="8.5" fontFamily="monospace" fontWeight="700">as2ay</text>
      <text x="50" y="48" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="7.5" fontFamily="monospace">NEUTRAL AUDIT</text>

      <line x1="105" y1="6" x2="105" y2="68" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />

      <rect x="118" y="12" width="84" height="50" rx="7" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="1.3" />
      <text x="160" y="34" textAnchor="middle" fill="#38bdf8" fontSize="8.5" fontFamily="monospace" fontWeight="700">RISK ARM</text>
      <text x="160" y="48" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="7.5" fontFamily="monospace">INSUR · dTAO</text>
    </svg>
  );
}

export function RoadmapInteractive({ phases }: { phases: RoadmapPhase[] }) {
  const [focused, setFocused] = useState<RoadmapPhase["num"]>("01");
  const [filter, setFilter] = useState<"all" | RoadmapPhase["num"]>("all");

  const activePhase = phases.find((p) => p.num === focused) ?? phases[0];
  const activeColor = TONE_COLOR[activePhase.tone];

  const visiblePhases =
    filter === "all" ? phases : phases.filter((p) => p.num === filter);

  return (
    <>
      {/* Interactive Visual Commercial Flywheel Stage */}
      <section className="rm-fw-stage" aria-label="Interactive commercial flywheel">
        <div className="rm-fw-visual">
          <svg
            className="rm-orbit-svg"
            viewBox="0 0 380 340"
            role="img"
            aria-label="as2ay 4-stage proof-gated commercial flywheel"
          >
            <defs>
              <radialGradient id="rmCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={activeColor} stopOpacity="0.24" />
                <stop offset="100%" stopColor={activeColor} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient glow behind center */}
            <circle cx="190" cy="170" r="118" fill="url(#rmCoreGlow)" />

            {/* Subtle structural rings */}
            <circle
              cx="190"
              cy="170"
              r="128"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <circle
              cx="190"
              cy="170"
              r="86"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="1"
              strokeDasharray="3 4"
            />

            {/* Animated clockwise energy stream along the 4-node orbit */}
            <circle
              cx="190"
              cy="170"
              r="128"
              fill="none"
              stroke={activeColor}
              strokeWidth="2.2"
              strokeDasharray="18 22"
              strokeLinecap="round"
              className="rm-orbit-spin"
            />

            {/* Central Telemetry Hub */}
            <circle
              cx="190"
              cy="170"
              r="70"
              className="rm-hub-fill"
              stroke={activeColor}
              strokeWidth="1.5"
            />
            <text
              x="190"
              y="151"
              textAnchor="middle"
              fill={activeColor}
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="1"
            >
              PHASE {activePhase.num} · {activePhase.status}
            </text>
            <text
              x="190"
              y="173"
              textAnchor="middle"
              className="rm-hub-title"
              fontSize="13.5"
              fontWeight="700"
            >
              {activePhase.shortLabel}
            </text>
            <text
              x="190"
              y="192"
              textAnchor="middle"
              className="rm-hub-sub"
              fontSize="8.8"
              fontFamily="monospace"
            >
              {activePhase.hubMetric}
            </text>

            {/* 4 Interactive Orbital Nodes */}
            {ORBIT_NODES.map((node) => {
              const p = phases.find((x) => x.num === node.num)!;
              const col = TONE_COLOR[p.tone];
              const isOn = focused === node.num;
              const labelY =
                node.num === "01"
                  ? node.y - 31
                  : node.num === "03"
                    ? node.y + 38
                    : node.y + 37;
              const pillW = p.shortLabel.length * 6.4 + 14;
              return (
                <g
                  key={node.num}
                  className="rm-orbit-node"
                  data-on={isOn}
                  onMouseEnter={() => setFocused(node.num)}
                  onClick={() => {
                    setFocused(node.num);
                    setFilter((cur) => (cur === node.num ? "all" : node.num));
                  }}
                >
                  {isOn ? (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="30"
                      fill={col}
                      fillOpacity="0.14"
                    />
                  ) : null}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isOn ? 23 : 19}
                    className="rm-node-bg"
                    stroke={col}
                    strokeWidth={isOn ? 2.4 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill={col}
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {node.num}
                  </text>
                  <rect
                    x={node.x - pillW / 2}
                    y={labelY - 10}
                    width={pillW}
                    height={14}
                    rx="4"
                    className="rm-node-bg"
                    stroke={isOn ? col : "none"}
                    strokeOpacity={isOn ? 0.5 : 0}
                    strokeWidth="1"
                  />
                  <text
                    x={node.x}
                    y={labelY}
                    textAnchor="middle"
                    className="rm-node-lbl"
                    fontSize="8.5"
                    fontFamily="monospace"
                    fontWeight={isOn ? "700" : "600"}
                  >
                    {p.shortLabel.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Interactive 4-Step Flywheel Cards */}
        <div className="rm-fw-cards">
          <div className="rm-fw-head">
            <span className="rm-fw-kicker">INTERACTIVE COMMERCIAL FLYWHEEL</span>
            <span className="rm-fw-hint">Hover to inspect · Click to filter timeline</span>
          </div>

          <div className="rm-fw-stack">
            {phases.map((p) => {
              const isOn = focused === p.num;
              const isFiltered = filter === p.num;
              return (
                <button
                  key={p.num}
                  type="button"
                  className={`rm-fw-btn rm-tone-${p.tone}`}
                  data-on={isOn}
                  data-filtered={isFiltered}
                  onMouseEnter={() => setFocused(p.num)}
                  onClick={() => {
                    setFocused(p.num);
                    setFilter((cur) => (cur === p.num ? "all" : p.num));
                  }}
                >
                  <div className="rm-fwb-top">
                    <span className="rm-fwb-num">{p.num}</span>
                    <strong>{p.shortLabel}</strong>
                    <span className={`rm-status rm-status-${p.tone}`}>
                      <i className="rm-lamp" aria-hidden />
                      {p.status}
                    </span>
                  </div>
                  <p>{p.flywheelCopy}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Phase Filter Bar */}
      <div className="rm-filter-bar" role="tablist" aria-label="Filter roadmap phases">
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className="rm-fbtn"
          data-on={filter === "all"}
          onClick={() => setFilter("all")}
        >
          All 4 Phases
        </button>
        {phases.map((p) => (
          <button
            key={p.num}
            type="button"
            role="tab"
            aria-selected={filter === p.num}
            className={`rm-fbtn rm-tone-${p.tone}`}
            data-on={filter === p.num}
            onClick={() => {
              setFocused(p.num);
              setFilter(p.num);
            }}
          >
            <span>Phase {p.num}</span>
            <em>{p.status}</em>
          </button>
        ))}
      </div>

      {/* Vertical Precision Phase 01–04 Timeline with Custom Visual Blueprints */}
      <section className="rm-timeline" aria-label="Phase 01 to 04 trajectory">
        {visiblePhases.map((phase) => (
          <article
            key={phase.num}
            className={`rm-phase rm-tone-${phase.tone}`}
            data-focused={focused === phase.num}
            onMouseEnter={() => setFocused(phase.num)}
          >
            <div className="rm-rail">
              <div className="rm-rail-head">
                <span className="rm-phase-num">PHASE {phase.num}</span>
                <span className={`rm-status rm-status-${phase.tone}`}>
                  <i className="rm-lamp" aria-hidden />
                  {phase.status}
                </span>
              </div>
              <h2 className="rm-phase-name">{phase.name}</h2>
              <p className="rm-phase-thesis">{phase.thesis}</p>

              <div className="rm-art-frame">
                <PhaseArtwork num={phase.num} />
              </div>
            </div>

            <div className="rm-stage-body">
              {phase.callout ? (
                <div className="rm-firewall-note">
                  <Shield size={14} strokeWidth={2.2} aria-hidden />
                  <p>{phase.callout}</p>
                </div>
              ) : null}

              <div className="rm-deliv-grid">
                {phase.items.map((item) => (
                  <div key={item.title} className="rm-deliv-card">
                    <h3 className="rm-deliv-title">{item.title}</h3>
                    <p className="rm-deliv-body">{item.body}</p>
                    <div className="rm-deliv-foot">
                      <span className="rm-deliv-metric">{item.metric}</span>
                      {item.href && item.cta ? (
                        <Link href={item.href} className="rm-deliv-link">
                          <span>{item.cta}</span>
                          <ArrowUpRight size={12} strokeWidth={2.2} />
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
