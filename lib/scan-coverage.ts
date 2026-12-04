import { NETWORK_SCANS, type NetworkScan } from "./scan-series";

/**
 * Every coverage claim on the site, answered from a committed scan.
 *
 * The site printed "130 / 130" in about twenty places: the supply headline, the
 * home constellation, the market nav, the CLI catalogue's sample transcript.
 * Two things were wrong with it. The numerator came from a 2026-12-02
 * cross-section that is not the network any more — the chain listed 132 on
 * 2026-12-04 — and the denominator was typed, so "130 / 130" claimed the pass
 * had read the whole network on a day when no pass recorded a registry size at
 * all. `site/reports/structure-2026-12-04` meanwhile said "132 of 132", so the
 * site disagreed with the page it publishes.
 *
 * `assay scan` answers this with `coverage_phrase` in `src/assay/scan.py`: a
 * ratio when the payload carries the registry size it was drawn from, a bare
 * count when it does not. This is that function, word for word, over
 * `NETWORK_SCANS`. Two implementations of one sentence is one more than this
 * project wants, so the wording is copied deliberately and stays short, and the
 * counts come from the files rather than from a constant that can be edited
 * without a scan.
 *
 * Nothing here invents a denominator. A pass before 0.9.47 carries no
 * `registered`, and the sentence it produces says how many subnets it read and
 * stops — the same refusal the CLI makes.
 */
export function coveragePhrase(
  read: number,
  registered: number | null,
): string {
  if (registered === null || registered <= 0) {
    return `${read} subnet${read === 1 ? "" : "s"}`;
  }
  return `${read} of ${registered} subnets the chain listed`;
}

const newest = NETWORK_SCANS[NETWORK_SCANS.length - 1];

/** The newest pass: the only one that may be called the network. */
export const LATEST_SCAN: NetworkScan = newest;

export const LATEST_COVERAGE = {
  date: newest.date,
  read: newest.read,
  registered: newest.registered,
  phrase: coveragePhrase(newest.read, newest.registered),
};

/**
 * The first four lines of the newest payload, exactly as the file holds them.
 *
 * Both `assay scan` transcripts on the site used to type this block, and a typed
 * payload is a claim about a file: this pass is the first with a `registered`
 * field at all, so the sample the studio showed before it described a header
 * nothing had written. Taken from the parsed file rather than rebuilt from
 * `LATEST_COVERAGE`, so the lines cannot say something the file does not.
 */
export const LATEST_SCAN_HEAD = JSON.stringify(newest.file, null, 2)
  .split("\n")
  .slice(0, 4)
  .join("\n");
