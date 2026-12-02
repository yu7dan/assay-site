"use client";

import { useMemo, useState } from "react";
import { Check, GitPullRequest, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { ShikiCode } from "@/components/shiki-code";

const ALL_SCENARIOS = [
  "honest_baseline",
  "lazy_miner",
  "weight_copying",
  "collusion_ring",
  "sybil_farm",
  "stale_replay",
  "noise_flood",
] as const;

const PRESETS = [
  { label: "Custom adapter", path: "path/to/your_adapter.py" },
  { label: "SN44 Score Vision", path: "examples/real/sn44_score_vision.py" },
  { label: "SN34 BitMind", path: "examples/real/sn34_generator_pay.py" },
];

export function CiBuilder({ version }: { version: string }) {
  const [mechanism, setMechanism] = useState("path/to/your_adapter.py");
  const [failOnRegression, setFailOnRegression] = useState(true);
  const [pythonVer, setPythonVer] = useState("3.12");
  const [seed, setSeed] = useState("0");
  const [sigma, setSigma] = useState("0.12");
  const [selected, setSelected] = useState<string[]>([...ALL_SCENARIOS]);

  const toggleScenario = (s: string) => {
    setSelected((prev) => {
      if (prev.includes(s)) {
        if (prev.length === 1) return prev;
        return prev.filter((x) => x !== s);
      }
      return [...prev, s];
    });
  };

  const allSelected = selected.length === ALL_SCENARIOS.length;

  const yaml = useMemo(() => {
    const lines = [
      "name: assay",
      "on:",
      "  push:",
      "    branches: [main]",
      "  pull_request:",
      "",
      "jobs:",
      "  mechanism-audit:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - uses: actions/checkout@v4",
      `      - uses: yu7dan/assay@v${version}`,
      "        with:",
      `          mechanism: ${mechanism.trim() || "path/to/your_adapter.py"}`,
    ];
    if (!allSelected) {
      lines.push(`          scenarios: "${selected.join(",")}"`);
    }
    if (seed.trim() && seed.trim() !== "0") {
      lines.push(`          seed: "${seed.trim()}"`);
    }
    if (sigma.trim() && sigma.trim() !== "0.12") {
      lines.push(`          sigma: "${sigma.trim()}"`);
    }
    if (pythonVer !== "3.12") {
      lines.push(`          python-version: "${pythonVer}"`);
    }
    lines.push(
      `          fail-on-regression: "${failOnRegression ? "true" : "false"}"`,
    );
    return lines.join("\n");
  }, [
    version,
    mechanism,
    allSelected,
    selected,
    seed,
    sigma,
    pythonVer,
    failOnRegression,
  ]);

  const previewRows = [
    { s: "honest_baseline", ok: true, val: "0.000", lim: "≤ 0.05" },
    { s: "lazy_miner", ok: true, val: "0.000", lim: "≤ 0.05" },
    { s: "weight_copying", ok: false, val: "0.635", lim: "≤ 0.25" },
    { s: "collusion_ring", ok: true, val: "0.000", lim: "≤ 1.50" },
    { s: "sybil_farm", ok: true, val: "0.003", lim: "≤ 0.40" },
    { s: "stale_replay", ok: false, val: "6.040", lim: "≤ 0.20" },
    { s: "noise_flood", ok: true, val: "0.000", lim: "≤ 0.05" },
  ].filter((r) => selected.includes(r.s));

  const fails = previewRows.filter((r) => !r.ok).length;

  return (
    <div className="ci-grid">
      {/* Left: Visual Workflow Configurator */}
      <section className="ci-form">
        <div className="ci-form-head">
          <span className="sup-card-kicker">WORKFLOW CONFIGURATOR</span>
          <h2 className="ci-form-title">Generate your PR gate</h2>
        </div>

        <div className="ci-field">
          <label htmlFor="ci-mech">Mechanism adapter path</label>
          <input
            id="ci-mech"
            type="text"
            value={mechanism}
            onChange={(e) => setMechanism(e.target.value)}
            className="ci-input"
          />
          <div className="ci-presets">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="tr-cf-pill"
                data-on={mechanism === p.path}
                onClick={() => setMechanism(p.path)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ci-row-2">
          <div className="ci-field">
            <label htmlFor="ci-py">Python version</label>
            <select
              id="ci-py"
              value={pythonVer}
              onChange={(e) => setPythonVer(e.target.value)}
              className="ci-select"
            >
              <option value="3.10">Python 3.10</option>
              <option value="3.11">Python 3.11</option>
              <option value="3.12">Python 3.12 (recommended)</option>
              <option value="3.13">Python 3.13</option>
            </select>
          </div>

          <div className="ci-field">
            <label>Regression gate</label>
            <button
              type="button"
              className="ci-toggle"
              data-on={failOnRegression}
              onClick={() => setFailOnRegression((v) => !v)}
            >
              <span>
                {failOnRegression
                  ? "Fail PR on any exploit"
                  : "Report-only (non-blocking)"}
              </span>
              <span className="ci-switch" data-on={failOnRegression} />
            </button>
          </div>
        </div>

        <div className="ci-row-2">
          <div className="ci-field">
            <label htmlFor="ci-seed">Deterministic seed</label>
            <input
              id="ci-seed"
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              className="ci-input mono"
            />
          </div>
          <div className="ci-field">
            <label htmlFor="ci-sigma">
              Evaluator noise <span style={{ textTransform: "none" }}>σ</span>
            </label>
            <input
              id="ci-sigma"
              type="text"
              value={sigma}
              onChange={(e) => setSigma(e.target.value)}
              className="ci-input mono"
            />
          </div>
        </div>

        <div className="ci-field">
          <div className="ci-scen-head">
            <label>Scenarios ({selected.length} / 7)</label>
            {!allSelected ? (
              <button
                type="button"
                className="wb-link-btn"
                onClick={() => setSelected([...ALL_SCENARIOS])}
              >
                Select all 7
              </button>
            ) : null}
          </div>
          <div className="ci-scens">
            {ALL_SCENARIOS.map((s) => {
              const on = selected.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  className="ci-scen-chip"
                  data-on={on}
                  onClick={() => toggleScenario(s)}
                >
                  {on ? <Check size={11} /> : null}
                  <span>{s}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right: Live Shiki YAML + GitHub PR Job Summary Preview */}
      <div className="ci-output">
        <ShikiCode
          code={yaml}
          lang="yaml"
          caption=".github/workflows/assay.yml"
        />

        <div className="pr-card">
          <div className="pr-head">
            <GitPullRequest size={14} />
            <span>GitHub PR Job Summary Preview</span>
            <span
              className={`pr-status ${
                fails > 0 && failOnRegression
                  ? "fail"
                  : fails > 0
                    ? "warn"
                    : "pass"
              }`}
            >
              {fails > 0 && failOnRegression ? (
                <>
                  <ShieldAlert size={12} /> Check failed (exit 1)
                </>
              ) : fails > 0 ? (
                <>
                  <ShieldAlert size={12} /> {fails} warnings (non-blocking)
                </>
              ) : (
                <>
                  <ShieldCheck size={12} /> All checks passed (exit 0)
                </>
              )}
            </span>
          </div>

          <div className="pr-body">
            <div className="pr-meta">
              <code>assay · {mechanism.trim() || "adapter.py"}</code>
              <span>
                seed={seed} · σ={sigma} · py{pythonVer}
              </span>
            </div>

            <div className="pr-table">
              {previewRows.map((r) => (
                <div key={r.s} className="pr-row" data-ok={r.ok}>
                  <span className="pr-mark">
                    {r.ok ? <Check size={11} /> : <X size={11} />}
                  </span>
                  <code className="pr-s">{r.s}</code>
                  <span className="pr-v">
                    <b>{r.val}</b> <small>{r.lim}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
