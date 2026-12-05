import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ScoringRuleTest } from "@/components/scoring-rule-test";

export const metadata: Metadata = {
  title: "Scoring-rule test: SN22 paid-volume (former)",
  description:
    "SN22's paid-volume rule: one operator with 8 hotkeys reaches 0.422× an honest miner; the reference line is 0.40, so it is THROUGH. The rule pays per UID, not per coldkey. Scripted populations; not a production finding.",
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

export default function ScoringRuleTestPage() {
  return (
    <>
      <SiteNav />
      <main id="main" style={{ maxWidth: 1180, margin: "0 auto", padding: "36px 24px 80px" }}>
        <div className="doc-crumb">Scoring-rule test · SN22 paid-volume (Desearch, former)</div>
        <ScoringRuleTest
          afterSlider={
            <div style={{ margin: "14px 0 6px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: "var(--ink-3)" }}>
                Scripted populations · not a production finding · no subnet changed.
              </span>
              <Link
                href="/owner"
                style={{
                  display: "inline-block",
                  background: "var(--ink, #111)",
                  color: "var(--bg, #fff)",
                  borderRadius: 8,
                  padding: "9px 16px",
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                Test your own rule →
              </Link>
            </div>
          }
        />

        <div
          className="res-card"
          style={{ padding: "12px 16px", margin: "22px 0 18px", display: "flex", flexWrap: "wrap", gap: "8px 20px", fontSize: 12.5, fontFamily: "var(--font-mono), monospace" }}
        >
          <span>
            <strong>SN22</strong> ·{" "}
            <a href="https://github.com/desearch-ai/subnet-22/blob/dfc0af5a58c5743ab08e305dda5c3c77bf6b6eff/neurons/validators/weights.py#L50" target="_blank" rel="noreferrer">
              Desearch-ai/subnet-22 @ dfc0af5a58c5743ab08e305dda5c3c77bf6b6eff
            </a>
          </span>
          <span style={{ wordBreak: "break-all" }}>adapter sha256 375f4e5f4bad8a4362bba001aac97aaf90f5d537bc2c5b5e82b75746603d4e39</span>
          <span>captured 2026-12-05</span>
          <span style={{ color: "var(--pos-text)" }}>source status ok · former SN22</span>
        </div>

        <p style={{ fontSize: 13, color: "var(--ink-2)", margin: "-8px 0 18px" }}>
          <strong>Former SN22.</strong> The chain&apos;s <code>github_repo</code> for
          netuid 22 now points at <code>datura-ai/desearch</code>; <code>weights.py</code>{" "}
          matches the source file, but the full paid-volume rule was not re-verified
          there. This measures the former DEsearch rule, not current SN22.
        </p>

        <h2 className="doc-h2" style={{ marginTop: 0 }}>The pinned source</h2>
        <p style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 0 }}>
          <code>neurons/validators/weights.py:50</code> — the per-hotkey share. The
          highlighted line pays each UID its own volume; nothing groups the hotkeys
          of one operator.
        </p>
        <pre style={{ background: "#15151e", color: "#f4f0e8", borderRadius: 10, padding: "18px 18px", fontSize: 12.5, lineHeight: 1.62, overflowX: "auto", fontFamily: "var(--font-mono), ui-monospace, monospace", margin: 0 }}>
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

        <div style={{ marginTop: 22, fontSize: 13, color: "var(--ink-3)" }}>
          <p style={{ margin: 0 }}>
            <strong>Not a production finding.</strong> Every value is a measurement
            from the scripted populations in this harness; no live miner was
            involved and no chain was read for these rows.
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
