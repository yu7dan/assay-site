import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import data from "@/lib/rule-changes.json";

export const metadata: Metadata = {
  title: "Changes in the four reproduced rules — assay",
  description:
    "What changed in the published source of the four scoring rules assay has reproduced, and what the harness measured afterwards. Four watched of 132; the other 128 are not watched.",
  openGraph: {
    title: "Changes in the four reproduced rules — assay",
    description:
      "Four watched rules of 132. A source change, a missing read and an archived repository are all shown as what they are — no entry is not a statement that the rule did not change.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Changes in the four reproduced rules — assay",
    description:
      "Four watched rules of 132; a failed read is never an all-clear.",
  },
};

export const dynamic = "force-static";

type StatusEvent = {
  adapter_id: string;
  observed_at: string | null;
  last_success_at: string | null;
  source: { state: string };
  message: string;
};

type ChangeEntry = {
  observed_at: string;
  adapter: { id: string; state: string };
  change: {
    source_changed: boolean;
    params_changed: boolean;
    params_before: unknown;
    params_after: unknown;
    source_before: string | null;
    source_after: string | null;
  };
  rerun: { status: string; comparable: boolean };
};

function stateClass(state: string): string {
  if (state === "ok") return "pos";
  if (state === "archived") return "muted";
  return "neg";
}

export default function ChangesPage() {
  const coverage = data.coverage;
  const entries = data.entries as ChangeEntry[];
  const status = data.status as StatusEvent[];
  const toc = [
    { id: "coverage", label: "1. Coverage" },
    { id: "state", label: "2. Source state" },
    ...(entries.length ? [{ id: "entries", label: "3. Changes" }] : []),
  ];

  return (
    <>
      <SiteNav />
      <DocsShell activeHref="/changes" toc={toc}>
        <div className="doc-crumb">On-Chain Research · Rule Change Log</div>
        <h1 className="doc-h1">{data.title}</h1>
        <p className="doc-lede">
          Four scoring rules assay has reproduced, watched in their published
          source. A change is only reported when two reads both succeeded; a
          read that failed is shown as a state, never as an all-clear. This is a
          measurement, not a production finding.
        </p>

        <h2 className="doc-h2" id="coverage">
          1. Coverage
        </h2>
        <div className="res-card" style={{ padding: 18 }}>
          <p style={{ margin: 0 }}>
            <strong>{coverage.watched}</strong> watched of{" "}
            <strong>{coverage.panel}</strong> subnets, as of {coverage.as_of}.
          </p>
          <p style={{ margin: "8px 0 0", color: "var(--ink-2)", fontSize: 14 }}>
            Selection rule: {coverage.selection_rule}. The other{" "}
            {coverage.panel - coverage.watched} subnets are not watched.
          </p>
          <p style={{ margin: "8px 0 0", color: "var(--ink-3)", fontSize: 13 }}>
            Rules:{" "}
            {coverage.list.map((id: string) => (
              <code key={id} style={{ marginRight: 8 }}>
                {id}
              </code>
            ))}
          </p>
        </div>

        {data.coverage_incomplete ? (
          <div
            className="res-card"
            style={{
              padding: 16,
              marginTop: 16,
              borderLeft: "3px solid var(--neg-text)",
            }}
          >
            <strong>Coverage incomplete.</strong> At least one watched source
            could not be read. A failed read is not a statement that the rule is
            unchanged.
          </div>
        ) : null}

        <h2 className="doc-h2" id="state">
          2. Source state
        </h2>
        <div className="doc-tbl-wrap">
          <table className="doc-tbl">
            <thead>
              <tr>
                <th>Rule</th>
                <th>State</th>
                <th>Last successful read</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {status.map((event) => (
                <tr key={event.adapter_id}>
                  <td>
                    <code>{event.adapter_id}</code>
                  </td>
                  <td className={stateClass(event.source.state)}>
                    {event.source.state}
                  </td>
                  <td className="mono">{event.last_success_at ?? "never"}</td>
                  <td style={{ fontSize: 13, color: "var(--ink-3)" }}>
                    {event.source.state === "ok" || event.source.state === "archived"
                      ? ""
                      : event.message}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-3)" }}>
          <code>archived</code> is read-only; only an unarchive changes it, and
          an archived → ok transition is reported as monitoring resuming. Any
          other non-ok state makes coverage incomplete.
        </p>

        {entries.length ? (
          <>
            <h2 className="doc-h2" id="entries">
              3. Changes
            </h2>
            <div className="doc-tbl-wrap">
              <table className="doc-tbl">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Rule</th>
                    <th>Change</th>
                    <th>Params</th>
                    <th>Source before → after</th>
                    <th>Adapter</th>
                    <th>Rerun</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry, i) => (
                    <tr key={`${entry.adapter.id}-${entry.observed_at}-${i}`}>
                      <td className="mono">{entry.observed_at}</td>
                      <td>
                        <code>{entry.adapter.id}</code>
                      </td>
                      <td>
                        {entry.change.params_changed
                          ? entry.change.source_changed
                            ? "source and params changed"
                            : "watched params changed"
                          : "source changed; watched params unchanged"}
                      </td>
                      <td className="mono">
                        {entry.change.params_changed ? (
                          <>
                            <code>{JSON.stringify(entry.change.params_before)}</code> →{" "}
                            <code>{JSON.stringify(entry.change.params_after)}</code>
                          </>
                        ) : (
                          "unchanged"
                        )}
                      </td>
                      <td className="mono">
                        <code>{entry.change.source_before?.slice(0, 12)}…</code> →{" "}
                        <code>{entry.change.source_after?.slice(0, 12)}…</code>
                      </td>
                      <td>{entry.adapter.state}</td>
                      <td>
                        {entry.rerun.status} /{" "}
                        {entry.rerun.comparable ? "comparable" : "not comparable"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-2)" }}>
              A moved row is a measurement under this suite and the line this
              project chose, not a production exploit. The line is{" "}
              {data.line_owner}&apos;s choice; a different limit moves which rows
              are THROUGH.
            </p>
            {entries.every((entry) => entry.rerun.status === "not run") ? (
              <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-3)" }}>
                The harness has not re-run this rule; only the source/params
                change is recorded.
              </p>
            ) : null}
          </>
        ) : (
          <div className="res-card" style={{ padding: 18, marginTop: 20 }}>
            <strong>{data.empty_state ?? "No all-clear is possible while a watched source is unread."}</strong>
            <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--ink-2)" }}>
              A moved row would be a measurement under this suite and the line
              this project chose, not a production exploit. The line is{" "}
              {data.line_owner}&apos;s choice; a different limit moves which rows
              are THROUGH.
            </p>
          </div>
        )}

        <p className="doc-note" style={{ marginTop: 20, fontSize: 13, color: "var(--ink-3)" }}>
          <strong>No entry does not mean the rule did not change.</strong> The
          other {coverage.panel - coverage.watched} subnets are not watched, and
          a read that failed is a status event, never an all-clear. The
          committed log is{" "}
          <a
            href="https://github.com/yu7dan/assay/blob/main/docs/CHANGES.md"
            target="_blank"
            rel="noreferrer"
          >
            docs/CHANGES.md
          </a>
          ; the schema is{" "}
          <a
            href="https://github.com/yu7dan/assay/blob/main/docs/SCHEMA.md"
            target="_blank"
            rel="noreferrer"
          >
            rulechanges/1
          </a>
          .
        </p>
        <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-3)" }}>
          {data.disclaimer}
        </p>
        <p style={{ marginTop: 12, fontSize: 13 }}>
          <Link href="/reports">Dated reports →</Link>{" "}
          <span style={{ color: "var(--ink-3)" }}>
            the observation series and last successful read
          </span>
        </p>

        <p style={{ marginTop: 12, fontSize: 13 }}>
          <Link href="/scoring-rule-test/sn22">Scoring-rule test: SN22 paid-volume →</Link>{" "}
          <span style={{ color: "var(--ink-3)" }}>
            0.422 vs 0.40, the pinned source, and the reference line
          </span>
        </p>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
