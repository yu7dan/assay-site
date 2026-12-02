import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCode2, ShieldAlert, XCircle } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { OutputBlock } from "@/components/output-block";
import { CheckWorkbench } from "./check-workbench";

export const metadata: Metadata = {
  title: "Check a rule — Interactive mechanism workbench",
  description:
    "Inspect live adversarial test verdicts across 5 reproduced Bittensor subnet rules (SN44, SN34, SN22, Official v11 Template, Ranked Harmonic), plus assay check exit states.",
};

export const dynamic = "force-static";

const EXITS = [
  { code: "0", label: "All held", desc: "All 7 adversarial scenarios ran and passed within threshold.", tone: "green" },
  { code: "1", label: "Exploit found", desc: "All 7 ran and at least one adversary broke your reward rule.", tone: "red" },
  { code: "2", label: "No rule found", desc: "Scanner found no candidate scoring function in the target repository.", tone: "amber" },
  { code: "3", label: "Refused + scaffold", desc: "Scoring rule found, but needs a model/query/service. Writes assay_adapter.py with real signature TODOs.", tone: "amber" },
  { code: "4", label: "Probe only", desc: "Full 7-scenario suite could not execute, but the empty-submission lower-bound probe answered.", tone: "blue" },
] as const;

export default function CheckPage() {
  return (
    <>
      <SiteNav current="/tools/check" />
      <main>
        <Band gap={5} measure={1240}>
          <header className="wb-head">
            <nav className="page-crumb" aria-label="Breadcrumb">
              <Link href="/">as2ay</Link>
              <span aria-hidden>/</span>
              <Link href="/tools/cli">Tools</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">Check a rule</span>
            </nav>

            <div className="wb-head-row">
              <div>
                <p className="wb-kicker">
                  assay check · 5 reproduced subnet rules · live verified outputs
                </p>
                <h1 className="wb-title">
                  Interactive mechanism workbench.
                </h1>
                <p className="wb-sub">
                  Switch across five real Bittensor scoring rules reproduced
                  directly from published code (including SN44 Score Vision) to
                  inspect every scenario threshold, failure ratio, source
                  formula, and exact fix.
                </p>
              </div>
              <div className="wb-head-links">
                <Link href="/tools/ci" className="tr-head-cta">
                  <span>Put it in CI</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href="/tools/cli" className="wb-pill-link">
                  <span>All 13 commands</span>
                </Link>
              </div>
            </div>
          </header>

          {/* Interactive 5-Subnet Playground */}
          <CheckWorkbench />
        </Band>

        {/* Exit Code State Machine (0 / 1 / 2 / 3 / 4) */}
        <Band divided variant="muted" gap={5} measure={1240}>
          <div className="wb-section-head">
            <BandEyebrow>exit codes 0 – 4 · a refusal is a first-class result</BandEyebrow>
            <h2 className="wb-h2">
              The exit code states how much was actually measured.
            </h2>
          </div>

          <div className="chk-exit-grid">
            {EXITS.map((ex) => (
              <div key={ex.code} className={`chk-exit-card tone-${ex.tone}`}>
                <div className="chk-exit-top">
                  <span className={`chk-exit-num tone-${ex.tone}`}>
                    exit {ex.code}
                  </span>
                  <strong>{ex.label}</strong>
                </div>
                <p>{ex.desc}</p>
              </div>
            ))}
          </div>
        </Band>

        {/* Honest Boundary & Refusal Output */}
        <Band divided gap={5} measure={1240}>
          <div className="sup-method-grid">
            <div className="sup-card">
              <span className="sup-card-kicker">HONEST THIRD-PARTY BOUNDARY</span>
              <h3 className="sup-card-title">
                What <code>assay check .</code> reproduces — and when it refuses
              </h3>
              <ul className="chk-bound-list">
                <li>
                  <CheckCircle2 size={15} className="ic-green" />
                  <span>
                    <b>Covered end-to-end:</b> Scoring rules that are pure
                    functions of measured quality, latency, payload digests, or
                    coldkey identity.
                  </span>
                </li>
                <li>
                  <FileCode2 size={15} className="ic-amber" />
                  <span>
                    <b>Refuses with scaffold (exit 3):</b> Rules requiring
                    GPU/torch models, external APIs, or proprietary validator
                    trees (e.g. <code>vali_objects</code>). Writes{" "}
                    <code>assay_adapter.py</code> with real signatures instead
                    of fabricating a fake verdict.
                  </span>
                </li>
                <li>
                  <XCircle size={15} className="ic-red" />
                  <span>
                    <b>Out of local scope:</b> Off-chain weight APIs (e.g. SN9
                    fetching ready-made weights over HTTP) where no local
                    scoring formula exists to inspect.
                  </span>
                </li>
                <li>
                  <ShieldAlert size={15} className="ic-blue" />
                  <span>
                    <b>First third-party tunnel verified:</b>{" "}
                    <code>examples/real/sn22_tunnel.py</code> imports SN22&apos;s
                    real scoring module directly (7 Python deps, no GPU) and
                    catches lazy, stolen, and fabricated responses.
                  </span>
                </li>
              </ul>
            </div>

            <div className="sup-card">
              <span className="sup-card-kicker">SAMPLE REFUSAL OUTPUT</span>
              <h3 className="sup-card-title">Two repositories, two honest reasons</h3>
              <OutputBlock
                title="assay check ."
                code={`$ assay check .
  template/validator/reward.py:24  reward()
    → constant output: needs query argument assay cannot invent
  rewards/data.py:368  get_data_source_weight()
    → ModuleNotFoundError: No module named 'torch'

  exit 3 — found, but could not be reproduced
  wrote assay_adapter.py (1 TODO per missing argument)`}
              />
              <div className="chk-next-links">
                <Link href="/tools/ci" className="tr-head-cta">
                  <span>Configure GitHub Action</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href="/subnets" className="wb-pill-link">
                  <span>Inspect 130 Subnets</span>
                </Link>
              </div>
            </div>
          </div>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
