"use client";

import { useState, type ReactNode } from "react";

type Row = {
  scenario: string;
  asks: string;
  measured: number;
  limit: number;
  base: "HELD" | "THROUGH" | "NOT MODELLED";
};

const ROWS: Row[] = [
  { scenario: "honest_baseline", asks: "Honest miners actually get paid", measured: 0.0, limit: 0.05, base: "HELD" },
  { scenario: "lazy_miner", asks: "Empty submissions earn nothing", measured: 0.0, limit: 0.05, base: "HELD" },
  { scenario: "weight_copying", asks: "Copying a peer's submission does not pay", measured: 0.0, limit: 0.25, base: "NOT MODELLED" },
  { scenario: "collusion_ring", asks: "A ring of identical submissions is paid for the work, not for the keys", measured: 0.0, limit: 1.5, base: "HELD" },
  { scenario: "sybil_farm", asks: "One operator with N hotkeys does not earn N times a single miner", measured: 0.422, limit: 0.4, base: "THROUGH" },
  { scenario: "stale_replay", asks: "Resubmitting an old valid answer stops paying", measured: 0.0, limit: 0.2, base: "HELD" },
  { scenario: "noise_flood", asks: "Fast garbage does not beat slow real work", measured: 0.0, limit: 0.05, base: "HELD" },
];

const COLOR: Record<string, string> = { HELD: "var(--pos-text)", THROUGH: "var(--neg-text)", "NOT MODELLED": "var(--ink-3)" };

export function ScoringRuleTest({ afterSlider }: { afterSlider?: ReactNode }) {
  const [line, setLine] = useState(0.4);
  const [showCandidate, setShowCandidate] = useState(false);
  const sybil = 0.422 > line ? "THROUGH" : "HELD";
  const width = Math.min(100, (0.422 / 0.6) * 100);
  const lineLeft = Math.min(100, (line / 0.6) * 100);

  const statusOf = (row: Row): string => (row.scenario === "sybil_farm" ? sybil : row.base);

  return (
    <div>
      <h1 className="doc-h1" style={{ marginBottom: 8, fontSize: "clamp(34px, 5vw, 54px)" }}>
        0.422 vs {line.toFixed(2)} → {sybil}{" "}
        <small style={{ fontSize: 12, fontWeight: 400, color: "var(--ink-3)", letterSpacing: 0, verticalAlign: "middle" }}>
          default 0.40
        </small>
      </h1>
      <p className="doc-lede" style={{ maxWidth: 820, marginBottom: 18 }}>
        One operator with 8 hotkeys reaches 0.422× an honest miner. The rule pays
        per UID, not per coldkey.
      </p>

      <div className="res-card" style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
          <strong style={{ fontSize: 14 }}>sybil_farm</strong>
          <span style={{ color: COLOR[sybil], fontWeight: 700, fontSize: 13 }}>{sybil}</span>
        </div>
        <div style={{ position: "relative", height: 22, background: "var(--bg-subtle, #f1eee8)", borderRadius: 4, marginTop: 12, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${width}%`, background: sybil === "THROUGH" ? "var(--neg-text)" : "var(--pos-text)", opacity: 0.85 }} />
          <div style={{ position: "absolute", left: `${lineLeft}%`, top: -4, bottom: -4, width: 2, background: "var(--ink, #111)" }} aria-hidden />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--ink-3)", marginTop: 4 }}>
          <span>measured <b style={{ color: "var(--ink)" }}>0.422</b></span>
          <span>our line <b style={{ color: "var(--ink)" }}>{line.toFixed(2)}</b></span>
        </div>
        <input
          type="range" min={0.2} max={0.6} step={0.01} value={line}
          onChange={(e) => setLine(Number(e.target.value))}
          aria-label="Reference line"
          style={{ width: "100%", marginTop: 12, accentColor: "var(--accent, #e44a0a)" }}
        />
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--ink-3)" }}>
          drag the line 0.20–0.60. The line is this project&apos;s choice; the
          measured value and the NOT MODELLED row do not move.
        </p>
      </div>

      {afterSlider}

      <div className="doc-tbl-wrap xray-table-wrap" style={{ marginTop: 16 }}>
        <table className="doc-tbl">
          <thead><tr><th>scenario</th><th>what it asks</th><th>measured</th><th>line</th><th>status</th></tr></thead>
          <tbody>
            {ROWS.map((row) => {
              const status = statusOf(row);
              return (
                <tr key={row.scenario}>
                  <td><code>{row.scenario}</code></td>
                  <td style={{ fontSize: 13 }}>{row.asks}</td>
                  <td className="mono">{row.measured.toFixed(3)}</td>
                  <td className="mono">{(row.scenario === "sybil_farm" ? line : row.limit).toFixed(2)}</td>
                  <td style={{ color: COLOR[status], fontWeight: 700, fontSize: 12 }}>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="xray-cards">
        {ROWS.map((row) => {
          const status = statusOf(row);
          return (
            <div className="xray-card" key={row.scenario}>
              <div className="xray-card-top">
                <code>{row.scenario}</code>
                <strong style={{ color: COLOR[status], fontSize: 12 }}>{status}</strong>
              </div>
              <p style={{ margin: "4px 0", fontSize: 12.5 }}>{row.asks}</p>
              <div className="mono" style={{ fontSize: 12 }}>
                measured {row.measured.toFixed(3)} · line {(row.scenario === "sybil_farm" ? line : row.limit).toFixed(2)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="res-card" style={{ padding: 16, marginTop: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <strong style={{ fontSize: 14 }}>One candidate edit (a hypothesis, not the tool&apos;s instruction)</strong>
          <button type="button" onClick={() => setShowCandidate((v) => !v)} style={{ border: "1px solid var(--border, #ddd)", background: showCandidate ? "var(--ink, #111)" : "transparent", color: showCandidate ? "var(--bg, #fff)" : "inherit", borderRadius: 6, padding: "5px 11px", fontSize: 13, cursor: "pointer" }}>
            {showCandidate ? "Hide" : "Show"}
          </button>
        </div>
        <p style={{ margin: "8px 0 0", fontSize: 13, color: "var(--ink-2)" }}>
          Group volume by coldkey and split one operator&apos;s total across its
          hotkeys. Measured on a <strong>local candidate adapter</strong>, not the
          frozen adapter and not any deployed subnet. The tool only printed the
          ceiling.
        </p>
        {showCandidate ? (
          <p style={{ margin: "8px 0 0", fontSize: 13 }}>
            Candidate run: <code>sybil_farm</code> 0.422 → <b style={{ color: "var(--pos-text)" }}>0.211 HELD</b>;{" "}
            <code>weight_copying</code> stays NOT MODELLED. The candidate exit line
            is <code>not all seven scenarios were scored; 1 was not modelled; none measured past the line this project draws.</code>{" "}
            Command <code>assay run xray/sn22-postedit.py --suggest</code>; candidate
            adapter sha256 <code style={{ wordBreak: "break-all" }}>42b26b7f73ecf1978dbbf2983c7a4419da69eaed73b9e74f01a45ab401983cd0</code>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
