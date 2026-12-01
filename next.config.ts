import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The version, read once at build time.
 *
 * `lib/version.ts` used to read `pyproject.toml` itself. That worked while every
 * consumer was a server component; the moment the masthead became a client
 * component it dragged `node:fs` into the browser graph and Turbopack refused to
 * write the page endpoint at all ("the chunking context does not support
 * external modules"). Reading it here — Node is available in a config file — and
 * exposing it through `env` keeps the value a single source without shipping a
 * filesystem call to the browser.
 *
 * Falls back to "unknown" rather than a plausible stale number: a site that
 * argues every figure traces to a source must not quietly invent its own
 * version when that source is absent.
 */
function assayVersion(): string {
  try {
    const text = readFileSync(join(process.cwd(), "..", "assay", "pyproject.toml"), "utf-8");
    return text.match(/^version\s*=\s*"([^"]+)"/m)?.[1] ?? "unknown";
  } catch {
    return "unknown";
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: process.cwd() },
  env: {
    NEXT_PUBLIC_ASSAY_VERSION: assayVersion(),
  },
};

export default nextConfig;
