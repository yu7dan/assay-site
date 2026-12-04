/**
 * The numbers the site states, read from a file the package generated.
 *
 * `lib/facts.json` is written by `assay/tools/gen_site_facts.py` — the same
 * command (`make site-facts`, checked by `make status-check`) that writes the
 * cross-section every page reads — from the functions `assay/docs/STATUS.md` is
 * rendered from. Nothing on the site types a test count: the three copies that
 * did disagreed with each other and with the package.
 *
 * It used to be a script in this repo (`scripts/sync-facts.mjs`) that copied the
 * numbers out of `assay/docs/STATUS.md` when a person remembered to run it. On
 * 2026-12-05 the site still said 721 tests while that page said 736: a manual
 * step in a pipeline is a step that stops. The generator owns the file now, and
 * `make status-check` fails when this copy moves away from the tree it describes.
 *
 * Committed rather than read at build time, because a Vercel deploy ships
 * `site/` alone and the sibling package is not there to read.
 *
 * `python` is the range the package's CI matrix runs, not the range
 * `requires-python` asks for. The site's installation table advertised an
 * interpreter no job runs, while its home page and the matrix stopped one
 * version earlier. One field, five pages, and a test in the package that fails
 * when a page types a range again instead of reading this one.
 */
import facts from "./facts.json";

export const FACT_VERSION: string = facts.version;
export const FACT_TESTS: number = facts.tests;
export const FACT_COMMANDS: number = facts.commands;
export const FACT_PYTHON: string = facts.python;
