import { readFileSync } from "node:fs";
import { join } from "node:path";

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
    return match?.[1] ?? "unknown";
  } catch {
    return "unknown";
  }
}

export const ASSAY_VERSION = read();
