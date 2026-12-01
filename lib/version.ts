import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FACT_VERSION } from "./facts";

/**
 * The version the site says it is.
 *
 * It was hard-coded in three places — the nav, the footer, and a metadata row on
 * the home page — and all three still read `0.8.2` when the package was on
 * 0.9.3. A site whose whole argument is that every number traces to a source
 * cannot carry three hand-typed copies of its own version.
 *
 * Read from the sibling package's `pyproject.toml`, which is where a release
 * bumps it. If that file is missing — a deploy that only ships `site/` — fall
 * back to an explicit unknown rather than a plausible-looking stale number.
 */
function read(): string {
  try {
    const pyproject = join(process.cwd(), "..", "assay", "pyproject.toml");
    const text = readFileSync(pyproject, "utf-8");
    const match = text.match(/^version\s*=\s*"([^"]+)"/m);
    if (match?.[1]) return match[1];
  } catch {
    // Expected in production: the site is its own repository and there is no
    // sibling package to read. Falls through to the committed facts file.
  }
  // `lib/facts.json` is written by scripts/sync-facts.mjs from the generated
  // STATUS.md and committed, so it is present in any deploy of this repo. The
  // live page said "unknown, published on PyPI" for want of this fallback —
  // a blank where the one number the page must not get wrong belongs.
  return FACT_VERSION || "unknown";
}

export const ASSAY_VERSION = read();
