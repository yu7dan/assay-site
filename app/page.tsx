import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Activity, ShieldCheck } from "lucide-react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Grid } from "@astryxdesign/core/Grid";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@astryxdesign/core/Table";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Prose } from "@/components/prose";
import {
  DividedRow,
  ExpandingRow,
  FrozenPanel,
  MetricBar,
  NarrativeSection,
  StickyFaq,
} from "@/components/blocks";
import { Band, BandEyebrow } from "@/components/band";
import { CommandPanel } from "@/components/command-panel";
import { RunReport } from "@/components/run-report";
import { HeroBackground } from "@/components/hero-background";
import { FACT_COMMANDS, FACT_TESTS, FACT_VERSION } from "@/lib/facts";
import health from "@/lib/data/health-2026-12-02.json";

export const metadata: Metadata = {
  title: "as2ay — Bittensor subnet market & incentive mechanism auditor",
};

type MiniSub = {
  netuid: number;
  paid_miners: number | null;
  miner_tao: number | null;
  enterable: boolean;
  github_repo?: string;
};

const SUBNETS = (health.subnets as MiniSub[]) ?? [];
const TOTAL_SUBNETS = SUBNETS.length;
const TOTAL_TAO = (health.network_total_tao as number) ?? 0;
const AS_OF = (health.as_of_scan as string) ?? "2026-12-02";
const ZERO_PAID = SUBNETS.filter((s) => (s.paid_miners ?? 0) === 0).length;
const HELD_FIVE = SUBNETS.filter((s) => (s.paid_miners ?? 0) <= 5).length;
const HELD_TAO_PCT =
  TOTAL_TAO > 0
    ? (
        (SUBNETS.filter((s) => (s.paid_miners ?? 0) <= 5).reduce(
          (acc, s) => acc + (s.miner_tao ?? 0),
          0,
        ) /
          TOTAL_TAO) *
        100
      ).toFixed(1)
    : "0.0";
const ENTERABLE_COUNT = SUBNETS.filter((s) => s.enterable).length;
const PUBLISHED_REPOS = SUBNETS.filter((s) => Boolean((s.github_repo ?? "").trim())).length;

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
      <VStack
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <HeroBackground />
      </VStack>

      <VStack
        gap={6}
        className="mx-auto w-full max-w-5xl px-6 pt-20 pb-16"
        hAlign="center"
      >
        <div className="hero-live-badge">
          <span className="hero-live-dot" aria-hidden />
          <span>
            Bittensor Finney · {TOTAL_SUBNETS}/{TOTAL_SUBNETS} subnets ·{" "}
            {TOTAL_TAO.toFixed(2)} TAO/epoch
          </span>
        </div>

        <Heading level={1} type="display-1" justify="center" textWrap="balance">
          Test your incentive mechanism{" "}
          <Text as="span" type="inherit" color="accent">
            before miners do.
          </Text>
        </Heading>

        <VStack maxWidth={680} gap={4} hAlign="center">
          <Text type="large" color="secondary" display="block" justify="center">
            Track live on-chain miner payouts across all {TOTAL_SUBNETS}{" "}
            Bittensor subnets, and run seven scripted adversaries against your
            reward rules before emission leaves.
          </Text>
        </VStack>

        <div className="hero-cta-row">
          <Link href="/subnets" className="hero-cta-primary">
            <span>Open Subnet Trenches</span>
            <span className="hero-cta-pill">{ENTERABLE_COUNT} enterable</span>
            <ArrowRight size={15} strokeWidth={2.3} aria-hidden />
          </Link>

          <Link href="/subnets/supply" className="hero-cta-secondary">
            <Activity size={14} strokeWidth={2.1} aria-hidden />
            <span>Supply charts</span>
          </Link>

          <Link href="/tools/check" className="hero-cta-secondary">
            <ShieldCheck size={14} strokeWidth={2.1} aria-hidden />
            <span>Mechanism workbench</span>
          </Link>
        </div>

        <HStack className="w-full pt-1">
          <CommandPanel maxWidth={680} />
        </HStack>

        <HStack gap={3} wrap="wrap" hAlign="center" className="hero-meta">
          <span>7 adversaries</span>
          <span>{FACT_COMMANDS} commands</span>
          <span>{TOTAL_SUBNETS} subnets indexed</span>
          <span>0 runtime deps</span>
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

/* ---------------------------------------------------------------- blocks ---- */

function SurfacesBlock() {
  return (
    <Band divided gap={5} measure={1160} bg="cells">
      <div className="block-head">
        <BandEyebrow>three surfaces</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Live subnet trenches, supply telemetry, and an adversarial gate.
        </Heading>
      </div>
      <NarrativeSection mode="rise">
        <FrozenPanel
          panels={[
            {
              kicker: "/subnets · live terminal",
              title: "Subnet Trenches",
              body: `GMGN-style three-column board across all ${TOTAL_SUBNETS} subnets: new creations, open/completing bonding fill, active payout leaders, and non-custodial btcli entry.`,
              points: [
                `${TOTAL_TAO.toFixed(1)} TAO/epoch`,
                `${ENTERABLE_COUNT} enterable now`,
                `${PUBLISHED_REPOS}/${TOTAL_SUBNETS} repos`,
              ],
              href: "/subnets",
              cta: "Open Subnet Trenches",
            },
            {
              kicker: "/tools/check · workbench",
              title: "Point it at your repo",
              body: "Finds the scoring rule, generates an adapter, runs the seven scenarios — or refuses with a real signature scaffold instead of faking a score.",
              points: ["5 real subnets", "assay check .", "exit 0 / 1 / 2 / 3 / 4"],
              href: "/tools/check",
              cta: "Open the workbench",
            },
            {
              kicker: "/subnets/supply · analytics",
              title: "Structure, over time",
              body: "130-subnet payout distributions, Top-1 concentration scatter plots, and SN2 / SN28 trend reversals proving why single reads mislead.",
              points: ["assay scan", "assay history", "182 chain reads"],
              href: "/subnets/supply",
              cta: "Open supply structure",
            },
          ]}
        />
      </NarrativeSection>
    </Band>
  );
}

function AdversariesBlock() {
  return (
    <Band divided gap={5} measure={1160} bg="warp">
      <div className="block-head">
        <BandEyebrow>what it measures</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Seven scripted adversaries, one suite.
        </Heading>
        <Prose>
          Wrap the reward function your validator already runs. as2ay hands it
          responses and a noisy quality estimate — it never sees which miners
          are honest, exactly as on a real subnet. Hover a card to inspect what
          it submits.
        </Prose>
      </div>
      <NarrativeSection mode="spread">
        <ExpandingRow
          cards={adversaries.map((a) => ({
            id: a.name,
            label: a.name === "honest_baseline" ? "baseline" : "adversary",
            title: a.name,
            body: a.what,
            tone:
              a.name === "honest_baseline"
                ? ("accent" as const)
                : ("neutral" as const),
          }))}
        />
      </NarrativeSection>
      <p className="block-note">
        The baseline runs first. Every attack assertion is satisfiable by a
        mechanism that pays nobody, so a baseline failure invalidates the whole
        report.
      </p>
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
    <Band divided measure={1160}>
      <VStack gap={4} maxWidth={660}>
        <BandEyebrow>Evidence</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Same suite. Only the policy differs.
        </Heading>
        <Text type="body" color="secondary" display="block">
          Three reference mechanisms at three levels of care. The middle column
          is the one that matters: honest quality scoring, median of three
          samples, empty submissions rejected — and still five of seven broken.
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
                  <div
                    className="tier-card-cell"
                    key={label}
                    data-held={cell.held}
                  >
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

      <HStack
        gap={4}
        wrap="wrap"
        className="font-mono text-2xs uppercase tracking-widest"
      >
        <HStack gap={2} vAlign="center">
          <StatusDot variant="success" label="held" />
          <Text type="supporting" color="secondary">
            held
          </Text>
        </HStack>
        <HStack gap={2} vAlign="center">
          <StatusDot variant="error" label="broke" />
          <Text type="supporting" color="secondary">
            broke
          </Text>
        </HStack>
      </HStack>

      <Divider />

      <div className="checks">
        <div className="checks-intro">
          <p className="checks-kicker">what separates the two</p>
          <h3 className="checks-title">
            The distance between quality_only and hardened is four checks.
          </h3>
          <p className="checks-body">
            Each one closes a specific way a mechanism can be farmed. They were
            added one at a time, and each was added because the previous suite
            let something through.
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
              verdict: "closed lazy_miner & noise_flood",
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
            <p className="check-finding-tag">
              a finding from running the suite on itself
            </p>
            <p>
              The first hardened mechanism used a quality floor of 0.15.{" "}
              <code>noise_flood</code> scored 0.053 and failed — with an
              evaluator noise band of ±0.12, a 0.10-quality garbage miner still
              cleared a 0.15 floor in ~20% of rounds and collected 5.3% of
              emission.
            </p>
            <p>
              Raising the floor to 0.30, clear of the noise band, took it to
              0.000. The check was right; its threshold sat inside the noise.
            </p>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ----------------------------------------------------------- full 130 scan -- */

const networkObservations = [
  {
    value: `${TOTAL_TAO.toFixed(1)} τ`,
    label: `real miner-half TAO distributed per epoch across ${TOTAL_SUBNETS}/${TOTAL_SUBNETS} subnets`,
  },
  {
    value: `${ZERO_PAID} / ${TOTAL_SUBNETS}`,
    label: "subnets paid validators only — zero miner UIDs recorded positive incentive",
  },
  {
    value: `${HELD_FIVE} / ${TOTAL_SUBNETS}`,
    label: `subnets paid ≤5 miners, locking ${HELD_TAO_PCT}% of all miner emission`,
  },
  {
    value: `${PUBLISHED_REPOS} / ${TOTAL_SUBNETS}`,
    label: `published a GitHub repository in on-chain Identities (${TOTAL_SUBNETS - PUBLISHED_REPOS} unpublished)`,
  },
];

function ScanBlock() {
  return (
    <Band divided variant="muted" gap={5} measure={1160} bg="dots">
      <div className="block-head">
        <BandEyebrow>
          assay scan · {TOTAL_SUBNETS} subnets · {AS_OF}
        </BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Most subnets are not shaped the way emission dashboards look.
        </Heading>
        <Prose>
          {`Every number below is read directly from the Finney chain across all ${TOTAL_SUBNETS} active subnets (0 unread). A dashboard that only ranks by emission totals puts single-UID monopolies right beside competitive markets.`}
        </Prose>
      </div>
      <NarrativeSection mode="drift">
        <DividedRow items={networkObservations} />
      </NarrativeSection>
      <div className="home-scan-actions">
        <Link href="/subnets" className="hero-cta-primary">
          <span>Explore all {TOTAL_SUBNETS} subnets in Trenches</span>
          <ArrowRight size={14} strokeWidth={2.2} />
        </Link>
        <Link href="/subnets/supply" className="hero-cta-secondary">
          <span>Inspect interactive supply charts</span>
        </Link>
      </div>
      <p className="block-note">
        Caveat that travels with every number here: incentive is a per-epoch
        quantity. A zero means “no reward that epoch”, not “permanently unpaid”.
        The scan shows where to inspect; it does not predict yield.
      </p>
    </Band>
  );
}

function ProvenBlock() {
  return (
    <Band divided gap={5} measure={1160} bg="rays">
      <NarrativeSection mode="settle">
        <StickyFaq
          eyebrow="status"
          title="What is proven, and what is not."
          body="A tool that audits incentive design only earns trust by being equally strict with its own claims. These are the claims it will defend, and the ones it will not."
          cta="Read the full docs"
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
              q: "Full 130/130 chain & identity coverage",
              a: `Every subnet's payout, alpha price, paid-miner set, slot occupancy, and on-chain SubtensorModule.Identities record is read directly from Finney (${PUBLISHED_REPOS} repos published, ${TOTAL_SUBNETS - PUBLISHED_REPOS} missing).`,
            },
            {
              q: "What a scan reading cannot say",
              a: "Incentive is per-epoch. A zero means no reward that epoch, not proof of idleness or capture. A high top-1 share is not misbehaviour — one operator can legitimately supply most of a small subnet.",
            },
            {
              q: "What has never produced an automated verdict",
              a: "Most third-party repositories. assay check refuses with exit 3 and writes a signature scaffold rather than guessing when a rule requires a model, query, or external service.",
            },
          ]}
        />
      </NarrativeSection>
    </Band>
  );
}

/* --------------------------------------------------------------- closing ---- */

function Closing() {
  return (
    <Band divided measure={1160} bg="grain">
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
              One adapter, one command, a named defect per failure and an exit
              code your CI can enforce. The suite runs in seconds around a
              verified weights-to-rewards model.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button
                label="Open Subnet Trenches"
                href="/subnets"
                variant="primary"
              />
              <Button
                label="Read quickstart"
                href="/docs/quickstart"
                variant="secondary"
              />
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
            <RunReport mechanism="quality-only" file="examples/quality_only.py" />
            <Text type="supporting" color="secondary" display="block">
              Real output from <code>examples/quality_only.py</code>: honest
              quality scoring with median-of-three sampling and empty rejection.
              It passes the baseline and lazy miner, yet still loses five of
              seven — weight copying, collusion, Sybil farming, replay, and fast
              noise flood all break through.
            </Text>
          </VStack>
        </Grid>
      </div>
    </Band>
  );
}
