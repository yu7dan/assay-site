import type { Metadata } from "next";
import Link from "next/link";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { PageHead } from "@/components/page-head";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";

export const metadata: Metadata = {
  title: "Reports — as2ay",
  description:
    "Measurements taken from the Bittensor chain: what the payout structure of the network looks like, and what changed since the last observation.",
};

export const dynamic = "force-static";

type Entry = {
  slug: string;
  title: string;
  date: string;
  kind: "network" | "structure";
  size: number;
  /** The CSV's column dictionary, when one was generated beside it. A file
   * whose columns are undefined is a file only its author can read. */
  legend?: string;
};

/** The raw series, newest first. A report is an interpretation; this is what it
 * interprets. It is listed separately because a reader who wants to check a
 * number should not have to install anything to find the rows. */
function series(): Entry[] {
  const dir = join(process.cwd(), "reports");
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".csv"));
  } catch {
    return [];
  }
  return files
    .map((file) => {
      const slug = file.replace(/\.csv$/, "");
      const date = slug.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
      const legend = `${slug}.columns.md`;
      return {
        slug: `${slug}.csv`,
        date,
        kind: "structure" as const,
        title: `Observation series — ${date}`,
        size: statSync(join(dir, file)).size,
        // Only link it if the file is actually on disk: a dead link is a worse
        // answer than no link, and this directory is populated by hand.
        legend: existsSync(join(dir, legend)) ? legend : undefined,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

type Facts = {
  reads: number;
  subnets: number;
  first: string;
  last: string;
  days: number;
  /** The lowest and highest block in the export. A timestamp is when the
   * recorder's clock said the read happened; a block is the chain state that
   * was read, and a reader with a node can return to it. Both are counted from
   * the rows — neither is typed. */
  blockFirst: number | null;
  blockLast: number | null;
};

/** The shape of the whole series, read out of the newest CSV export.
 *
 * The numbers here are counted from the rows, never typed — the same rule the
 * generated reports follow. A page that advertises its own size by hand drifts
 * from the file it is describing within a week.
 *
 * Returns null when there is no export yet, so the section can be left out
 * rather than rendered with zeros. */
function facts(): Facts | null {
  const dir = join(process.cwd(), "reports");
  let newest = "";
  try {
    newest = readdirSync(dir)
      .filter((f) => f.endsWith(".csv"))
      .sort()
      .pop() ?? "";
  } catch {
    return null;
  }
  if (!newest) return null;

  let text = "";
  try {
    text = readFileSync(join(dir, newest), "utf8");
  } catch {
    return null;
  }

  const rows = text.trim().split("\n").slice(1);
  const stamps: number[] = [];
  const blocks: number[] = [];
  const netuids = new Set<string>();
  for (const row of rows) {
    const cols = row.split(",");
    if (cols.length < 2 || !cols[0]) continue;
    netuids.add(cols[0]);
    const t = Date.parse(cols[1].replace(" ", "T"));
    if (!Number.isNaN(t)) stamps.push(t);
    // Block is column 3. Empty when the node reported none — skipped, not
    // counted as zero, because block 0 is a real height and a missing one is not.
    // Matched against digits rather than parsed: this split does not understand
    // quoting, so a subnet name with a comma shifts the row, and a shifted row
    // must be skipped rather than mined for a plausible-looking integer.
    if (/^\d+$/.test(cols[2])) blocks.push(Number(cols[2]));
  }
  if (stamps.length === 0 || netuids.size === 0) return null;

  const first = Math.min(...stamps);
  const last = Math.max(...stamps);
  return {
    reads: rows.filter((r) => r.length > 0).length,
    subnets: netuids.size,
    first: new Date(first).toISOString().replace(":00.000Z", "Z"),
    last: new Date(last).toISOString().replace(":00.000Z", "Z"),
    days: Math.round(((last - first) / 86_400_000) * 10) / 10,
    blockFirst: blocks.length ? Math.min(...blocks) : null,
    blockLast: blocks.length ? Math.max(...blocks) : null,
  };
}

/** The method version, read off the newest generated report.
 *
 * The site is built from this directory alone, so the version cannot be
 * imported — but every report stamps the version that wrote it in its footer,
 * which is exactly the string a citation needs. Absent that, the citation
 * simply leaves the version out instead of asserting one. */
function methodVersion(): string | null {
  const dir = join(process.cwd(), "reports");
  try {
    const newest = readdirSync(dir)
      .filter((f) => f.startsWith("structure-") && f.endsWith(".html"))
      .sort()
      .pop();
    if (!newest) return null;
    const html = readFileSync(join(dir, newest), "utf8");
    return html.match(/assay-bittensor (\d+\.\d+\.\d+)/)?.[1] ?? null;
  } catch {
    return null;
  }
}

/** Every `.html` report on disk, newest first. */
function reports(): Entry[] {
  const dir = join(process.cwd(), "reports");
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".html"));
  } catch {
    return [];
  }

  return files
    .map((file) => {
      const slug = file.replace(/\.html$/, "");
      const stat = statSync(join(dir, file));
      const isNetwork = slug.startsWith("network");
      const date = slug.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
      return {
        slug,
        date,
        kind: isNetwork ? ("network" as const) : ("structure" as const),
        title: isNetwork
          ? `Network snapshot — ${date}`
          : `Structure over time — ${date}`,
        size: stat.size,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const SITE = "https://assay-bittensor.vercel.app";

export default function ReportsIndex() {
  const all = reports();
  const raw = series();
  const shape = facts();
  const version = methodVersion();
  // The citation names the series report specifically. Picking "newest file"
  // would cite a network snapshot on any day the two share a date — the two are
  // different documents with different titles, and the line below says which.
  const latest = all.find((r) => r.kind === "structure");

  /** One line a reader can paste into a reference list. Every part of it is
   * either dated on the page it points at or counted from the rows beside it;
   * the version is the one that wrote that page, not the current release. */
  const citation = (() => {
    if (!shape || !latest) return null;
    const date = latest.date || "undated";
    const blocks =
      shape.blockFirst !== null && shape.blockLast !== null
        ? `, blocks ${shape.blockFirst.toLocaleString("en-US")}–${shape.blockLast.toLocaleString("en-US")}`
        : "";
    return [
      `assay (${date}). Subnet structure report — ${date}.`,
      `Observation window ${shape.first}–${shape.last}${blocks}, ${shape.reads} chain reads`,
      `across ${shape.subnets} subnets.`,
      version ? `assay-bittensor ${version}.` : "",
      `${SITE}/reports/${latest.slug}`,
    ]
      .filter(Boolean)
      .join(" ");
  })();

  return (
    <>
      <SiteNav current="/reports" />
      <main>
        <Band gap={4} measure={1000}>
          <PageHead
            crumb="Reports"
            kicker="Measurements"
            title="Measurements, with their coverage attached."
            lede={
              <>
                <p>
                  Each report is one read of the chain, rendered as a page that explains
                  itself. Every figure in one traces to a recorded observation, and every
                  page says how much of the network it could actually read.
                </p>
                <p>
                  A report that cannot state its own coverage is a report you should not
                  trust. That is why coverage comes before findings on every page here.
                </p>
              </>
            }
            links={[
              { label: "Network snapshot", href: "/reports/network-2026-12-01" },
              { label: "Structure over time", href: "/reports/structure-2026-12-01" },
              { label: "The raw series", href: "/reports/series-2026-12-01.csv" },
            ]}
          />
        </Band>

        <div className="stack-band">
          <div className="stack">

        {shape && (
          <section>
            <p className="stack-kicker">the series</p>
            <h2>
              {shape.reads} chain reads, and it only moves forward.
            </h2>
            <Text type="body" color="secondary" display="block">
              The first read in this store is {shape.first} and the latest is{" "}
              {shape.last} — {shape.days} days across {shape.subnets} subnets
              {shape.blockFirst !== null && shape.blockLast !== null
                ? `, blocks ${shape.blockFirst.toLocaleString("en-US")} to ${shape.blockLast.toLocaleString("en-US")}`
                : ""}
              . Each
              read is a metagraph pull: who was registered, who was paid, and what
              share of the paid set the largest supplier took. The recorder runs
              twice a day. A read that was not taken at the time cannot be taken
              later, which is why this is the one part of the project that cannot
              be copied from the code.
            </Text>
          </section>
        )}

        {citation && (
          <section>
            <p className="stack-kicker">citing it</p>
            <h2>A dated page, not a live dashboard.</h2>
            <Text type="body" color="secondary" display="block">
              A report describes the store as it stood when it was written, and a
              later run rewrites it rather than keeping the old copy: the date names
              the day, not a frozen file. What fixes a number is the block it was
              read at — printed on the page and in the line below — plus the version
              that computed it. The CSV beside the page holds the rows it was
              computed from.
            </Text>

            <pre className="cite">{citation}</pre>
          </section>
        )}

        <section>
          <p className="stack-kicker">the record</p>
          <h2>{all.length} report{all.length === 1 ? "" : "s"}</h2>
          {all.length === 0 ? (
            <Text type="body" color="secondary" display="block">
              None yet. The recorder runs twice a day; reports appear here as they
              are generated.
            </Text>
          ) : (
            <VStack gap={3}>
              {all.map((r) => (
                <HStack
                  key={r.slug}
                  gap={3}
                  vAlign="center"
                  wrap="wrap"
                  className="report-row hvr-float"
                >
                  <span className="report-kind">{r.kind}</span>
                  <Link href={`/reports/${r.slug}`} className="report-link hvr-underline-from-left">
                    {r.title}
                  </Link>
                  <span className="report-meta">
                    {(r.size / 1024).toFixed(0)} KB
                  </span>
                </HStack>
              ))}
            </VStack>
          )}
        </section>

        {raw.length > 0 && (
          <section>
            <p className="stack-kicker">the raw series</p>
            <h2>The rows the reports are computed from.</h2>
            <Text type="body" color="secondary" display="block">
              One row per chain read: subnet, UTC timestamp, block, the paid-set
              counts and shares, the UIDs that were paid, and the chain the read
              came from. A reading in a report is derived from these rows; the CSV
              is what you check it against.
            </Text>
            <VStack gap={3}>
              {raw.map((r) => (
                <HStack
                  key={r.slug}
                  gap={3}
                  vAlign="center"
                  wrap="wrap"
                  className="report-row hvr-float"
                >
                  <span className="report-kind">csv</span>
                  <Link href={`/reports/${r.slug}`} className="report-link hvr-underline-from-left">
                    {r.title}
                  </Link>
                  {r.legend && (
                    <Link href={`/reports/${r.legend}`} className="report-meta">
                      columns
                    </Link>
                  )}
                  <span className="report-meta">
                    {(r.size / 1024).toFixed(0)} KB
                  </span>
                </HStack>
              ))}
            </VStack>
          </section>
        )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
