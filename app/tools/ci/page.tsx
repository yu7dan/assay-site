import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { FACT_VERSION } from "@/lib/facts";
import { CiBuilder } from "./ci-builder";

export const metadata: Metadata = {
  title: "GitHub Action — Interactive CI workflow builder",
  description:
    "Configure and copy a uv-cached GitHub Actions workflow that runs all seven adversaries on every PR and writes verdicts into the job summary.",
};

export const dynamic = "force-static";

const INPUTS = [
  ["mechanism", "required", "Path to a .py file exposing an assay Mechanism"],
  ["scenarios", '"" (all 7)', "Comma-separated names; empty runs all seven adversaries"],
  ["seed", '"0"', "Fixed RNG seed so regressions reproduce deterministically"],
  ["sigma", '"0.12"', "Evaluator noise band matching the library default"],
  ["python-version", '"3.12"', "Python interpreter for the action run (3.10–3.13)"],
  ["assay-spec", '"."', "Package or git ref to install via cached uv toolchain"],
  ["fail-on-regression", '"true"', 'Fails the job on any FAIL; "false" reports in summary only'],
];

export default function CiPage() {
  return (
    <>
      <SiteNav current="/tools/ci" />
      <main>
        <Band gap={5} measure={1240}>
          <header className="wb-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <Link href="/tools/cli">Tools</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">GitHub Action</span>
            </nav>

            <div className="wb-head-row">
              <div>
                <p className="wb-kicker">
                  yu7dan/assay@v{FACT_VERSION} · composite action · uv-cached
                </p>
                <h1 className="wb-title">
                  Fail regressions in CI, not after emission leaves.
                </h1>
                <p className="wb-sub">
                  Configure your adapter path, noise floor, and scenarios below
                  to generate a ready-to-paste GitHub Actions workflow with
                  automated PR Job Summary verdicts.
                </p>
              </div>
              <div className="wb-head-links">
                <Link href="/tools/check" className="tr-head-cta">
                  <span>Inspect 5 real subnets</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href="/docs/ci" className="wb-pill-link">
                  <span>CI documentation</span>
                </Link>
              </div>
            </div>
          </header>

          <CiBuilder version={FACT_VERSION} />
        </Band>

        <Band divided variant="muted" gap={4} measure={1240}>
          <BandEyebrow>action.yml inputs reference</BandEyebrow>
          <div className="sc-wrap">
            <div className="sc-scroll">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Input</th>
                    <th>Default</th>
                    <th>Behaviour</th>
                  </tr>
                </thead>
                <tbody>
                  {INPUTS.map(([name, def, desc]) => (
                    <tr key={name} className="sc-row">
                      <td>
                        <code className="cmdk-code">{name}</code>
                      </td>
                      <td>
                        <code className="sc-num">{def}</code>
                      </td>
                      <td className="ci-desc-cell">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
