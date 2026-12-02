import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band } from "@/components/band";
import health from "@/lib/data/health-2026-12-02.json";

export const metadata: Metadata = {
  title: "Roadmap — Commercial flywheel & Phase 01–04 trajectory",
  description:
    "How as2ay progresses from open 130-subnet entry and adversarial audits to real-time track records, ecosystem monetization, and an independent risk & capital arm.",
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
const REPO_CNT = SUBNETS.filter((s) => Boolean((s.github_repo ?? "").trim())).length;
const SITE_CNT = SUBNETS.filter((s) => Boolean((s.subnet_url ?? "").trim())).length;
const DISC_CNT = SUBNETS.filter((s) => Boolean((s.discord ?? "").trim())).length;
const ENTERABLE_CNT = SUBNETS.filter((s) => s.enterable).length;

const FLYWHEEL = [
  {
    step: "01",
    label: "Open Entry",
    tone: "live" as const,
    copy: "Free 130-subnet trenches, supply structure & adversarial CLI earn default distribution across miners, validators, and subnet builders.",
  },
  {
    step: "02",
    label: "Verified Track Record",
    tone: "active" as const,
    copy: "Continuous multi-day chain reads, live alerts, and public mechanism audits accumulate an unforgeable empirical record.",
  },
  {
    step: "03",
    label: "Monetization",
    tone: "next" as const,
    copy: "Monetize open ecosystem flows — non-custodial routing, Defect Bounties, deep CI certifications, and structured Data APIs.",
  },
  {
    step: "04",
    label: "Independent Risk / Capital Arm",
    tone: "horizon" as const,
    copy: "Strict audit–capital firewall: separate entity launching Mechanism Risk Insurance & Structurally-Weighted dTAO Basket.",
  },
];

type Deliverable = {
  title: string;
  body: string;
  metric: string;
  href?: string;
  cta?: string;
};

type Phase = {
  num: string;
  name: string;
  status: "LIVE" | "IN PROGRESS" | "NEXT" | "HORIZON";
  tone: "live" | "active" | "next" | "horizon";
  thesis: string;
  callout?: string;
  items: Deliverable[];
};

const PHASES: Phase[] = [
  {
    num: "01",
    name: "Ecosystem Entry & Audit Core",
    status: "LIVE",
    tone: "live",
    thesis:
      "Establish the open, verifiable default terminal for Bittensor subnet discovery and pre-emission incentive testing.",
    items: [
      {
        title: `${TOTAL_SUBNETS}/${TOTAL_SUBNETS} Full-Network On-Chain Read`,
        body: "Direct Finney metagraph ingestion of miner-half TAO payout, alpha price, paid-miner breadth, Earning Gini*, validators, and slot occupancy — zero unread subnets.",
        metric: `${TOTAL_TAO.toFixed(2)} τ/ep · 0 unread`,
        href: "/subnets/supply",
        cta: "Supply charts",
      },
      {
        title: "GMGN-Style Non-Custodial Trenches",
        body: "High-density three-column live market (New · Almost Full · Migrated), isolated Held/Void risk pool, and one-click copyable native btcli entry commands.",
        metric: `${ENTERABLE_CNT} enterable · non-custodial`,
        href: "/subnets",
        cta: "Open Trenches",
      },
      {
        title: "On-Chain Code & Identity Transparency",
        body: "Automated SubtensorModule.Identities verification surfacing official repositories, websites, and Discord links while flagging every No-Repo subnet.",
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
    name: "Real-Time Stream & Verified Track Record",
    status: "IN PROGRESS",
    tone: "active",
    thesis:
      "Turn single-epoch reads into a continuous, cryptographically cited record of subnet health shifts and caught defects.",
    items: [
      {
        title: "Multi-Day Automated Capture & 24h / 7d Deltas",
        body: "Scheduled Finney snapshots powering real 24h and 7d delta columns for miner TAO payout, paid-miner breadth, and disappearing open slots — zero synthetic estimates.",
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
        body: "Append-only, SHA-256 cited longitudinal archive of every supply reversal and pre-emission vulnerability caught in the wild — the prerequisite for Phase 03–04.",
        metric: "SHA-256 verifiable archive",
        href: "/reports",
        cta: "Read reports",
      },
    ],
  },
  {
    num: "03",
    name: "Commercialization & Ecosystem Monetization",
    status: "NEXT",
    tone: "next",
    thesis:
      "Never paywall public chain facts. Monetize open ecosystem distribution through execution routing, bounties, certifications, and machine-readable APIs.",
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
    name: "Risk & Capital Layer — Independent Arm",
    status: "HORIZON",
    tone: "horizon",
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
    body: "as2ay never holds user TAO or private keys. Every action in the terminal generates native, inspectable btcli commands executed directly in your own local wallet.",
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
          {/* Header */}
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
              From open subnet entry to mechanism risk infrastructure.
            </h1>
            <p className="rm-sub">
              Each phase unlocks only after the preceding layer earns verifiable
              on-chain proof — starting with 130/130 live trenches and
              adversarial auditing today, scaling into open-ecosystem
              monetization, and culminating in a firewalled risk and capital
              layer.
            </p>
          </header>

          {/* Top Commercial Flywheel */}
          <section className="rm-flywheel" aria-label="Commercial flywheel">
            <div className="rm-fw-bar">
              <span className="rm-fw-kicker">COMMERCIAL FLYWHEEL</span>
              <span className="rm-fw-loop">
                Open distribution compounds verified proof → monetizes ecosystem
                flows → underwrites independent risk products
              </span>
            </div>

            <div className="rm-fw-grid">
              {FLYWHEEL.map((node, idx) => (
                <div
                  key={node.step}
                  className={`rm-fw-card rm-tone-${node.tone}`}
                >
                  <div className="rm-fw-top">
                    <span className="rm-fw-num">{node.step}</span>
                    {idx < FLYWHEEL.length - 1 ? (
                      <ArrowRight
                        size={13}
                        className="rm-fw-arrow"
                        aria-hidden
                      />
                    ) : (
                      <span className="rm-fw-tag">FIREWALLED</span>
                    )}
                  </div>
                  <h2 className="rm-fw-title">{node.label}</h2>
                  <p className="rm-fw-copy">{node.copy}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Vertical Precision Phase 01–04 Timeline */}
          <section className="rm-timeline" aria-label="Phase 01 to 04 roadmap">
            {PHASES.map((phase) => (
              <article
                key={phase.num}
                className={`rm-phase rm-tone-${phase.tone}`}
              >
                {/* Left fixed rail: Phase number, status lamp, spine, thesis */}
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
                </div>

                {/* Right equal-height structured deliverable grid */}
                <div className="rm-stage-body">
                  {phase.callout ? (
                    <div className="rm-firewall-note">
                      <Shield size={14} strokeWidth={2.2} aria-hidden />
                      <p>{phase.callout}</p>
                    </div>
                  ) : null}

                  <div
                    className="rm-deliv-grid"
                    data-cols={phase.items.length === 2 ? "2" : "2"}
                  >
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
