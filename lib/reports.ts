import { readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * The newest generated report of each kind, read off the directory.
 *
 * These three links used to be typed: `/reports/network-2026-12-01` on both
 * this page and /data, while `network-2026-12-02.html` was already on disk and
 * being listed a screen lower. A page that prints its own file listing cannot
 * also carry a hand-typed date — the two disagree within a day, and the typed
 * one is the link a visitor clicks first.
 *
 * Read at build time. The site deploys `site/` alone, so `reports/` travels
 * with it; nothing here reaches the browser.
 */
const DIR = join(process.cwd(), "reports");

/** Newest first. `date` is empty when the filename carries none, and such a
 * file sorts last rather than being dated to today. */
function dated(prefix: string, ext: string): { slug: string; date: string }[] {
  let names: string[] = [];
  try {
    names = readdirSync(DIR);
  } catch {
    return [];
  }
  return names
    .filter((n) => n.startsWith(prefix) && n.endsWith(ext))
    .map((n) => {
      const slug = n.slice(0, -ext.length);
      return { slug, date: slug.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? "" };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function latestNetwork(): string | null {
  return dated("network-", ".html")[0]?.slug ?? null;
}

/** Bare slug, like `latestNetwork` — the caller adds the `/reports/` prefix. */
export function latestStructure(): string | null {
  return dated("structure-", ".html")[0]?.slug ?? null;
}

/** The `.csv` extension is part of the href: the route decides the type by it. */
export function latestSeries(): string | null {
  return dated("series-", ".csv")[0]?.slug ?? null;
}

export type ReportLink = { label: string; href: string };

/** Hero links for a page that points at the evidence. A kind with no file on
 * disk contributes nothing — a link to a report that does not exist is worse
 * than one fewer link. */
export function latestReportLinks(opts: { network?: boolean; structure?: boolean; series?: boolean } = {
  network: true,
  structure: true,
  series: true,
}): ReportLink[] {
  const out: ReportLink[] = [];
  if (opts.network) {
    const n = latestNetwork();
    if (n) out.push({ label: "Network snapshot", href: `/reports/${n}` });
  }
  if (opts.structure) {
    const s = latestStructure();
    if (s) out.push({ label: "Structure over time", href: `/reports/${s}` });
  }
  if (opts.series) {
    const s = latestSeries();
    if (s) out.push({ label: "The raw series", href: `/reports/${s}.csv` });
  }
  return out;
}
