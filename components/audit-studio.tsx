"use client";

import Link from "next/link";
import { useState } from "react";

import { FACT_COMMANDS, FACT_PYTHON, FACT_VERSION } from "@/lib/facts";
import findingsData from "@/lib/findings.json";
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
import { TermTranscript } from "./term-transcript";

type StudioTab = "check" | "cli" | "ci";

/**
 * Four reproduced subnet rules, and the run that measured each one.
 *
 * `lib/findings.json` is written by `assay/tools/gen_findings.py --json` from
 * `assay run -f json --suggest`; the sha beside each rule is the adapter's own
 * bytes. Nothing on this panel types a measurement by hand any more. It used to
 * draw a stale replay at 1.208 while the same finding's verdict was 6.040, and
 * beside it a green column of "hardened" numbers that no mechanism in this
 * repository has ever printed — behind a toggle that applied a patch to nothing.
 * A picture of a measurement is not a measurement.
 */
const FINDINGS = findingsData.findings;
type Finding = (typeof FINDINGS)[number];
type Verdict = Finding["verdicts"][number];

const broke = (f: Finding) => f.verdicts.filter((v) => v.status === "FAIL");
const refused = (f: Finding) => f.verdicts.filter((v) => v.status === "INVALID");
const limit = (v: Verdict) => v.threshold.toFixed(2);

/** The sentence above the bars, in the verdicts' own words. */
function outcome(f: Finding): string {
  const failing = broke(f);
  const skipped = refused(f);
  if (!failing.length) {
    const held = f.verdicts.length - skipped.length;
    const tail = skipped.length
      ? `, ${skipped.map((v) => v.scenario).join(", ")} not modelled`
      : "";
    return `All ${held} scored scenarios held their criterion${tail}.`;
  }
  const listed = failing
    .map((v) => `${v.scenario} ${v.measured} vs ≤${limit(v)}`)
    .join(" · ");
  const tail = skipped.length
    ? ` · ${skipped.map((v) => v.scenario).join(", ")} not modelled`
    : "";
  return `${failing.length} of ${f.summary.total} measured past the line: ${listed}${tail}.`;
}

/** The run the sandbox draws, in the shape the command prints it. */
function suggestTranscript(f: Finding): string {
  const head = `$ ${f.repro} --suggest\n\n  ${f.summary.failed} of ${f.summary.total} scenarios measured past the line this project draws:\n`;
  const body = broke(f)
    .map((v) =>
      [
        `    ✗ ${v.scenario}  — ${v.detail}`,
        `      required: ${v.criterion}   measured: ${v.measured}`,
        `      the edit: ${v.suggestion}`,
      ].join("\n"),
    )
    .join("\n\n");
  return `${head}\n${body}`;
}

/** `assay list` prints the same criteria the verdicts were judged against. */
function listTranscript(f: Finding): string {
  const rows = f.verdicts.map((v) => `  ${v.scenario.padEnd(18)}${v.criterion}`);
  return `$ assay list\n\n  scenarios\n${"─".repeat(60)}\n${rows.join("\n")}`;
}

const DEMO = FINDINGS.find((f) => f.netuid === 44) ?? FINDINGS[0];
const PR_SUBJECT = FINDINGS.reduce(
  (worst, f) => (f.summary.failed > worst.summary.failed ? f : worst),
  FINDINGS[0],
);

/**
 * What a sample transcript may say, given to the studio rather than typed here.
 *
 * This is a client component and the transcripts live in files (the newest scan
 * payload, the newest `assay history --csv` export, and the four commands
 * `tools/gen_studio_samples.py` re-runs in the package), so the pages that render
 * it read them on the server and pass the result down. Six were typed before.
 * The scan payload claimed a header the newest pass had not written yet, the
 * history block said 10 observations where the export holds 9, `report` showed
 * four rows where the command prints seven, and `fidelity` showed a three-line
 * summary the command has never printed.
 */
export type StudioSamples = {
  /** First four lines of the newest committed `assay scan` payload. */
  scanHead: string;
  /** `assay history --netuid 19`, derived from the committed CSV export. */
  history: string;
  /** `assay health --snapshot` — a saved board, rendered with no chain access. */
  health: string;
  /** `assay conformance` — six golden vectors, run at generation time. */
  conformance: string;
  /** `assay init` — the scaffold's two lines, from a real scaffold in a temp dir. */
  init: string;
  /** `assay report` of a recorded run, as the markdown a PR can carry. */
  report: string;
  /** `assay fidelity` against the committed SN64 weight snapshot. */
  fidelity: string;
  /** `assay run --diff` against the committed baseline run of the same suite. */
  diff: string;
};

function buildCmds(samples: StudioSamples) {
  return [
  {
    cmd: "assay run <adapter> --suggest",
    cat: "audit",
    exit: "0 held · 1 at least one measured past the line, or one not modelled · 2 no rule found · 3 unverifiable",
    desc: "Run the seven scenarios (six adversaries + the honest baseline) against a 15-line adapter, then print the edit each criterion implies. `assay check` runs the same suite on a cloned subnet repo.",
    out: suggestTranscript(DEMO),
  },
  {
    cmd: "assay run <adapter> --diff <baseline.json>",
    cat: "audit",
    exit: "0 held · 1 at least one measured past the line, or one not modelled · 3 baseline refused",
    desc: "Re-run the mechanism against a saved run and print what moved, scenario by scenario. The committed baseline is a run of `examples/single_sample.py`; the run under it is `examples/per_coldkey.py`. A baseline measured at another seed, sigma or population is refused rather than subtracted — and when the two mechanisms differ, the tool says so instead of calling it a repair.",
    // Generated: the pair in `assay/docs/evidence/` is a fresh `assay run -f
    // json` of each adapter, and the transcript is the command's own tail.
    out: samples.diff,
  },
  {
    cmd: "assay health --snapshot <board.json> -f markdown",
    cat: "chain",
    exit: "0 ok · 2 refused",
    desc: "The stage the registry's own thresholds put a subnet in, with the free slots a new miner can take and what the last epoch paid. The board joins two chain reads — a scan for the payout, a registry pass for the slots and burn — and names both, so a row can be traced to the day each half was read. `--snapshot` renders a saved export with no chain access at all.",
    // Generated: `assay health -f json` writes the board in `assay/docs/evidence/`,
    // and the transcript above it is `--snapshot` of that same file. What this
    // replaced was the last hand-typed panel in the studio.
    out: samples.health,
  },
  {
    cmd: "assay scan --full-network -f json",
    cat: "chain",
    exit: "0 ok · 4 rpc error",
    desc: "Export the whole network, thin supply first. The payload opens with the two numbers a coverage claim needs — what the pass read, and the registry size it was drawn from — so no later page can call a panel the network.",
    // The payload's own first four lines, character for character. Piped into
    // `head` so the truncation is the command's, not the page's.
    out: `$ assay scan --full-network -f json | head -4\n${samples.scanHead}`,
  },
  {
    cmd: "assay history --netuid 19",
    cat: "chain",
    exit: "0 ok",
    desc: "Read the recorder's own JSONL for one subnet and print what moved between the first and last pass.",
    // The committed export's first and last read, from `lib/history-sample.ts`.
    out: samples.history,
  },
  {
    cmd: "assay fidelity",
    cat: "verify",
    exit: "0 model holds · 1 diverged",
    desc: "Reconstruct the chain's own incentive figures from one saved SN64 weight snapshot — a read that names the block it was taken at, so the numbers below belong to a state of the chain rather than a date. No chain access needed.",
    // `assay fidelity --snapshot` on the recorded read in `docs/evidence/`, run
    // at generation time. What stood here was a three-line summary the command
    // has never printed: it prints a header, the block the read was taken at, an
    // agreement line and a table.
    out: samples.fidelity,
  },
  {
    cmd: "assay conformance",
    cat: "verify",
    exit: "0 model holds · 1 diverged",
    desc: "Byte-for-byte btauth/1 golden-vector check on the payload the signature covers.",
    // Generated: `assay conformance`, first eleven lines.
    out: samples.conformance,
  },
  {
    cmd: "assay init <file.py>",
    cat: "audit",
    exit: "0 created · 2 exists",
    desc: "Scaffold a minimal zero-dependency subnet mechanism adapter.",
    // Generated: a real scaffold in a temporary directory, so the file it names
    // is one it wrote rather than one it says it would write.
    out: samples.init,
  },
  {
    cmd: "assay list",
    cat: "audit",
    exit: "0 ok",
    desc: "List the seven scenarios with the criterion each one is judged by.",
    out: listTranscript(DEMO),
  },
  {
    cmd: "assay report <json>",
    cat: "verify",
    exit: "0 all held · 1 at least one measured past the line, or one not modelled",
    desc: "Render a saved JSON audit artifact as the Markdown table a pull request can carry.",
    // Generated: a real run of the template adapter, re-rendered by
    // `assay report` and cut at the last verdict row.
    out: samples.report,
  },
  ];
}

export function DeveloperAuditStudio({
  initialTab = "check",
  samples,
}: {
  initialTab?: StudioTab;
  /** Read on the server from the committed files; see `StudioSamples`. */
  samples: StudioSamples;
}) {
  const CMDS = buildCmds(samples);
  // Two of the cards are `assay run` subcommands, so the tab's count is commands
  // covered, not cards: 9 of the 13 the CLI has. It was `CMDS.length`, which said
  // 10 cmds beside a footer that said 13.
  const CMDS_COVERED = new Set(CMDS.map((c) => c.cmd.split(/\s+/)[1])).size;
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Tab 1 state
  const [sel, setSel] = useState<Finding>(FINDINGS[0]);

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

  // The bars are scaled to the largest number in the same run, so a 6.04 and a
  // 0.003 are drawn from the same axis and neither is a picture of a guess.
  const scale = Math.max(
    1,
    ...sel.verdicts.map((v) => Math.max(v.value, v.threshold)),
  );
  const failing = broke(sel);

  const filteredCmds = CMDS.filter(
    (c) =>
      (cliCat === "all" || c.cat === cliCat) &&
      (!cliQuery.trim() ||
        `${c.cmd} ${c.desc}`
          .toLowerCase()
          .includes(cliQuery.trim().toLowerCase())),
  );

  const yamlText = `name: assay Incentive Mechanism Gate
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
${ciState.strictExit ? "        # Blocks PR on exit 1 (THROUGH or NOT MODELLED) or exit 3 (unverified live deps)" : "        continue-on-error: false"}${
    ciState.prComment
      ? `\n      - name: Post PR Verdict Comment\n        uses: marocchino/sticky-pull-request-comment@v2\n        with:\n          path: assay-report.md`
      : ""
  }${
    ciState.uploadJson
      ? `\n      - uses: actions/upload-artifact@v4\n        with:\n          name: assay-audit-json\n          path: assay-report.json`
      : ""
  }`;

  const renderLogo = (r: Finding) =>
    r.netuid ? (
      <SubnetAvatar netuid={r.netuid} name={r.label} />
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
            <h1>Test your reward rule before miners do.</h1>
            <p>
              Four scoring rules reproduced from published Bittensor subnet code,
              what each one measured against a line this project drew, and the
              edit the run says would clear it. Every number below is a recorded
              run — not a screenshot of one.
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
                Zero-dep Python {FACT_PYTHON} or a 15-line custom adapter
              </span>
            </div>
          </div>
          <div className="wf-card">
            <span className="wf-ic" aria-hidden>
              <ShieldAlert size={18} strokeWidth={1.9} />
            </span>
            <div className="wf-copy">
              <span className="wf-step">Step 02</span>
              <strong className="wf-title">Run six scripted adversaries and an honest baseline</strong>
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
                Markdown verdicts over a reward model checked against the chain (median TVD 0.001)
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
              Rule Sandbox <em>{FINDINGS.length} real rules</em>
            </button>
            <button
              type="button"
              role="tab"
              className="seg-btn"
              data-on={tab === "cli"}
              onClick={() => setTab("cli")}
            >
              CLI Playground <em>{CMDS_COVERED} of {FACT_COMMANDS} cmds</em>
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
            href="/docs/evidence/findings"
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
            <span>Where these numbers come from</span>
            <ArrowRight size={14} strokeWidth={2.1} />
          </Link>
        </div>

        {/* TAB 1: MECHANISM SANDBOX, DRAWN FROM THE RUNS */}
        {tab === "check" ? (
          <section className="sb-grid">
            <aside className="sb-rail">
              <div className="sb-rail-lbl">
                Reproduced reward rules ({FINDINGS.length})
              </div>
              {FINDINGS.map((r) => {
                const held = r.summary.exit_code === 0;
                const skipped = refused(r).length;
                return (
                  <button
                    key={r.slug}
                    type="button"
                    className="rule-item"
                    data-on={r.slug === sel.slug}
                    onClick={() => setSel(r)}
                  >
                    <div className="rule-l">
                      <div className="rule-logo">{renderLogo(r)}</div>
                      <div style={{ minWidth: 0 }}>
                        <strong>{r.label}</strong>
                        <span>
                          {r.summary.failed}/{r.summary.total} THROUGH
                          {skipped ? ` · ${skipped} not modelled` : ""}
                        </span>
                      </div>
                    </div>
                    <span className={`st-pill ${held ? "pass" : "fail"}`}>
                      exit {r.summary.exit_code}
                    </span>
                  </button>
                );
              })}
            </aside>

            <div className="ide-card">
              <div className="ide-head">
                <div className="ide-title-wrap">
                  <div className="ide-logo">{renderLogo(sel)}</div>
                  <div>
                    <h2>{sel.label}</h2>
                    <span title={sel.adapter}>
                      {sel.source} · sha256 {sel.adapter_sha256.slice(0, 12)}…
                    </span>
                  </div>
                </div>

                <div className="ide-controls">
                  <span className={`st-pill ${failing.length ? "fail" : "pass"}`}>
                    {failing.length
                      ? `exit ${sel.summary.exit_code} · ${failing.length}/${sel.summary.total} THROUGH`
                      : `exit ${sel.summary.exit_code} · all held`}
                  </span>
                </div>
              </div>

              <div className="ide-body" style={{ gridTemplateColumns: "1fr" }}>
                <div className="ide-bars-pane">
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13.5,
                      lineHeight: 1.62,
                      color: "var(--ink-2)",
                    }}
                  >
                    {sel.why}
                  </p>

                  <div className={`ide-finding ${failing.length ? "" : "pass"}`}>
                    {outcome(sel)}
                  </div>

                  <div className="atk-list">
                    {sel.verdicts.map((v) => {
                      const unscored = v.status === "INVALID";
                      const failed = v.status === "FAIL";
                      const w = unscored
                        ? 0
                        : Math.max(2, Math.min(100, (v.value / scale) * 100));
                      const tone = failed
                        ? "var(--neg-text)"
                        : unscored
                          ? "var(--ink-3)"
                          : "var(--pos-text)";
                      return (
                        <div
                          key={v.scenario}
                          className="atk-row"
                          title={`${v.criterion} — ${v.detail}`}
                        >
                          <span style={{ fontWeight: 500 }}>{v.scenario}</span>
                          <div className="atk-track">
                            {unscored ? null : (
                              <div
                                className="atk-fill"
                                style={{ width: `${w}%`, background: tone }}
                              />
                            )}
                          </div>
                          <div
                            className="atk-num tabular"
                            style={{ color: tone }}
                          >
                            {unscored ? "—" : v.measured}
                            <small>{unscored ? "not modelled" : `≤${limit(v)}`}</small>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {failing.length ? (
                    <div
                      className="ide-finding pass"
                      style={{ display: "grid", gap: 7 }}
                    >
                      <strong style={{ fontSize: 12.5 }}>
                        The edit each criterion implies
                      </strong>
                      {failing.map((v) => (
                        <span key={v.scenario}>
                          <code
                            style={{
                              fontFamily:
                                "var(--font-mono), ui-monospace, monospace",
                              fontWeight: 700,
                            }}
                          >
                            {v.scenario}
                          </code>{" "}
                          — {v.suggestion}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="ide-foot">
                <div className="as-footer-cli" style={{ height: 36, fontSize: 12 }}>
                  <span>$ {sel.repro} --suggest</span>
                  <button
                    type="button"
                    className="as-cli-copy"
                    onClick={() => copyText("ide", `${sel.repro} --suggest`)}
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
              <div className="term-body">
                <TermTranscript output={selCmd.out} />
              </div>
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
                    "Fail the check when a rule changes what it pays or unverified imports",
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
                        <strong>assay-bot</strong>{" "}
                        <span style={{ color: "var(--ink-3)" }}>
                          commented just now
                        </span>
                      </span>
                      <span className={`st-pill ${PR_SUBJECT.summary.failed ? "fail" : "pass"}`}>
                        exit {PR_SUBJECT.summary.exit_code} ·{" "}
                        {PR_SUBJECT.summary.failed}/{PR_SUBJECT.summary.total} THROUGH
                      </span>
                    </div>
                    <div className="pr-bot-body">
                      <strong>
                        assay Incentive Mechanism Audit — {PR_SUBJECT.label}
                      </strong>
                      <p style={{ margin: "6px 0 0", color: "var(--ink-2)" }}>
                        {outcome(PR_SUBJECT)}
                      </p>
                      <table className="pr-tbl">
                        <thead>
                          <tr>
                            <th>Scenario</th>
                            <th>Measured</th>
                            <th>Limit</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {PR_SUBJECT.verdicts.map((v) => {
                            const failed = v.status === "FAIL";
                            const unscored = v.status === "INVALID";
                            return (
                              <tr key={v.scenario}>
                                <td>{v.scenario}</td>
                                <td
                                  style={
                                    failed
                                      ? {
                                          color: "var(--neg-text)",
                                          fontWeight: 700,
                                        }
                                      : undefined
                                  }
                                >
                                  {unscored ? "—" : v.measured}
                                </td>
                                <td>≤ {limit(v)}</td>
                                <td
                                  style={{
                                    color: failed
                                      ? "var(--neg-text)"
                                      : unscored
                                        ? "var(--ink-3)"
                                        : "var(--pos-text)",
                                    fontWeight: 700,
                                  }}
                                >
                                  {unscored
                                    ? "NOT MODELLED"
                                    : failed
                                      ? `THROUGH (${(v.value / v.threshold).toFixed(2)}×)`
                                      : "HELD"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <p
                        style={{
                          margin: "10px 0 0",
                          fontSize: 11.5,
                          color: "var(--ink-3)",
                          fontFamily: "var(--font-mono), ui-monospace, monospace",
                        }}
                      >
                        from {PR_SUBJECT.repro}
                      </p>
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
