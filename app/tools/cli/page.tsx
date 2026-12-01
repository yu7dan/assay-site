import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { PageHead } from "@/components/page-head";
import { CopyBlock } from "@/components/copy-block";
import { FACT_VERSION } from "@/lib/facts";

export const metadata: Metadata = {
  title: "Command reference",
  description:
    "The thirteen assay commands, the five you will actually type, and what each exit code means.",
};

export const dynamic = "force-static";

/** The commands a reader types in the first week. Everything else is on this
 * page too, but further down: a reference that opens with all of it is a
 * reference nobody reads. */
const FIRST = [
  {
    cmd: "assay run my_mechanism.py",
    what: "Run the seven adversaries against one adapter and print a verdict per scenario.",
  },
  {
    cmd: "assay check .",
    what: "Point it at a repository it has never seen and let it find the scoring function.",
  },
  {
    cmd: "assay health",
    what: "Which subnets a new miner can actually enter, and what registration costs today.",
  },
  {
    cmd: "assay scan --top 131",
    what: "Read every subnet's payout structure and rank where to investigate.",
  },
  {
    cmd: "assay list",
    what: "Print the seven adversaries and the criterion each one asserts.",
  },
];

const ALL = [
  ["assay run <file>", "Seven adversaries against one mechanism"],
  ["assay consensus", "The validator-side suite: stake-weighted, once per validator"],
  ["assay check <path>", "Find the scoring rule in a repository and run it"],
  ["assay scan", "Profile many subnets; rank by reward concentration"],
  ["assay health", "Per subnet: free slots, miners paid, stage, entry cost"],
  ["assay rate", "Compose a structural score from a scan"],
  ["assay history", "Record reads; compare a direction against a longer window"],
  ["assay live", "One metagraph snapshot, rendered"],
  ["assay fidelity", "Check the reward model against the chain"],
  ["assay conformance", "btauth/1 golden vectors"],
  ["assay report", "Render a saved JSON report as a table"],
  ["assay init", "Scaffold an adapter"],
  ["assay list", "The adversary library"],
];

const EXITS = [
  ["0", "seven scenarios ran and all held", "ok"],
  ["1", "seven ran and something broke", "warn"],
  ["2", "no scoring function found", "warn"],
  ["3", "found, but nothing measurable — writes a scaffold", "warn"],
  ["4", "found, the seven could not run, but the probe answered", "warn"],
] as const;

export default function CliPage() {
  return (
    <>
      <SiteNav current="/tools/cli" />
      <main>
        <Band gap={4} measure={900}>
          <PageHead
            crumb="Command reference"
            kicker={`assay ${FACT_VERSION} · thirteen commands`}
            title="Five commands you will type this week. The rest is below."
            lede={
              <>
                <p>
                  This page is for someone who has already decided to use the
                  tool. If you have not, start at{" "}
                  <Link href="/docs/quickstart">Quickstart</Link> — it explains
                  what the seven adversaries are for before it asks you to type
                  anything.
                </p>
              </>
            }
          />
        </Band>

        <Band divided gap={3} measure={900}>
          <BandEyebrow>install</BandEyebrow>
          <CopyBlock
            lines={[
              "uvx --from assay-bittensor assay run my_mechanism.py",
              "",
              "# or install it",
              "pip install assay-bittensor",
              "pip install 'assay-bittensor[chain]'   # signature checks, live chain reads",
            ]}
          />
          <p className="tool-hint">
            <code>uvx</code> needs <code>--from</code> because the distribution
            is <code>assay-bittensor</code> and the command is <code>assay</code>.
          </p>
        </Band>

        <Band divided gap={5} measure={900}>
          <BandEyebrow>the five</BandEyebrow>
          <div className="tool-cmds">
            {FIRST.map((c) => (
              <div key={c.cmd} className="tool-cmd">
                <code>{c.cmd}</code>
                <p>{c.what}</p>
              </div>
            ))}
          </div>
        </Band>

        <Band divided gap={4} measure={900}>
          <BandEyebrow>exit codes · how much was measured</BandEyebrow>
          <p className="tool-lede">
            The exit code says how much was measured, not only whether something
            failed. A <code>0</code> from a one-scenario answer would be a lie —
            it is the code a CI job treats as <em>verified</em>.
          </p>
          <table className="tool-table">
            <tbody>
              {EXITS.map(([code, meaning, tone]) => (
                <tr key={code}>
                  <td className="num">
                    <span className={`tool-exit tool-exit-${tone}`}>{code}</span>
                  </td>
                  <td>{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Band>

        <Band divided gap={4} measure={900}>
          <BandEyebrow>all thirteen</BandEyebrow>
          <table className="tool-table tool-table-dense">
            <tbody>
              {ALL.map(([cmd, what]) => (
                <tr key={cmd}>
                  <td>
                    <code>{cmd}</code>
                  </td>
                  <td className="dim">{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tool-hint">
            Every command takes <code>--format json</code> for a machine-readable
            payload, and <code>--out</code> to write it somewhere.
          </p>
        </Band>

        <Band gap={4} measure={900}>
          <p className="tool-close">
            The full reference — every flag, every column, and what the numbers
            mean — is in <Link href="/docs/cli">the documentation</Link>.
          </p>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
