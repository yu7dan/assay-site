"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { FACT_COMMANDS, FACT_PYTHON, FACT_TESTS, FACT_VERSION } from "@/lib/facts";
import {
  Activity,
  ArrowRight,
  Check,
  Copy,
  Layers,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { HeroBackground } from "./hero-background";
import { SubnetAvatar } from "./subnet-avatar";
import { TaoIcon } from "./tao-icon";

export type HomeSubnet = {
  netuid: number;
  name: string;
  tao: number;
  alpha: number | null;
  paid: number;
  top1: number | null;
  free: number;
  rank: number;
};

/** One row of the hero device card, with every figure read off `HomeSubnet`. */
type Featured = {
  s: HomeSubnet;
  cta: string;
  soft: boolean;
  cls: "pos" | "warn" | "neg";
  badge: string;
  sub: string;
  ticker: string;
};

type HomeProps = {
  asOf: string;
  subnetsRead: number;
  seriesReads: number;
  /**
   * What the network paid in this cross-section's epoch, or `null` when the
   * file that carries it does not. A missing total is printed as `—`: the
   * value is a chain read, and a read that did not happen has no number.
   */
  totalTao: number | null;
  openCount: number;
  freeUidTotal: number;
  broadCount: number;
  repoCount: number;
  subnets: HomeSubnet[];
  /** The newest pass, phrased by `lib/scan-coverage.ts`. */
  coverage: string;
};

const GUARDS = [
  { k: "floor", name: "Quality floor 0.30", sub: "Closes lazy_miner & noise_flood" },
  { k: "dedup", name: "Payload deduplication", sub: "Closes weight_copying & sybil_farm" },
  { k: "fresh", name: "Round freshness", sub: "Closes stale_replay" },
  { k: "median", name: "Median robust sampling", sub: "Closes collusion_ring" },
] as const;

type GuardKey = (typeof GUARDS)[number]["k"];

export function HomeInteractive({
  asOf,
  subnetsRead,
  seriesReads,
  totalTao,
  openCount,
  freeUidTotal,
  broadCount,
  repoCount,
  subnets,
  coverage,
}: HomeProps) {
  const byId = (id: number) => subnets.find((s) => s.netuid === id);
  const taoLabel = totalTao === null ? "—" : `${totalTao.toFixed(2)} τ/ep`;
  // Counted from the rows on this page, not typed: the "75 of 130" this
  // sentence used to carry was one snapshot's arithmetic with a network size
  // that no file had measured.
  const narrow = subnets.filter((s) => s.paid <= 5).length;
  const zero = subnets.filter((s) => s.paid === 0).length;
  const tao = subnets.reduce((sum, s) => sum + s.tao, 0);
  const narrowShare =
    tao > 0
      ? (
          (subnets
            .filter((s) => s.paid <= 5)
            .reduce((sum, s) => sum + s.tao, 0) /
            tao) *
          100
        ).toFixed(1)
      : "0.0";

  // Mouse 3D tilt parallax on Hero right stage
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroDevRef = useRef<HTMLDivElement>(null);
  const heroSlashRef = useRef<HTMLDivElement>(null);

  const onHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const stage = heroStageRef.current;
    const dev = heroDevRef.current;
    const slash = heroSlashRef.current;
    if (!stage || !dev || !slash) return;
    const r = stage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    dev.style.transform = `rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg) translateY(-2px)`;
    slash.style.transform = `translate3d(${(-nx * 10).toFixed(1)}px, ${(-ny * 8).toFixed(1)}px, 0)`;
  };
  const onHeroLeave = () => {
    if (heroDevRef.current) heroDevRef.current.style.transform = "";
    if (heroSlashRef.current) heroSlashRef.current.style.transform = "";
  };

  // Beat 3: Sticky Scroll-Driven 3-Chapter Narrative Choreography
  const [chapter, setChapter] = useState<0 | 1 | 2>(1);
  const [beamKey, setBeamKey] = useState(0);
  const [gState, setGState] = useState<Record<GuardKey, boolean>>({
    floor: true,
    dedup: false,
    fresh: false,
    median: false,
  });

  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const chapterRef = useRef(chapter);
  useEffect(() => {
    chapterRef.current = chapter;
  }, [chapter]);

  useEffect(() => {
    const nodes = stepRefs.current.filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            const idx = Number(en.target.getAttribute("data-chapter")) as 0 | 1 | 2;
            if (idx !== chapterRef.current) {
              setChapter(idx);
              if (idx === 1) setBeamKey((k) => k + 1);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  const selectChapter = (idx: 0 | 1 | 2) => {
    setChapter(idx);
    if (idx === 1) setBeamKey((k) => k + 1);
  };

  // Beat 4: Constellation hover HUD + CLI copy
  const [hudSub, setHudSub] = useState<HomeSubnet>(
    () => byId(19) ?? subnets[0],
  );
  const [copiedPro, setCopiedPro] = useState(false);

  // Four subnets the hero card shows, and the numbers each one prints. The
  // selection used to carry typed figures (`35 paid`, `Top-1 16.7%`) that were
  // true on 2026-12-02 and wrong the moment the snapshot moved; the rows now
  // read the same cross-section as the x-ray and the ticker.
  const top1Label = (s: HomeSubnet) =>
    s.top1 === null ? "—" : `${Math.round(s.top1)}%`;
  const slotLabel = (s: HomeSubnet) =>
    `${s.free} slot${s.free === 1 ? "" : "s"} left`;

  const featured: Featured[] = (
    [
      { id: 19, kind: "rank", cta: "Stake", soft: false },
      { id: 51, kind: "rank", cta: "Stake", soft: false },
      { id: 82, kind: "slots", cta: "Stake", soft: false },
      { id: 4, kind: "top1", cta: "Inspect", soft: true },
    ] as const
  ).flatMap(({ id, kind, cta, soft }): Featured[] => {
    const s = byId(id);
    if (!s) return [];
    const top1 = top1Label(s);
    if (kind === "slots")
      return [
        {
          s,
          cta,
          soft,
          cls: "warn",
          badge: slotLabel(s),
          sub: `SN${s.netuid} · ${s.paid} paid · Top-1 ${top1}`,
          ticker: `${slotLabel(s)} · ${s.paid} paid`,
        },
      ];
    if (kind === "top1")
      return [
        {
          s,
          cta,
          soft,
          cls: "neg",
          badge: `Top-1 ${top1}`,
          sub: `SN${s.netuid} · ${s.paid} paid · Concentrated`,
          ticker: `${s.paid} paid · Top-1 ${top1}`,
        },
      ];
    return [
      {
        s,
        cta,
        soft,
        cls: "pos",
        badge: `${s.paid} paid`,
        sub: `SN${s.netuid} · Top-1 ${top1} · Rank #${s.rank}`,
        ticker: `${s.tao.toFixed(2)} τ/ep · ${s.paid} paid`,
      },
    ];
  });

  const heroRows = featured;
  const tickerRows = featured.map(({ s, ticker, cta, soft }) => ({
    s,
    sub: ticker,
    cta,
    soft,
  }));

  // The x-ray list is the top of the ranked panel, not a typed set of netuids:
  // the sentence above it counts what the list shows and the rows beside it.
  const byTao = [...subnets].sort((a, b) => b.tao - a.tao);
  const xraySubs = byTao.slice(0, 6);
  const topCount = Math.min(7, byTao.length);
  const concentratedTop = byTao
    .slice(0, topCount)
    .filter((s) => s.paid <= 2).length;
  const barScale = Math.max(byTao[0]?.tao ?? 1, 1);

  const advRows = [
    { id: "honest_baseline", v: 0, l: 0.05, m: 1 },
    { id: "lazy_miner", v: gState.floor ? 0 : 0.5, l: 0.05, m: 0.6 },
    { id: "weight_copying", v: gState.dedup ? 0 : 0.958, l: 0.25, m: 1 },
    { id: "collusion_ring", v: gState.median ? 0 : 3.202, l: 1.5, m: 3.4 },
    { id: "sybil_farm", v: gState.dedup ? 0.113 : 0.556, l: 0.4, m: 1 },
    { id: "stale_replay", v: gState.fresh ? 0 : 0.996, l: 0.2, m: 1.1 },
    {
      id: "noise_flood",
      v: gState.floor && gState.dedup ? 0 : gState.floor ? 0.121 : 0.5,
      l: 0.05,
      m: 0.5,
    },
  ];
  const brokeCount = advRows.filter((r) => r.v > r.l).length;

  const isXray = chapter === 1;

  return (
    <main className="hm-main">
      {/* BEAT 1: Asymmetric MetaMask Hero + AI 3D Slash + Live Finney Device */}
      <section className="mm-hero">
        <div className="mm-hero-in">
          <div className="mm-hero-copy">
            <div className="mm-live-pill tabular">
              <i aria-hidden />
              <span>
                Finney {asOf} · <b>{subnetsRead} subnets read</b> ·{" "}
                <b>{taoLabel}</b>
              </span>
            </div>
            <h1 className="mm-h1">
              Test the scoring rule.
              <span>Before the miners do.</span>
            </h1>
            <p className="mm-sub">
              assay runs seven scripted adversaries against a Bittensor
              subnet&apos;s reward rule — lazy miners, copiers, collusion rings,
              Sybil farms, stale replays, noise — and reports which ones get
              through, with the measured ratio against the rule&apos;s own limit.
            </p>
            <div className="mm-cta-row">
              <Link href="/docs/evidence/findings" className="mm-btn-dark">
                <span>See the four defects</span>
                <ArrowRight size={16} strokeWidth={2.1} aria-hidden />
              </Link>
              <Link href="/docs/quickstart" className="btn-soft lg">
                Run it on your own rule
              </Link>
            </div>
            <p className="mm-hero-foot">
              Reading the network — miner breadth, dated reports, staking from your
              own wallet — lives in <Link href="/subnets">the markets view</Link>.
            </p>
          </div>

          <div
            className="mm-hero-visual"
            ref={heroStageRef}
            onMouseMove={onHeroMove}
            onMouseLeave={onHeroLeave}
          >
            <div className="mm-slash" ref={heroSlashRef} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/hero-slash.png" alt="" />
            </div>

            <div className="mm-device" ref={heroDevRef}>
              <div className="dev-top">
                <span className="dev-net-pill">
                  <i aria-hidden />
                  Finney Mainnet · {subnetsRead} SN
                </span>
                <div className="dev-icons" aria-hidden="true">
                  <Search size={15} strokeWidth={1.9} />
                  <ShieldCheck size={15} strokeWidth={1.9} />
                  <Settings size={15} strokeWidth={1.9} />
                </div>
              </div>

              <div>
                <div className="dev-balance tabular">
                  {totalTao === null ? "—" : totalTao.toFixed(2)}{" "}
                  <small>τ/ep</small>
                </div>
                <div className="dev-sub">
                  {broadCount} broad markets · {openCount} open slots{" "}
                  <span>{freeUidTotal.toLocaleString("en-US")} free UIDs</span>
                </div>
              </div>

              <div className="dev-actions">
                <Link href="/subnets" className="dev-act">
                  <Layers size={17} strokeWidth={1.9} aria-hidden />
                  <span>Markets</span>
                </Link>
                <a href="#narrative-stage" className="dev-act">
                  <Activity size={17} strokeWidth={1.9} aria-hidden />
                  <span>X-Ray</span>
                </a>
                <Link href="/tools/check" className="dev-act">
                  <ShieldCheck size={17} strokeWidth={1.9} aria-hidden />
                  <span>Audit</span>
                </Link>
                <Link href="/subnets/19" className="dev-act">
                  <TaoIcon size={18} />
                  <span>Stake</span>
                </Link>
              </div>

              <div className="dev-rows">
                {heroRows.map(({ s, badge, cls, sub }) => (
                  <Link
                    key={s.netuid}
                    href={`/subnets/${s.netuid}`}
                    className="dev-row"
                  >
                    <div className="dev-rl">
                      <div className="dev-av">
                        <SubnetAvatar netuid={s.netuid} name={s.name} />
                      </div>
                      <div>
                        <div className="dev-rn">
                          {s.name}{" "}
                          <span className={`dev-badge ${cls}`}>{badge}</span>
                        </div>
                        <div className="dev-rm">{sub}</div>
                      </div>
                    </div>
                    <div className="dev-rr tabular">
                      <b>{s.tao.toFixed(2)} τ</b>
                      <span>
                        α {s.alpha !== null ? s.alpha.toFixed(4) : "—"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEAT 2: 4 Tactile AI-3D Feature Cards + Real-Logo Ticker */}
      <section className="mm-cards-sec">
        <div className="mm-wrap">
          <h2 className="mm-sec-h2">Built for Bittensor capital &amp; builders.</h2>
          <p className="mm-sec-p">
            Four cohesive protocol surfaces — discover live subnet markets,
            inspect real miner breadth, stress-test reward rules against seven
            adversaries, and stake without custody.
          </p>

          <div className="mm-card-grid">
            <article className="feat-card c-lime">
              <div className="feat-art-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/card-markets.png"
                  alt="Subnet Markets 3D Glass Candlesticks"
                />
              </div>
              <div className="feat-body">
                <h3>Subnet Markets</h3>
                <p>
                  Real-time 3-column trading discovery across New Launches, Open
                  Slots, and Active Markets with real logos and instant
                  quick-stake.
                </p>
                <div className="feat-foot">
                  <Link href="/subnets" className="feat-btn">
                    Open Terminal
                  </Link>
                  <span className="feat-meta">
                    {subnets.length} subnets · {asOf}
                  </span>
                </div>
              </div>
            </article>

            <article className="feat-card c-sky">
              <div className="feat-art-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/card-xray.png"
                  alt="Supply X-Ray 3D Optical Prism"
                />
              </div>
              <div className="feat-body">
                <h3>Supply X-Ray</h3>
                <p>
                  Expose Earning Gini*, Top-1 concentration, and multi-day
                  SN2/SN28 reversals across the {subnets.length} subnets of this
                  read before delegating TAO.
                </p>
                <div className="feat-foot">
                  <Link href="/subnets/supply" className="feat-btn">
                    Inspect Supply
                  </Link>
                  <span className="feat-meta">{seriesReads} chain reads</span>
                </div>
              </div>
            </article>

            <article className="feat-card c-peach">
              <div className="feat-art-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/card-audit.png"
                  alt="Adversarial Audit 3D Titanium Shield"
                />
              </div>
              <div className="feat-body">
                <h3>Adversarial Audit</h3>
                <p>
                  Stress-test validator scoring code against weight copying,
                  collusion rings, Sybil farms, and stale replay with exit 0–4
                  CI gates.
                </p>
                <div className="feat-foot">
                  <Link href="/tools/check" className="feat-btn">
                    Open Audit Lab
                  </Link>
                  <span className="feat-meta">7 adversaries</span>
                </div>
              </div>
            </article>

            <article className="feat-card c-white">
              <div className="feat-art-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/card-staking.png"
                  alt="Direct Staking 3D TAO Coins"
                />
              </div>
              <div className="feat-body">
                <h3>Direct Staking</h3>
                <p>
                  Sign native Finney addStake extrinsics directly inside
                  Bittensor Wallet, Talisman, SubWallet, or Polkadot.js — zero
                  custody.
                </p>
                <div className="feat-foot">
                  <Link href="/subnets/19" className="feat-btn">
                    Stake dTAO
                  </Link>
                  <span className="feat-meta">Non-custodial</span>
                </div>
              </div>
            </article>
          </div>

          <div className="ticker-strip">
            {tickerRows.map(({ s, sub, cta, soft }) => (
              <Link
                key={s.netuid}
                href={`/subnets/${s.netuid}`}
                className="tick-pill"
              >
                <div className="tick-l">
                  <div className="tick-av">
                    <SubnetAvatar netuid={s.netuid} name={s.name} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="tick-name">
                      SN{s.netuid} {s.name}
                    </div>
                    <div className="tick-sub">{sub}</div>
                  </div>
                </div>
                <span className={`tick-act ${soft ? "soft" : ""}`}>{cta}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BEAT 3: Sticky Scroll-Driven 3-Chapter Narrative over WebGL Bayer Field */}
      <section className="story-sec" id="narrative-stage">
        <HeroBackground className="story-canvas" fullCoverage />

        <div className="story-wrap">
          <div className="story-steps">
            <article
              className="story-step"
              data-chapter="0"
              data-active={chapter === 0}
              ref={(el) => {
                stepRefs.current[0] = el;
              }}
              onClick={() => selectChapter(0)}
            >
              <div className="st-kicker">
                <span className="st-step-num">01</span> THE SURFACE ILLUSION
              </div>
              <h3>Every emission leaderboard looks healthy at first glance.</h3>
              <p>
                Standard Bittensor dashboards rank subnets purely by raw TAO
                emitted per epoch. On the surface, SN19, SN51, SN4, and SN120
                all look like thriving top-tier markets competing for stake.
              </p>
              <div className="st-progress-track">
                <div className="st-progress-fill" />
              </div>
            </article>

            <article
              className="story-step"
              data-chapter="1"
              data-active={chapter === 1}
              ref={(el) => {
                stepRefs.current[1] = el;
              }}
              onClick={() => selectChapter(1)}
            >
              <div className="st-kicker">
                <span className="st-step-num">02</span> ON-CHAIN X-RAY SCAN
              </div>
              <h3>Peel back emission to see who actually gets paid.</h3>
              <p>
                Scroll here and watch the X-Ray beam sweep the live Finney{" "}
                {asOf} metagraph: SN4 Targon emits 11.33 τ/ep to just 2 miners
                (70% Top-1), SN120 Affine pays 1 single UID (100% monopoly), and
                {narrow} of {subnets.length} subnets pay ≤ 5 miners.
              </p>
              <div className="st-progress-track">
                <div className="st-progress-fill" />
              </div>
            </article>

            <article
              className="story-step"
              data-chapter="2"
              data-active={chapter === 2}
              ref={(el) => {
                stepRefs.current[2] = el;
              }}
              onClick={() => selectChapter(2)}
            >
              <div className="st-kicker">
                <span className="st-step-num">03</span> ADVERSARIAL HARDENING
              </div>
              <h3>Break reward rules locally before emission ever leaves.</h3>
              <p>
                Honest quality scoring alone still leaks emission under 5 of 7
                scripted attacks. Flip the four deterministic guards — or wire{" "}
                <code>assay check .</code> into GitHub CI — to watch leakage
                collapse from <code>exit 1 FAIL</code> to{" "}
                <code>exit 0 PASS</code>.
              </p>
              <div className="st-progress-track">
                <div className="st-progress-fill" />
              </div>
            </article>
          </div>

          <div className="story-stage-col">
            <div className="stage-window">
              {beamKey > 0 ? (
                <div key={beamKey} className="scan-beam fire" aria-hidden />
              ) : null}

              <div className="stage-chrome">
                <div className="stage-dots">
                  <i />
                  <i />
                  <i />
                </div>
                <span
                  className="mono"
                  style={{ fontSize: 12, color: "var(--ink-3)" }}
                >
                  {chapter === 0
                    ? `finney · ${asOf} · raw emission view`
                    : chapter === 1
                      ? `finney · ${asOf} · on-chain supply x-ray`
                      : `assay-bittensor v${FACT_VERSION} · 7-adversary harness`}
                </span>
                <span
                  className={`stage-badge ${
                    chapter === 1
                      ? "xray"
                      : chapter === 2
                        ? brokeCount > 0
                          ? "fail"
                          : "pass"
                        : ""
                  }`}
                >
                  {chapter === 0
                    ? "ACT 01 · SURFACE"
                    : chapter === 1
                      ? "ACT 02 · X-RAY REVEAL"
                      : brokeCount > 0
                        ? "exit 1 · FAIL"
                        : "exit 0 · PASS"}
                </span>
              </div>

              <div className="stage-body">
                {chapter !== 2 ? (
                  <div>
                    <div className="stage-top-copy">
                      <h4>
                        {isXray
                          ? "On-Chain X-Ray: real paid miners & concentration"
                          : "Top Finney subnets by raw TAO / epoch"}
                      </h4>
                      <p>
                        {isXray
                          ? `${concentratedTop} of the top ${topCount} subnets pay ≤ 2 miners. ${narrow} of the ${subnets.length} subnets profiled pay 5 or fewer UIDs.`
                          : "No supply breadth filter applied — every top bar looks equally competitive."}
                      </p>
                    </div>
                    <div className="xr-list">
                      {xraySubs.map((s) => {
                        const conc = s.paid <= 2;
                        const pct = Math.max(12, Math.round((s.tao / barScale) * 100));
                        const col = !isXray
                          ? "#64748b"
                          : conc
                            ? "var(--neg)"
                            : "var(--pos)";
                        const badgeText = !isXray
                          ? `Rank #${s.rank}`
                          : s.paid === 1
                            ? "1 paid · 100% monopoly"
                            : `${s.paid} paid · Top-1 ${Math.round(s.top1 ?? 0)}%`;
                        const badgeCls = !isXray ? "neu" : conc ? "neg" : "pos";
                        return (
                          <div
                            key={s.netuid}
                            className={`xr-row ${isXray && conc ? "warn" : ""}`}
                          >
                            <div className="xr-sn">
                              <span className="xr-sn-logo">
                                <SubnetAvatar netuid={s.netuid} name={s.name} />
                              </span>
                              <span>
                                {s.name} <small>SN{s.netuid}</small>
                              </span>
                            </div>
                            <div className="xr-track">
                              <div
                                className="xr-fill"
                                style={{ width: `${pct}%`, background: col }}
                              />
                            </div>
                            <div className="xr-stat tabular">
                              <span>{s.tao.toFixed(2)}τ</span>
                              <span className={`xr-badge ${badgeCls}`}>
                                {badgeText}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="stage-top-copy">
                      <h4>
                        {brokeCount > 0
                          ? `${brokeCount} of 7 adversaries broke this policy`
                          : "0 of 7 adversaries broke — policy hardened"}
                      </h4>
                      <p>
                        Toggle any guard manually — verified against 17 mainnet
                        subnets (median TVD 0.001).
                      </p>
                    </div>
                    <div className="adv-split">
                      <div>
                        {GUARDS.map((g) => (
                          <button
                            key={g.k}
                            type="button"
                            className="guard-row"
                            onClick={() =>
                              setGState((cur) => ({ ...cur, [g.k]: !cur[g.k] }))
                            }
                          >
                            <div>
                              <strong>{g.name}</strong>
                              <span>{g.sub}</span>
                            </div>
                            <div className="toggle" data-on={gState[g.k]} />
                          </button>
                        ))}
                      </div>
                      <div className="sim-box">
                        {advRows.map((r) => {
                          const fail = r.v > r.l;
                          const w = Math.max(5, Math.min(100, (r.v / r.m) * 100));
                          return (
                            <div key={r.id} className="sim-row">
                              <span style={{ fontWeight: 500 }}>{r.id}</span>
                              <div className="sim-track">
                                <div
                                  className="sim-fill"
                                  style={{
                                    width: `${w}%`,
                                    background: fail
                                      ? "var(--neg)"
                                      : "var(--pos)",
                                  }}
                                />
                              </div>
                              <span
                                className="mono"
                                style={{
                                  textAlign: "right",
                                  fontWeight: 600,
                                  color: fail ? "var(--neg-text)" : "var(--pos-text)",
                                }}
                              >
                                {r.v.toFixed(3)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <div className="stage-foot">
                  <span>
                    {chapter === 0
                      ? "Keep scrolling to trigger the on-chain X-Ray scan beam."
                      : chapter === 1
                        ? `${zero} subnets pay 0 miners · ${narrow} pay ≤ 5 miners (${narrowShare}% of emission).`
                        : "Flip any guard above to test real emission leakage interactively."}
                  </span>
                  <Link
                    href={chapter === 2 ? "/tools/check" : "/subnets/supply"}
                  >
                    <span>
                      {chapter === 2 ? "Open Audit Lab" : "Inspect Supply Research"}
                    </span>
                    <ArrowRight size={13} strokeWidth={2.2} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Dark-Curtain Bridge */}
      <div className="dark-bridge" aria-hidden="true" />

      {/* BEAT 4: Full-Bleed Obsidian Pro Mode + whole-network constellation */}
      <section className="pro-band">
        <div className="pro-in">
          <div>
            <div className="pro-kicker">Pro Mode · Verifiable Protocol Engine</div>
            <h2 className="pro-h2">Go pro in one command.</h2>
            <p className="pro-p">
              Inspect {coverage} at once, verify reward-model fidelity against
              live mainnet, or gate pull requests in CI with zero third-party
              runtime dependencies.
            </p>
            <div className="pro-metrics tabular">
              <div className="pro-m">
                <strong>0.001 TVD</strong>
                <span>median fidelity on 17 mainnet SN</span>
              </div>
              <div className="pro-m">
                <strong>{FACT_TESTS} tests</strong>
                <span>{FACT_COMMANDS} CLI commands · Py {FACT_PYTHON}</span>
              </div>
              <div className="pro-m">
                <strong>
                  {repoCount} / {subnets.length}
                </strong>
                <span>verified GitHub repos &amp; logos</span>
              </div>
              <div className="pro-m">
                <strong>0 custody</strong>
                <span>native Substrate wallet signing</span>
              </div>
            </div>

            <div className="pro-cli">
              <span>pip install assay-bittensor &amp;&amp; assay health</span>
              <button
                type="button"
                onClick={() => {
                  const cmd = "pip install assay-bittensor && assay health";
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(cmd).catch(() => {});
                  }
                  setCopiedPro(true);
                  setTimeout(() => setCopiedPro(false), 1800);
                }}
              >
                {copiedPro ? (
                  <>
                    <Check size={13} strokeWidth={2.2} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={13} strokeWidth={2} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="constellation-box">
            <div className="con-top">
              <div>
                <h3>Live Supply Constellation</h3>
                <p>
                  Hover any cell to inspect · click to open its stake &amp;
                  telemetry page
                </p>
              </div>
              {hudSub ? (
                <div className="con-hud tabular">
                  <div className="con-hud-logo">
                    <SubnetAvatar netuid={hudSub.netuid} name={hudSub.name} />
                  </div>
                  <div>
                    <strong>
                      SN{hudSub.netuid} · {hudSub.name}
                    </strong>
                    <span>
                      {hudSub.tao.toFixed(2)} τ/ep · {hudSub.paid} paid
                      {hudSub.paid >= 2 && hudSub.top1 !== null
                        ? ` · Top-1 ${hudSub.top1.toFixed(1)}%`
                        : hudSub.paid === 1
                          ? " · Monopoly"
                          : ""}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="con-grid">
              {subnets.map((s) => {
                const cls =
                  s.paid >= 20
                    ? "wide"
                    : s.paid >= 6
                      ? "narrow"
                      : s.paid >= 1
                        ? "thin"
                        : "zero";
                return (
                  <Link
                    key={s.netuid}
                    href={`/subnets/${s.netuid}`}
                    className={`con-cell ${cls}`}
                    aria-label={`SN${s.netuid} ${s.name}`}
                    onMouseEnter={() => setHudSub(s)}
                    onFocus={() => setHudSub(s)}
                  />
                );
              })}
            </div>

            <div className="con-leg">
              <span>
                <b style={{ color: "#18c97e" }}>●</b> Wide ≥20 ({broadCount})
              </span>
              <span>
                <b style={{ color: "#f5a524" }}>●</b> Narrow 6–19 (21)
              </span>
              <span>
                <b style={{ color: "#ff5e24" }}>●</b> ≤5 paid (30)
              </span>
              <span>
                <b style={{ color: "#6b7280" }}>●</b> Zero paid (45)
              </span>
              <Link
                href="/subnets/supply"
                style={{
                  color: "#ff6b35",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Full Supply Research →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
