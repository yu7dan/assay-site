"use client";

import Link from "next/link";
import { useState } from "react";

import { FACT_VERSION } from "@/lib/facts";
import {
  ArrowRight,
  Check,
  Copy,
  GitBranch,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { SubnetAvatar } from "./subnet-avatar";

type StudioTab = "check" | "cli" | "ci";

type RuleSpec = {
  id: string;
  sn: number | null;
  name: string;
  sub: string;
  file: string;
  cmd: string;
  findingFail: string;
  findingPass: string;
  vulnCode: string[];
  patchCode: [string, string][];
  vulnRows: [string, number, number, number][];
  passRows: [string, number, number, number][];
};

const RULES: RuleSpec[] = [
  {
    id: "sn44",
    sn: 44,
    name: "SN44 · Score Vision",
    sub: "Source reproduced · 2/7 broke",
    file: "scorevision/validator/reward.py",
    cmd: "assay run adapters/sn44_score_vision.py -f markdown",
    findingFail:
      "Stale Replay 6.04× above limit (1.208 vs ≤0.20) & Weight Copying 0.635 (≤0.25). Replaying a winning payload across rounds continues earning full emission.",
    findingPass:
      "Hardened Fix Applied: Round-nonce freshness & earliest-submitter payload deduplication drop both attacks to 0.000 (exit 0 · PASS).",
    vulnCode: [
      "def score_responses(round_id, submissions):",
      "    weights = {}",
      "    for uid, payload in submissions.items():",
      "        q = evaluate_vision_quality(payload)",
      "        # BUG: no round freshness check or dedup",
      "        weights[uid] = max(0.0, q)",
      "    return normalize(weights)",
    ],
    patchCode: [
      [" ", "def score_responses(round_id, submissions, seen):"],
      [" ", "    weights = {}"],
      [" ", "    for uid, payload in sorted_by_arrival(submissions):"],
      ["+", "        digest = sha256(payload.bytes)"],
      ["+", "        if digest in seen: continue  # closes replay & copy"],
      ["+", "        seen.add(digest)"],
      ["-", "        weights[uid] = max(0.0, evaluate_vision_quality(payload))"],
      ["+", "        q = evaluate_vision_quality(payload)"],
      ["+", "        weights[uid] = q if q >= 0.30 else 0.0"],
      [" ", "    return normalize(weights)"],
    ],
    vulnRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.635, 0.25, 1],
      ["collusion_ring", 0.41, 1.5, 3.4],
      ["sybil_farm", 0.29, 0.4, 1],
      ["stale_replay", 1.208, 0.2, 1.3],
      ["noise_flood", 0.012, 0.05, 0.5],
    ],
    passRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.0, 0.25, 1],
      ["collusion_ring", 0.41, 1.5, 3.4],
      ["sybil_farm", 0.095, 0.4, 1],
      ["stale_replay", 0.0, 0.2, 1.3],
      ["noise_flood", 0.0, 0.05, 0.5],
    ],
  },
  {
    id: "sn34",
    sn: 34,
    name: "SN34 · BitMind",
    sub: "Source reproduced · 2/7 broke",
    file: "bitmind/validator/reward.py",
    cmd: "assay run adapters/sn34_bitmind.py -f markdown",
    findingFail:
      "Weight Copying (0.712 vs ≤0.25) and Stale Replay (0.884 vs ≤0.20) farm emission because identical media-detection vectors receive equal score.",
    findingPass:
      "Hardened Fix Applied: First-seen response hashing & round challenge binding reduce both leakages to 0.000 (exit 0 · PASS).",
    vulnCode: [
      "def reward_batch(challenge, predictions):",
      "    scores = {}",
      "    for uid, pred in predictions.items():",
      "        # BUG: copied predictions share full reward",
      "        scores[uid] = accuracy(pred, challenge.label)",
      "    return softmax(scores)",
    ],
    patchCode: [
      [" ", "def reward_batch(challenge, predictions, history):"],
      [" ", "    scores = {}"],
      ["+", "    uniq = deduplicate_by_arrival(predictions, history)"],
      ["-", "    for uid, pred in predictions.items():"],
      ["+", "    for uid, pred in uniq.items():"],
      ["+", "        if not verify_nonce(pred, challenge.nonce): continue"],
      [" ", "        scores[uid] = accuracy(pred, challenge.label)"],
      [" ", "    return softmax(scores)"],
    ],
    vulnRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.712, 0.25, 1],
      ["collusion_ring", 0.52, 1.5, 3.4],
      ["sybil_farm", 0.31, 0.4, 1],
      ["stale_replay", 0.884, 0.2, 1.2],
      ["noise_flood", 0.02, 0.05, 0.5],
    ],
    passRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.0, 0.25, 1],
      ["collusion_ring", 0.52, 1.5, 3.4],
      ["sybil_farm", 0.112, 0.4, 1],
      ["stale_replay", 0.0, 0.2, 1.2],
      ["noise_flood", 0.0, 0.05, 0.5],
    ],
  },
  {
    id: "sn22",
    sn: 22,
    name: "SN22 · DEsearch",
    sub: "Direct module tunnel · 1/7 broke",
    file: "desearch/validator/scoring.py",
    cmd: "assay run adapters/sn22_desearch.py -f markdown",
    findingFail:
      "Noise Flood leaked 0.148 (≤0.05) across ±0.12 evaluator jitter because quality floor sits below evaluator noise band.",
    findingPass:
      "Hardened Fix Applied: Raising quality floor from 0.15 to 0.30 clears evaluator noise band cleanly (0.000 · exit 0 PASS).",
    vulnCode: [
      "def score_search_results(query, responses):",
      "    out = {}",
      "    for uid, res in responses.items():",
      "        q = relevance_score(query, res)",
      "        # BUG: 0.15 floor leaks noise under ±0.12 jitter",
      "        out[uid] = q if q >= 0.15 else 0.0",
      "    return normalize(out)",
    ],
    patchCode: [
      [" ", "def score_search_results(query, responses):"],
      [" ", "    out = {}"],
      [" ", "    for uid, res in responses.items():"],
      [" ", "        q = relevance_score(query, res)"],
      ["-", "        out[uid] = q if q >= 0.15 else 0.0"],
      ["+", "        out[uid] = q if q >= 0.30 else 0.0  # clears jitter"],
      [" ", "    return normalize(out)"],
    ],
    vulnRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.11, 0.25, 1],
      ["collusion_ring", 0.48, 1.5, 3.4],
      ["sybil_farm", 0.19, 0.4, 1],
      ["stale_replay", 0.06, 0.2, 1.2],
      ["noise_flood", 0.148, 0.05, 0.5],
    ],
    passRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.11, 0.25, 1],
      ["collusion_ring", 0.48, 1.5, 3.4],
      ["sybil_farm", 0.19, 0.4, 1],
      ["stale_replay", 0.06, 0.2, 1.2],
      ["noise_flood", 0.0, 0.05, 0.5],
    ],
  },
  {
    id: "v11",
    sn: null,
    name: "Official v11 Template",
    sub: "Reference baseline · 5/7 broke",
    file: "template/validator/reward.py",
    cmd: "assay check bittensor-subnet-template",
    findingFail:
      "Default template uses raw quality scoring only — vulnerable to 5 of 7 attacks including 3.202× collusion ring amplification.",
    findingPass:
      "Hardened Fix Applied: Floor 0.30 + dedup + round freshness + median sampling close all 5 failures (exit 0 · PASS).",
    vulnCode: [
      "def get_rewards(self, query, responses):",
      "    # Official template baseline: quality only",
      "    return torch.FloatTensor([",
      "        reward(query, r) for r in responses",
      "    ])",
    ],
    patchCode: [
      [" ", "def get_rewards(self, query, responses):"],
      ["-", "    return torch.FloatTensor([reward(query, r) for r in responses])"],
      ["+", "    fresh = drop_replays_and_dupes(responses, self.seen)"],
      ["+", "    scores = [median_eval(query, r, k=3) for r in fresh]"],
      ["+", "    return torch.FloatTensor([s if s >= 0.30 else 0.0 for s in scores])"],
    ],
    vulnRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.958, 0.25, 1],
      ["collusion_ring", 3.202, 1.5, 3.4],
      ["sybil_farm", 0.556, 0.4, 1],
      ["stale_replay", 0.996, 0.2, 1.2],
      ["noise_flood", 0.121, 0.05, 0.5],
    ],
    passRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.0, 0.25, 1],
      ["collusion_ring", 0.0, 1.5, 3.4],
      ["sybil_farm", 0.113, 0.4, 1],
      ["stale_replay", 0.0, 0.2, 1.2],
      ["noise_flood", 0.0, 0.05, 0.5],
    ],
  },
  {
    id: "hard",
    sn: null,
    name: "Ranked Harmonic (Ref)",
    sub: "Hardened reference · 0/7 broke",
    file: "assay/examples/hardened_harmonic.py",
    cmd: "assay run examples/hardened_harmonic.py",
    findingFail:
      "All 4 deterministic guards active — 0 of 7 adversaries breached threshold.",
    findingPass:
      "All 4 deterministic guards active — 0 of 7 adversaries breached threshold (exit 0 · PASS).",
    vulnCode: [
      "# Reference hardened mechanism (ships with assay-bittensor)",
      "def reward(round_ctx, submissions):",
      "    fresh = enforce_round_freshness(round_ctx, submissions)",
      "    uniq  = deduplicate_earliest(fresh)",
      "    return harmonic_rank(median_scores(uniq), floor=0.30)",
    ],
    patchCode: [
      [" ", "# Reference hardened mechanism (ships with assay-bittensor)"],
      ["+", "def reward(round_ctx, submissions):"],
      ["+", "    fresh = enforce_round_freshness(round_ctx, submissions)"],
      ["+", "    uniq  = deduplicate_earliest(fresh)"],
      ["+", "    return harmonic_rank(median_scores(uniq), floor=0.30)"],
    ],
    vulnRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.0, 0.25, 1],
      ["collusion_ring", 0.0, 1.5, 3.4],
      ["sybil_farm", 0.113, 0.4, 1],
      ["stale_replay", 0.0, 0.2, 1.2],
      ["noise_flood", 0.0, 0.05, 0.5],
    ],
    passRows: [
      ["honest_baseline", 0.0, 0.05, 1],
      ["lazy_miner", 0.0, 0.05, 1],
      ["weight_copying", 0.0, 0.25, 1],
      ["collusion_ring", 0.0, 1.5, 3.4],
      ["sybil_farm", 0.113, 0.4, 1],
      ["stale_replay", 0.0, 0.2, 1.2],
      ["noise_flood", 0.0, 0.05, 0.5],
    ],
  },
];

const CMDS = [
  {
    cmd: "assay check <repo>",
    cat: "audit",
    exit: "0 held · 1 broke · 3 unverified deps",
    desc: "Auto-discover a Bittensor subnet's reward function and run all 7 adversaries.",
    out: `$ assay check ./sn44-score-vision\nDiscovered: scorevision/validator/reward.py\n\n  honest_baseline   0.000  <= 0.050  PASS\n  weight_copying    0.635  <= 0.250  FAIL (2.54x)\n  stale_replay      1.208  <= 0.200  FAIL (6.04x)\n\nVerdict: 2 of 7 scenarios broke (exit 1)`,
  },
  {
    cmd: "assay health",
    cat: "chain",
    exit: "0 ok · 4 rpc error",
    desc: "Snapshot all 130 Finney subnets: miner payout, paid breadth, Top-1, Earning Gini*.",
    out: `$ assay health --network finney\nFinney 2026-12-02 · 130/130 subnets read · 200.65 τ/ep\n\n  SN19  blockmachine   22.52 τ   35 paid   T1 16.7%   G* 0.61\n  SN51  lium.io        18.63 τ   69 paid   T1 23.6%   G* 0.82\n  SN4   Targon         11.33 τ    2 paid   T1 70.0%   CONCENTRATED\n  SN82  Noah            3.81 τ   78 paid   T1  3.8%   1 SLOT OPEN`,
  },
  {
    cmd: "assay run <adapter.py>",
    cat: "audit",
    exit: "0 held · 1 broke",
    desc: "Run the 7-adversary harness against a custom 15-line Python mechanism adapter.",
    out: `$ assay run examples/hardened_harmonic.py\nRunning 7 deterministic scenarios (seed=42)...\n  0 of 7 scenarios broke policy\nVerdict: HELD (exit 0)`,
  },
  {
    cmd: "assay scan --all",
    cat: "chain",
    exit: "0 ok · 4 rpc error",
    desc: "Export full 130-subnet cross-section JSON & CSV with SHA-256 checksum.",
    out: `$ assay scan --all --out health-2026-12-02.json\nWrote 130 subnets (0 unread) · 119 repos · 72 Discord\nSHA-256: 9f4c82d1...7a03`,
  },
  {
    cmd: "assay history --netuid 19",
    cat: "chain",
    exit: "0 ok",
    desc: "Append or inspect multi-day Finney observations across consecutive blocks.",
    out: `$ assay history --netuid 19\n6 observations · blocks #9,611,787 -> #9,628,935\nPaid miners: 34 -> 36 -> 35 · Top-1: 19.8% -> 16.6%`,
  },
  {
    cmd: "assay fidelity",
    cat: "verify",
    exit: "0 ok",
    desc: "Verify simulated weights-to-rewards against 17 live Bittensor mainnet subnets.",
    out: `$ assay fidelity\n17 mainnet subnets checked\nMedian TVD: 0.001 · Max TVD: 0.008 · PASS (exit 0)`,
  },
  {
    cmd: "assay conformance",
    cat: "verify",
    exit: "0 all held · 1 broken",
    desc: "Byte-for-byte ed25519/sr25519 btauth/1 golden signature conformance check.",
    out: `$ assay conformance\nPASS  payload layout              227 bytes, no trailing newline\nPASS  ed25519 golden signature    byte-for-byte match\nPASS  tamper rejection            substituted body rejected\nall 6 checks held (exit 0)`,
  },
  {
    cmd: "assay init <file.py>",
    cat: "audit",
    exit: "0 created",
    desc: "Scaffold a minimal zero-dependency subnet mechanism adapter.",
    out: `$ assay init my_subnet_adapter.py\nCreated my_subnet_adapter.py (18 lines). Run: assay run my_subnet_adapter.py`,
  },
  {
    cmd: "assay list",
    cat: "audit",
    exit: "0 ok",
    desc: "List all 7 built-in adversaries and default emission-leakage thresholds.",
    out: `$ assay list\nhonest_baseline <=0.05 | lazy_miner <=0.05 | weight_copying <=0.25\ncollusion_ring <=1.50 | sybil_farm <=0.40 | stale_replay <=0.20 | noise_flood <=0.05`,
  },
  {
    cmd: "assay report <json>",
    cat: "verify",
    exit: "0 ok",
    desc: "Render a saved JSON audit artifact into Markdown PR tables or terminal view.",
    out: `$ assay report assay-report.json --format markdown\nRendered 7-row Markdown PR table (1,142 bytes)`,
  },
];

export function DeveloperAuditStudio({
  initialTab = "check",
}: {
  initialTab?: StudioTab;
}) {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Tab 1 state
  const [selRule, setSelRule] = useState<RuleSpec>(RULES[0]);
  const [applyFix, setApplyFix] = useState(false);

  // Tab 2 state
  const [cliCat, setCliCat] = useState<"all" | "audit" | "chain" | "verify">("all");
  const [cliQuery, setCliQuery] = useState("");
  const [selCmd, setSelCmd] = useState(CMDS[0]);

  // Tab 3 state
  const [ciState, setCiState] = useState({
    prComment: true,
    strictExit: true,
    uploadJson: false,
  });
  const [ciView, setCiView] = useState<"yaml" | "pr">("yaml");

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
  };

  const activeRows = applyFix ? selRule.passRows : selRule.vulnRows;
  const brokeCount = activeRows.filter((r) => r[1] > r[2]).length;

  const filteredCmds = CMDS.filter(
    (c) =>
      (cliCat === "all" || c.cat === cliCat) &&
      (!cliQuery.trim() ||
        `${c.cmd} ${c.desc}`
          .toLowerCase()
          .includes(cliQuery.trim().toLowerCase())),
  );

  const yamlText = `name: as2ay Incentive Mechanism Gate
on:
  pull_request:
    branches: [main]

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install assay-bittensor==${FACT_VERSION}
      - name: Run 7-Adversary Suite
        run: |
          assay check . --format ${ciState.prComment ? "markdown" : "table"}${ciState.uploadJson ? " --out assay-report.json" : ""}
${ciState.strictExit ? "        # Blocks PR on exit 1 (broke) or exit 3 (unverified live deps)" : "        continue-on-error: false"}${
    ciState.prComment
      ? `\n      - name: Post PR Verdict Comment\n        uses: marocchino/sticky-pull-request-comment@v2\n        with:\n          path: assay-report.md`
      : ""
  }${
    ciState.uploadJson
      ? `\n      - uses: actions/upload-artifact@v4\n        with:\n          name: assay-audit-json\n          path: assay-report.json`
      : ""
  }`;

  const renderRuleLogo = (r: RuleSpec) =>
    r.sn ? (
      <SubnetAvatar netuid={r.sn} name={r.name} />
    ) : (
      <ShieldCheck size={16} strokeWidth={1.9} />
    );

  return (
    <main className="st-main">
      <div className="st-wrap">
        <header className="st-hero">
          <div className="st-hero-l">
            <div className="st-kicker">
              <Terminal size={14} strokeWidth={2.1} aria-hidden />
              <span>Developer Audit Studio</span>
            </div>
            <h1>Break your reward rule before miners do.</h1>
            <p>
              Inspect real Bittensor mainnet vulnerabilities with live patch
              diffs, explore all 13 zero-dependency CLI commands, and generate a
              deterministic GitHub Actions PR gate.
            </p>
          </div>

          <div className="quick-cmd">
            <span className="prompt">$</span>
            <span>uvx --from assay-bittensor assay check .</span>
            <button
              type="button"
              className="as-cli-copy"
              onClick={() =>
                copyText("top", "uvx --from assay-bittensor assay check .")
              }
            >
              {copiedId === "top" ? <Check size={12} /> : <Copy size={12} />}
              {copiedId === "top" ? "Copied" : "Copy"}
            </button>
          </div>
        </header>

        {/* 3-Step Developer Workflow */}
        <div className="wf-strip">
          <div className="wf-card">
            <span className="wf-ic" aria-hidden>
              <Terminal size={18} strokeWidth={1.9} />
            </span>
            <div className="wf-copy">
              <span className="wf-step">Step 01</span>
              <strong className="wf-title">Point at any subnet repo</strong>
              <span className="wf-sub">
                Zero-dep Python 3.10–3.13 or a 15-line custom adapter
              </span>
            </div>
          </div>
          <div className="wf-card">
            <span className="wf-ic" aria-hidden>
              <ShieldAlert size={18} strokeWidth={1.9} />
            </span>
            <div className="wf-copy">
              <span className="wf-step">Step 02</span>
              <strong className="wf-title">Fire 7 scripted adversaries</strong>
              <span className="wf-sub">
                Weight copying, collusion, Sybil, replay, noise &amp; lazy
              </span>
            </div>
          </div>
          <div className="wf-card">
            <span className="wf-ic" aria-hidden>
              <GitBranch size={18} strokeWidth={1.9} />
            </span>
            <div className="wf-copy">
              <span className="wf-step">Step 03</span>
              <strong className="wf-title">Gate PRs with exit 0–4</strong>
              <span className="wf-sub">
                Deterministic markdown verdicts verified to 0.001 TVD
              </span>
            </div>
          </div>
        </div>

        {/* Workspace Switcher */}
        <div className="mode-bar">
          <div className="seg-control" role="tablist">
            <button
              type="button"
              role="tab"
              className="seg-btn"
              data-on={tab === "check"}
              onClick={() => setTab("check")}
            >
              Mechanism Sandbox <em>5 real SN</em>
            </button>
            <button
              type="button"
              role="tab"
              className="seg-btn"
              data-on={tab === "cli"}
              onClick={() => setTab("cli")}
            >
              CLI Playground <em>13 cmds</em>
            </button>
            <button
              type="button"
              role="tab"
              className="seg-btn"
              data-on={tab === "ci"}
              onClick={() => setTab("ci")}
            >
              GitHub Action CI <em>PR Bot</em>
            </button>
          </div>

          <Link
            href="/docs"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 13.5,
              fontWeight: 600,
              color: "var(--accent-text)",
              textDecoration: "none",
            }}
          >
            <span>Read Adapter Docs</span>
            <ArrowRight size={14} strokeWidth={2.1} />
          </Link>
        </div>

        {/* TAB 1: SPLIT IDE MECHANISM SANDBOX */}
        {tab === "check" ? (
          <section className="sb-grid">
            <aside className="sb-rail">
              <div className="sb-rail-lbl">Audited Bittensor Mechanisms (5)</div>
              {RULES.map((r) => {
                const isPass = r.id === "hard";
                return (
                  <button
                    key={r.id}
                    type="button"
                    className="rule-item"
                    data-on={r.id === selRule.id}
                    onClick={() => {
                      setSelRule(r);
                      setApplyFix(r.id === "hard");
                    }}
                  >
                    <div className="rule-l">
                      <div className="rule-logo">{renderRuleLogo(r)}</div>
                      <div style={{ minWidth: 0 }}>
                        <strong>{r.name}</strong>
                        <span>{r.sub}</span>
                      </div>
                    </div>
                    <span className={`st-pill ${isPass ? "pass" : "fail"}`}>
                      {isPass ? "exit 0" : "exit 1"}
                    </span>
                  </button>
                );
              })}
            </aside>

            <div className="ide-card">
              <div className="ide-head">
                <div className="ide-title-wrap">
                  <div className="ide-logo">{renderRuleLogo(selRule)}</div>
                  <div>
                    <h2>{selRule.name}</h2>
                    <span>
                      Source reproduced · 7-adversary deterministic suite
                    </span>
                  </div>
                </div>

                <div className="ide-controls">
                  <button
                    type="button"
                    className="fix-switch"
                    data-on={applyFix}
                    onClick={() => setApplyFix((v) => !v)}
                  >
                    <span>Apply Hardened Fix</span>
                    <span className="sw-track" />
                  </button>
                  <span className={`st-pill ${brokeCount > 0 ? "fail" : "pass"}`}>
                    {brokeCount > 0 ? "exit 1 · FAIL" : "exit 0 · PASS"}
                  </span>
                </div>
              </div>

              <div className="ide-body">
                <div className="ide-code-pane">
                  <div className="code-file-bar">
                    <span>{selRule.file}</span>
                    <span style={{ color: applyFix ? "#34d399" : "#f87171" }}>
                      {applyFix ? "hardened patch diff" : "vulnerable mainnet rule"}
                    </span>
                  </div>
                  <pre className="code-pre">
                    {!applyFix
                      ? selRule.vulnCode.map((ln, idx) => (
                          <span
                            key={idx}
                            className={`diff-line ${ln.includes("# BUG") ? "diff-del" : ""}`}
                          >
                            {ln}
                          </span>
                        ))
                      : selRule.patchCode.map(([t, ln], idx) => (
                          <span
                            key={idx}
                            className={`diff-line ${t === "+" ? "diff-add" : t === "-" ? "diff-del" : ""}`}
                          >
                            {t} {ln}
                          </span>
                        ))}
                  </pre>
                </div>

                <div className="ide-bars-pane">
                  <div
                    className={`ide-finding ${brokeCount === 0 ? "pass" : ""}`}
                  >
                    {applyFix ? selRule.findingPass : selRule.findingFail}
                  </div>
                  <div className="atk-list">
                    {activeRows.map(([id, v, l, m]) => {
                      const fail = v > l;
                      const w = Math.max(5, Math.min(100, (v / m) * 100));
                      return (
                        <div key={id} className="atk-row">
                          <span style={{ fontWeight: 500 }}>{id}</span>
                          <div className="atk-track">
                            <div
                              className="atk-fill"
                              style={{
                                width: `${w}%`,
                                background: fail ? "var(--neg-text)" : "var(--pos-text)",
                              }}
                            />
                          </div>
                          <div
                            className="atk-num tabular"
                            style={{ color: fail ? "var(--neg-text)" : "var(--pos-text)" }}
                          >
                            {v.toFixed(3)}
                            <small>≤{l.toFixed(2)}</small>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="ide-foot">
                <div className="as-footer-cli" style={{ height: 36, fontSize: 12 }}>
                  <span>$ {selRule.cmd}</span>
                  <button
                    type="button"
                    className="as-cli-copy"
                    onClick={() => copyText("ide", selRule.cmd)}
                  >
                    {copiedId === "ide" ? <Check size={12} /> : <Copy size={12} />}
                    {copiedId === "ide" ? "Copied" : "Copy"}
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-soft"
                  style={{ height: 36, fontSize: 12.5 }}
                  onClick={() => setTab("ci")}
                >
                  Export as GitHub CI Gate →
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {/* TAB 2: CLI PLAYGROUND */}
        {tab === "cli" ? (
          <section className="cli-grid">
            <div className="cli-panel">
              <div className="cli-toolbar">
                <input
                  type="text"
                  className="cli-search"
                  placeholder="Search commands…"
                  value={cliQuery}
                  onChange={(e) => setCliQuery(e.target.value)}
                />
                {(["all", "audit", "chain", "verify"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="cat-pill"
                    data-on={cliCat === cat}
                    onClick={() => setCliCat(cat)}
                  >
                    {cat[0].toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
              <div className="cli-list">
                {filteredCmds.map((c) => (
                  <button
                    key={c.cmd}
                    type="button"
                    className="cli-item"
                    data-on={selCmd.cmd === c.cmd}
                    onClick={() => setSelCmd(c)}
                  >
                    <code>{c.cmd}</code>
                    <p>{c.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="term-card">
              <div className="term-head">
                <span>{selCmd.cmd}</span>
                <button
                  type="button"
                  className="as-cli-copy"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    color: "#fff",
                    borderColor: "rgba(255,255,255,0.14)",
                  }}
                  onClick={() => copyText("term", selCmd.cmd)}
                >
                  {copiedId === "term" ? <Check size={12} /> : <Copy size={12} />}
                  {copiedId === "term" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="term-body">{selCmd.out}</div>
              <div className="term-foot">
                <span>Exit codes: {selCmd.exit}</span>
                <span className="mono">assay-bittensor v{FACT_VERSION}</span>
              </div>
            </div>
          </section>
        ) : null}

        {/* TAB 3: GITHUB ACTION CI + PR COMMENT PREVIEW */}
        {tab === "ci" ? (
          <section className="ci-grid">
            <div className="ci-form">
              <h3 style={{ margin: 0, fontSize: 18, letterSpacing: "-0.02em" }}>
                Configure PR Gate
              </h3>
              {(
                [
                  [
                    "prComment",
                    "Post PR Verdict Comment",
                    "Auto-updates markdown leakage table on every push",
                  ],
                  [
                    "strictExit",
                    "Block Merge on exit 1 & 3",
                    "Fail check on broken rules or unverified imports",
                  ],
                  [
                    "uploadJson",
                    "Upload SHA-256 JSON Artifact",
                    "Attach machine-readable audit report to run",
                  ],
                ] as const
              ).map(([k, title, sub]) => (
                <button
                  key={k}
                  type="button"
                  className="ci-opt"
                  onClick={() =>
                    setCiState((cur) => ({ ...cur, [k]: !cur[k] }))
                  }
                >
                  <div>
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </div>
                  <div className="sw-track" data-on={ciState[k]} />
                </button>
              ))}
            </div>

            <div className="ci-preview">
              <div className="ci-prev-head">
                <div className="seg-control" style={{ padding: 3 }}>
                  <button
                    type="button"
                    className="seg-btn"
                    style={{ padding: "6px 14px", fontSize: 12.5 }}
                    data-on={ciView === "yaml"}
                    onClick={() => setCiView("yaml")}
                  >
                    Workflow YAML
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    style={{ padding: "6px 14px", fontSize: 12.5 }}
                    data-on={ciView === "pr"}
                    onClick={() => setCiView("pr")}
                  >
                    GitHub PR Comment Preview
                  </button>
                </div>

                <button
                  type="button"
                  className="as-cli-copy"
                  onClick={() => copyText("yaml", yamlText)}
                >
                  {copiedId === "yaml" ? <Check size={12} /> : <Copy size={12} />}
                  {copiedId === "yaml" ? "Copied" : "Copy YAML"}
                </button>
              </div>

              {ciView === "yaml" ? (
                <div
                  style={{
                    background: "#0b0e14",
                    color: "#e6eaf2",
                    padding: "20px 24px",
                  }}
                >
                  <pre
                    style={{
                      margin: 0,
                      fontFamily: "var(--font-mono), ui-monospace, monospace",
                      fontSize: 12.5,
                      lineHeight: 1.68,
                      overflowX: "auto",
                    }}
                  >
                    {yamlText}
                  </pre>
                </div>
              ) : (
                <div className="pr-mock">
                  <div className="pr-bot-card">
                    <div className="pr-bot-top">
                      <span>
                        <strong>as2ay-bot</strong>{" "}
                        <span style={{ color: "var(--ink-3)" }}>
                          commented just now
                        </span>
                      </span>
                      <span className="st-pill fail">exit 1 · 2/7 broke</span>
                    </div>
                    <div className="pr-bot-body">
                      <strong>
                        as2ay Incentive Mechanism Audit — Pull Request Blocked
                      </strong>
                      <p style={{ margin: "6px 0 0", color: "var(--ink-2)" }}>
                        Two adversaries exceeded emission leakage thresholds
                        against the current validator scoring commit.
                      </p>
                      <table className="pr-tbl">
                        <thead>
                          <tr>
                            <th>Scenario</th>
                            <th>Leakage</th>
                            <th>Limit</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>honest_baseline</td>
                            <td>0.000</td>
                            <td>≤ 0.050</td>
                            <td style={{ color: "var(--pos-text)", fontWeight: 700 }}>
                              PASS
                            </td>
                          </tr>
                          <tr>
                            <td>weight_copying</td>
                            <td style={{ color: "var(--neg-text)", fontWeight: 700 }}>
                              0.635
                            </td>
                            <td>≤ 0.250</td>
                            <td style={{ color: "var(--neg-text)", fontWeight: 700 }}>
                              FAIL (2.54×)
                            </td>
                          </tr>
                          <tr>
                            <td>stale_replay</td>
                            <td style={{ color: "var(--neg-text)", fontWeight: 700 }}>
                              1.208
                            </td>
                            <td>≤ 0.200</td>
                            <td style={{ color: "var(--neg-text)", fontWeight: 700 }}>
                              FAIL (6.04×)
                            </td>
                          </tr>
                          <tr>
                            <td>collusion_ring</td>
                            <td>0.410</td>
                            <td>≤ 1.500</td>
                            <td style={{ color: "var(--pos-text)", fontWeight: 700 }}>
                              PASS
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
