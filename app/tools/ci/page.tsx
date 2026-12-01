import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { PageHead } from "@/components/page-head";
import { CopyBlock } from "@/components/copy-block";
import { FACT_VERSION } from "@/lib/facts";

export const metadata: Metadata = {
  title: "GitHub Action",
  description:
    "Run the seven adversaries in CI, write the report into the job summary, and fail the build on a regression.",
};

export const dynamic = "force-static";

const WORKFLOW = [
  "name: assay",
  "on: [push, pull_request]",
  "",
  "jobs:",
  "  mechanism:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  `      - uses: yu7dan/assay@v${FACT_VERSION}`,
  "        with:",
  "          mechanism: path/to/your_adapter.py",
  '          fail-on-regression: "true"',
];

const INPUTS = [
  ["mechanism", "required", "Path to a .py file exposing an assay Mechanism"],
  ["scenarios", "", 'Comma-separated names; empty runs all seven'],
  ["seed", '"0"', "RNG seed — keep it fixed so a regression reproduces"],
  ["sigma", '"0.12"', "Evaluator noise, matching the library default"],
  ["python-version", '"3.12"', "Interpreter for the run"],
  ["assay-spec", '"."', "What to install; point at a git ref when not vendored"],
  ["fail-on-regression", '"true"', 'Fails the job on any FAIL; "false" reports only'],
];

export default function CiPage() {
  return (
    <>
      <SiteNav current="/tools/ci" />
      <main>
        <Band gap={4} measure={900}>
          <PageHead
            crumb="GitHub Action"
            kicker="composite action · uv-cached"
            title="A regression in a scoring rule should fail a build, not a retro."
            lede={
              <>
                <p>
                  Paste this into <code>.github/workflows/</code> and every push
                  runs the seven adversaries against your adapter. The report
                  lands in the job summary, where it is readable without opening
                  a log.
                </p>
              </>
            }
          />
        </Band>

        <Band divided gap={3} measure={900}>
          <BandEyebrow>the workflow</BandEyebrow>
          <CopyBlock lines={WORKFLOW} caption=".github/workflows/assay.yml" />
        </Band>

        <Band divided gap={4} measure={900}>
          <BandEyebrow>inputs</BandEyebrow>
          <table className="tool-table tool-table-dense">
            <tbody>
              {INPUTS.map(([name, def, what]) => (
                <tr key={name}>
                  <td>
                    <code>{name}</code>
                  </td>
                  <td className="num dim">{def}</td>
                  <td className="dim">{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Band>

        <Band divided gap={4} measure={900}>
          <BandEyebrow>what it actually does</BandEyebrow>
          <ul className="tool-list">
            <li>
              <b>Writes the verdict table into the job summary.</b> A reviewer
              sees which scenario broke without opening a log file.
            </li>
            <li>
              <b>Fails the build on a regression</b> when{" "}
              <code>fail-on-regression</code> is <code>&quot;true&quot;</code>.
              Both behaviours are tested in CI itself: one job asserts the action
              passes a good mechanism 7/7, another that it counts the failures in
              a bad one.
            </li>
            <li>
              <b>Caches the toolchain.</b> The action installs through{" "}
              <code>uv</code>, so a second run does not pay for the first.
            </li>
          </ul>
        </Band>

        <Band gap={4} measure={900}>
          <p className="tool-close">
            Without the action, the same thing is one line in a step —{" "}
            <code>assay run path/to/adapter.py</code> with the exit code as the
            step&apos;s result. What the action adds is the summary and the cache.
            Details in <Link href="/docs/ci">the documentation</Link>.
          </p>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
