import type { StudioSamples } from "@/components/audit-studio";
import { historyTranscript } from "./history-sample";
import { LATEST_SCAN_HEAD } from "./scan-coverage";

/**
 * The two terminal samples the Audit Studio shows, read from committed files.
 *
 * The studio is a client component, so it cannot read `reports/` or the scan
 * payloads itself; this is the server half. It exists as one function because
 * three pages render the studio (/tools/check, /tools/cli, /tools/ci) and three
 * copies of the same derivation is the drift this project keeps paying for.
 *
 * When an export cannot answer a sample, the sample says so rather than
 * borrowing numbers from somewhere else — the CLI's own habit.
 */
export function studioSamples(): StudioSamples {
  return {
    scanHead: LATEST_SCAN_HEAD,
    history:
      historyTranscript(19) ??
      "$ assay history --netuid 19\n  no committed export holds two reads for this subnet",
  };
}
