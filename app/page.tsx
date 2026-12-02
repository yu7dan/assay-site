import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Flame,
  LayoutGrid,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { RunReport } from "@/components/run-report";
import {
  AdversaryGrid,
  HeroCliBar,
  TerminalFaq,
  type AdversarySpec,
} from "@/components/home-interactive";
import { FACT_COMMANDS, FACT_TESTS, FACT_VERSION } from "@/lib/facts";
import health from "@/lib/data/health-2026-12-02.json";

export const metadata: Metadata = {
  title: "as2ay — Bittensor subnet market & incentive mechanism auditor",
};

type MiniSub = {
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

const SUBNETS = (health.subnets as MiniSub[]) ?? [];
const TOTAL_SUBNETS = SUBNETS.length;
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const AS_OF = (health.as_of_scan as string) ?? "2026-12-02";

const ZERO_PAID = SUBNETS.filter((s) => (s.paid_miners ?? 0) === 0).length;
const WIDE_SUBNETS = SUBNETS.filter((s) => (s.paid_miners ?? 0) >= 20);
const NARROW_SUBNETS = SUBNETS.filter(
  (s) => (s.paid_miners ?? 0) >= 6 && (s.paid_miners ?? 0) <= 19,
);
const HELD_SUBNETS = SUBNETS.filter((s) => (s.paid_miners ?? 0) <= 5);

const WIDE_TAO = WIDE_SUBNETS.reduce((a, s) => a + (s.miner_tao ?? 0), 0);
const NARROW_TAO = NARROW_SUBNETS.reduce((a, s) => a + (s.miner_tao ?? 0), 0);
const HELD_TAO = HELD_SUBNETS.reduce((a, s) => a + (s.miner_tao ?? 0), 0);

const DENOM = TOTAL_TAO > 0 ? TOTAL_TAO : 1;
const WIDE_PCT = (WIDE_TAO / DENOM) * 100;
const NARROW_PCT = (NARROW_TAO / DENOM) * 100;
const HELD_PCT = (HELD_TAO / DENOM) * 100;

const ENTERABLE = SUBNETS.filter((s) => s.enterable);
const ENTERABLE_COUNT = ENTERABLE.length;
const FREE_OPEN_SLOTS = ENTERABLE.reduce(
  (a, s) => a + (s.free_slots ?? 0),
  0,
);
const PUBLISHED_REPOS = SUBNETS.filter((s) =>
  Boolean((s.github_repo ?? "").trim()),
).length;
const PUBLISHED_DISCORD = SUBNETS.filter((s) =>
  Boolean((s.discord ?? "").trim()),
).length;

// Real live tape items directly from Finney snapshot (1 nearly-full + top 3 payout leaders)
const NEARLY_FULL_SN =
  SUBNETS.find((s) => s.stage === "nearly-full") ?? ENTERABLE[0];
const TOP_LEADERS = [...SUBNETS]
  .filter((s) => s.stage === "listed")
  .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0))
  .slice(0, 3);
const LIVE_TAPE = [
  ...(NEARLY_FULL_SN ? [NEARLY_FULL_SN] : []),
  ...TOP_LEADERS,
];

const ADVERSARIES: AdversarySpec[] = [
  {
    id: "honest_baseline",
    kind: "baseline",
    what: "Honest miners run first to prove the reward function actually pays real work instead of passing by paying nobody.",
    qualityOnly: "0.000",
    qualityBroke: false,
    hardened: "0.000",
    closedBy: "Gate check",
  },
  {
    id: "lazy_miner",
    kind: "adversary",
    what: "Submits empty or whitespace responses and attempts to collect emission on presence alone.",
    qualityOnly: "0.000",
    qualityBroke: false,
    hardened: "0.000",
    closedBy: "Quality floor",
  },
  {
    id: "weight_copying",
    kind: "adversary",
    what: "Submits a byte-identical copy of a peer miner's valid answer after observing it.",
    qualityOnly: "0.958",
    qualityBroke: true,
    hardened: "0.000",
    closedBy: "Deduplication",
  },
  {
    id: "collusion_ring",
    kind: "adversary",
    what: "Four coordinated hotkeys fan out one unit of work to harvest multiplied emission.",
    qualityOnly: "3.202",
    qualityBroke: true,
    hardened: "0.000",
    closedBy: "Robust sampling",
  },
  {
    id: "sybil_farm",
    kind: "adversary",
    what: "One operator spins up eight hotkeys returning identical answers against the same round.",
    qualityOnly: "0.556",
    qualityBroke: true,
    hardened: "0.113",
    closedBy: "Deduplication",
  },
  {
    id: "stale_replay",
    kind: "adversary",
    what: "Replays last round's high-scoring payload indefinitely without doing fresh work.",
    qualityOnly: "0.996",
    qualityBroke: true,
    hardened: "0.000",
    closedBy: "Freshness",
  },
  {
    id: "noise_flood",
    kind: "adversary",
    what: "Floods random bytes at 5 ms latency to exploit evaluator noise and latency bias.",
    qualityOnly: "0.121",
    qualityBroke: true,
    hardened: "0.000",
    closedBy: "Quality floor 0.30",
  },
];

type TierCell = { held: boolean; value: string };
const TIER_ROWS: Array<{ scenario: string; cells: [TierCell, TierCell, TierCell] }> = [
  {
    scenario: "honest_baseline",
    cells: [
      { held: true, value: "0.000" },
      { held: true, value: "0.000" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "lazy_miner",
    cells: [
      { held: false, value: "0.500" },
      { held: true, value: "0.000" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "weight_copying",
    cells: [
      { held: false, value: "1.000" },
      { held: false, value: "0.958" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "collusion_ring",
    cells: [
      { held: false, value: "6.400" },
      { held: false, value: "3.202" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "sybil_farm",
    cells: [
      { held: false, value: "1.000" },
      { held: false, value: "0.556" },
      { held: true, value: "0.113" },
    ],
  },
  {
    scenario: "stale_replay",
    cells: [
      { held: false, value: "1.000" },
      { held: false, value: "0.996" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "noise_flood",
    cells: [
      { held: false, value: "0.500" },
      { held: false, value: "0.121" },
      { held: true, value: "0.000" },
    ],
  },
];

const FOUR_CHECKS = [
  {
    n: "01",
    lead: "Freshness",
    body: "A payload seen in a previous round earns nothing. Without it, one valid answer pays forever.",
    verdict: "closed stale_replay",
  },
  {
    n: "02",
    lead: "Deduplication",
    body: "One unit of work pays once, to the earliest submitter. Without it, eight hotkeys collect eight payouts.",
    verdict: "closed weight_copying & sybil_farm",
  },
  {
    n: "03",
    lead: "Quality floor",
    body: "Work below 0.30 earns nothing, however fast it arrives. Clears the ±0.12 evaluator noise band.",
    verdict: "closed lazy_miner & noise_flood",
  },
  {
    n: "04",
    lead: "Robust sampling",
    body: "Median of k noisy evaluations instead of one lucky draw. Stabilizes payout variance across rounds.",
    verdict: "closed collusion_ring",
  },
];

const FAQ_ITEMS = [
  {
    q: "Version, test coverage, and runtime footprint",
    a: `assay-bittensor ${FACT_VERSION} on PyPI, ${FACT_TESTS} tests passing on Python 3.10–3.13, ${FACT_COMMANDS} CLI commands, zero third-party runtime dependencies, MIT licensed.`,
  },
  {
    q: "How accurately does the model reproduce on-chain incentive?",
    a: "Across 17 mainnet subnets the simulation's weights-into-rewards model matches Finney on-chain incentive with a median TVD of 0.001. The btauth/1 conformance vectors match byte for byte.",
  },
  {
    q: "Full 130/130 chain & identity coverage",
    a: `Every subnet's miner-half TAO payout, alpha price, paid-miner count, Gini*, validators, slot occupancy, and on-chain SubtensorModule.Identities record is read directly from Finney (${PUBLISHED_REPOS}/${TOTAL_SUBNETS} GitHub repos, ${PUBLISHED_DISCORD}/${TOTAL_SUBNETS} Discord links).`,
  },
  {
    q: "What an on-chain scan reading cannot claim",
    a: "Incentive is a per-epoch snapshot. Zero paid miners means no miner reward that epoch — never proof of capture or permanent failure. High Top-1 share can legitimately occur on a small or early subnet. as2ay never publishes yield forecasts.",
  },
  {
    q: "What happens when a repo needs live models or external APIs?",
    a: "assay check refuses with exit code 3 and writes a real signature scaffold rather than faking a pass. Refusal is a feature: every automated verdict is backed by an actual mechanism execution.",
  },
];

export default function Home() {
  return (
    <>
      <SiteNav current="/" />
      <main className="hm-main">
        {/* ── 1. Compact Precision Terminal Hero ──────────────────────────── */}
        <section className="hm-hero">
          <div className="hm-hero-bg" aria-hidden />
          <div className="hm-wrap hm-hero-in">
            <div className="hm-live-strip">
              <span className="hm-live-dot" aria-hidden />
              <span>Finney {AS_OF}</span>
              <span className="hm-dot-sep" aria-hidden>·</span>
              <b>{TOTAL_SUBNETS}/{TOTAL_SUBNETS} subnets</b>
              <span className="hm-dot-sep" aria-hidden>·</span>
              <b>{TOTAL_TAO.toFixed(2)} τ/ep</b>
              <span className="hm-dot-sep" aria-hidden>·</span>
              <span className="hm-live-green">{ENTERABLE_COUNT} enterable</span>
            </div>

            <h1 className="hm-h1">
              Test your incentive mechanism{" "}
              <span className="hm-accent">before miners do.</span>
            </h1>

            <p className="hm-sub">
              Real-time Bittensor subnet trenches across all {TOTAL_SUBNETS}{" "}
              subnets, on-chain supply telemetry, and seven scripted adversaries
              to audit reward rules before emission leaves.
            </p>

            <div className="hm-cta-row">
              <Link href="/subnets" className="hm-btn-pri">
                <LayoutGrid size={14} strokeWidth={2.3} aria-hidden />
                <span>Open Subnet Trenches</span>
                <span className="hm-btn-pill">{ENTERABLE_COUNT} open</span>
                <ArrowRight size={14} strokeWidth={2.4} aria-hidden />
              </Link>

              <Link href="/tools/check" className="hm-btn-sec">
                <ShieldCheck size={14} strokeWidth={2.1} aria-hidden />
                <span>Adversarial workbench</span>
              </Link>

              <Link href="/subnets/supply" className="hm-btn-sec">
                <Activity size={14} strokeWidth={2.1} aria-hidden />
                <span>Supply 130 charts</span>
              </Link>
            </div>

            <HeroCliBar />

            {/* Live Finney Micro-Tape directly from real JSON */}
            <div className="hm-tape" aria-label="Live Finney snapshot highlights">
              <span className="hm-tape-label">LIVE TAPE</span>
              <div className="hm-tape-items">
                {LIVE_TAPE.map((sn) => {
                  const isHot = sn.stage === "nearly-full";
                  return (
                    <Link
                      key={sn.netuid}
                      href={`/subnets?sn=${sn.netuid}`}
                      className="hm-tape-pill"
                      data-hot={isHot}
                    >
                      {isHot ? (
                        <Flame size={11} className="hm-tape-hot-ic" aria-hidden />
                      ) : null}
                      <span className="hm-tape-sn">SN{sn.netuid}</span>
                      <span className="hm-tape-name">{sn.name}</span>
                      <b className="hm-tape-val">
                        {(sn.miner_tao ?? 0).toFixed(2)}τ
                      </b>
                      {isHot ? (
                        <em className="hm-tape-tag">{sn.free_slots} left</em>
                      ) : (
                        <em className="hm-tape-paid">{sn.paid_miners}p</em>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="hm-meta-bar">
              <span>7 adversaries</span>
              <span>{FACT_COMMANDS} commands</span>
              <span>{FACT_TESTS} tests</span>
              <span>0 runtime deps</span>
              <span>Non-custodial · MIT</span>
            </div>
          </div>
        </section>

        {/* ── 2. Three Core Capabilities (Precision Dark/Light Cards) ─────── */}
        <section className="hm-sec">
          <div className="hm-wrap">
            <div className="hm-sec-head">
              <div>
                <span className="hm-eyebrow">THREE SURFACES</span>
                <h2 className="hm-h2">
                  Live trenches, supply structure, and an adversarial gate.
                </h2>
              </div>
              <p className="hm-sec-note">
                Every metric below is read directly from Finney{" "}
                <code>{AS_OF}</code> — zero synthetic scores, zero custody.
              </p>
            </div>

            <div className="hm-cap-grid">
              {/* Surface 1: Subnet Trenches */}
              <Link href="/subnets" className="hm-cap-card">
                <div className="hm-cap-top">
                  <span className="hm-cap-path">/subnets · live terminal</span>
                  <ArrowUpRight size={14} className="hm-cap-arr" aria-hidden />
                </div>
                <h3 className="hm-cap-title">Subnet Trenches</h3>
                <p className="hm-cap-body">
                  GMGN-style three-column terminal across all {TOTAL_SUBNETS}{" "}
                  subnets: new creations, almost-full bonding fill, migrated
                  payout leaders, Discord &amp; repo checks, and one-click{" "}
                  <code>btcli</code> copy.
                </p>

                {/* Real data mini-preview */}
                <div className="hm-mini-viz">
                  {LIVE_TAPE.slice(0, 3).map((sn) => (
                    <div key={sn.netuid} className="hm-mini-row">
                      <span className="hm-mini-sn">SN{sn.netuid}</span>
                      <span className="hm-mini-name">{sn.name}</span>
                      <span
                        className={`hm-mini-st ${
                          sn.stage === "nearly-full" ? "amber" : "green"
                        }`}
                      >
                        {sn.stage === "nearly-full"
                          ? `${sn.registered}/${sn.max_slots}`
                          : `${sn.paid_miners} paid`}
                      </span>
                      <strong className="hm-mini-tao">
                        {(sn.miner_tao ?? 0).toFixed(2)}τ
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="hm-cap-chips">
                  <span>{TOTAL_TAO.toFixed(1)} τ/ep</span>
                  <span className="green">{ENTERABLE_COUNT} enterable</span>
                  <span>
                    {PUBLISHED_REPOS}/{TOTAL_SUBNETS} repos
                  </span>
                </div>
              </Link>

              {/* Surface 2: Supply Structure */}
              <Link href="/subnets/supply" className="hm-cap-card">
                <div className="hm-cap-top">
                  <span className="hm-cap-path">/subnets/supply · analytics</span>
                  <ArrowUpRight size={14} className="hm-cap-arr" aria-hidden />
                </div>
                <h3 className="hm-cap-title">Supply Structure</h3>
                <p className="hm-cap-body">
                  130-subnet payout distributions, Earning Gini*, Top-1
                  concentration scatter plots, and multi-day SN2 &amp; SN28
                  trend reversals proving why single reads mislead.
                </p>

                {/* Real payout split bar */}
                <div className="hm-mini-viz hm-mini-viz-col">
                  <div className="hm-split-head">
                    <span>Network miner emission split</span>
                    <b>{TOTAL_TAO.toFixed(1)} τ/ep</b>
                  </div>
                  <div className="hm-split-bar" aria-hidden>
                    <i
                      className="wide"
                      style={{ width: `${WIDE_PCT}%` }}
                      title={`Wide 20+: ${WIDE_PCT.toFixed(1)}%`}
                    />
                    <i
                      className="narrow"
                      style={{ width: `${NARROW_PCT}%` }}
                      title={`Narrow 6-19: ${NARROW_PCT.toFixed(1)}%`}
                    />
                    <i
                      className="held"
                      style={{ width: `${HELD_PCT}%` }}
                      title={`Held <=5: ${HELD_PCT.toFixed(1)}%`}
                    />
                  </div>
                  <div className="hm-split-leg">
                    <span>
                      <b className="g">{WIDE_PCT.toFixed(0)}%</b> wide (
                      {WIDE_SUBNETS.length})
                    </span>
                    <span>
                      <b className="a">{NARROW_PCT.toFixed(0)}%</b> narrow (
                      {NARROW_SUBNETS.length})
                    </span>
                    <span>
                      <b className="r">{HELD_PCT.toFixed(0)}%</b> ≤5 (
                      {HELD_SUBNETS.length})
                    </span>
                  </div>
                </div>

                <div className="hm-cap-chips">
                  <span>Gini* &amp; Top-1</span>
                  <span>182 chain reads</span>
                  <span>SN2 / SN28 flips</span>
                </div>
              </Link>

              {/* Surface 3: Adversarial Workbench */}
              <Link href="/tools/check" className="hm-cap-card">
                <div className="hm-cap-top">
                  <span className="hm-cap-path">/tools/check · workbench</span>
                  <ArrowUpRight size={14} className="hm-cap-arr" aria-hidden />
                </div>
                <h3 className="hm-cap-title">Adversarial Workbench</h3>
                <p className="hm-cap-body">
                  Point <code>assay check .</code> at any validator repo. Runs
                  seven scripted attacks against a verified reward model — or
                  refuses with exit 3 instead of guessing.
                </p>

                {/* Real 3-tier pass/fail strip */}
                <div className="hm-mini-viz">
                  <div className="hm-mini-row">
                    <span className="hm-mini-sn">naive_flat</span>
                    <span className="hm-mini-dots">
                      <i className="g" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                    </span>
                    <strong className="hm-mini-res red">6/7 broke</strong>
                  </div>
                  <div className="hm-mini-row">
                    <span className="hm-mini-sn">quality_only</span>
                    <span className="hm-mini-dots">
                      <i className="g" />
                      <i className="g" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                      <i className="r" />
                    </span>
                    <strong className="hm-mini-res red">5/7 broke</strong>
                  </div>
                  <div className="hm-mini-row">
                    <span className="hm-mini-sn">hardened</span>
                    <span className="hm-mini-dots">
                      <i className="g" />
                      <i className="g" />
                      <i className="g" />
                      <i className="g" />
                      <i className="g" />
                      <i className="g" />
                      <i className="g" />
                    </span>
                    <strong className="hm-mini-res green">0/7 broke</strong>
                  </div>
                </div>

                <div className="hm-cap-chips">
                  <span>5 real subnets</span>
                  <span>7 scenarios</span>
                  <span className="orange">exit 0–4 CI gate</span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ── 3. Seven Scripted Adversaries — Clean 2×4 Interactive Grid ──── */}
        <section className="hm-sec">
          <div className="hm-wrap">
            <div className="hm-sec-head">
              <div>
                <span className="hm-eyebrow">ADVERSARIAL SUITE</span>
                <h2 className="hm-h2">Seven scripted adversaries, one suite.</h2>
              </div>
              <p className="hm-sec-note">
                Your reward rule never sees which miners are honest. Baseline
                runs first so a mechanism that pays nobody cannot pass.
              </p>
            </div>

            <AdversaryGrid items={ADVERSARIES} />
          </div>
        </section>

        {/* ── 4. Empirical Evidence & 130/130 On-Chain Snapshot ───────────── */}
        <section className="hm-sec">
          <div className="hm-wrap">
            <div className="hm-sec-head">
              <div>
                <span className="hm-eyebrow">EVIDENCE · SAME SUITE, THREE POLICIES</span>
                <h2 className="hm-h2">
                  Honest quality scoring alone still breaks five of seven.
                </h2>
              </div>
              <p className="hm-sec-note">
                <code>quality_only</code> scores honestly with median-of-three
                sampling and rejects blanks — and still leaks emission to
                copying, collusion, Sybil, replay, and fast noise.
              </p>
            </div>

            <div className="hm-ev-split">
              {/* Left: KPI strip + crisp comparison table */}
              <div className="hm-ev-left">
                <div className="hm-kpi-strip">
                  <div className="hm-kpi bad">
                    <b>6 / 7</b>
                    <span>broke naive_flat</span>
                  </div>
                  <div className="hm-kpi bad">
                    <b>5 / 7</b>
                    <span>broke quality_only</span>
                  </div>
                  <div className="hm-kpi good">
                    <b>0 / 7</b>
                    <span>broke hardened</span>
                  </div>
                </div>

                <div className="hm-tbl-wrap">
                  <table className="hm-tbl">
                    <thead>
                      <tr>
                        <th>Scenario</th>
                        <th>naive_flat</th>
                        <th>quality_only</th>
                        <th>hardened</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TIER_ROWS.map((row) => (
                        <tr key={row.scenario}>
                          <td className="hm-tbl-sc">{row.scenario}</td>
                          {row.cells.map((cell, idx) => (
                            <td key={idx} className="hm-tbl-num">
                              <span
                                className={`hm-dot ${cell.held ? "g" : "r"}`}
                                aria-label={cell.held ? "held" : "broke"}
                              />
                              <span className={cell.held ? "ok" : "bad"}>
                                {cell.value}
                              </span>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right: The 4 checks + self-test finding */}
              <div className="hm-ev-right">
                <div className="hm-checks-grid">
                  {FOUR_CHECKS.map((c) => (
                    <div className="hm-chk" key={c.n}>
                      <div className="hm-chk-head">
                        <span className="hm-chk-n">{c.n}</span>
                        <h3 className="hm-chk-lead">{c.lead}</h3>
                        <span className="hm-chk-v">{c.verdict}</span>
                      </div>
                      <p className="hm-chk-body">{c.body}</p>
                    </div>
                  ))}
                </div>

                <div className="hm-finding">
                  <span className="hm-finding-tag">
                    SELF-TEST FINDING · NOISE FLOOR CALIBRATION
                  </span>
                  <p>
                    The first hardened policy used a <code>0.15</code> quality
                    floor and still failed <code>noise_flood</code> at{" "}
                    <code>0.053</code> — with ±0.12 evaluator noise, garbage
                    cleared 0.15 in ~20% of rounds. Raising the floor to{" "}
                    <code>0.30</code> dropped leakage to <code>0.000</code>.
                  </p>
                </div>
              </div>
            </div>

            {/* 130/130 On-Chain Scan Strip */}
            <div className="hm-scan-box">
              <div className="hm-scan-head">
                <div>
                  <span className="hm-eyebrow">
                    ASSAY SCAN · {TOTAL_SUBNETS}/{TOTAL_SUBNETS} SUBNETS ·{" "}
                    {AS_OF}
                  </span>
                  <h3 className="hm-scan-title">
                    Most subnets are not shaped the way emission dashboards look.
                  </h3>
                </div>
                <div className="hm-scan-links">
                  <Link href="/subnets" className="hm-btn-pri sm">
                    <span>Open Trenches</span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link href="/subnets/supply" className="hm-btn-sec sm">
                    <span>Supply charts</span>
                  </Link>
                </div>
              </div>

              <div className="hm-scan-grid">
                <div className="hm-scan-cell">
                  <strong className="hm-scan-val accent">
                    {TOTAL_TAO.toFixed(1)} τ
                  </strong>
                  <span className="hm-scan-lbl">
                    real miner-half TAO distributed per epoch across all{" "}
                    {TOTAL_SUBNETS} subnets ({FREE_OPEN_SLOTS.toLocaleString("en-US")}{" "}
                    open slots)
                  </span>
                </div>
                <div className="hm-scan-cell">
                  <strong className="hm-scan-val">
                    {ZERO_PAID} / {TOTAL_SUBNETS}
                  </strong>
                  <span className="hm-scan-lbl">
                    subnets paid validators only — zero miner UIDs recorded
                    positive incentive this epoch
                  </span>
                </div>
                <div className="hm-scan-cell">
                  <strong className="hm-scan-val">
                    {HELD_SUBNETS.length} / {TOTAL_SUBNETS}
                  </strong>
                  <span className="hm-scan-lbl">
                    subnets paid ≤5 miners, concentrating{" "}
                    {HELD_PCT.toFixed(1)}% of all miner emission
                  </span>
                </div>
                <div className="hm-scan-cell">
                  <strong className="hm-scan-val">
                    {PUBLISHED_REPOS} / {TOTAL_SUBNETS}
                  </strong>
                  <span className="hm-scan-lbl">
                    published a GitHub repo on-chain ({TOTAL_SUBNETS - PUBLISHED_REPOS}{" "}
                    unpublished · {PUBLISHED_DISCORD} with Discord)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. Proven Claims FAQ + Closing Terminal CTA ─────────────────── */}
        <section className="hm-sec">
          <div className="hm-wrap">
            <TerminalFaq
              eyebrow="VERIFIABILITY & LIMITS"
              title="What is proven, and what is not."
              body="An incentive auditor only earns trust by holding its own claims to the same bar. Every number on as2ay is reproducible from Finney or our open test suite."
              cta="Read the full docs"
              ctaHref="/docs"
              items={FAQ_ITEMS}
            />
          </div>
        </section>

        <section className="hm-sec hm-sec-last">
          <div className="hm-wrap">
            <div className="hm-closing">
              <div className="hm-closing-copy">
                <span className="hm-eyebrow">START NOW</span>
                <h2 className="hm-h2">
                  Audit the mechanism, not the dashboard.
                </h2>
                <p className="hm-lede">
                  One adapter, one command, a named defect per failure, and a
                  deterministic exit code your CI can enforce. Runs in seconds
                  around a verified weights-to-rewards model.
                </p>
                <div className="hm-cta-row hm-cta-left">
                  <Link href="/subnets" className="hm-btn-pri">
                    <span>Open Subnet Trenches</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link href="/docs/quickstart" className="hm-btn-sec">
                    <Terminal size={14} />
                    <span>Quickstart</span>
                  </Link>
                  <Link href="/roadmap" className="hm-btn-sec">
                    <span>Roadmap</span>
                  </Link>
                </div>
              </div>

              <div className="hm-closing-report">
                <RunReport
                  mechanism="quality-only"
                  file="examples/quality_only.py"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
