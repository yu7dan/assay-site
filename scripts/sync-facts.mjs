/**
 * Copy the numbers the site states from the file that generates them.
 *
 * The home page said "284 passing", the docs said "216" and the install block
 * said "132" — three hand-typed counts for one test suite, all different, none
 * of them right. That is the exact failure the `assay` package already fixed
 * for its own docs with tools/gen_status.py, and it drifted again here because
 * the site is a separate repository and had no path to the source of truth.
 *
 * So: read assay/docs/STATUS.md (itself generated and checked by
 * `make status-check`), pull the three numbers out of its stats block, and
 * write them to lib/facts.json, which the site imports. The JSON is committed
 * so a deploy of `site/` alone still has them.
 *
 * Run it when the package version moves:
 *
 *   node scripts/sync-facts.mjs
 *
 * It exits non-zero rather than writing a guess if STATUS.md is not where it
 * expects — a stale number that says so beats a fresh one that is made up.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const status = join(here, "..", "..", "assay", "docs", "STATUS.md");
const out = join(here, "..", "lib", "facts.json");

let text;
try {
  text = readFileSync(status, "utf-8");
} catch {
  console.error(`sync-facts: cannot read ${status}`);
  process.exit(1);
}

const block = text.match(/<!-- gen:stats -->([\s\S]*?)<!-- \/gen:stats -->/)?.[1];
if (!block) {
  console.error("sync-facts: STATUS.md has no gen:stats block");
  process.exit(1);
}

const field = (label) => {
  const row = block.match(new RegExp(`^\\|\\s*${label}\\s*\\|\\s*(.+?)\\s*\\|\\s*$`, "m"));
  return row?.[1] ?? null;
};

const version = field("Version")?.replace(/^v/, "");
const tests = field("Tests")?.match(/(\d+)/)?.[1];
const commands = field("Commands")?.split("·").filter((s) => s.trim().startsWith("`")).length;

if (!version || !tests || !commands) {
  console.error(
    `sync-facts: could not read every field (version=${version} tests=${tests} commands=${commands})`,
  );
  process.exit(1);
}

const facts = {
  version,
  tests: Number(tests),
  commands,
  // Provenance, so a reader of the JSON knows where the numbers came from.
  source: "assay/docs/STATUS.md",
  synced: new Date().toISOString().slice(0, 10),
};

writeFileSync(out, JSON.stringify(facts, null, 2) + "\n");
console.log(`sync-facts: ${facts.version} · ${facts.tests} tests · ${facts.commands} commands`);
