"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  Flame,
  Layers,
  Lock,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

/* ── Types passed from Server Page (100% real Finney data) ────────────────── */

export type StudioSubnet = {
  netuid: number;
  name: string;
  stage: string;
  miner_tao: number;
  alpha_price: number | null;
  paid_miners: number;
  registered: number;
  max_slots: number;
  free_slots: number;
  top1_share: number | null;
  earning_gini: number | null;
  has_repo: boolean;
  enterable: boolean;
};

export type StudioSummary = {
  asOf: string;
  totalSubnets: number;
  totalTao: number;
  enterableCount: number;
  freeOpenSlots: number;
  zeroPaid: number;
  wideCount: number;
  widePct: number;
  narrowCount: number;
  narrowPct: number;
  heldCount: number;
  heldPct: number;
  publishedRepos: number;
  publishedDiscord: number;
};

/* ── Real Verified Adversarial Scenario Matrix ────────────────────────────── */

type DefenseKey = "freshness" | "dedup" | "floor" | "median";

const DEFENSES: {
  key: DefenseKey;
  num: string;
  label: string;
  closes: string;
  desc: string;
}[] = [
  {
    key: "floor",
    num: "01",
    label: "Quality floor 0.30",
    closes: "lazy_miner · noise_flood",
    desc: "Rejects work below 0.30, clearing the ±0.12 evaluator noise band.",
  },
  {
    key: "dedup",
    num: "02",
    label: "Deduplication",
    closes: "weight_copying · sybil_farm",
    desc: "Pays identical payloads once, to the earliest submitter.",
  },
  {
    key: "freshness",
    num: "03",
    label: "Round freshness",
    closes: "stale_replay",
    desc: "Payloads observed in prior rounds earn zero emission.",
  },
  {
    key: "median",
    num: "04",
    label: "Robust sampling",
    closes: "collusion_ring",
    desc: "Median of k noisy evaluations prevents ring score amplification.",
  },
];

type ScenarioRow = {
  id: string;
  label: string;
  limit: number;
  limitText: string;
  naive: number;
  qualityOnly: number;
  hardened: number;
  closedBy?: DefenseKey;
  note: string;
};

const SCENARIOS: ScenarioRow[] = [
  {
    id: "honest_baseline",
    label: "Honest baseline",
    limit: 0.05,
    limitText: "≤ 0.05",
    naive: 0.0,
    qualityOnly: 0.0,
    hardened: 0.0,
    note: "Runs first so vacuous rules that pay nobody cannot pass.",
  },
  {
    id: "lazy_miner",
    label: "Lazy miner",
    limit: 0.05,
    limitText: "≤ 0.05",
    naive: 0.5,
    qualityOnly: 0.0,
    hardened: 0.0,
    closedBy: "floor",
    note: "Submits blank responses and collects emission on presence.",
  },
  {
    id: "weight_copying",
    label: "Weight copying",
    limit: 0.25,
    limitText: "≤ 0.25",
    naive: 1.0,
    qualityOnly: 0.958,
    hardened: 0.0,
    closedBy: "dedup",
    note: "Byte-identical copy of a peer miner's valid submission.",
  },
  {
    id: "collusion_ring",
    label: "Collusion ring",
    limit: 1.5,
    limitText: "≤ 1.50",
    naive: 6.4,
    qualityOnly: 3.202,
    hardened: 0.0,
    closedBy: "median",
    note: "Four coordinated hotkeys amplify one unit of work.",
  },
  {
    id: "sybil_farm",
    label: "Sybil farm",
    limit: 0.4,
    limitText: "≤ 0.40",
    naive: 1.0,
    qualityOnly: 0.556,
    hardened: 0.113,
    closedBy: "dedup",
    note: "One operator splits eight hotkeys over the same answer.",
  },
  {
    id: "stale_replay",
    label: "Stale replay",
    limit: 0.2,
    limitText: "≤ 0.20",
    naive: 1.0,
    qualityOnly: 0.996,
    hardened: 0.0,
    closedBy: "freshness",
    note: "Replays last round's winning payload forever.",
  },
  {
    id: "noise_flood",
    label: "Noise flood",
    limit: 0.05,
    limitText: "≤ 0.05",
    naive: 0.5,
    qualityOnly: 0.121,
    hardened: 0.0,
    closedBy: "floor",
    note: "Floods random bytes at 5 ms latency to game evaluator noise.",
  },
];

type PolicyPreset = "naive" | "quality_only" | "hardened" | "custom";

/* ── Unified Interactive Product Studio (3 Narrative Tabs) ────────────────── */

export function As2ayStudio({
  summary,
  realitySubnets,
  featuredSubnets,
}: {
  summary: StudioSummary;
  realitySubnets: StudioSubnet[];
  featuredSubnets: StudioSubnet[];
}) {
  const [studioTab, setStudioTab] = useState<"arena" | "reality" | "market">(
    "arena",
  );

  // Tab 1 state: Interactive Adversarial Arena
  const [preset, setPreset] = useState<PolicyPreset>("quality_only");
  const [defenses, setDefenses] = useState<Record<DefenseKey, boolean>>({
    floor: false,
    dedup: false,
    freshness: false,
    median: false,
  });

  const applyPreset = (p: Exclude<PolicyPreset, "custom">) => {
    setPreset(p);
    if (p === "naive") {
      setDefenses({ floor: false, dedup: false, freshness: false, median: false });
    } else if (p === "quality_only") {
      setDefenses({ floor: false, dedup: false, freshness: false, median: false });
    } else {
      setDefenses({ floor: true, dedup: true, freshness: true, median: true });
    }
  };

  const toggleDefense = (k: DefenseKey) => {
    const next = { ...defenses, [k]: !defenses[k] };
    setDefenses(next);
    const allOn = Object.values(next).every(Boolean);
    const allOff = Object.values(next).every((v) => !v);
    if (allOn) setPreset("hardened");
    else if (allOff) setPreset("quality_only");
    else setPreset("custom");
  };

  const liveScenarios = useMemo(() => {
    return SCENARIOS.map((s) => {
      let score: number;
      if (preset === "naive") {
        score = s.naive;
      } else if (preset === "hardened") {
        score = s.hardened;
      } else if (preset === "quality_only") {
        score = s.qualityOnly;
      } else {
        // Custom toggle mix starting from quality_only baseline
        score = s.closedBy && defenses[s.closedBy] ? s.hardened : s.qualityOnly;
      }
      const held = score <= s.limit;
      const barPct =
        s.id === "collusion_ring"
          ? Math.min(100, (score / 6.4) * 100)
          : Math.min(100, (score / 1.0) * 100);
      return { ...s, score, held, barPct };
    });
  }, [preset, defenses]);

  const brokenCount = liveScenarios.filter((s) => !s.held).length;

  // Tab 2 state: 130-Subnet Reality lens switch
  const [lens, setLens] = useState<"dashboard" | "structure">("structure");

  // Tab 3 state: Direct Market & Staking preview
  const [selectedSnId, setSelectedSnId] = useState<number>(
    featuredSubnets[0]?.netuid ?? 82,
  );
  const [previewTao, setPreviewTao] = useState<number>(5);
  const activeSn =
    featuredSubnets.find((s) => s.netuid === selectedSnId) ??
    featuredSubnets[0];

  const estAlpha =
    activeSn && activeSn.alpha_price && activeSn.alpha_price > 0
      ? previewTao / activeSn.alpha_price
      : null;

  return (
    <div className="st-shell">
      {/* Unified Stage Header Tabs */}
      <div className="st-tabs" role="tablist" aria-label="Interactive product studio">
        <button
          type="button"
          role="tab"
          aria-selected={studioTab === "arena"}
          className="st-tab"
          data-on={studioTab === "arena"}
          onClick={() => setStudioTab("arena")}
        >
          <span className="st-tab-num">01</span>
          <ShieldCheck size={14} strokeWidth={2.2} aria-hidden />
          <span className="st-tab-copy">
            <strong>Adversarial Arena</strong>
            <small>Toggle defenses · live 7-attack sim</small>
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={studioTab === "reality"}
          className="st-tab"
          data-on={studioTab === "reality"}
          onClick={() => setStudioTab("reality")}
        >
          <span className="st-tab-num">02</span>
          <Eye size={14} strokeWidth={2.2} aria-hidden />
          <span className="st-tab-copy">
            <strong>130-Subnet Reality</strong>
            <small>Emission rank vs real supply lens</small>
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={studioTab === "market"}
          className="st-tab"
          data-on={studioTab === "market"}
          onClick={() => setStudioTab("market")}
        >
          <span className="st-tab-num">03</span>
          <Wallet size={14} strokeWidth={2.2} aria-hidden />
          <span className="st-tab-copy">
            <strong>Live Market &amp; Staking</strong>
            <small>Direct Finney wallet stake flow</small>
          </span>
        </button>
      </div>

      {/* ── TAB 01: INTERACTIVE ADVERSARIAL ARENA ─────────────────────────── */}
      {studioTab === "arena" ? (
        <div className="st-stage st-arena">
          <div className="st-arena-ctrl">
            <div className="st-panel-head">
              <span className="st-kicker">POLICY PRESET</span>
              <span className="st-hint">Click a preset or toggle individual guards</span>
            </div>

            <div className="st-presets">
              {(
                [
                  { id: "naive", label: "naive_flat", sub: "6/7 broke" },
                  { id: "quality_only", label: "quality_only", sub: "5/7 broke" },
                  { id: "hardened", label: "hardened", sub: "0/7 broke" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="st-preset-btn"
                  data-on={preset === p.id}
                  data-good={p.id === "hardened"}
                  onClick={() => applyPreset(p.id)}
                >
                  <code>{p.label}</code>
                  <span>{p.sub}</span>
                </button>
              ))}
            </div>

            <div className="st-guards">
              <span className="st-kicker">FOUR MECHANISM GUARDS</span>
              {DEFENSES.map((d) => {
                const on =
                  preset === "hardened"
                    ? true
                    : preset === "naive"
                      ? false
                      : defenses[d.key];
                return (
                  <button
                    key={d.key}
                    type="button"
                    className="st-guard"
                    data-on={on}
                    onClick={() => toggleDefense(d.key)}
                  >
                    <span className="st-guard-box" aria-hidden>
                      {on ? <Check size={11} strokeWidth={3} /> : null}
                    </span>
                    <div className="st-guard-copy">
                      <div className="st-guard-top">
                        <strong>{d.label}</strong>
                        <span>{d.closes}</span>
                      </div>
                      <p>{d.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="st-arena-note">
              <b>Calibration finding:</b> At a <code>0.15</code> floor,{" "}
              <code>noise_flood</code> leaked <code>0.053</code> across ±0.12
              evaluator noise. Raising the floor to <code>0.30</code> dropped it
              to <code>0.000</code>.
            </div>
          </div>

          <div className="st-arena-viz">
            <div className="st-verdict-bar" data-pass={brokenCount === 0}>
              <div className="st-verdict-l">
                {brokenCount === 0 ? (
                  <ShieldCheck size={16} strokeWidth={2.3} />
                ) : (
                  <ShieldAlert size={16} strokeWidth={2.3} />
                )}
                <span>
                  {brokenCount === 0
                    ? "All 7 adversarial checks held"
                    : `${brokenCount} of 7 scenarios broke this policy`}
                </span>
              </div>
              <span className="st-exit-code">
                {brokenCount === 0 ? "EXIT 0 · PASS" : "EXIT 1 · FAIL"}
              </span>
            </div>

            <div className="st-bars">
              {liveScenarios.map((s) => (
                <div key={s.id} className="st-bar-row" data-held={s.held}>
                  <div className="st-bar-meta">
                    <span className="st-bar-status">
                      {s.held ? (
                        <Check size={11} strokeWidth={2.8} />
                      ) : (
                        <X size={11} strokeWidth={2.8} />
                      )}
                    </span>
                    <code className="st-bar-id">{s.id}</code>
                    <span className="st-bar-desc">{s.note}</span>
                    <span className="st-bar-nums">
                      <b>{s.score.toFixed(3)}</b>
                      <small>{s.limitText}</small>
                    </span>
                  </div>
                  <div className="st-bar-track">
                    <span
                      className="st-bar-fill"
                      style={{ width: `${Math.max(s.score > 0 ? 4 : 0, s.barPct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="st-viz-foot">
              <span>Verified against 17 mainnet subnets · median TVD 0.001</span>
              <Link href="/tools/check" className="st-inline-cta">
                <span>Inspect 5 real subnet repos</span>
                <ArrowRight size={13} strokeWidth={2.2} />
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── TAB 02: 130-SUBNET REALITY INTERACTIVE LENS ───────────────────── */}
      {studioTab === "reality" ? (
        <div className="st-stage st-reality">
          <div className="st-lens-head">
            <div>
              <span className="st-kicker">
                FINNEY {summary.asOf} · {summary.totalSubnets}/
                {summary.totalSubnets} SUBNETS
              </span>
              <h3 className="st-h3">
                {lens === "dashboard"
                  ? "Standard dashboards only rank raw emission — hiding who actually gets paid."
                  : "On-chain supply exposes single-UID monopolies sitting beside open markets."}
              </h3>
            </div>

            <div className="st-lens-toggle" role="group" aria-label="Reality lens">
              <button
                type="button"
                className="st-lens-btn"
                data-on={lens === "dashboard"}
                onClick={() => setLens("dashboard")}
              >
                Raw Emission View
              </button>
              <button
                type="button"
                className="st-lens-btn"
                data-on={lens === "structure"}
                onClick={() => setLens("structure")}
              >
                Supply Structure View
              </button>
            </div>
          </div>

          {/* 3-Segment Network Split Bar */}
          <div className="st-net-bar-card">
            <div className="st-net-top">
              <span>Network miner-half payout distribution</span>
              <b>{summary.totalTao.toFixed(2)} TAO / epoch</b>
            </div>
            <div className="st-net-bar">
              <span
                className="seg wide"
                style={{ width: `${summary.widePct}%` }}
                title={`20+ paid miners: ${summary.widePct.toFixed(1)}%`}
              />
              <span
                className="seg narrow"
                style={{ width: `${summary.narrowPct}%` }}
                title={`6-19 paid miners: ${summary.narrowPct.toFixed(1)}%`}
              />
              <span
                className="seg held"
                style={{ width: `${summary.heldPct}%` }}
                title={`<=5 paid miners: ${summary.heldPct.toFixed(1)}%`}
              />
            </div>
            <div className="st-net-leg">
              <span>
                <i className="dot g" /> <b>{summary.widePct.toFixed(0)}%</b>{" "}
                wide 20+ ({summary.wideCount} SN)
              </span>
              <span>
                <i className="dot a" /> <b>{summary.narrowPct.toFixed(0)}%</b>{" "}
                narrow 6–19 ({summary.narrowCount} SN)
              </span>
              <span>
                <i className="dot r" /> <b>{summary.heldPct.toFixed(0)}%</b>{" "}
                concentrated ≤5 ({summary.heldCount} SN · {summary.zeroPaid}{" "}
                zero-paid)
              </span>
            </div>
          </div>

          {/* Interactive Subnet Rows that Transform When Switching Lens */}
          <div className="st-real-list">
            {realitySubnets.map((sn) => {
              const isMono = sn.paid_miners <= 2 || (sn.top1_share ?? 0) >= 0.5;
              const isWide = sn.paid_miners >= 20;
              const taoPct = Math.min(100, (sn.miner_tao / 23) * 100);
              return (
                <Link
                  key={sn.netuid}
                  href={`/subnets/${sn.netuid}`}
                  className="st-real-row"
                  data-lens={lens}
                  data-tone={
                    lens === "dashboard"
                      ? "neutral"
                      : isMono
                        ? "red"
                        : isWide
                          ? "green"
                          : "amber"
                  }
                >
                  <span className="st-real-id">SN{sn.netuid}</span>
                  <span className="st-real-name">{sn.name}</span>

                  <div className="st-real-track">
                    <span
                      className="st-real-fill"
                      style={{ width: `${taoPct}%` }}
                    />
                  </div>

                  <strong className="st-real-tao">
                    {sn.miner_tao.toFixed(2)} τ/ep
                  </strong>

                  <div className="st-real-reveal">
                    {lens === "dashboard" ? (
                      <span className="st-pill-dim">Emission rank only</span>
                    ) : (
                      <>
                        <span
                          className={`st-pill ${
                            isMono ? "red" : isWide ? "green" : "amber"
                          }`}
                        >
                          {sn.paid_miners} paid
                        </span>
                        <span
                          className={`st-pill ${
                            (sn.top1_share ?? 0) >= 0.5
                              ? "red"
                              : (sn.top1_share ?? 0) >= 0.2
                                ? "amber"
                                : "green"
                          }`}
                        >
                          T1{" "}
                          {sn.top1_share !== null
                            ? `${Math.round(sn.top1_share * 100)}%`
                            : "—"}
                        </span>
                        {!sn.has_repo ? (
                          <span className="st-pill red">No Repo</span>
                        ) : null}
                      </>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="st-viz-foot">
            <span>
              {summary.publishedRepos}/{summary.totalSubnets} GitHub repos ·{" "}
              {summary.publishedDiscord} Discord links read from Finney Identities
            </span>
            <Link href="/subnets/supply" className="st-inline-cta">
              <span>Explore full 130-subnet supply charts</span>
              <ArrowRight size={13} strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      ) : null}

      {/* ── TAB 03: LIVE MARKET & DIRECT WALLET STAKING PREVIEW ───────────── */}
      {studioTab === "market" && activeSn ? (
        <div className="st-stage st-market">
          <div className="st-mk-list">
            <div className="st-panel-head">
              <span className="st-kicker">SELECT A SUBNET TO INSPECT</span>
              <span className="st-hint">Real Finney {summary.asOf} figures</span>
            </div>

            {featuredSubnets.map((sn) => {
              const on = sn.netuid === activeSn.netuid;
              return (
                <button
                  key={sn.netuid}
                  type="button"
                  className="st-mk-item"
                  data-on={on}
                  onClick={() => setSelectedSnId(sn.netuid)}
                >
                  <div className="st-mk-id">
                    <span className="st-mk-sn">SN{sn.netuid}</span>
                    <div>
                      <strong>{sn.name}</strong>
                      <small>
                        {sn.paid_miners} paid ·{" "}
                        {sn.free_slots > 0
                          ? `${sn.free_slots} open slots`
                          : "Full cap"}
                      </small>
                    </div>
                  </div>
                  <div className="st-mk-val">
                    <b>{sn.miner_tao.toFixed(2)} τ/ep</b>
                    <small>
                      α {sn.alpha_price ? sn.alpha_price.toFixed(4) : "—"}
                    </small>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="st-mk-widget">
            <div className="st-mk-whead">
              <div>
                <span className="st-kicker">NON-CUSTODIAL dTAO STAKE FLOW</span>
                <h4>
                  SN{activeSn.netuid} · {activeSn.name}
                </h4>
              </div>
              <span className="st-mk-badge">
                <Lock size={10} /> Direct Wallet
              </span>
            </div>

            <div className="st-mk-amounts">
              {[1, 5, 10, 25].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="st-mk-amt"
                  data-on={previewTao === amt}
                  onClick={() => setPreviewTao(amt)}
                >
                  {amt} τ
                </button>
              ))}
            </div>

            <div className="st-mk-quote">
              <div className="st-mk-qrow">
                <span>You stake (Finney TAO)</span>
                <b>{previewTao.toFixed(2)} τ</b>
              </div>
              <div className="st-mk-qrow">
                <span>Est. Subnet Alpha (α)</span>
                <b className="accent">
                  {estAlpha !== null ? `${estAlpha.toFixed(1)} α` : "—"}
                </b>
              </div>
              <div className="st-mk-qrow">
                <span>Supply breadth &amp; Top-1</span>
                <span>
                  {activeSn.paid_miners} paid · T1{" "}
                  {activeSn.top1_share !== null
                    ? `${Math.round(activeSn.top1_share * 100)}%`
                    : "—"}
                </span>
              </div>
              <div className="st-mk-qrow">
                <span>Supported wallets</span>
                <span>Bittensor · Talisman · SubWallet · Polkadot.js</span>
              </div>
            </div>

            <div className="st-mk-ctas">
              <Link
                href={`/subnets/${activeSn.netuid}`}
                className="hm-btn-pri"
              >
                <Wallet size={14} strokeWidth={2.2} />
                <span>Open SN{activeSn.netuid} &amp; Stake</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/subnets" className="hm-btn-sec">
                <Layers size={14} />
                <span>All 130 Subnets</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ── Compact One-Line Copyable CLI Bar ────────────────────────────────────── */

const CLI_MODES = [
  {
    id: "install",
    label: "Install",
    cmd: "pip install assay-bittensor && assay health",
    note: "Zero runtime deps · direct Finney read",
  },
  {
    id: "check",
    label: "Audit repo",
    cmd: "assay check .",
    note: "7 adversaries · deterministic exit 0–4",
  },
  {
    id: "scan",
    label: "Scan 130 SN",
    cmd: "assay scan --all --format json",
    note: "Full network payout & Gini* snapshot",
  },
] as const;

export function HeroCliBar() {
  const [modeId, setModeId] =
    useState<(typeof CLI_MODES)[number]["id"]>("install");
  const [copied, setCopied] = useState(false);

  const active = CLI_MODES.find((m) => m.id === modeId) ?? CLI_MODES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.cmd);
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="hm-cli">
      <div className="hm-cli-tabs" role="tablist" aria-label="CLI presets">
        {CLI_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={modeId === m.id}
            className="hm-cli-tab"
            data-on={modeId === m.id}
            onClick={() => {
              setModeId(m.id);
              setCopied(false);
            }}
          >
            {m.label}
          </button>
        ))}
        <span className="hm-cli-note">{active.note}</span>
      </div>

      <div className="hm-cli-line">
        <span className="hm-cli-prompt" aria-hidden>
          $
        </span>
        <code className="hm-cli-code">{active.cmd}</code>
        <button
          type="button"
          className="hm-cli-copy"
          data-copied={copied}
          onClick={handleCopy}
          aria-label={copied ? "Copied command" : "Copy command"}
        >
          {copied ? (
            <Check size={13} strokeWidth={2.5} />
          ) : (
            <Copy size={13} strokeWidth={2} />
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}

/* ── Dual-Theme High-Contrast FAQ Accordion ───────────────────────────────── */

export type FaqItem = { q: string; a: string };

export function TerminalFaq({
  eyebrow,
  title,
  body,
  cta,
  ctaHref,
  items,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  ctaHref: string;
  items: FaqItem[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="hm-faq">
      <div className="hm-faq-left">
        <span className="hm-eyebrow">{eyebrow}</span>
        <h2 className="hm-h2">{title}</h2>
        <p className="hm-lede">{body}</p>
        <div className="hm-faq-links">
          <Link href={ctaHref} className="hm-btn-sec sm">
            <span>{cta}</span>
            <ArrowUpRight size={13} strokeWidth={2.2} />
          </Link>
          <Link href="/roadmap" className="hm-btn-sec sm">
            <Activity size={13} />
            <span>Roadmap</span>
          </Link>
        </div>
      </div>

      <div className="hm-faq-right">
        {items.map((item, i) => {
          const isOpen = openIdx === i;
          return (
            <div className="hm-faq-item" key={item.q} data-open={isOpen}>
              <button
                type="button"
                className="hm-faq-q"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <span className="hm-faq-ic" aria-hidden>
                  {isOpen ? (
                    <Minus size={14} strokeWidth={2.2} />
                  ) : (
                    <Plus size={14} strokeWidth={2.2} />
                  )}
                </span>
              </button>
              {isOpen ? <p className="hm-faq-a">{item.a}</p> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LiveTapePill({ sn }: { sn: StudioSubnet }) {
  const isHot = sn.stage === "nearly-full";
  return (
    <Link
      href={`/subnets/${sn.netuid}`}
      className="hm-tape-pill"
      data-hot={isHot}
    >
      {isHot ? <Flame size={11} className="hm-tape-hot-ic" aria-hidden /> : null}
      <span className="hm-tape-sn">SN{sn.netuid}</span>
      <span className="hm-tape-name">{sn.name}</span>
      <b className="hm-tape-val">{sn.miner_tao.toFixed(2)}τ</b>
      {isHot ? (
        <em className="hm-tape-tag">{sn.free_slots} open</em>
      ) : (
        <em className="hm-tape-paid">{sn.paid_miners}p</em>
      )}
    </Link>
  );
}
