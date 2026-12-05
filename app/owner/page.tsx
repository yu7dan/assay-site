import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "The owner path, in ten minutes",
  description:
    "Point assay at your subnet repository, let it find the scoring function, run six scripted adversaries and an honest baseline against your own rule, and read the report. No adoption is claimed.",
};

export const dynamic = "force-static";

const toc = [
  { id: "step-1", label: "1. Point it at your repo" },
  { id: "step-2", label: "2. Run your own rule" },
  { id: "step-3", label: "3. Read the report" },
  { id: "limits", label: "What it does not claim" },
];

export default function OwnerPage() {
  return (
    <>
      <SiteNav />
      <DocsShell activeHref="/owner" toc={toc}>
        <div className="doc-crumb">For subnet owners · Ten-minute path</div>
        <h1 className="doc-h1">The owner path, in ten minutes</h1>
        <p className="doc-lede">
          You wrote the rule that pays your miners. This path runs it against six
          scripted adversaries and an honest baseline, on your machine, before
          the next payout round. It does not need a node, an account, or a chain
          write.
        </p>

        <h2 className="doc-h2" id="step-1">
          1. Point it at your repo
        </h2>
        <pre style={{ background: "var(--bg-subtle)", padding: "14px 16px", borderRadius: 8, overflowX: "auto", fontSize: 13.5, lineHeight: 1.6, fontFamily: "var(--font-mono), ui-monospace, monospace" }}>
          <code>{`pip install assay-bittensor
assay check /path/to/your/subnet`}</code>
        </pre>
        <p>
          <code>check</code> walks the repository for the function that maps a
          response to a number — signature, call sites, return shape — and says{" "}
          <strong>ambiguous</strong> rather than guessing when two candidates are
          close. Exit 3 means it found something plausible but could not call it;
          it writes the adapter to edit instead of inventing one.
        </p>

        <h2 className="doc-h2" id="step-2">
          2. Run your own rule
        </h2>
        <pre style={{ background: "var(--bg-subtle)", padding: "14px 16px", borderRadius: 8, overflowX: "auto", fontSize: 13.5, lineHeight: 1.6, fontFamily: "var(--font-mono), ui-monospace, monospace" }}>
          <code>{`assay run your_adapter.py --suggest
assay report your_adapter.py --format html -o report.html`}</code>
        </pre>
        <p>
          The run reports <strong>HELD</strong>, <strong>THROUGH</strong> and{" "}
          <strong>NOT MODELLED</strong>: a value inside the line, a value past
          it, or a scenario the harness refuses to score, with the reason.{" "}
          <code>--suggest</code> prints the smallest edit the measured quantity
          implies. <code>report</code> writes one self-contained HTML file with
          the adapter sha256, the suite version, the reference line, and what the
          report does not model.
        </p>

        <h2 className="doc-h2" id="step-3">
          3. Read the report
        </h2>
        <p>Every row carries four things you can check:</p>
        <ul className="plain">
          <li>the measured value, and the limit it was judged against;</li>
          <li>the distance to that limit — negative is inside it, positive is past it;</li>
          <li>what the run did not model, named rather than implied;</li>
          <li>the command that reproduces the row.</li>
        </ul>
        <p>
          The reference line is this project&apos;s choice, not a chain standard
          and not your subnet&apos;s own constant. A different limit moves which
          rows are THROUGH; the measured value does not move with it.
        </p>

        <h2 className="doc-h2" id="limits">
          What it does not claim
        </h2>
        <ul className="plain">
          <li>
            <strong>No adoption is claimed.</strong> No subnet owner has changed a
            rule because of this tool yet, and the findings page says so where a
            record is missing or silent.
          </li>
          <li>
            <strong>It is not a rating.</strong> A THROUGH row is a measurement
            under this suite and this line, not a statement that your subnet is
            worse than another.
          </li>
          <li>
            <strong>It does not test whether your quality model is good.</strong>{" "}
            It tests whether the rule pays an adversary past the line; the model
            behind the score is out of scope.
          </li>
          <li>
            <strong>It is not a production exploit.</strong> The populations are
            scripted inside the harness; no live miner is involved.
          </li>
          <li>
            <strong>It is not a safety claim.</strong> No subnet has been made
            safer by this tool.
          </li>
        </ul>

        <p className="doc-note" style={{ fontSize: 13, color: "var(--ink-3)" }}>
          If a row is not modelled, it is not a pass. The refusal is printed with
          the reason; a tool that turned it into a pass would read better and be
          worth less.
        </p>

        <p style={{ marginTop: 18, fontSize: 14 }}>
          <Link href="/docs/quickstart">Quickstart →</Link>{" "}
          <span style={{ color: "var(--ink-3)" }}>
            the same path with the scaffold, and the exit codes
          </span>
        </p>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
