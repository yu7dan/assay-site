import { getSeriesForSubnet } from "./subnet-series";

/**
 * An `assay history --netuid N` transcript, derived from the committed export.
 *
 * Two surfaces showed this transcript — the supply page's "reproduce locally"
 * box and the Audit Studio's CLI playground — and both typed it. Both had
 * drifted: one said 6 observations over a window where the export holds 9, the
 * other said 10, and the supply page's paid miners read 127 against 134 in the
 * CSV plotted directly above it. A transcript a reader can check against the
 * export beside it has to come from that export.
 *
 * Two columns of the command's output are left out on purpose:
 *
 * - the Δ beside each move, because `assay history` computes it from unrounded
 *   readings and the series here keeps one decimal for top-1 and three for
 *   Gini*. Recomputed from the rounded pair it would print `-4.5 pts` where the
 *   CLI prints `-4.6` — two spellings of one subtraction, on a page that would
 *   be comparing itself with itself;
 * - the direction word ("supply base widening"), because that is a
 *   classification with its own two bands (`TOP1_RISE_BAND`, `TOP1_FALL_BAND`
 *   in `assay/history.py`) and a second implementation here would be a second
 *   definition of it.
 *
 * The first and last reading is what the export can support, and it is what a
 * reader can verify with `awk -F, '$1==28' reports/series-<date>.csv`.
 */
export function historyTranscript(netuid: number): string | null {
  const reads = getSeriesForSubnet(netuid).filter(
    (p) => p.granularity === "intraday" && p.block !== null,
  );
  if (reads.length < 2) return null;

  const first = reads[0];
  const last = reads[reads.length - 1];
  const blocks = (n: number | null) => (n ?? 0).toLocaleString("en-US");
  const row = (label: string, from: string, to: string) =>
    `  ${label.padEnd(17)}${from} → ${to}`;

  return [
    `$ assay history --netuid ${netuid}`,
    `  blocks ${blocks(first.block)} → ${blocks(last.block)} · reads ${first.label} → ${last.label}`,
    row("paid miners", String(first.earning_miners), String(last.earning_miners)),
    row("top-1 share", `${first.top1_pct.toFixed(1)}%`, `${last.top1_pct.toFixed(1)}%`),
    row(
      "gini* (paid set)",
      first.earning_gini.toFixed(3),
      last.earning_gini.toFixed(3),
    ),
  ].join("\n");
}
