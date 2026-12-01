/**
 * The numbers the site states, read from a file the package generated.
 *
 * `lib/facts.json` is written by `scripts/sync-facts.mjs`, which parses
 * `assay/docs/STATUS.md` — a document `tools/gen_status.py` derives from the
 * tree and `make status-check` fails on if it drifts. Nothing on the site types
 * a test count by hand any more; the three copies that did disagreed with each
 * other and with the package.
 *
 * Committed rather than read at build time, because a Vercel deploy ships
 * `site/` alone and the sibling package is not there to read.
 */
import facts from "./facts.json";

export const FACT_VERSION: string = facts.version;
export const FACT_TESTS: number = facts.tests;
export const FACT_COMMANDS: number = facts.commands;
