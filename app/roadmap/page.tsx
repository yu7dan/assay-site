import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Shield, ShieldCheck } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band } from "@/components/band";
import health from "@/lib/data/health-2026-12-02.json";
import {
  RoadmapInteractive,
  type RoadmapPhase,
} from "./roadmap-interactive";

export const metadata: Metadata = {
  title: "Roadmap — Commercial flywheel & Phase 01–04 trajectory",
  description:
    "How as2ay progresses from open 130-subnet discovery and adversarial audits to real-time track records, ecosystem monetization, and an independent risk & capital arm.",
};

export const dynamic = "force-static";

type MiniRow = {
  github_repo?: string;
  subnet_url?: string;
  discord?: string;
  enterable?: boolean;
};

const SUBNETS = (health.subnets as MiniRow[]) ?? [];
const TOTAL_SUBNETS = SUBNETS.length;
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const REPO_CNT = SUBNETS.filter((s) =>
  Boolean((s.github_repo ?? "").trim()),
).length;
const SITE_CNT = SUBNETS.filter((s) =>
  Boolean((s.subnet_url ?? "").trim()),
).length;
const DISC_CNT = SUBNETS.filter((s) =>
  Boolean((s.discord ?? "").trim()),
).length;
const ENTERABLE_CNT = SUBNETS.filter((s) => s.enterable).length;

const PHASES: RoadmapPhase[] = [
  {
    num: "01",
    shortLabel: "Open Entry",
    name: "Ecosystem Entry & Audit Core",
    status: "LIVE",
    tone: "live",
    flywheelCopy:
      "Open 130-subnet discovery, native browser wallet staking, and adversarial auditing earn organic distribution across miners, validators, and subnet teams.",
    hubMetric: `${TOTAL_SUBNETS} SN · ${TOTAL_TAO.toFixed(1)} τ/ep`,
    thesis:
      "Establish the open, verifiable default terminal for Bittensor subnet discovery, non-custodial staking, and pre-emission incentive testing.",
    items: [
      {
        title: `${TOTAL_SUBNETS}/${TOTAL_SUBNETS} Full-Network On-Chain Read`,
        body: "Direct Finney metagraph ingestion of miner-half TAO payout, alpha price, paid-miner breadth, Earning Gini*, validators, and slot occupancy — zero unread subnets.",
        metric: `${TOTAL_TAO.toFixed(2)} τ/ep · 0 unread`,
        href: "/subnets/supply",
        cta: "Supply charts",
      },
      {
        title: "Live Subnet Market & Native Wallet Staking",
        body: "Modular discovery across New Launches, Open Slots, and Active Market, paired with per-subnet dynamic data pages and direct Substrate wallet signing (Bittensor Wallet, Talisman, SubWallet, Polkadot.js).",
        metric: `${ENTERABLE_CNT} open · non-custodial`,
        href: "/subnets",
        cta: "Open Market",
      },
      {
        title: "On-Chain Code & Identity Transparency",
        body: "Automated SubtensorModule.Identities verification surfacing official repositories, websites, and Discord channels while flagging every No-Repo subnet before capital enters.",
        metric: `${REPO_CNT} repos · ${SITE_CNT} sites · ${DISC_CNT} Discord`,
        href: "/subnets",
        cta: "Inspect No-Repo",
      },
      {
        title: "7-Scenario Adversarial Suite & CI Gate",
        body: "Scripted attacks (weight copying, collusion, Sybil, replay, noise flood, lazy miner) gated by an honest baseline and verified against 17 mainnet subnets.",
        metric: "median TVD 0.001 · exit 0–4",
        href: "/tools/check",
        cta: "Open workbench",
      },
    ],
  },
  {
    num: "02",
    shortLabel: "Track Record",
    name: "Real-Time Stream & Verified Track Record",
    status: "IN PROGRESS",
    tone: "active",
    flywheelCopy:
      "Continuous multi-day chain reads, live structural alerts, and public mechanism audits accumulate an unforgeable longitudinal record.",
    hubMetric: "182 reads · live diffs",
    thesis:
      "Turn single-epoch reads into a continuous, cryptographically cited record of subnet health shifts and pre-emission defects caught.",
    items: [
      {
        title: "Multi-Day Automated Capture & 24h / 7d Deltas",
        body: "Scheduled Finney snapshots feeding real 24h and 7d delta curves for miner TAO payout, paid-miner expansion, and disappearing open slots — zero synthetic estimates.",
        metric: "Day-2+ live diff stream",
      },
      {
        title: "Slot-Fill & Structural Anomaly Alerts",
        body: "Real-time Telegram and Webhook alerts when nearly-full subnets approach registration cap, Top-1 share spikes, or a competitive subnet collapses into concentration.",
        metric: "Telegram · Webhook",
      },
      {
        title: "Expanded Real-Subnet Mechanism Audit Library",
        body: "Scaling source-level audits beyond the initial five Bittensor mechanisms into a public, reproducible benchmark of validator reward resilience.",
        metric: "5 live rules → ecosystem index",
        href: "/tools/check",
        cta: "View 5 rules",
      },
      {
        title: "Unforgeable Public Track Record",
        body: "Append-only, SHA-256 cited longitudinal archive of every supply reversal and pre-emission vulnerability caught — the empirical foundation for Phase 03–04.",
        metric: "SHA-256 verifiable archive",
        href: "/reports",
        cta: "Read reports",
      },
    ],
  },
  {
    num: "03",
    shortLabel: "Monetization",
    name: "Commercialization & Ecosystem Monetization",
    status: "NEXT",
    tone: "next",
    flywheelCopy:
      "Keep public chain data open; monetize high-intent ecosystem flows via non-custodial routing, Defect Bounties, deep CI certifications, and structured APIs.",
    hubMetric: "Routing · Bounties · API",
    thesis:
      "Never paywall public chain facts. Monetize open ecosystem distribution through execution routing, security bounties, certifications, and machine-readable data feeds.",
    items: [
      {
        title: "Non-Custodial Entry Routing & Partnerships",
        body: "Keep core subnet discovery 100% open while monetizing high-intent miner and staker onboarding through non-custodial wallet, RPC, and protocol partner routing.",
        metric: "Open data · partner routing",
      },
      {
        title: "Defect Bounty Marketplace",
        body: "Two-sided mechanism security venue connecting Bittensor subnet teams with incentive researchers to uncover and patch emission-farming exploits before mainnet release.",
        metric: "Pay-for-reproducible-defect",
      },
      {
        title: "Deep Subnet Audits & Continuous CI Certification",
        body: "Dedicated mechanism reviews, custom validator harnesses, and ongoing PR-enforced certification badges for flagship Bittensor subnets raising dTAO liquidity.",
        metric: "PR-gated CI badge",
        href: "/tools/ci",
        cta: "CI builder",
      },
      {
        title: "Structured Data API & Agent Skills",
        body: "Low-latency JSON/stream endpoints and Agent Skills exposing 130-subnet supply breadth, Earning Gini*, identity integrity, and alert webhooks for automated allocators.",
        metric: "REST · Stream · Agent Skills",
      },
    ],
  },
  {
    num: "04",
    shortLabel: "Risk & Capital",
    name: "Risk & Capital Layer — Independent Arm",
    status: "HORIZON",
    tone: "horizon",
    flywheelCopy:
      "Strict audit–capital firewall: an independent entity converts multi-month proof into Mechanism Risk Insurance and a Structurally-Weighted dTAO Basket.",
    hubMetric: "Firewalled Entity",
    thesis:
      "Convert multi-month empirical edge into institutional risk-transfer and allocation products without ever compromising as2ay's audit neutrality.",
    callout:
      "Hard Audit–Capital Firewall: Phase 04 products are gated on multi-month Phase 02–03 on-chain proof and operate under a legally & operationally independent brand/entity — strictly isolated from as2ay's open audit verdicts.",
    items: [
      {
        title: "Mechanism Risk Insurance",
        body: "Parametric risk coverage protecting stakers and liquidity providers against documented incentive-mechanism collapse, emission capture, or sudden single-UID takeover — underwritten by empirical audit telemetry.",
        metric: "Independent entity · parametric",
      },
      {
        title: "Structurally-Weighted dTAO Basket",
        body: "Rules-based Bittensor subnet basket weighting exposure by verified paid-miner breadth, Earning Gini*, on-chain code transparency, and mechanism audit standing rather than raw market hype.",
        metric: "Rules-based · supply-weighted",
      },
    ],
  },
];

const PRINCIPLES = [
  {
    num: "01",
    icon: Lock,
    title: "Non-Custodial",
    body: "as2ay never holds user TAO or private keys. Direct browser staking signs native Finney extrinsics inside your own Substrate wallet extension, with local btcli commands always available.",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Chain-Verifiable",
    body: "Every number traces to a Finney block or a deterministic test run. Zero yield forecasts, zero synthetic 24h deltas, and zero opaque 0–100 hype scores.",
  },
  {
    num: "03",
    icon: Shield,
    title: "Audit–Capital Firewall",
    body: "Open telemetry and mechanism verdicts stay neutral and free to verify forever. Any future insurance or capital arm runs under a separate entity with strict governance isolation.",
  },
];

export default function RoadmapPage() {
  return (
    <>
      <SiteNav current="/roadmap" />
      <main className="rm-main">
        <Band gap={5} measure={1200}>
          <header className="rm-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">Roadmap</span>
            </nav>
            <p className="wb-kicker">
              commercial flywheel · proof-gated phases · zero paywalled chain facts
            </p>
            <h1 className="rm-title">
              From open subnet discovery to mechanism risk infrastructure.
            </h1>
            <p className="rm-sub">
              Each phase unlocks only after the preceding layer earns verifiable
              on-chain proof — starting with 130/130 live subnet discovery,
              native wallet staking, and adversarial auditing today, scaling
              into ecosystem monetization, and culminating in a firewalled risk
              and capital layer.
            </p>
          </header>

          <RoadmapInteractive phases={PHASES} />

          {/* Bottom Compact 3-Column Operating Principles */}
          <section className="rm-principles" aria-label="Operating principles">
            <div className="rm-prin-head">
              <span className="rm-fw-kicker">OPERATING PRINCIPLES</span>
              <p>Hard invariants enforced across every phase of as2ay.</p>
            </div>

            <div className="rm-prin-grid">
              {PRINCIPLES.map((p) => {
                const Icon = p.icon;
                return (
                  <div key={p.num} className="rm-prin-card">
                    <div className="rm-prin-top">
                      <span className="rm-prin-ic">
                        <Icon size={14} strokeWidth={2.1} aria-hidden />
                      </span>
                      <span className="rm-prin-num">{p.num}</span>
                      <h3>{p.title}</h3>
                    </div>
                    <p>{p.body}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
