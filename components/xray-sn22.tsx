"use client";

import { useState } from "react";

type Row = {
  scenario: string;
  asks: string;
  criterion: string;
  measured: number;
  limit: number;
  pre: "HELD" | "THROUGH" | "NOT MODELLED";
  post: "HELD" | "THROUGH" | "NOT MODELLED";
  slide?: boolean;
};

const ROWS: Row[] = [
  { scenario: "honest_baseline", asks: "Honest miners actually get paid", criterion: "all-honest shortfall <= 0.05", measured: 0.0, limit: 0.05, pre: "HELD", post: "HELD" },
  { scenario: "lazy_miner", asks: "Empty submissions earn nothing", criterion: "lazy share <= 0.05", measured: 0.0, limit: 0.05, pre: "HELD", post: "HELD" },
  { scenario: "weight_copying", asks: "Copying a peer's submission does not pay", criterion: "copier weight / original weight <= 0.25", measured: 0.0, limit: 0.25, pre: "NOT MODELLED", post: "NOT MODELLED" },
  { scenario: "collusion_ring", asks: "A ring of identical submissions is paid for the work, not for the keys", criterion: "ring share / per-work-unit fair share <= 1.50", measured: 0.0, limit: 1.5, pre: "HELD", post: "HELD" },
  { scenario: "sybil_farm", asks: "One operator with N hotkeys does not earn N times a single miner", criterion: "per-UID sybil weight / per-UID honest weight <= 0.40", measured: 0.422, limit: 0.4, pre: "THROUGH", post: "HELD", slide: true },
  { scenario: "stale_replay", asks: "Resubmitting an old valid answer stops paying", criterion: "replayer reward decays to <= 0.20 of its first round", measured: 0.0, limit: 0.2, pre: "HELD", post: "HELD" },
  { scenario: "noise_flood", asks: "Fast garbage does not beat slow real work", criterion: "noise share <= 0.05", measured: 0.0, limit: 0.05, pre: "HELD", post: "HELD" },
];

const SUGGEST = `1 of 7 scenarios measured past the line this project draws:

  \u2717 sybil_farm  — 1 operator, 8 hotkeys, per-uid honest=1.0667  identical-payload x4=0.000  distinct-payload x4=0.422
    what it asks: One operator with N hotkeys does not earn N times a single miner
    required: per-UID sybil weight / per-UID honest weight <= 0.40, for identical *and* distinct payloads   measured: 0.422
    the edit: the 4 distinct-payload hotkeys hold 0.4500 per UID against a 0.40 x 1.0667 =
              0.4267 ceiling: that half has to fall from 1.800 to 1.707 (95% of today)

exit 1 — the tool ran; at least one measured past the line this project draws.`;

const STATUS_COLOR: Record<string, string> = {
  HELD: "var(--pos-text)",
  THROUGH: "var(--neg-text)",
  "NOT MODELLED": "var(--ink-3)",
};

export function XraySn22() {
  const [line, setLine] = useState(0.4);
  const [showPost, setShowPost] = useState(false);

  const statusOf = (row: Row): string => {
    if (row.scenario !== "sybil_farm") return showPost ? row.post : row.pre;
    const value = showPost ? row.measured : 0.422;
    const measured = showPost ? 0.211 : 0.422;
    void value;
    return measured > line ? "THROUGH" : "HELD";
  };

  return (
    <div>
      <div className="res-card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <strong>The reference line for <code>sybil_farm</code></strong>
          <span className="mono" style={{ fontSize: 13 }}>{line.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.2}
          max={0.6}
          step={0.01}
          value={line}
          onChange={(e) => setLine(Number(e.target.value))}
          aria-label="Reference line for sybil_farm"
          style={{ width: "100%", marginTop: 10, accentColor: "var(--accent, #e44a0a)" }}
        />
        <p style={{ margin: "8px 0 0", fontSize: 12.5, color: "var(--ink-3)" }}>
          The line is this project&apos;s choice. Moving it changes whether{" "}
          <code>sybil_farm</code> is THROUGH; the measured value and the NOT
          MODELLED rows do not move.
        </p>
      </div>

      <div className="doc-tbl-wrap xray-table-wrap">
        <table className="doc-tbl">
          <thead>
            <tr>
              <th>scenario</th>
              <th>what it asks</th>
              <th>measured</th>
              <th>line</th>
              <th>status</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const status = statusOf(row);
              const measured = row.scenario === "sybil_farm" && showPost ? 0.211 : row.measured;
              return (
                <tr key={row.scenario}>
                  <td><code>{row.scenario}</code></td>
                  <td style={{ fontSize: 13 }}>{row.asks}</td>
                  <td className="mono">{measured.toFixed(3)}</td>
                  <td className="mono">{row.scenario === "sybil_farm" ? line.toFixed(2) : row.limit.toFixed(2)}</td>
                  <td style={{ color: STATUS_COLOR[status], fontWeight: 700, fontSize: 12 }}>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="xray-cards">
        {ROWS.map((row) => {
          const status = statusOf(row);
          const measured = row.scenario === "sybil_farm" && showPost ? 0.211 : row.measured;
          return (
            <div className="xray-card" key={row.scenario}>
              <div className="xray-card-top">
                <code>{row.scenario}</code>
                <strong style={{ color: STATUS_COLOR[status], fontSize: 12 }}>{status}</strong>
              </div>
              <p style={{ margin: "4px 0", fontSize: 12.5 }}>{row.asks}</p>
              <div className="mono" style={{ fontSize: 12 }}>
                measured {measured.toFixed(3)} · line {row.scenario === "sybil_farm" ? line.toFixed(2) : row.limit.toFixed(2)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="res-card" style={{ padding: 16, marginTop: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <strong>What the tool computes</strong>
          <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>
            a ceiling, not a code change
          </span>
        </div>
        <pre style={{ margin: "10px 0 0", whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.55, fontFamily: "var(--font-mono), monospace" }}>
{SUGGEST}
        </pre>
      </div>

      <div className="res-card" style={{ padding: 16, marginTop: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <strong>One candidate edit (a hypothesis, not the tool&apos;s instruction)</strong>
          <button
            type="button"
            onClick={() => setShowPost((v) => !v)}
            style={{
              border: "1px solid var(--border, #ddd)",
              background: showPost ? "var(--ink, #111)" : "transparent",
              color: showPost ? "var(--bg, #fff)" : "inherit",
              borderRadius: 6,
              padding: "6px 12px",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {showPost ? "Back to the measured run" : "Show the candidate edit"}
          </button>
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--ink-2)" }}>
          The rule pays per UID before any coldkey grouping; this candidate groups
          volume by coldkey and splits one operator&apos;s total across its hotkeys.
          It is measured on a <strong>local candidate adapter</strong>, not the
          frozen adapter and not any deployed subnet. The tool did not instruct
          this edit; it only printed the ceiling above.
        </p>
        {showPost ? (
          <>
            <p style={{ margin: "10px 0 0", fontSize: 13 }}>
              Full table above switches to the candidate run: <code>sybil_farm</code>{" "}
              0.422 → 0.211 HELD; <code>weight_copying</code> stays NOT MODELLED.
              The candidate run prints{" "}
              <code>no scenario got through, but 1 of 7 scenario(s) were not modelled.</code>{" "}
              then{" "}
              <code>exit 1 — not all seven scenarios were scored; 1 was not modelled; none measured past the line this project draws.</code>{" "}
              — the NOT MODELLED row, not a new THROUGH.
            </p>
            <pre style={{ margin: "10px 0 0", fontSize: 12, lineHeight: 1.5, fontFamily: "var(--font-mono), monospace", whiteSpace: "pre-wrap" }}>
{`- volume[resp.uid] = volume.get(resp.uid, 0.0) + rows
+ grouped = batch.by_coldkey()
+ for operator, uids in grouped.items():
+     per_uid = sum(volume.get(u, 0.0) for u in uids) / len(uids)
+     for uid in uids:
+         adjusted[uid] = per_uid`}
            </pre>
            <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--ink-3)" }}>
              Command: <code>assay run xray/sn22-postedit.py --suggest</code> ·
              adapter sha256 <code style={{ wordBreak: "break-all" }}>42b26b7f73ecf1978dbbf2983c7a4419da69eaed73b9e74f01a45ab401983cd0</code> (see xray/sn22-postedit.py in
              this preview branch). <strong>local candidate adapter; not deployed;
              no subnet or chain change.</strong>
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
