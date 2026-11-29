"use client";

import { useState } from "react";
import { copyText } from "./copy-text";

/**
 * A terminal, not a code editor.
 *
 * There are no line numbers here on purpose: this panel shows the *output* of a
 * command, and output has no line numbers. An earlier version borrowed an
 * editor's gutter and read as a text file pretending to be a terminal — which
 * is exactly what made it look wrong without being able to say why.
 *
 * The content is the real stdout of `assay run`, trimmed to the verdict.
 */
const panels = {
  OUTPUT: {
    file: "assay run",
    meta: "SHELL OUTPUT",
    code: `$ assay run my_subnet.py

  assay  ·  mechanism: my-subnet
  ────────────────────────────────────────────────────────
        scenario             criterion                value
  ────────────────────────────────────────────────────────
  PASS  honest_baseline      all-honest shortfall      0.000
  PASS  lazy_miner           lazy share <= 0.05        0.000
  FAIL  weight_copying       copier / original         0.973
  FAIL  collusion_ring       ring / fair share         3.034
  FAIL  sybil_farm           per-UID sybil             0.565
  FAIL  stale_replay         reward decay              1.152
  FAIL  noise_flood          noise share               0.080
  ────────────────────────────────────────────────────────

  5 of 7 scenarios broke your mechanism`,
  },
  ADAPTER: {
    file: "assay_adapter.py",
    meta: "PYTHON",
    code: `from assay import Batch, Mechanism

class MySubnet(Mechanism):
    name = "my-subnet"

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        # evaluate(response) returns a noisy quality in [0, 1]
        return {r.uid: evaluate(r) for r in batch.responses}

MECHANISM = MySubnet()`,
  },
} as const;

type Panel = keyof typeof panels;

/** Colour a terminal line by what it is, not by which language it pretends to be. */
function lineClass(line: string): string {
  if (/^\s*PASS\b/.test(line)) return "t-pass";
  if (/^\s*FAIL\b/.test(line)) return "t-fail";
  if (line.trim().startsWith("$ ")) return "t-prompt";
  if (/^[\s─]+$/.test(line)) return "t-rule";
  if (/^\s*(from|import|class|def|return|for|in|self)\b/.test(line)) return "t-code";
  if (line.trim().startsWith("#")) return "t-comment";
  if (/scenarios broke your mechanism/.test(line)) return "t-fail t-strong";
  return "";
}

export function DeveloperStage() {
  const [panel, setPanel] = useState<Panel>("OUTPUT");
  const [copied, setCopied] = useState(false);
  const active = panels[panel];

  async function copyPanel() {
    const ok = await copyText(active.code);
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section className="developer-stage section-shell" id="developers" aria-labelledby="developer-title">
      <div className="developer-intro">
        <p className="eyebrow">For subnet builders</p>
        <h2 id="developer-title">One adapter.<br /><span>Seven adversaries.</span></h2>
        <p className="developer-lede">
          Wrap the reward function your validator already runs. Assay hands it responses
          and a noisy quality estimate — it never sees which miners are honest, exactly as
          on a real subnet.
        </p>
        <div className="integration-types">
          <span><b>7</b> scenarios</span>
          <span><b>1</b> command</span>
          <span><b>0</b> dependencies</span>
        </div>
        <div className="developer-links">
          <a href="https://pypi.org/project/assay-bittensor/" target="_blank" rel="noreferrer">Install from PyPI</a>
          <a href="https://github.com/yu7dan/assay" target="_blank" rel="noreferrer">Read the source</a>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="terminal-head">
          <div className="terminal-dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="terminal-title">assay / {active.file}</span>
          <div className="terminal-tabs" role="tablist" aria-label="Choose panel">
            {(["OUTPUT", "ADAPTER"] as Panel[]).map((name) => (
              <button key={name} type="button" role="tab" aria-selected={panel === name}
                onClick={() => { setPanel(name); setCopied(false); }}>{name}</button>
            ))}
          </div>
          <button className="terminal-copy" type="button" onClick={copyPanel} aria-label="Copy">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <pre className="terminal-body" aria-label={`${panel} panel`}>
          {active.code.split("\n").map((line, i) => (
            <span className={`t-line ${lineClass(line)}`} key={i}>{line || " "}</span>
          ))}
        </pre>

        <div className="terminal-foot">
          <span>{active.meta}</span>
          <span>{panel === "OUTPUT" ? "EXIT 1 — SCENARIOS BROKE" : "EXIT 0 — EVERY SCENARIO HELD"}</span>
        </div>
      </div>
    </section>
  );
}
