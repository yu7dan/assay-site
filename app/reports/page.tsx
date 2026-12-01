import type { Metadata } from "next";
import Link from "next/link";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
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
};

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

export default function ReportsIndex() {
  const all = reports();

  return (
    <>
      <SiteNav current="/reports" />
      <main>
        <Band gap={5} measure={900}>
          <BandEyebrow>reports</BandEyebrow>
          <Heading level={1} type="display-1" textWrap="balance">
            Measurements, with their coverage attached.
          </Heading>
          <Text type="large" color="secondary" display="block">
            Each report is one read of the chain, rendered as a page that explains
            itself. Every figure in one traces to a recorded observation, and every
            page says how much of the network it could actually read — a report that
            cannot state its own coverage is a report you should not trust.
          </Text>
        </Band>

        <Band divided gap={4} measure={900}>
          <BandEyebrow>the record</BandEyebrow>
          <Heading level={2} type="display-3">
            {all.length} report{all.length === 1 ? "" : "s"}
          </Heading>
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
                  className="report-row"
                >
                  <span className="report-kind">{r.kind}</span>
                  <Link href={`/reports/${r.slug}`} className="report-link">
                    {r.title}
                  </Link>
                  <span className="report-meta">
                    {(r.size / 1024).toFixed(0)} KB
                  </span>
                </HStack>
              ))}
            </VStack>
          )}
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
