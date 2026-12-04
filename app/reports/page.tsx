import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileSpreadsheet, FileText, ShieldCheck } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import { CopyChip } from "@/components/copy-chip";

export const metadata: Metadata = {
  title: "Dated Audit Reports & SHA-256 CSV Exports — assay",
  description:
    "Reproducible Bittensor Finney chain reports and raw CSV observation series with SHA-256 checksums and exact block ranges.",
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

  // `as2ay / assay` is the reading side and the tool, in that order: the dated
  // reports are published under the reading-side name (`docs/PRODUCT.md` keeps
  // the split), and `assay` is the binary that wrote them. The 2026-12-04
  // wordmark sweep replaced both halves with `assay` and left a citation that
  // said `assay / assay`; this line is deliberate and is not a typo to sweep.
  const citation =
    shape && latest && newestCsv
      ? [
          `as2ay / assay (${latest.date}). Subnet structure report (${shape.reads} Finney reads across ${shape.subnets} subnets).`,
          `  blocks  ${shape.blockFirst}..${shape.blockLast}  (${shape.first} → ${shape.last})`,
          `  report  ${SITE}/reports/${latest.slug}`,
          `  csv     ${SITE}/reports/${newestCsv.slug}`,
          `  sha256  ${newestCsv.sha256}`,
          version ? `  method  assay-bittensor ${version}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      : null;

  const toc = [
    { id: "citation", label: "1. Verifiable citation" },
    { id: "rendered", label: "2. Rendered HTML reports" },
    { id: "csv", label: "3. Raw CSV + SHA-256" },
  ];

  return (
    <>
      <SiteNav />
      <DocsShell activeHref="/reports" toc={toc}>
        <div className="doc-crumb">On-Chain Research · Verifiable Archive</div>
        <h1 className="doc-h1">Dated Audit Reports &amp; SHA-256 Exports</h1>
        <p className="doc-lede">
          Every dated report states exactly how many Finney subnets were read,
          the exact block range it spans, and the SHA-256 digest of the raw CSV
          backing every chart and table.
        </p>

        {shape && newestCsv ? (
          <div className="kpi-strip">
            <div className="kpi">
              <label>Recorded Chain Reads</label>
              <strong>{shape.reads}</strong>
              <span>across {shape.subnets} tracked subnets</span>
            </div>
            <div className="kpi">
              <label>First Block</label>
              <strong>{shape.blockFirst?.toLocaleString("en-US")}</strong>
              <span>→ {shape.blockLast?.toLocaleString("en-US")}</span>
            </div>
            <div className="kpi">
              <label>Capture Window</label>
              <strong className="pos">{shape.days}d</strong>
              <span>{shape.last}</span>
            </div>
            <div className="kpi">
              <label>Latest CSV SHA-256</label>
              <strong style={{ fontSize: 18, fontFamily: "var(--font-mono), monospace" }}>
                {newestCsv.sha256.slice(0, 10)}…
              </strong>
              <span>{newestCsv.slug}</span>
            </div>
          </div>
        ) : null}

        {citation ? (
          <>
            <h2 className="doc-h2" id="citation">
              1. Block-pinned reproducible citation
            </h2>
            <div className="res-card">
              <div className="res-head" style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ShieldCheck size={16} style={{ color: "var(--pos-text)" }} aria-hidden />
                  <h3>SHA-256 &amp; Finney block provenance</h3>
                </div>
                <CopyChip value={citation} label="Copy citation" />
              </div>
              <div className="code-box-dark" style={{ margin: 0 }}>
                <pre>
                  <code>{citation}</code>
                </pre>
              </div>
            </div>
          </>
        ) : null}

        <h2 className="doc-h2" id="rendered">
          2. Rendered HTML reports ({all.length})
        </h2>
        <div className="doc-tbl-wrap">
          <table className="doc-tbl">
            <thead>
              <tr>
                <th>Report</th>
                <th>Type</th>
                <th>Date</th>
                <th>Size</th>
                <th style={{ textAlign: "right" }}>Open</th>
              </tr>
            </thead>
            <tbody>
              {all.map((r) => (
                <tr key={r.slug}>
                  <td>
                    <Link
                      href={`/reports/${r.slug}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        color: "var(--ink-1)",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      <FileText size={14} style={{ color: "var(--accent-text)" }} aria-hidden />
                      <span>{r.title}</span>
                    </Link>
                  </td>
                  <td>
                    <span className={`code-badge ${r.kind === "structure" ? "ok" : ""}`}>
                      {r.kind}
                    </span>
                  </td>
                  <td style={{ fontFamily: "var(--font-mono), monospace", fontSize: 12 }}>
                    {r.date}
                  </td>
                  <td style={{ fontFamily: "var(--font-mono), monospace", fontSize: 12 }}>
                    {(r.size / 1024).toFixed(0)} KB
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <Link
                      href={`/reports/${r.slug}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        color: "var(--accent-text)",
                        fontWeight: 600,
                        textDecoration: "none",
                        fontSize: 12.5,
                      }}
                    >
                      View <ArrowUpRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="doc-h2" id="csv">
          3. Raw CSV series &amp; SHA-256 digests ({raw.length})
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
          {raw.map((r) => (
            <div className="rm-deliv" key={r.slug}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <FileSpreadsheet size={15} style={{ color: "var(--warn-text)" }} aria-hidden />
                  <Link
                    href={`/reports/${r.slug}`}
                    style={{
                      color: "var(--ink-1)",
                      fontWeight: 700,
                      textDecoration: "none",
                      fontSize: 14.5,
                    }}
                  >
                    {r.title}
                  </Link>
                  <span className="code-badge warn">CSV</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12 }}>
                  <span style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-3)" }}>
                    {r.rows} rows · {(r.size / 1024).toFixed(0)} KB
                  </span>
                  {r.legend ? (
                    <Link
                      href={`/reports/${r.legend}`}
                      style={{ color: "var(--accent-text)", fontWeight: 600, textDecoration: "none" }}
                    >
                      Schema →
                    </Link>
                  ) : null}
                </div>
              </div>
              <div
                style={{
                  marginTop: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--hairline)",
                  flexWrap: "wrap",
                }}
              >
                <code
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: 11,
                    color: "var(--ink-2)",
                    wordBreak: "break-all",
                  }}
                >
                  sha256: {r.sha256}
                </code>
                <CopyChip value={r.sha256} label="Copy SHA" compact />
              </div>
            </div>
          ))}
        </div>

        <div className="doc-pager">
          <Link href="/roadmap" className="pager-card">
            <span>Protocol &amp; Vision</span>
            <strong>← Roadmap &amp; Flywheel</strong>
          </Link>
          <Link href="/subnets" className="pager-card r">
            <span>Live Discovery</span>
            <strong>Open Subnet Markets →</strong>
          </Link>
        </div>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
