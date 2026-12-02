import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, ShieldOff } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band } from "@/components/band";
import { FACT_TESTS, FACT_VERSION } from "@/lib/facts";

export const metadata: Metadata = {
  title: "Roadmap — Shipped proof, active tests, and hard boundaries",
  description:
    "What is shipped with verifiable proof, what is actively being verified, and what as2ay deliberately refuses to build.",
};

export const dynamic = "force-static";

type ShippedItem = {
  title: string;
  body: string;
  proof: string;
  href: string;
  cta: string;
};

const SHIPPED: ShippedItem[] = [
  {
    title: "7-adversary incentive test harness",
    body: "Scripted attacks covering lazy miners, weight copying, collusion rings, Sybil farms, stale replays, and noise floods — gated by an honest baseline so vacuous rules cannot pass.",
    proof: `v${FACT_VERSION} · ${FACT_TESTS} passing tests (Py 3.10–3.13)`,
    href: "/tools/check",
    cta: "Open workbench",
  },
  {
    title: "130 / 130 full chain scan & GMGN Subnet Trenches",
    body: "Every active Bittensor subnet read with zero unread rows: miner-half TAO payout, alpha price, paid-miner breadth, slot fill, burn cost, and non-custodial btcli entry.",
    proof: "200.65 TAO/epoch · 7 enterable · 5,304 free slots",
    href: "/subnets",
    cta: "Open Trenches",
  },
  {
    title: "On-chain code transparency audit",
    body: "Directly queries SubtensorModule.Identities across all 130 subnets to expose official repos and flag every subnet that withholds its code on-chain.",
    proof: "119/130 repos · 118 sites · 11 No-Repo flagged",
    href: "/subnets",
    cta: "Inspect No-Repo pool",
  },
  {
    title: "Five real subnet rules reproduced from source",
    body: "Official v11 template, Ranked Harmonic, SN22 DEsearch, SN34 BitMind, and SN44 Score Vision — plus SN22's first direct third-party module tunnel.",
    proof: "SN44 stale_replay 6.04× · SN34 sybil 0.545",
    href: "/tools/check",
    cta: "Inspect all 5 rules",
  },
  {
    title: "Reward model checked against mainnet + btauth/1",
    body: "Weights-to-rewards simulation verified directly against mainnet incentive distributions, alongside byte-for-byte ed25519/sr25519 golden vector conformance.",
    proof: "17 mainnet subnets · median TVD 0.001",
    href: "/docs/fidelity",
    cta: "Read fidelity proof",
  },
  {
    title: "SHA-256 cited history series & reversal detection",
    body: "Append-only JSONL observations with deterministic CSV export hashes and automatic detection of mid-window direction reversals.",
    proof: "182 reads · SN2 & SN28 reversals documented",
    href: "/subnets/supply",
    cta: "View reversal charts",
  },
];

const IN_PROGRESS = [
  {
    title: "24h payout, paid-miner & slot delta columns (D+1)",
    body: "Comparing consecutive daily fetch_yield.py snapshots to show real 24h changes in TAO payout, alpha price, paid UIDs, and disappearing open slots.",
    test: "Waiting on Day-2 (2026-12-03) on-chain snapshot — zero synthetic deltas.",
  },
  {
    title: "Automated multi-day history recording cadence",
    body: "Running scheduled twice-daily metagraph reads across the full network to expand historical trend depth beyond the initial 32-subnet series.",
    test: "≥ 7 consecutive days of gap-tolerant observations with zero empty block-1 reads.",
  },
  {
    title: "Third-party validator tunnel templates",
    body: "Expanding the sn22_tunnel.py pattern so subnet teams with external validator dependencies can plug assay into their existing pytest suite in under 20 lines.",
    test: "At least 3 distinct third-party repos running live module tests cleanly in CI.",
  },
];

const DEFERRED = [
  {
    title: "Custody of user TAO or wallets",
    tag: "NEVER",
    why: "A terminal that holds user funds becomes a regulated custodian with catastrophic failure modes. Entry stays 100% non-custodial via copyable native btcli commands.",
  },
  {
    title: "Yield forecasts or opaque 0–100 hype scores",
    tag: "NEVER",
    why: "Predicting future APY or selling composite grades invites gaming. Every number on as2ay traces to an observed Finney block or a deterministic test run.",
  },
  {
    title: "Paywalling subnet data or basic entry discovery",
    tag: "DEFERRED",
    why: "Market infrastructure needs open adoption first. Any commercial layer belongs at deep custom mechanism audits for subnet teams, not gating public chain facts.",
  },
];

export default function RoadmapPage() {
  return (
    <>
      <SiteNav current="/roadmap" />
      <main>
        <Band gap={5} measure={1240}>
          <header className="wb-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">Roadmap</span>
            </nav>
            <div className="wb-head-row">
              <div>
                <p className="wb-kicker">
                  status tracks · proof-gated progression · no fake dates
                </p>
                <h1 className="wb-title">
                  What is shipped, what is active, and what we refuse to build.
                </h1>
                <p className="wb-sub">
                  Every shipped item links directly to a verifiable page or
                  number. Every active item states the concrete test that moves
                  it to shipped.
                </p>
              </div>
            </div>
          </header>

          {/* 3-Track Status Board */}
          <div className="rm-tracks">
            {/* Track 1: Shipped */}
            <section className="rm-track rm-track-shipped">
              <header className="rm-track-head">
                <CheckCircle2 size={16} className="ic-green" />
                <h2>Shipped</h2>
                <span className="tr-col-count">{SHIPPED.length}</span>
              </header>
              <div className="rm-cards">
                {SHIPPED.map((item) => (
                  <article key={item.title} className="rm-card">
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                    <div className="rm-proof-row">
                      <span className="rm-proof">{item.proof}</span>
                      <Link href={item.href} className="rm-link">
                        <span>{item.cta}</span>
                        <ArrowUpRight size={12} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Track 2: In Progress */}
            <section className="rm-track rm-track-active">
              <header className="rm-track-head">
                <Clock size={16} className="ic-amber" />
                <h2>In Progress</h2>
                <span className="tr-col-count">{IN_PROGRESS.length}</span>
              </header>
              <div className="rm-cards">
                {IN_PROGRESS.map((item) => (
                  <article key={item.title} className="rm-card">
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                    <div className="rm-gate">
                      <span>DONE WHEN</span>
                      <p>{item.test}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Track 3: Deliberately Not Built / Never */}
            <section className="rm-track rm-track-never">
              <header className="rm-track-head">
                <ShieldOff size={16} className="ic-red" />
                <h2>Deferred / Never</h2>
                <span className="tr-col-count">{DEFERRED.length}</span>
              </header>
              <div className="rm-cards">
                {DEFERRED.map((item) => (
                  <article key={item.title} className="rm-card rm-card-muted">
                    <div className="rm-card-top">
                      <h3>{item.title}</h3>
                      <span
                        className={`wb-tag ${
                          item.tag === "NEVER" ? "wb-tag-red" : "wb-tag-amber"
                        }`}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <p>{item.why}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
