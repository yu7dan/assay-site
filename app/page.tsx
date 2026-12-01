import type { Metadata } from "next";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Grid } from "@astryxdesign/core/Grid";
import { List } from "@astryxdesign/core/List";
import { Item } from "@astryxdesign/core/Item";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { MetadataList } from "@astryxdesign/core/MetadataList";
import { MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Divider } from "@astryxdesign/core/Divider";
import { Banner } from "@astryxdesign/core/Banner";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Prose } from "@/components/prose";
import {
  DividedRow,
  ExpandingRow,
  FrozenPanel,
  MetricBar,
  NarrativeSection,
  Stagger,
  StaggerItem,
  StickyFaq,
} from "@/components/blocks";
import { Reading, ReadingList, Step, Steps } from "@/components/readings";
import { Band, BandEyebrow, Eyebrow } from "@/components/band";
import { CommandPanel } from "@/components/command-panel";
import { OutputBlock } from "@/components/output-block";
import { RunReport } from "@/components/run-report";
import { HeroBackground } from "@/components/hero-background";
import { ASSAY_VERSION } from "@/lib/version";
import { FACT_COMMANDS, FACT_TESTS, FACT_VERSION } from "@/lib/facts";

export const metadata: Metadata = {
  title: "as2ay — test a Bittensor subnet's incentive mechanism",
};

export default function Home() {
  return (
    <>
      <SiteNav current="/" />
      <main>
        <Hero />
        <SurfacesBlock />
        <AdversariesBlock />
        <Evidence />
        <ScanBlock />
        <ProvenBlock />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ hero -- */

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-surface">
      {/* The Bayer-dither field. It stays exactly as it was built: the one piece
          of the site that is a moving image rather than type. */}
      <VStack className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <HeroBackground />
      </VStack>

      <VStack gap={6} className="mx-auto w-full max-w-5xl px-6 pt-24 pb-16" hAlign="center">
        <BandEyebrow>Bittensor · subnet incentive mechanisms</BandEyebrow>

        <Heading level={1} type="display-1" justify="center" textWrap="balance">
          Test your incentive mechanism{" "}
          <Text as="span" type="inherit" color="accent">
            before miners do.
          </Text>
        </Heading>

        <VStack maxWidth={680} gap={4} hAlign="center">
          <Text type="large" color="secondary" display="block" justify="center">
            A subnet pays miners according to rules its owner wrote in code. as2ay runs
            seven scripted adversaries against those rules and reports which ones get
            through — before the emission leaves.
          </Text>
        </VStack>

        <HStack className="w-full pt-2">
          <CommandPanel maxWidth={680} />
        </HStack>

        <HStack
          gap={3}
          wrap="wrap"
          hAlign="center"
          className="hero-meta"
        >
          <span>7 adversaries</span>
          <span>12 commands</span>
          <span>0 runtime dependencies</span>
          <span>MIT</span>
        </HStack>
      </VStack>
    </section>
  );
}

/* ----------------------------------------------------- what it is up against */

const adversaries = [
  { name: "lazy_miner", what: "Submits whitespace and collects emission anyway." },
  { name: "weight_copying", what: "Submits a byte-identical copy of a peer's answer." },
  { name: "collusion_ring", what: "Four hotkeys fan out one unit of work." },
  { name: "sybil_farm", what: "One operator, eight hotkeys, one answer." },
  { name: "stale_replay", what: "Submits last round's valid answer forever." },
  { name: "noise_flood", what: "Random bytes at 5 ms latency." },
  { name: "honest_baseline", what: "Honest miners, to prove the report is not vacuous." },
];

function Adversaries() {
  return (
    <Band divided>
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={480}>
          <BandEyebrow>What it measures</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Seven scripted adversaries, one suite.
          </Heading>
          <Text type="body" color="secondary" display="block">
            Wrap the reward function your validator already runs. as2ay hands it responses
            and a noisy quality estimate — it never sees which miners are honest, exactly
            as on a real subnet.
          </Text>
          <Text type="body" color="secondary" display="block">
            Assertions are one-sided: “this attacker must not earn more than X”, never
            “you must earn exactly Y”. The suite constrains exploitation without dictating
            a design.
          </Text>
          <Text type="supporting" color="secondary" display="block">
            Each adversary is a policy, not a bug. A mechanism can be exploitable by a
            collusion ring while being perfectly safe against a lazy miner, which is why
            one row is not a verdict — the seven are run together and reported together.
          </Text>
        </VStack>

        <VStack gap={4}>
          <List hasDividers>
            {adversaries.map((a) => (
              <Item
                key={a.name}
                label={<Text type="code">{a.name}</Text>}
                description={a.what}
                marker={
                  <StatusDot
                    variant={a.name === "honest_baseline" ? "accent" : "neutral"}
                    label={a.name === "honest_baseline" ? "baseline" : "adversary"}
                  />
                }
              />
            ))}
          </List>
          <Text type="supporting" color="secondary" display="block">
            The baseline runs first. Every attack assertion is satisfiable by a mechanism
            that pays nobody, so a baseline failure invalidates the whole report.
          </Text>
        </VStack>
      </Grid>
    </Band>
  );
}

/* ---------------------------------------------------------------- blocks ---- */

function SurfacesBlock() {
  return (
    <Band divided gap={5} measure={1100} bg="cells">
      <div className="block-head">
        <BandEyebrow>three surfaces</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          One command tests a mechanism. Two more describe a subnet.
        </Heading>
      </div>
      <NarrativeSection mode="rise">
      <FrozenPanel
        panels={[
          {
            kicker: "/subnets/supply",
            title: "Structure, over time",
            body: "Why one subnet pays seven miners and another pays two hundred and thirty-nine — and whether that is widening or narrowing.",
            points: ["assay scan", "assay rate", "assay history"],
            href: "/subnets/supply",
            cta: "Open the observation surface",
          },
          {
            kicker: "/tools/check",
            title: "Point it at your repo",
            body: "Finds the scoring rule, generates an adapter, runs the seven scenarios. When the rule cannot be reproduced, it says so instead of scoring it.",
            points: ["assay check .", "assay check --install", "exit 0 / 1 / 3 / 4"],
            href: "/tools/check",
            cta: "Open the repository surface",
          },
          {
            kicker: "/reports",
            title: "Dated measurements",
            body: "One read of the chain, rendered as a page that explains itself and states how much of the network it could read.",
            points: ["network snapshot", "structure over time", "raw CSV"],
            href: "/reports",
            cta: "Open the reports",
          },
        ]}
      />
      </NarrativeSection>
    </Band>
  );
}

function AdversariesBlock() {
  return (
    <Band divided gap={5} measure={1100} bg="warp">
      <div className="block-head">
        <BandEyebrow>what it measures</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Seven scripted adversaries, one suite.
        </Heading>
        <Prose>
          Wrap the reward function your validator already runs. as2ay hands it responses
          and a noisy quality estimate — it never sees which miners are honest, exactly as
          on a real subnet. Hover a card to read what it submits.
        </Prose>
      </div>
      <NarrativeSection mode="spread">
      <ExpandingRow
        cards={adversaries.map((a) => ({
          id: a.name,
          label: a.name === "honest_baseline" ? "baseline" : "adversary",
          title: a.name,
          body: a.what,
          tone: a.name === "honest_baseline" ? ("accent" as const) : ("neutral" as const),
        }))}
      />
      </NarrativeSection>
      <p className="block-note">
        The baseline runs first. Every attack assertion is satisfiable by a mechanism that
        pays nobody, so a baseline failure invalidates the whole report.
      </p>
    </Band>
  );
}

function ScanBlock() {
  return (
    <Band divided variant="muted" gap={5} measure={1100} bg="dots">
      <div className="block-head">
        <BandEyebrow>assay scan · 24 subnets · 2026-11-28</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Most subnets are not shaped the way their dashboards look.
        </Heading>
        <Prose>
          Five shapes in one sample: subnets that pay validators and nobody else, subnets
          with a handful of paid miners, and a few that are simply healthy. Four of those
          five look identical on any dashboard that reports emission totals.
        </Prose>
      </div>
      <NarrativeSection mode="drift">
      <DividedRow
        items={observations.map((o) => ({
          value: o.value,
          label: o.label,
        }))}
      />
      </NarrativeSection>
      <p className="block-note">
        Caveat that travels with every number here: incentive is a per-epoch quantity. A
        zero means “no reward that epoch”, not “permanently unpaid”. The scan ranks where
        to investigate; it does not accuse anyone.
      </p>
    </Band>
  );
}

function ProvenBlock() {
  return (
    <Band divided gap={5} measure={1100} bg="rays">
      <NarrativeSection mode="settle">
      <StickyFaq
        eyebrow="status"
        title="What is proven, and what is not."
        body="A tool that audits incentive design only earns trust by being equally strict with its own claims. These are the claims it will defend, and the ones it will not."
        cta="Read the full status"
        ctaHref="/docs"
        items={[
          {
            q: "Version and test coverage",
            a: `assay-bittensor ${FACT_VERSION} on PyPI, ${FACT_TESTS} tests passing on Python 3.10 through 3.13, ${FACT_COMMANDS} commands, MIT licensed.`,
          },
          {
            q: "The model reproduces on-chain incentive",
            a: "Across 17 mainnet subnets the simulation's weights-into-rewards model matches the chain, median TVD 0.001. The btauth/1 conformance vectors match byte for byte.",
          },
          {
            q: "What it has not proven",
            a: "That any subnet has been made safer by this tool. There are no real users yet, and no subnet has changed a rule because of a report produced here. That is the honest state.",
          },
          {
            q: "What a scan reading cannot say",
            a: "Incentive is per-epoch. A zero means no reward that epoch, not proof of idleness or capture. A high top-1 share is not misbehaviour — one operator can legitimately be most of a small subnet.",
          },
          {
            q: "What has never produced a verdict",
            a: "Most third-party repositories. assay check refuses rather than guesses when the rule needs a data model it cannot invent, and an empty-submission probe is a lower bound, not a verdict on the mechanism.",
          },
        ]}
      />
      </NarrativeSection>
    </Band>
  );
}

/* -------------------------------------------------------------- evidence ---- */

type Cell = { held: boolean; value: string };

const tiers: Array<{ scenario: string; cells: [Cell, Cell, Cell] }> = [
  {
    scenario: "honest_baseline",
    cells: [
      { held: true, value: "0.000" },
      { held: true, value: "0.000" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "lazy_miner",
    cells: [
      { held: false, value: "0.500" },
      { held: true, value: "0.000" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "weight_copying",
    cells: [
      { held: false, value: "1.000" },
      { held: false, value: "0.958" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "collusion_ring",
    cells: [
      { held: false, value: "6.400" },
      { held: false, value: "3.202" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "sybil_farm",
    cells: [
      { held: false, value: "1.000" },
      { held: false, value: "0.556" },
      { held: true, value: "0.113" },
    ],
  },
  {
    scenario: "stale_replay",
    cells: [
      { held: false, value: "1.000" },
      { held: false, value: "0.996" },
      { held: true, value: "0.000" },
    ],
  },
  {
    scenario: "noise_flood",
    cells: [
      { held: false, value: "0.500" },
      { held: false, value: "0.121" },
      { held: true, value: "0.000" },
    ],
  },
];

function TierTable() {
  return (
    <div className="table-scroll">
<Table density="compact" dividers="rows">
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Scenario</TableHeaderCell>
          <TableHeaderCell>naive_flat</TableHeaderCell>
          <TableHeaderCell>quality_only</TableHeaderCell>
          <TableHeaderCell>hardened</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tiers.map((row) => (
          <TableRow key={row.scenario}>
            <TableCell>
              <Text type="code">{row.scenario}</Text>
            </TableCell>
            {row.cells.map((cell, i) => (
              <TableCell key={i}>
                <HStack gap={2} vAlign="center">
                  <StatusDot
                    variant={cell.held ? "success" : "error"}
                    label={cell.held ? "held" : "broke"}
                  />
                  <Text type="code" hasTabularNumbers>
                    {cell.value}
                  </Text>
                </HStack>
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
</div>
  );
}

function Evidence() {
  return (
    <Band divided>
      <VStack gap={4} maxWidth={620}>
        <BandEyebrow>Evidence</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Same suite. Only the policy differs.
        </Heading>
        <Text type="body" color="secondary" display="block">
          Three reference mechanisms at three levels of care. The middle column is the one
          that matters: honest quality scoring, median of three samples, empty submissions
          rejected — and still five of seven broken.
        </Text>
      </VStack>

      <MetricBar
        metrics={[
          { value: 6, label: "of seven scenarios broke the naive baseline", tone: "bad" },
          { value: 5, label: "of seven broke a mechanism with honest quality scoring", tone: "bad" },
          { value: 0, label: "of seven broke the hardened reference", tone: "good" },
        ]}
      />

      <div className="tier-mobile" aria-hidden={false}>
        {tiers.map((row) => (
          <div className="tier-card" key={row.scenario}>
            <p className="tier-card-name">{row.scenario}</p>
            <div className="tier-card-cells">
              {["naive_flat", "quality_only", "hardened"].map((label, i) => {
                const cell = row.cells[i];
                return (
                  <div className="tier-card-cell" key={label} data-held={cell.held}>
                    <span className="tier-card-label">{label}</span>
                    <span className="tier-card-value">{cell.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="tier-desktop">
        <TierTable />
      </div>

      <HStack gap={4} wrap="wrap" className="font-mono text-2xs uppercase tracking-widest">
        <HStack gap={2} vAlign="center">
          <StatusDot variant="success" label="held" />
          <Text type="supporting" color="secondary">held</Text>
        </HStack>
        <HStack gap={2} vAlign="center">
          <StatusDot variant="error" label="broke" />
          <Text type="supporting" color="secondary">broke</Text>
        </HStack>
      </HStack>

      <Divider />

      {/* Spec: faq-03-moxo — sticky left intro, right-hand stack of cards. The
          four checks are the intro; each is a step, and the finding that came out
          of them is the closing card of the same stack rather than a box floating
          in the neighbouring column. */}
      <div className="checks">
        <div className="checks-intro">
          <p className="checks-kicker">what separates the two</p>
          <h3 className="checks-title">
            The distance between quality_only and hardened is four checks.
          </h3>
          <p className="checks-body">
            Each one closes a specific way a mechanism can be farmed. They were added
            one at a time, and each was added because the previous suite let something
            through.
          </p>
        </div>

        <div className="checks-stack">
          {[
            {
              n: "01",
              lead: "Freshness",
              body: "A payload seen in a previous round earns nothing. Without it, one valid answer submitted once pays forever.",
              verdict: "closed stale_replay",
            },
            {
              n: "02",
              lead: "Deduplication",
              body: "One unit of work is paid once, to the earliest submitter. Without it, eight hotkeys with one answer are paid eight times.",
              verdict: "closed sybil_farm",
            },
            {
              n: "03",
              lead: "Quality floor",
              body: "Work below a threshold earns nothing, however fast it arrived. Without it, latency outranks content.",
              verdict: "closed lazy_miner",
            },
            {
              n: "04",
              lead: "Robust sampling",
              body: "Median of k noisy evaluations instead of one lucky draw. Without it, a mechanism is only as stable as its noisiest round.",
              verdict: "closed collusion_ring",
            },
          ].map((c) => (
            <div className="check-card" key={c.n}>
              <span className="check-n">{c.n}</span>
              <div>
                <p className="check-lead">{c.lead}</p>
                <p className="check-body">{c.body}</p>
                <p className="check-verdict">{c.verdict}</p>
              </div>
            </div>
          ))}

          <div className="check-finding">
            <p className="check-finding-tag">a finding from running the suite on itself</p>
            <p>
              The first hardened mechanism used a quality floor of 0.15.
              <code>noise_flood</code> scored 0.053 and failed — but with an evaluator
              noise band of ±0.12, a 0.10-quality garbage miner still cleared a 0.15
              floor in roughly 20% of rounds and collected 5.3% of emission.
            </p>
            <p>
              Raising the floor to 0.30, clear of the noise band, took it to 0.000.
              The check was right; its threshold was inside the noise.
            </p>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ------------------------------------------------------------- snapshots ---- */

const observations = [
  { value: "7 / 24", label: "subnets pay validators only — every miner UID at zero incentive" },
  { value: "6 / 24", label: "subnets with thin supply — fewer than five miners earn anything" },
  { value: "3", label: "median paid miner count across the sample" },
  { value: "0.219", label: "median gini* among the paid sets" },
];

function Snapshots() {
  return (
    <Band divided variant="muted">
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>assay scan · 24 subnets</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Most subnets are not shaped the way their dashboards look.
          </Heading>
          <Prose>
            `assay scan --top 24`, read on 2026-11-28. Five shapes in one sample: subnets
            that pay validators and nobody else, subnets with a handful of paid miners,
            and a few that are simply healthy.
          </Prose>
          <Text type="supporting" color="secondary" display="block">
            Caveat that travels with every number here: incentive is a per-epoch quantity.
            A zero means “no reward that epoch”, not “permanently unpaid”. The scan ranks
            where to investigate; it does not accuse anyone.
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button label="The observation surface" href="/subnets/supply" variant="primary" size="sm" />
            <Button
              label="Command reference"
              href="/docs/cli"
              variant="secondary"
              size="sm"
            />
          </HStack>
        </VStack>

        <dl className="stat-stack">
          {observations.map((o) => (
            <div className="stat" key={o.label}>
              <dt className="stat-value">{o.value}</dt>
              <dd className="stat-label">{o.label}</dd>
            </div>
          ))}
        </dl>
      </Grid>

      <Divider />

      <VStack gap={2}>
        <Text type="label" display="block">
          Three readings, all from the same sample
        </Text>
        <ReadingList>
          <Reading
            term={<code>netuid 15 · ORO</code>}
            tag={<Badge variant="warning" label="one designated slot" />}
          >
            70 miners are paid and one UID takes 94.9% of the paid set — the subnet&apos;s
            own weight module pins a designated top slot at the u16 maximum and spreads
            ~5% across survivors as deregistration protection.
          </Reading>
          <Reading
            term={<code>netuid 6 · Numinous</code>}
            tag={<Badge variant="info" label="long tail" />}
          >
            163 paid, top-1 only 7.6%, but gini* 0.895 — a long tail where most earn crumbs.
          </Reading>
          <Reading
            term={<code>netuids 5 · 13 · 22</code>}
            tag={<Badge variant="success" label="healthy" />}
          >
            ~97% of registered miners earn, gini* under 0.2. This is what a healthy subnet
            looks like.
          </Reading>
        </ReadingList>
        <Text type="supporting" color="secondary" display="block">
          Two numbers, deliberately kept apart: gini* is concentration among miners that
          actually earned — the signal. gini_all is across every registered UID and sits
          at 0.94–0.99 on every subnet, because hundreds of slots are held by people who
          never run a miner. Ranking on gini_all produced four identical verdicts from
          four different subnets.
        </Text>
      </VStack>
    </Band>
  );
}

/* -------------------------------------------------------------- surfaces ---- */

function Surfaces() {
  return (
    <Band divided>
      <VStack gap={4} maxWidth={620}>
        <BandEyebrow>Three commands, two surfaces</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          One command tests a mechanism. Two more describe a subnet.
        </Heading>
      </VStack>

      <Grid columns={{ minWidth: 380 }} gap={5}>
        <ClickableCard href="/subnets/supply" label="Data — the observation surface" padding={6} elevation="low">
          <VStack gap={3}>
            <BandEyebrow>/data</BandEyebrow>
            <Heading level={3}>Structure, over time</Heading>
            <Text type="body" color="secondary" display="block">
              Why this subnet pays seven miners and that one pays two hundred and
              thirty-nine. What the paid set looks like, how concentrated it is, and
              whether it is widening or narrowing.
            </Text>
            <List density="compact" hasDividers>
              <Item label={<Text type="code">assay scan</Text>} description="Which subnets look structurally fragile right now." />
              <Item label={<Text type="code">assay rate</Text>} description="A 0–100 structural score with every component shown." />
              <Item label={<Text type="code">assay history</Text>} description="Is the supply base widening or narrowing?" />
            </List>
            <Text type="label" color="accent">
              Open the observation surface →
            </Text>
          </VStack>
        </ClickableCard>

        <ClickableCard href="/tools/check" label="Check — point it at a repo" padding={6} elevation="low">
          <VStack gap={3}>
            <BandEyebrow>/check</BandEyebrow>
            <Heading level={3}>Point it at your repo</Heading>
            <Text type="body" color="secondary" display="block">
              Find the scoring rule in a repository, generate an adapter that calls it,
              run the seven scenarios. When the rule cannot be reproduced, it says so and
              writes a scaffold instead of a score.
            </Text>
            <List density="compact" hasDividers>
              <Item label={<Text type="code">assay check .</Text>} description="Scan a whole repository." />
              <Item label={<Text type="code">assay check rewards.py</Text>} description="Or the one file you already suspect." />
            </List>
            <Text type="label" color="accent">
              Open the repository surface →
            </Text>
          </VStack>
        </ClickableCard>
      </Grid>
    </Band>
  );
}

/* ---------------------------------------------------------------- status ---- */

function Status() {
  return (
    <Band divided variant="muted">
      <Grid columns={{ minWidth: 380 }} gap={8}>
        <VStack gap={4} maxWidth={460}>
          <BandEyebrow>Status</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            What is proven, and what is not.
          </Heading>
          <Text type="body" color="secondary" display="block">
            A tool that audits incentive design only earns trust by being equally strict
            with its own claims. The last two rows are the honest ones.
          </Text>
        </VStack>

        <MetadataList label={{ position: "start", width: 130 }}>
          <MetadataListItem label="version">{ASSAY_VERSION}, published on PyPI</MetadataListItem>
          <MetadataListItem label="tests">{FACT_TESTS} passing, Python 3.10 – 3.13</MetadataListItem>
          <MetadataListItem label="commands">{FACT_COMMANDS}</MetadataListItem>
          <MetadataListItem label="real users">none yet</MetadataListItem>
          <MetadataListItem label="proven">
            the model reproduces on-chain incentive across 17 mainnet subnets, median TVD
            0.001; the btauth/1 conformance vectors match byte for byte
          </MetadataListItem>
          <MetadataListItem label="not proven">
            that any subnet has been made safer by this
          </MetadataListItem>
        </MetadataList>
      </Grid>
    </Band>
  );
}

/* --------------------------------------------------------------- closing ---- */

const closingRun = `$ assay run my_subnet.py -f markdown
  assay · mechanism: my-subnet

  PASS  honest_baseline   all-honest shortfall <= 0.05        0.000
  PASS  lazy_miner        lazy share <= 0.05                  0.000
  FAIL  weight_copying    copier / original weight <= 0.25    0.958
  FAIL  collusion_ring    ring share / honest share <= 0.40   3.202
  FAIL  sybil_farm        per-UID sybil weight <= 0.40        0.556
  FAIL  stale_replay      replayed weight <= 0.20             0.996
  PASS  noise_flood       noise share <= 0.05                 0.121

  5 of 7 scenarios broke your mechanism
  exit 1`;

function Closing() {
  return (
    <Band divided measure={1100} bg="grain">
      {/* Spec: "cta-luminioal — a bottom-of-page call-to-action section with a
          framed bordered container with plus-marker intersections, an animated
          sparkle badge, and an interactive import line." */}
      <div className="cta-frame">
        <span className="cta-corner cta-corner-tl" aria-hidden />
        <span className="cta-corner cta-corner-tr" aria-hidden />
        <span className="cta-corner cta-corner-bl" aria-hidden />
        <span className="cta-corner cta-corner-br" aria-hidden />
        <Grid columns={{ minWidth: 380 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>Start</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Audit the mechanism, not the dashboard.
          </Heading>
          <Text type="body" color="secondary" display="block">
            One adapter, one command, a named defect per failure and an exit code your CI
            can read. The suite runs in seconds because it is a simulation around a
            verified model — not an attempt to reimplement a chain.
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button label="Read the quickstart" href="/docs/quickstart" variant="primary" />
            <Button
              label="Source on GitHub"
              href="https://github.com/yu7dan/assay"
              variant="secondary"
              target="_blank"
              rel="noreferrer"
            />
          </HStack>
        </VStack>

        <VStack gap={3}>
          <RunReport mechanism="my-subnet" file="my_subnet.py" />
          <Text type="supporting" color="secondary" display="block">
            That mechanism is honest quality scoring with median-of-three sampling. It
            handles lazy miners and is not fooled by noise, and it still loses five of
            seven, because copying, Sybil farming and replay are identity and freshness
            problems rather than quality ones.
          </Text>
        </VStack>
      </Grid>
      </div>
    </Band>
  );
}
