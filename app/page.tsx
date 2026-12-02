import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Terminal } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { HeroBackground } from "@/components/hero-background";
import {
  As2ayStudio,
  HeroCliBar,
  LiveTapePill,
  TerminalFaq,
  type StudioSubnet,
  type StudioSummary,
} from "@/components/home-interactive";
import { FACT_COMMANDS, FACT_TESTS, FACT_VERSION } from "@/lib/facts";
import health from "@/lib/data/health-2026-12-02.json";

export const metadata: Metadata = {
  title: "as2ay — Bittensor subnet market & incentive mechanism auditor",
};

type RawSub = {
  netuid: number;
  name: string;
  stage: string;
  paid_miners: number | null;
  registered: number | null;
  max_slots: number | null;
  free_slots: number | null;
  miner_tao: number | null;
  alpha_price: number | null;
  top1_share: number | null;
  earning_gini: number | null;
  enterable: boolean;
  github_repo?: string;
  discord?: string;
};

function toStudioSubnet(s: RawSub): StudioSubnet {
  return {
    netuid: s.netuid,
    name: s.name,
    stage: s.stage,
    miner_tao: s.miner_tao ?? 0,
    alpha_price: s.alpha_price,
    paid_miners: s.paid_miners ?? 0,
    registered: s.registered ?? 0,
    max_slots: s.max_slots ?? 0,
    free_slots: s.free_slots ?? 0,
    top1_share: s.top1_share,
    earning_gini: s.earning_gini,
    has_repo: Boolean((s.github_repo ?? "").trim()),
    enterable: Boolean(s.enterable),
  };
}

const RAW = (health.subnets as RawSub[]) ?? [];
const TOTAL_SUBNETS = RAW.length;
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const AS_OF = (health.as_of_scan as string) ?? "2026-12-02";

const ZERO_PAID = RAW.filter((s) => (s.paid_miners ?? 0) === 0).length;
const WIDE = RAW.filter((s) => (s.paid_miners ?? 0) >= 20);
const NARROW = RAW.filter(
  (s) => (s.paid_miners ?? 0) >= 6 && (s.paid_miners ?? 0) <= 19,
);
const HELD = RAW.filter((s) => (s.paid_miners ?? 0) <= 5);

const DENOM = TOTAL_TAO > 0 ? TOTAL_TAO : 1;
const WIDE_PCT =
  (WIDE.reduce((a, s) => a + (s.miner_tao ?? 0), 0) / DENOM) * 100;
const NARROW_PCT =
  (NARROW.reduce((a, s) => a + (s.miner_tao ?? 0), 0) / DENOM) * 100;
const HELD_PCT =
  (HELD.reduce((a, s) => a + (s.miner_tao ?? 0), 0) / DENOM) * 100;

const ENTERABLE = RAW.filter((s) => s.enterable);
const FREE_OPEN_SLOTS = ENTERABLE.reduce(
  (a, s) => a + (s.free_slots ?? 0),
  0,
);
const PUBLISHED_REPOS = RAW.filter((s) =>
  Boolean((s.github_repo ?? "").trim()),
).length;
const PUBLISHED_DISCORD = RAW.filter((s) =>
  Boolean((s.discord ?? "").trim()),
).length;

const SUMMARY: StudioSummary = {
  asOf: AS_OF,
  totalSubnets: TOTAL_SUBNETS,
  totalTao: TOTAL_TAO,
  enterableCount: ENTERABLE.length,
  freeOpenSlots: FREE_OPEN_SLOTS,
  zeroPaid: ZERO_PAID,
  wideCount: WIDE.length,
  widePct: WIDE_PCT,
  narrowCount: NARROW.length,
  narrowPct: NARROW_PCT,
  heldCount: HELD.length,
  heldPct: HELD_PCT,
  publishedRepos: PUBLISHED_REPOS,
  publishedDiscord: PUBLISHED_DISCORD,
};

// Top 6 payout subnets across the whole network — mixes competitive markets & concentrated subnets
const REALITY_SUBNETS: StudioSubnet[] = [...RAW]
  .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0))
  .slice(0, 6)
  .map(toStudioSubnet);

const NEARLY_FULL = RAW.find((s) => s.stage === "nearly-full") ?? ENTERABLE[0];
const TOP_ACTIVE = [...RAW]
  .filter((s) => s.stage === "listed")
  .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0))
  .slice(0, 3);

const FEATURED_SUBNETS: StudioSubnet[] = [
  ...(NEARLY_FULL ? [NEARLY_FULL] : []),
  ...TOP_ACTIVE,
].map(toStudioSubnet);

const FAQ_ITEMS = [
  {
    q: "Version, test coverage, and runtime footprint",
    a: `assay-bittensor ${FACT_VERSION} on PyPI, ${FACT_TESTS} tests passing on Python 3.10–3.13, ${FACT_COMMANDS} CLI commands, zero third-party runtime dependencies, MIT licensed.`,
  },
  {
    q: "How accurately does the simulation match Finney?",
    a: "Across 17 mainnet subnets our weights-into-rewards model matches Finney on-chain incentive with a median TVD of 0.001, and btauth/1 conformance vectors match byte for byte.",
  },
  {
    q: "How does direct browser wallet staking stay non-custodial?",
    a: "Connecting Bittensor Wallet, Talisman, SubWallet, or Polkadot.js signs native SubtensorModule.addStake / removeStake extrinsics directly in your browser extension against Finney RPC. as2ay never touches private keys or holds user funds.",
  },
  {
    q: "What an on-chain scan reading will never claim",
    a: "Incentive is a per-epoch snapshot. Zero paid miners means no miner reward that epoch — never proof of capture or permanent failure. as2ay reports verified chain structure and never publishes yield forecasts.",
  },
];

export default function Home() {
  return (
    <>
      <SiteNav current="/" />
      <main className="hm-main">
        {/* ── Beat 1: Kinetic WebGL Dither Hero ──────────────────────────── */}
        <section className="hm-hero">
          <HeroBackground />
          <div className="hm-hero-vignette" aria-hidden="true" />

          <div className="hm-wrap hm-hero-in">
            <Link href="/subnets" className="hm-live-strip">
              <span className="hm-live-dot" aria-hidden />
              <span>Finney {AS_OF}</span>
              <span className="hm-dot-sep" aria-hidden>·</span>
              <b>
                {TOTAL_SUBNETS}/{TOTAL_SUBNETS} subnets
              </b>
              <span className="hm-dot-sep" aria-hidden>·</span>
              <b>{TOTAL_TAO.toFixed(2)} τ/ep</b>
              <span className="hm-dot-sep" aria-hidden>·</span>
              <span className="hm-live-green">
                {ENTERABLE.length} open slots
              </span>
            </Link>

            <h1 className="hm-h1">
              Audit the incentive mechanism{" "}
              <span className="hm-accent">before emission leaves.</span>
            </h1>

            <p className="hm-sub">
              Live Bittensor subnet discovery, direct non-custodial wallet
              staking across all {TOTAL_SUBNETS} subnets, and seven scripted
              adversaries to stress-test reward rules before mainnet.
            </p>

            <div className="hm-cta-row">
              <Link href="/subnets" className="hm-btn-pri">
                <Layers size={14} strokeWidth={2.3} aria-hidden />
                <span>Explore Subnet Market</span>
                <span className="hm-btn-pill">{TOTAL_SUBNETS} SN</span>
                <ArrowRight size={14} strokeWidth={2.4} aria-hidden />
              </Link>

              <Link href="/tools/check" className="hm-btn-sec">
                <ShieldCheck size={14} strokeWidth={2.1} aria-hidden />
                <span>Audit a Mechanism</span>
              </Link>
            </div>

            {/* Live Clickable Finney Subnet Tape -> direct to /subnets/[netuid] */}
            <div className="hm-tape" aria-label="Featured live subnets">
              <span className="hm-tape-label">LIVE SUBNETS</span>
              <div className="hm-tape-items">
                {FEATURED_SUBNETS.map((sn) => (
                  <LiveTapePill key={sn.netuid} sn={sn} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Beat 2: Unified Interactive Product Studio ─────────────────── */}
        <section className="hm-sec hm-sec-studio">
          <div className="hm-wrap">
            <div className="hm-sec-head">
              <div>
                <span className="hm-eyebrow">INTERACTIVE WORKBENCH</span>
                <h2 className="hm-h2">
                  Play with the mechanism, peel back the chain, stake direct.
                </h2>
              </div>
              <p className="hm-sec-note">
                Toggle defenses live, switch between raw emission and real
                supply breadth, or preview a direct dTAO stake — all backed by{" "}
                <code>{AS_OF}</code> Finney data.
              </p>
            </div>

            <As2ayStudio
              summary={SUMMARY}
              realitySubnets={REALITY_SUBNETS}
              featuredSubnets={FEATURED_SUBNETS}
            />
          </div>
        </section>

        {/* ── Beat 3: Proof Strip + Compact Verifiability FAQ ────────────── */}
        <section className="hm-sec">
          <div className="hm-wrap">
            <div className="hm-proof-strip">
              <div className="hm-proof-cell">
                <strong className="accent">0.001 TVD</strong>
                <span>median reward-model fidelity across 17 mainnet subnets</span>
              </div>
              <div className="hm-proof-cell">
                <strong>
                  {TOTAL_SUBNETS} / {TOTAL_SUBNETS}
                </strong>
                <span>
                  Finney subnets indexed ({PUBLISHED_REPOS} repos ·{" "}
                  {PUBLISHED_DISCORD} Discord)
                </span>
              </div>
              <div className="hm-proof-cell">
                <strong>{FACT_TESTS} tests</strong>
                <span>
                  7 scripted adversaries · {FACT_COMMANDS} CLI commands · 0
                  runtime deps
                </span>
              </div>
              <div className="hm-proof-cell">
                <strong className="green">0 custody</strong>
                <span>
                  native browser wallet signing &amp; reproducible local CLI
                </span>
              </div>
            </div>

            <div className="hm-faq-wrap">
              <TerminalFaq
                eyebrow="VERIFIABILITY & LIMITS"
                title="What is proven, and what is not."
                body="An incentive auditor earns trust by holding its own claims to the same bar. Every figure traces to a Finney block or an open deterministic test."
                cta="Read documentation"
                ctaHref="/docs"
                items={FAQ_ITEMS}
              />
            </div>
          </div>
        </section>

        {/* ── Beat 4: Compact Closing Terminal CTA ───────────────────────── */}
        <section className="hm-sec hm-sec-last">
          <div className="hm-wrap">
            <div className="hm-close-band">
              <div className="hm-close-copy">
                <span className="hm-eyebrow">START IN 10 SECONDS</span>
                <h2 className="hm-h2">
                  Audit the mechanism, not the hype.
                </h2>
                <p className="hm-lede">
                  Run the suite locally or in CI, inspect real miner supply
                  structure, and stake directly from your own Bittensor wallet.
                </p>
                <div className="hm-cta-row hm-cta-left">
                  <Link href="/subnets" className="hm-btn-pri sm">
                    <span>Open Subnet Market</span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link href="/tools/cli" className="hm-btn-sec sm">
                    <Terminal size={13} />
                    <span>CLI Reference</span>
                  </Link>
                  <Link href="/roadmap" className="hm-btn-sec sm">
                    <span>Commercial Roadmap</span>
                  </Link>
                </div>
              </div>

              <div className="hm-close-cli">
                <HeroCliBar />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
