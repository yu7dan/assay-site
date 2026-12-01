/**
 * The version the site says it is.
 *
 * It was hard-coded in three places — the nav, the footer, and a metadata row on
 * the home page — and all three still read `0.8.2` when the package was on
 * 0.9.3. A site whose whole argument is that every number traces to a source
 * cannot carry three hand-typed copies of its own version.
 *
 * Read from the sibling package's `pyproject.toml` in `next.config.ts`, where
 * Node is available, and passed in as `NEXT_PUBLIC_ASSAY_VERSION`. It cannot be
 * read here: this module is imported by client components, and `node:fs` has no
 * browser equivalent — the first attempt did exactly that and Turbopack refused
 * to write the page endpoint.
 */
export const ASSAY_VERSION = process.env.NEXT_PUBLIC_ASSAY_VERSION ?? "unknown";
