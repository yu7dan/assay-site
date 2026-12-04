"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { FACT_TESTS } from "@/lib/facts";

type PhaseId = "all" | "p1" | "p2" | "p3" | "p4";

export type RoadmapMetrics = {
  subnetCount: number;
  /** The newest whole-network pass, phrased by `lib/scan-coverage.ts`. */
  coverage: string;
  coverageDate: string;
  repoCount: number;
  noRepoCount: number;
  /** Logos in `lib/data/subnet-logos.json` — not the same fact as a repo count. */
  logoCount: number;
  seriesRows: number;
};

const FLYWHEEL_STAGES = [
  {
    id: "p1" as const,
    num: "01",
    badge: "LIVE",
    tone: "live",
    title: "Open Entry",
    desc: "Whole-network markets, native wallet staking & adversarial audits earn organic distribution.",
  },
  {
    id: "p2" as const,
    num: "02",
    badge: "ACTIVE",
    tone: "active",
    title: "Track Record",
    desc: "Multi-day Finney streams & public audits build an unforgeable longitudinal record.",
  },
  {
    id: "p3" as const,
    num: "03",
    badge: "NEXT",
    tone: "next",
    title: "Monetization",
    desc: "Never paywall public chain facts; monetize routing, Defect Bounties, CI badges & APIs.",
  },
  {
    id: "p4" as const,
    num: "04",
    badge: "HORIZON",
    tone: "horizon",
    title: "Risk & Capital",
    desc: "Separate firewalled entity launches Mechanism Risk Insurance & Weighted dTAO Basket.",
  },
];

export function RoadmapInteractive({ metrics }: { metrics: RoadmapMetrics }) {
  const [filter, setFilter] = useState<PhaseId>("all");

  const show = (p: Exclude<PhaseId, "all">) => filter === "all" || filter === p;

  return (
    <>
      {/* 1. Four-Stage Proof-Gated Flywheel */}
      <h2 className="doc-h2" id="flywheel">
        1. Four-Stage Proof-Gated Flywheel
      </h2>
      <div className="fw-flow">
        {FLYWHEEL_STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            className="fw-step-card"
            data-on={filter === st.id}
            onClick={() => setFilter((cur) => (cur === st.id ? "all" : st.id))}
          >
            <div className="fw-top-row">
              <span className="fw-n">{st.num}</span>
              <span className={`p-dot ${st.tone}`}>{st.badge}</span>
            </div>
            <strong>{st.title}</strong>
            <p>{st.desc}</p>
          </button>
        ))}
      </div>

      {/* 2. Phase 01–04 Deliverables */}
      <h2 className="doc-h2" id="phases">
        2. Phase 01–04 Deliverables
      </h2>
      <div className="rm-filters" role="tablist" aria-label="Filter roadmap phases">
        {[
          { id: "all" as const, label: "All Phases" },
          { id: "p1" as const, label: "Phase 01 · Live" },
          { id: "p2" as const, label: "Phase 02 · Active" },
          { id: "p3" as const, label: "Phase 03 · Next" },
          { id: "p4" as const, label: "Phase 04 · Horizon" },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            className="rm-fbtn"
            role="tab"
            aria-selected={filter === btn.id}
            data-on={filter === btn.id}
            onClick={() => setFilter(btn.id)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Phase 01 */}
      {show("p1") ? (
        <section className="rm-phase-block" aria-labelledby="ph-01">
          <div className="rm-ph-head">
            <h3 id="ph-01">Phase 01 — Ecosystem Entry &amp; Audit Core</h3>
            <span className="p-dot live">● LIVE</span>
          </div>
          <div className="rm-deliv-grid">
            <div className="rm-deliv">
              <strong>
                Whole-Network On-Chain Read — {metrics.coverage}
              </strong>
              <p>
                Direct Finney metagraph ingestion of payout, alpha price, paid
                breadth, Earning Gini*, validators, and {metrics.logoCount}{" "}
                official logos.
              </p>
              <div className="rm-deliv-foot">
                <span>
                  {metrics.coverageDate} pass · {metrics.subnetCount} in the
                  market board
                </span>
                <Link href="/subnets">Open Markets →</Link>
              </div>
            </div>

            <div className="rm-deliv">
              <strong>Live Markets &amp; Non-Custodial Wallet Staking</strong>
              <p>
                3-column discovery terminal with instant slide-over quick-stake
                &amp; Uniswap-grade detail pages signing native Finney
                extrinsics.
              </p>
              <div className="rm-deliv-foot">
                <span>Bittensor · Talisman · SubWallet</span>
                <Link href="/subnets/19">Stake SN19 →</Link>
              </div>
            </div>

            <div className="rm-deliv">
              <strong>7-Scenario Adversarial Suite &amp; CI Gate</strong>
              <p>
                Deterministic attacks gated by honest baseline, verified against
                17 mainnet subnets at 0.001 median TVD.
              </p>
              <div className="rm-deliv-foot">
                <span>{FACT_TESTS} tests · exit 0–4</span>
                <Link href="/tools/check">Open Studio →</Link>
              </div>
            </div>

            <div className="rm-deliv">
              <strong>On-Chain Identity &amp; No-Repo Flagging</strong>
              <p>
                Automated SubtensorModule.Identities checks surfacing verified
                GitHub repos, websites, and Discord while flagging No-Repo risk.
              </p>
              <div className="rm-deliv-foot">
                <span>
                  {metrics.repoCount} repos · {metrics.noRepoCount} flagged
                </span>
                <Link href="/subnets">Inspect Risk →</Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Phase 02 */}
      {show("p2") ? (
        <section className="rm-phase-block" aria-labelledby="ph-02">
          <div className="rm-ph-head">
            <h3 id="ph-02">Phase 02 — Real-Time Stream &amp; Verified Track Record</h3>
            <span className="p-dot active">● IN PROGRESS</span>
          </div>
          <div className="rm-deliv-grid">
            <div className="rm-deliv">
              <strong>Multi-Day Automated Capture &amp; Real 24h/7d Deltas</strong>
              <p>
                Scheduled Finney snapshots powering real historical curves for
                payout, paid-miner expansion, and slot-fill events.
              </p>
              <div className="rm-deliv-foot">
                <span>{metrics.seriesRows} observations recorded</span>
                <Link href="/subnets/supply">Read Supply Research →</Link>
              </div>
            </div>

            <div className="rm-deliv">
              <strong>Slot-Fill &amp; Structural Anomaly Alerts</strong>
              <p>
                Real-time Telegram and Webhook alerts when nearly-full subnets
                approach cap or Top-1 concentration spikes.
              </p>
              <div className="rm-deliv-foot">
                <span>Telegram · Webhook</span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Phase 03 */}
      {show("p3") ? (
        <section className="rm-phase-block" aria-labelledby="ph-03">
          <div className="rm-ph-head">
            <h3 id="ph-03">Phase 03 — Commercialization &amp; Ecosystem Monetization</h3>
            <span className="p-dot next">● NEXT</span>
          </div>
          <div className="rm-deliv-grid">
            <div className="rm-deliv">
              <strong>Non-Custodial Entry Routing &amp; Defect Bounties</strong>
              <p>
                Keep public data free; monetize high-intent onboarding via
                execution routing and pay-for-reproducible-defect security
                bounties.
              </p>
              <div className="rm-deliv-foot">
                <span>Zero paywalled chain facts</span>
              </div>
            </div>

            <div className="rm-deliv">
              <strong>Deep Subnet Audits, CI Badges &amp; Data API</strong>
              <p>
                Dedicated validator harnesses, PR-enforced certification badges,
                and low-latency structured JSON/Agent Skills feeds.
              </p>
              <div className="rm-deliv-foot">
                <span>REST · Stream · Agent Skills</span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Phase 04 */}
      {show("p4") ? (
        <section className="rm-phase-block" aria-labelledby="ph-04">
          <div className="rm-ph-head">
            <h3 id="ph-04">Phase 04 — Independent Risk &amp; Capital Arm</h3>
            <span className="p-dot horizon">● HORIZON</span>
          </div>

          <div className="doc-callout">
            <ShieldAlert size={18} strokeWidth={2} aria-hidden />
            <div>
              <strong>Hard Audit–Capital Firewall:</strong> Phase 04 products
              are gated on multi-month Phase 02–03 proof and operate under a
              legally &amp; operationally independent entity — strictly isolated
              from as2ay&apos;s open audit verdicts.
            </div>
          </div>

          <div className="rm-deliv-grid">
            <div className="rm-deliv">
              <strong>Mechanism Risk Insurance</strong>
              <p>
                Parametric coverage protecting stakers &amp; LPs against
                documented incentive collapse or sudden single-UID capture.
              </p>
              <div className="rm-deliv-foot">
                <span>Independent entity · parametric</span>
              </div>
            </div>

            <div className="rm-deliv">
              <strong>Structurally-Weighted dTAO Basket</strong>
              <p>
                Rules-based subnet basket weighted by verified paid-miner
                breadth, Earning Gini*, code transparency, and audit standing.
              </p>
              <div className="rm-deliv-foot">
                <span>Supply-weighted · rules-based</span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 3. Operating Principles */}
      <h2 className="doc-h2" id="principles">
        3. Operating Principles
      </h2>
      <div className="prin-3">
        <div>
          <strong>01 · Non-Custodial</strong>
          <p>
            as2ay never holds TAO or private keys. Wallet staking signs native
            Finney extrinsics inside your browser extension.
          </p>
        </div>
        <div>
          <strong>02 · Chain-Verifiable</strong>
          <p>
            Every figure traces to an observed Finney block or deterministic
            test run — zero yield forecasts or synthetic scores.
          </p>
        </div>
        <div>
          <strong>03 · Audit–Capital Firewall</strong>
          <p>
            Open telemetry and mechanism verdicts stay neutral and free forever,
            isolated from any future capital arm.
          </p>
        </div>
      </div>
    </>
  );
}
