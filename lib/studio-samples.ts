import type { StudioSamples } from "@/components/audit-studio";
import { historyTranscript } from "./history-sample";
import { LATEST_SCAN_HEAD } from "./scan-coverage";
import generated from "./studio-samples.json";

/**
 * The terminal samples the Audit Studio shows, read from committed files.
 *
 * The studio is a client component, so it cannot read `reports/` or the scan
 * payloads itself; this is the server half. It exists as one function because
 * three pages render the studio (/tools/check, /tools/cli, /tools/ci) and three
 * copies of the same derivation is the drift this project keeps paying for.
 *
 * Two of them come from the files they are about — the newest scan payload and
 * the committed `assay history --csv` export. The other six (`conformance`,
 * `health`, `init`, `report`, `fidelity`, `diff`) were typed into
 * `audit-studio.tsx` and had drifted from the commands they claimed to show;
 * they are now written by `tools/gen_studio_samples.py` in the package, which
 * runs each command and stores its stdout. `health` was the last of them: it
 * needed `assay health --snapshot`, because a board whose only input is the
 * chain could not be re-printed on a machine that has neither. `make
 * status-check` fails when this file stops matching.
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
    conformance: generated.samples.conformance.out,
    health: generated.samples.health.out,
    init: generated.samples.init.out,
    report: generated.samples.report.out,
    fidelity: generated.samples.fidelity.out,
    diff: generated.samples.diff.out,
  };
}
