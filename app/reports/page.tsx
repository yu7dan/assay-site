import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileSpreadsheet, FileText, ShieldCheck } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { CopyChip } from "@/components/copy-chip";
import { latestReportLinks } from "@/lib/reports";

export const metadata: Metadata = {
  title: "Reports — Dated on-chain measurements & SHA-256 CSV exports",
  description:
    "Reproducible Bittensor chain reports and raw CSV observation series with SHA-256 checksums and exact block ranges.",
};

export const dynamic = "force-static";

type ReportEntry = {
  slug: string;
  title: string;
  date: string;
  kind: "network" | "structure";
  size: number;
};

type CsvEntry = {
  slug: string;
  title: string;
  date: string;
  size: number;
  sha256: string;
  rows: number;
  legend?: string;
};

function loadReports(): ReportEntry[] {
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

function loadSeries(): CsvEntry[] {
  const dir = join(process.cwd(), "reports");
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".csv"));
  } catch {
    return [];
  }
  return files
    .map((file) => {
      const full = join(dir, file);
      const buf = readFileSync(full);
      const sha256 = createHash("sha256").update(buf).digest("hex");
      const rows = Math.max(0, buf.toString("utf8").trim().split("\n").length - 1);
      const slug = file.replace(/\.csv$/, "");
      const date = slug.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
      const legend = `${slug}.columns.md`;
      return {
        slug: `${slug}.csv`,
        date,
        title: `Observation series — ${date}`,
        size: statSync(full).size,
        sha256,
        rows,
        legend: existsSync(join(dir, legend)) ? legend : undefined,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function readFacts(newestCsv: CsvEntry | undefined) {
  if (!newestCsv) return null;
  const text = readFileSync(join(process.cwd(), "reports", newestCsv.slug), "utf8");
  const rows = text.trim().split("\n").slice(1);
  const stamps: number[] = [];
  const blocks: number[] = [];
  const netuids = new Set<string>();
  for (const row of rows) {
    const cols = row.split(",");
    if (cols.length < 3 || !cols[0]) continue;
    netuids.add(cols[0]);
    const t = Date.parse(cols[1].replace(" ", "T"));
    if (!Number.isNaN(t)) stamps.push(t);
    if (/^\d+$/.test(cols[2])) blocks.push(Number(cols[2]));
  }
  if (!stamps.length) return null;
  const first = Math.min(...stamps);
  const last = Math.max(...stamps);
  return {
    reads: rows.length,
    subnets: netuids.size,
    first: new Date(first).toISOString().replace(":00.000Z", "Z"),
    last: new Date(last).toISOString().replace(":00.000Z", "Z"),
    days: Math.round(((last - first) / 86_400_000) * 10) / 10,
    blockFirst: blocks.length ? Math.min(...blocks) : null,
    blockLast: blocks.length ? Math.max(...blocks) : null,
  };
}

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

const SITE = "https://assay-bittensor.vercel.app";

export default function ReportsIndex() {
  const all = loadReports();
  const raw = loadSeries();
  const newestCsv = raw[0];
  const shape = readFacts(newestCsv);
  const version = methodVersion();
  const latest = all.find((r) => r.kind === "structure");

  const citation =
    shape && latest && newestCsv
      ? [
          `assay (${latest.date}). Subnet structure report — ${latest.date}.`,
          `Window ${shape.first}–${shape.last}, blocks ${shape.blockFirst?.toLocaleString("en-US")}–${shape.blockLast?.toLocaleString("en-US")},`,
          `${shape.reads} reads across ${shape.subnets} subnets (CSV sha256 ${newestCsv.sha256.slice(0, 12)}).`,
          version ? `assay-bittensor ${version}.` : "",
          `${SITE}/reports/${latest.slug}`,
        ]
          .filter(Boolean)
          .join(" ")
      : null;

  return (
    <>
      <SiteNav current="/reports" />
      <main>
        <Band gap={5} measure={1160}>
          <header className="wb-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">Reports</span>
            </nav>

            <div className="wb-head-row">
              <div>
                <p className="wb-kicker">
                  dated chain reads · block-pinned · sha-256 verifiable
                </p>
                <h1 className="wb-title">
                  Measurements, with coverage &amp; checksums attached.
                </h1>
                <p className="wb-sub">
                  Every report states exactly how much of the network it read,
                  which block range it spans, and the SHA-256 digest of the raw
                  CSV behind its numbers.
                </p>
              </div>
              <div className="wb-head-links">
                {latestReportLinks().map((l) => (
                  <Link key={l.href} href={l.href} className="wb-pill-link">
                    <span>{l.label}</span>
                    <ArrowUpRight size={12} />
                  </Link>
                ))}
              </div>
            </div>
          </header>

          {shape && newestCsv ? (
            <div className="sup-kpi-row">
              <div className="sup-kpi">
                <span className="sup-kpi-label">Recorded chain reads</span>
                <strong className="sup-kpi-val">{shape.reads}</strong>
                <span className="sup-kpi-sub">across {shape.subnets} tracked subnets</span>
              </div>
              <div className="sup-kpi">
                <span className="sup-kpi-label">Block span</span>
                <strong className="sup-kpi-val">
                  {shape.blockFirst?.toLocaleString("en-US")}
                </strong>
                <span className="sup-kpi-sub">
                  → {shape.blockLast?.toLocaleString("en-US")}
                </span>
              </div>
              <div className="sup-kpi">
                <span className="sup-kpi-label">Window</span>
                <strong className="sup-kpi-val">{shape.days}d</strong>
                <span className="sup-kpi-sub">{shape.last}</span>
              </div>
              <div className="sup-kpi">
                <span className="sup-kpi-label">Latest CSV SHA-256</span>
                <div className="rep-sha-val">
                  <code>{newestCsv.sha256.slice(0, 12)}…</code>
                  <CopyChip value={newestCsv.sha256} label="Copy SHA" compact />
                </div>
                <span className="sup-kpi-sub">{newestCsv.slug}</span>
              </div>
            </div>
          ) : null}

          {citation ? (
            <div className="rep-cite-card">
              <div className="rep-cite-top">
                <span className="rep-cite-label">
                  <ShieldCheck size={14} /> Reproducible Citation (block + SHA-256 pinned)
                </span>
                <CopyChip value={citation} label="Copy citation" />
              </div>
              <pre className="rep-cite-pre">{citation}</pre>
            </div>
          ) : null}
        </Band>

        <Band divided gap={5} measure={1160}>
          <BandEyebrow>rendered reports ({all.length})</BandEyebrow>
          <div className="rep-list">
            {all.map((r) => (
              <Link
                key={r.slug}
                href={`/reports/${r.slug}`}
                className="rep-item"
              >
                <span className="rep-ic">
                  <FileText size={15} />
                </span>
                <span className={`wb-tag ${r.kind === "network" ? "wb-tag-blue" : "wb-tag-green"}`}>
                  {r.kind}
                </span>
                <span className="rep-title">{r.title}</span>
                <span className="rep-meta">{(r.size / 1024).toFixed(0)} KB</span>
                <ArrowUpRight size={14} className="rep-arrow" />
              </Link>
            ))}
          </div>
        </Band>

        <Band divided variant="muted" gap={5} measure={1160}>
          <BandEyebrow>raw csv series + sha-256 verification ({raw.length})</BandEyebrow>
          <div className="rep-list">
            {raw.map((r) => (
              <div key={r.slug} className="rep-csv-item">
                <div className="rep-csv-main">
                  <span className="rep-ic">
                    <FileSpreadsheet size={15} />
                  </span>
                  <span className="wb-tag wb-tag-amber">CSV</span>
                  <Link href={`/reports/${r.slug}`} className="rep-title-link">
                    {r.title}
                  </Link>
                  <span className="rep-meta">
                    {r.rows} rows · {(r.size / 1024).toFixed(0)} KB
                  </span>
                  {r.legend ? (
                    <Link href={`/reports/${r.legend}`} className="wb-pill-link">
                      Column schema
                    </Link>
                  ) : null}
                </div>
                <div className="rep-csv-hash">
                  <span className="rep-hash-label">SHA-256</span>
                  <code className="rep-hash-code">{r.sha256}</code>
                  <CopyChip value={r.sha256} label="Copy" compact />
                </div>
              </div>
            ))}
          </div>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
