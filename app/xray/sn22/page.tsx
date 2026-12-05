import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { XraySn22 } from "@/components/xray-sn22";

export const metadata: Metadata = {
  title: "X-ray: SN22 paid-volume rule",
  description:
    "The SN22 paid-volume rule, pinned source, seven measured scenarios, and a reference line this project chose. A candidate edit is shown separately as a local hypothesis, not the tool's instruction.",
};

export const dynamic = "force-static";

const SOURCE = `def pay_pool(weights, uid_of, shares, perc):
    """Adds one pool's share of the emission to its miners' weights."""
    earned = {
        uid_of[hotkey]: share
        for hotkey, share in shares.items()
        if hotkey in uid_of
        and hotkey != EMISSION_CONTROL_HOTKEY
        and share > 0
    }
    total = sum(earned.values())
    if not total or not perc:
        return 0.0
    for uid, share in earned.items():
        weights[uid] += perc * share / total
    return perc`;

export default function XraySn22Page() {
  return (
    <>
      <SiteNav />
      <main id="main" style={{ maxWidth: 1360, margin: "0 auto", padding: "36px 24px 80px" }}>
        <div className="doc-crumb">Prototype · Mechanism X-ray</div>
        <h1 className="doc-h1" style={{ marginBottom: 8 }}>
          SN22: where the paid-volume rule lets one operator through
        </h1>
        <p className="doc-lede" style={{ maxWidth: 900 }}>
          The rule pays in proportion to verified volume, per UID. Seven scripted
          scenarios are measured against a reference line this project chose; the
          source below is the pinned upstream function, not a rewrite.
        </p>

        <div
          className="res-card"
          style={{
            padding: "12px 16px",
            margin: "18px 0 24px",
            display: "flex",
            flexWrap: "wrap",
            gap: "8px 20px",
            fontSize: 13,
            fontFamily: "var(--font-mono), monospace",
          }}
        >
          <span>
            <strong>SN22</strong> ·{" "}
            <a
              href="https://github.com/desearch-ai/subnet-22/blob/dfc0af5a58c5743ab08e305dda5c3c77bf6b6eff/neurons/validators/weights.py#L50"
              target="_blank"
              rel="noreferrer"
            >
              Desearch-ai/subnet-22 @ dfc0af5a58c5743ab08e305dda5c3c77bf6b6eff
            </a>
          </span>
          <span style={{ wordBreak: "break-all" }}>
            adapter sha256 375f4e5f4bad8a4362bba001aac97aaf90f5d537bc2c5b5e82b75746603d4e39
          </span>
          <span>captured 2026-12-05</span>
          <span style={{ color: "var(--pos-text)" }}>chain status ok</span>
        </div>

        <div className="xray-grid">
          <section>
            <h2 className="doc-h2" style={{ marginTop: 0 }}>The pinned source</h2>
            <p style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 0 }}>
              <code>neurons/validators/weights.py:50</code> — the per-hotkey share.
              The highlighted line pays each UID its own volume; nothing groups the
              hotkeys of one operator.
            </p>
            <pre
              style={{
                background: "#15151e",
                color: "#f4f0e8",
                borderRadius: 10,
                padding: "18px 18px",
                fontSize: 12.5,
                lineHeight: 1.62,
                overflowX: "auto",
                fontFamily: "var(--font-mono), ui-monospace, monospace",
                margin: 0,
              }}
            >
              <code>
                {SOURCE.split("\n").map((line, i) => (
                  <span key={i} style={{ display: "block", background: line.includes("weights[uid] += perc * share / total") ? "rgba(255,138,122,.16)" : "transparent" }}>
                    {line.includes("weights[uid] += perc * share / total") ? "▸ " : "  "}
                    {line}
                  </span>
                ))}
              </code>
            </pre>
            <p className="xray-scroll-hint">Scroll horizontally to read the full line →</p>
            <p style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 10 }}>
              The adapter reproduces this without the coldkey map:{" "}
              <code>volume[resp.uid] = volume.get(resp.uid, 0.0) + rows</code>.
            </p>
          </section>

          <section>
            <h2 className="doc-h2" style={{ marginTop: 0 }}>Seven scenarios, status by row</h2>
            <XraySn22 />
          </section>
        </div>

        <div style={{ marginTop: 34, borderTop: "1px solid var(--rule, #e6e2da)", paddingTop: 16, fontSize: 13, color: "var(--ink-3)" }}>
          <p style={{ margin: 0 }}>
            <strong>Not a production finding.</strong> Every value is a measurement
            from the scripted populations in this harness; no live miner was
            involved and no chain was read for these rows.
          </p>
          <p style={{ margin: "8px 0 0" }}>
            <strong>No subnet was changed.</strong> The candidate edit is a local
            adapter copy; it was not applied to any deployed subnet and is not the
            tool&apos;s instruction.
          </p>
          <p style={{ margin: "8px 0 0" }}>
            <strong>No adoption is claimed.</strong> No owner has run this rule
            through the tool and changed it.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
