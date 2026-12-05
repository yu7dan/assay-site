import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import data from "@/lib/prereg.json";

export const metadata: Metadata = {
  title: "Pre-registered tests — assay",
  description: `${data.scope}. Registered with a commit and a hash before the window; results are published in full, including misses and not_evaluable. This is not a forecast and not a product.`,
  openGraph: {
    title: "Pre-registered tests — assay",
    description: `${data.scope}. Claims fixed before the window closed, with the commit, the hash and the decision rule.`, 
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pre-registered tests — assay",
    description: `${data.scope}. Not a forecast; results include misses.`,
  },
};

export const dynamic = "force-static";

type Claim = (typeof data.claims)[number];
type Result = {
  verdict: string;
  evaluated_at: string;
  reason: string;
  data: string;
};

function statusLabel(status: string): string {
  if (status === "met") return "met";
  if (status === "not_met") return "not met";
  if (status === "not_evaluable") return "not evaluable";
  return "open";
}

function statusClass(status: string): string {
  if (status === "met") return "pos";
  if (status === "not_met") return "neg";
  if (status === "not_evaluable") return "muted";
  return "warn";
}

export default function PreregPage() {
  const counts = data.counts;
  const toc = data.claims.map((claim: Claim, i: number) => ({
    id: claim.id,
    label: `${i + 1}. ${claim.id}`,
  }));

  return (
    <>
      <SiteNav />
      <DocsShell activeHref="/prereg" toc={toc}>
        <div className="doc-crumb">On-Chain Research · Falsifiable Claims</div>
        <h1 className="doc-h1">Pre-registered tests</h1>
        <p className="doc-lede">
          A public pre-registered test, not a forecast and not a product. It is
          not price, return or token advice and is not part of the commercial
          offer. Each claim was fixed in a file, with a commit and a hash, before
          its outcome window closed. Results are published in full, including
          misses and <code>not_evaluable</code>.
        </p>
        <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-2)" }}>
          Scope: {data.scope}.
        </p>

        <div className="res-card" style={{ padding: 18, marginTop: 18 }}>
          <p style={{ margin: 0 }}>
            <strong>{counts.total}</strong> claims:{" "}
            <strong>{counts.open}</strong> open, <strong>{counts.met}</strong> met,{" "}
            <strong>{counts.not_met}</strong> not met,{" "}
            <strong>{counts.not_evaluable}</strong> not evaluable.
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: "var(--ink-3)" }}>
            No significance correction is applied; with {counts.total} claims
            this is a description, not a hypothesis test.
          </p>
        </div>

        {data.claims.map((claim: Claim, index: number) => {
          const result = claim.result as Result | null;
          return (
            <section key={claim.id} style={{ marginTop: 32 }}>
              <h2 className="doc-h2" id={claim.id}>
                {index + 1}. {claim.id}{" "}
                <span className={statusClass(claim.status)}>
                  [{statusLabel(claim.status)}]
                </span>
              </h2>
              <p style={{ margin: "6px 0" }}>{claim.claim}</p>

              <dl className="meta" style={{ display: "grid", gridTemplateColumns: "190px 1fr", gap: 0 }}>
                <dt>Registered</dt>
                <dd>{claim.registered_at}</dd>
                <dt>Registration commit</dt>
                <dd className="mono" style={{ wordBreak: "break-all" }}>
                  <a
                    href={`https://github.com/yu7dan/assay/blob/${claim.attestation.registration_commit}/prereg/claims.json`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {claim.attestation.registration_commit}
                  </a>
                </dd>
                <dt>Registration sha256</dt>
                <dd className="mono" style={{ wordBreak: "break-all" }}>
                  {claim.attestation.registration_sha256}
                </dd>
                <dt>Metric</dt>
                <dd>{claim.metric}</dd>
                <dt>Threshold</dt>
                <dd>
                  {claim.comparison} {String(claim.threshold)}
                </dd>
                <dt>Window</dt>
                <dd>
                  {claim.window.from} → {claim.window.to}
                </dd>
                <dt>Population</dt>
                <dd>{claim.population}</dd>
                <dt>Derivation</dt>
                <dd>{claim.derivation}</dd>
              </dl>

              <h3>Decision rule</h3>
              <ul className="plain">
                <li>
                  <strong>met:</strong> {claim.decision_rule.met}
                </li>
                <li>
                  <strong>not met:</strong> {claim.decision_rule.not_met}
                </li>
                <li>
                  <strong>not evaluable:</strong> {claim.decision_rule.not_evaluable}
                </li>
              </ul>

              {result ? (
                <div className="res-card" style={{ padding: 16 }}>
                  <p style={{ margin: 0 }}>
                    <strong>{statusLabel(result.verdict)}</strong> —{" "}
                    {result.evaluated_at}: {result.reason}
                  </p>
                  <p style={{ margin: "8px 0 0", fontSize: 13 }}>
                    Data: <code>{result.data}</code>
                  </p>
                </div>
              ) : (
                <p style={{ fontSize: 13, color: "var(--ink-3)" }}>
                  Open — the window closes {claim.window.to}; no result is
                  recorded, and none will be inferred before then.
                </p>
              )}
            </section>
          );
        })}

        <p className="doc-note" style={{ marginTop: 28, fontSize: 13, color: "var(--ink-3)" }}>
          A hit is a measurement under this definition; it is not a recommendation
          or a production finding. The claims are in the repository; the
          attestation names the commit that contains them.
        </p>
        <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-3)" }}>
          {data.disclaimer}
        </p>
        <p style={{ marginTop: 12, fontSize: 13 }}>
          <Link href="/changes">Changes in the four rules →</Link>{" "}
          <span style={{ color: "var(--ink-3)" }}>
            the source states these claims bind
          </span>
        </p>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
