import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { PageHead } from "@/components/page-head";
import { FACT_TESTS, FACT_VERSION } from "@/lib/facts";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "What is shipped, what is being built, and what is deliberately not started — with the test each stage has to pass before the next one begins.",
};

export const dynamic = "force-static";

type Shipped = {
  title: string;
  body: string;
  /** A number a reader could check. Prose that cannot be checked is a promise. */
  proof: string;
};

const SHIPPED: Shipped[] = [
  {
    title: "A harness that attacks a mechanism seven ways",
    body: "Seven adversaries — lazy miners, weight copiers, collusion rings, Sybil farms, stale replays, noise floods — plus an honest baseline, so a mechanism that pays everyone is caught as surely as one that fails everyone. Assertions are one-sided: “this attacker must not out-earn honest work”, never “earn exactly Y”.",
    proof: `v${FACT_VERSION}, ${FACT_TESTS} tests, the suite that gates every release`,
  },
  {
    title: "Finding the rule in a repository it has never seen",
    body: "Point it at a subnet's code and it walks the repository for the function that maps a response to a number — signature, call sites, return shape — and says “ambiguous” rather than guessing when the top two are close.",
    proof: "two wrong picks from 0.7.1 are regression fixtures now",
  },
  {
    title: "Reward model checked against the chain",
    body: "The weights-into-rewards transformation is not assumed. It reproduces on-chain incentive across mainnet subnets, so a verdict sits downstream of a transformation that matches what actually gets paid.",
    proof: "17 mainnet subnets, median TVD 0.001",
  },
  {
    title: "Every subnet read, every day",
    body: "One pass over the network: who was paid, how many, how much of the emission the largest miner took, how many slots are free, what registration costs, when the subnet was created. Reported as unread rather than dropped when a read fails.",
    proof: "130 of 130 subnets, zero unread on the 2026-12-02 pass",
  },
  {
    title: "A dated record a later run cannot rewrite",
    body: "A read is stored as it stood when it was taken, and the series is what makes a direction checkable. A single read cannot tell you whether a subnet is widening or narrowing.",
    proof: "an earlier read's direction was overturned on netuid 2 and netuid 28",
  },
  {
    title: "Five real subnet rules, reproduced from source",
    body: "Not paraphrased: the official template, SN22's paid volume, SN34's generator pay, SN44's exponent, and a harmonic rank decay. Two of them ship with the defect the run found.",
    proof: "SN34 hands a Sybil farm 0.545 of honest weight against a 0.40 limit",
  },
];

const BUILDING = [
  {
    title: "A ranking that cannot be gamed",
    body: "Every subnet's state is a reading of four chain facts: how many slots are free, how many miners were paid, how much the largest took, and how old the subnet is. No score, because a score invites its own optimisation and then stops meaning anything.",
    test: "A subnet's stage must not change when its description, logo or marketing does — only when its payout does.",
  },
  {
    title: "The entry question, answered",
    body: "“I have one GPU and eight hours a day — which subnet can I still get into?” The answer is not a ranking, it is a set of facts about a specific person's situation: registration cost, free slots, whether the rule has room for a newcomer.",
    test: "For every subnet the page recommends, the chain must show a free slot and at least two paid miners on the day it is read.",
  },
  {
    title: "Publishing what cannot be audited",
    body: "Two thirds of the network does not publish its scoring code, so its rule cannot be checked from outside. That is a fact about the ecosystem worth stating plainly rather than hiding as a gap in the tool.",
    test: "Count it, name it, and never label an unaudited subnet with a verdict that implies the rule was checked.",
  },
];

const NOT_STARTED = [
  {
    title: "Creating a subnet from a template",
    why: "A guided flow that runs the seven adversaries before the subnet is created, so the rule is tested before it costs anyone money. Deliberately after the ranking, because a creation tool without an audience produces subnets nobody finds.",
  },
  {
    title: "Subscription or API pricing",
    why: "The ranking and the entry data are infrastructure, and infrastructure that charges at the door does not get adopted. Any paid layer, if it exists, will be the audit work at the top, not access to the facts.",
  },
  {
    title: "Custody of anyone's stake",
    why: "Never. A tool that holds a user's TAO is a regulated intermediary, and the failure mode is someone else's money. Entry means instructions a user runs with their own wallet.",
  },
];

export default function Roadmap() {
  return (
    <>
      <SiteNav current="/roadmap" />
      <main>
        {/* `PageHead` carries no measure of its own — every page that uses it
            wraps it in a Band, and this one has to do the same or the header
            runs the full viewport width while the bodies below stay centred. */}
        <Band gap={4} measure={1000}>
          <PageHead
            crumb="Roadmap"
            kicker="What is shipped, what is being built"
            title="What is finished, what is being built, and what is deliberately not started."
            lede={
              <>
                <p>
                  A roadmap that only lists ambitions is a wish. Each stage below
                  names the test it has to pass before the next one begins.
                </p>
                <p>
                  Nothing here is dated, because a date says when something will be
                  attempted, not when it will be true.
                </p>
              </>
            }
          />
        </Band>

        <Band divided gap={5} measure={1100}>
          <BandEyebrow>shipped · every claim has a number beside it</BandEyebrow>
          <div className="road-grid">
            {SHIPPED.map((item) => (
              <article key={item.title} className="road-card">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <p className="road-proof">{item.proof}</p>
              </article>
            ))}
          </div>
        </Band>

        <Band divided gap={5} measure={1100}>
          <BandEyebrow>building now · and the test that decides it is done</BandEyebrow>
          <div className="road-list">
            {BUILDING.map((item) => (
              <article key={item.title} className="road-row">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <p className="road-test">
                  <span>done when</span> {item.test}
                </p>
              </article>
            ))}
          </div>
        </Band>

        <Band divided gap={5} measure={1100}>
          <BandEyebrow>not started · and why not yet</BandEyebrow>
          <div className="road-list">
            {NOT_STARTED.map((item) => (
              <article key={item.title} className="road-row road-row-muted">
                <h3>{item.title}</h3>
                <p>{item.why}</p>
              </article>
            ))}
          </div>
        </Band>

        <Band gap={4} measure={1100}>
          <p className="road-close">
            The order is fixed; the timing is not. A stage moves to “shipped” when
            its test passes, not when a date arrives — and the{" "}
            <Link href="/subnets/supply">network page</Link> is where that test is visible.
          </p>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
