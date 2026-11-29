"use client";

import { useState } from "react";
import { copyText } from "./copy-text";
import { HeroBackground } from "./hero-background";

const commands = {
  PIP: "uv pip install assay-bittensor",
  RUN: "assay run assay_adapter.py",
} as const;

type Surface = keyof typeof commands;

export function Hero() {
  const [surface, setSurface] = useState<Surface>("PIP");
  const [copied, setCopied] = useState(false);
  const command = commands[surface];

  async function copyCommand() {
    const success = await copyText(command);
    setCopied(success);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return <section className="hero" id="top">
    <HeroBackground />

    {/* The entrance is a CSS animation, not a JS one. A JS-driven opacity:0
        start state means the page renders as blank paper whenever scripts are
        slow, blocked, or captured mid-flight — which is exactly what happened
        with an automated screenshot. CSS fails visible. */}
    <div className="hero-content">
      <div className="status-pill">
        <span className="pill-dot" aria-hidden="true" />
        <span>BITTENSOR</span><i />
        <span>SUBNET INCENTIVE MECHANISMS</span>
      </div>

      <h1>Test your incentive<br />mechanism <span>before miners do.</span></h1>

      <p className="hero-subtitle">
        A subnet pays miners according to rules its owner wrote in code. Assay runs
        seven scripted adversaries against those rules and reports which ones get
        through — before the emission leaves.
      </p>

      <div className="hero-install">
        <div className="install-intro">
          <span>{surface === "PIP" ? "Install it" : "Run it on your mechanism"}</span>
          <div className="surface-toggle" role="group" aria-label="Choose command">
            {(["PIP", "RUN"] as const).map((name) => (
              <button key={name} type="button" aria-pressed={surface === name}
                onClick={() => { setSurface(name); setCopied(false); }}>{name}</button>
            ))}
          </div>
        </div>
        <div className="hero-command">
          <code title={command}><span aria-hidden="true">$</span> {command}</code>
          <button type="button" onClick={copyCommand} aria-label="Copy command">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="install-note" aria-live="polite">
          {copied ? "Copied to clipboard"
            : surface === "PIP" ? "Python 3.10+ · no runtime dependencies · MIT"
            : "Ten-line adapter · exit 0 means every scenario held"}
        </p>
      </div>

    </div>

    <div className="hero-bottomline">
      <span>Detect <i>↗</i> Measure <i>↗</i> Report <i>↗</i> Harden</span>
      <span>Open source · MIT · v0.6.1</span>
    </div>
  </section>;
}
