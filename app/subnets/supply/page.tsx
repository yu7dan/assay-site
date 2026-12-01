import type { Metadata } from "next";
import { PageHead as PageHeadUI } from "@/components/page-head";
import { FlipChart } from "@/components/flip-chart";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Grid } from "@astryxdesign/core/Grid";
import { List } from "@astryxdesign/core/List";
import { Item } from "@astryxdesign/core/Item";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@astryxdesign/core/Table";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Banner } from "@astryxdesign/core/Banner";
import { Section } from "@astryxdesign/core/Section";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Prose } from "@/components/prose";
import { Band, BandEyebrow, Eyebrow } from "@/components/band";
import { OutputBlock } from "@/components/output-block";
import { latestReportLinks } from "@/lib/reports";

export const metadata: Metadata = {
  title: "Data — subnet supply structure",
  description:
    "assay scan, rate and history: what a subnet's supply structure looks like, how concentrated it is, and whether it is widening or narrowing over time. Structural only — not a price signal.",
};

export default function DataPage() {
  return (
    <>
      <SiteNav current="/subnets/supply" />
      <main>
        <PageHeadBlock />
        <WhatAScanReads />
        <Snapshot />
        <Direction />
        <Rating />
        <NotARecommendation />
        <Commands />
      </main>
      <SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ head --- */

function PageHeadBlock() {
  return (
    <Section paddingInline={6} paddingBlock={8} dividers={["bottom"]}>
      <VStack className="mx-auto w-full max-w-5xl">
        <PageHeadUI
          crumb="Data"
          kicker="assay scan · assay rate · assay history"
          title="What a subnet's supply looks like."
          lede={
            <>
              <p>
                A subnet&apos;s incentive mechanism decides not only who gets paid but how
                many miners there are to pay. These three commands read that shape off the
                chain and write it down.
              </p>
              <p>
                How many miners earn anything, how much of the reward the largest one
                takes, and whether that is changing. Structural only — no forecast, and
                nothing here is a price signal.
              </p>
            </>
          }
          links={[
            { label: "assay scan", href: "/docs/cli" },
            { label: "assay rate", href: "/docs/cli" },
            { label: "assay history", href: "/docs/cli" },
            ...latestReportLinks({ network: true, structure: false, series: false }),
          ]}
        />
      </VStack>
    </Section>
  );
}

/* --------------------------------------------------------------- measures -- */

function WhatAScanReads() {
  return (
    <Band divided>
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={460}>
          <BandEyebrow>What it measures</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Supply, not participation.
          </Heading>
          <Text type="body" color="secondary" display="block">
            The first version of the scan measured participation, which is structural on
            this network: almost every subnet has hundreds of registered UIDs, so every
            subnet scored the same and the metric was decorative. It now measures supply —
            who is actually being paid, and how unevenly.
          </Text>
          <Text type="body" color="secondary" display="block">
            Five shapes fall out of one sample: validators-only subnets, thin supply, one
            dominant miner, a long tail, and healthy distribution. Four of those five look
            identical on any dashboard that reports emission totals.
          </Text>
        </VStack>

        <VStack gap={4}>
          <List hasDividers>
            <Item
              label={<Text type="code">paid miners</Text>}
              description="UIDs with non-zero incentive this epoch. The denominator for everything else."
            />
            <Item
              label={<Text type="code">top-1 share</Text>}
              description="What fraction of the paid set the largest single miner takes."
            />
            <Item
              label={<Text type="code">gini*</Text>}
              description="Concentration among miners that actually earned. The signal."
            />
            <Item
              label={<Text type="code">gini_all</Text>}
              description="Across every registered UID. 0.94–0.99 on every subnet, because most slots never run a miner."
            />
            <Item
              label={<Text type="code">labelled shape</Text>}
              description="validators-only · thin supply · concentrated · long tail · healthy"
            />
          </List>
          <Banner
            status="warning"
            title="gini_all was quietly a constant"
            description="Ranking on it produced four identical verdicts from four different subnets. It is reported, not used."
          />
        </VStack>
      </Grid>
    </Band>
  );
}

/* -------------------------------------------------------------- snapshot --- */

const rows = [
  { netuid: "15", subnet: "ORO", paid: "70", top1: "94.9%", gini: "0.950", shape: "concentrated" as const },
  { netuid: "6", subnet: "Numinous", paid: "163", top1: "7.6%", gini: "0.895", shape: "long tail" as const },
  { netuid: "4", subnet: "Targon", paid: "2", top1: "71.5%", gini: "0.215", shape: "thin supply" as const },
  { netuid: "24", subnet: "ms.computer", paid: "958", top1: "0.8%", gini: "0.598", shape: "broad, uneven" as const },
  { netuid: "5", subnet: "Hone", paid: "239", top1: "0.7%", gini: "0.197", shape: "healthy" as const },
  { netuid: "22", subnet: "Desearch", paid: "240", top1: "0.8%", gini: "0.092", shape: "healthy" as const },
];

const shapeVariant = {
  concentrated: "error",
  "long tail": "warning",
  "thin supply": "warning",
  "broad, uneven": "neutral",
  healthy: "success",
} as const;

function Snapshot() {
  return (
    <Band divided variant="muted">
      <VStack gap={4} maxWidth={720}>
        <BandEyebrow>assay scan --top 24 · 2026-11-28</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          One sample, five shapes.
        </Heading>
        <Text type="body" color="secondary" display="block">
          Six of the twenty-four, chosen because each one breaks a different assumption.
          The full table is in the documentation.
        </Text>
      </VStack>

      <div className="table-scroll">
<Table density="compact" dividers="rows" textOverflow="wrap">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Netuid</TableHeaderCell>
            <TableHeaderCell>Subnet</TableHeaderCell>
            <TableHeaderCell>Paid miners</TableHeaderCell>
            <TableHeaderCell>Top-1 share</TableHeaderCell>
            <TableHeaderCell>gini*</TableHeaderCell>
            <TableHeaderCell>Shape</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.netuid}>
              <TableCell>
                <Text type="code" hasTabularNumbers>
                  {r.netuid}
                </Text>
              </TableCell>
              <TableCell>{r.subnet}</TableCell>
              <TableCell>
                <Text type="code" hasTabularNumbers>
                  {r.paid}
                </Text>
              </TableCell>
              <TableCell>
                <Text type="code" hasTabularNumbers>
                  {r.top1}
                </Text>
              </TableCell>
              <TableCell>
                <Text type="code" hasTabularNumbers>
                  {r.gini}
                </Text>
              </TableCell>
              <TableCell>
                <Badge variant={shapeVariant[r.shape]} label={r.shape} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
</div>

      <Grid columns={{ minWidth: 220 }} gap={5}>
        {[
          { value: "7 / 24", label: "pay validators only — every miner UID at zero incentive" },
          { value: "6 / 24", label: "have thin supply, under five paid miners" },
          { value: "3", label: "median paid miner count" },
          { value: "0.219", label: "median gini* among the paid sets" },
        ].map((s) => (
          <VStack gap={1} key={s.label}>
            <span className="font-mono text-3xl leading-none text-primary">{s.value}</span>
            <Text type="supporting" color="secondary" display="block">
              {s.label}
            </Text>
          </VStack>
        ))}
      </Grid>

      <Banner
        status="info"
        title="A zero is a per-epoch fact, not a verdict"
        description="Seven of the twenty-four paid validators and no miner at all. The subnet is still emitting — it simply has no miner supply this epoch. That is a different condition from being inactive, which is why it needed its own label rather than a zero in a column."
      />
    </Band>
  );
}

/* ------------------------------------------------------------- direction --- */

/* Real output, not a sketch: the five observations netuid 2 has in the store
 * behind /reports/series-2026-12-01.csv. The block before this one showed four
 * observations / 1.5 days / 3 → 2 / narrowing, which is what the store said
 * when it was written — the next pass flipped it. The block before THAT showed
 * netuid 64 over 21.0 days with 18 -> 11 miners, which no observation in the
 * store produces; a page that invents its own demo is the exact failure this
 * project is about. */
const historyOutput = `  assay history · netuid 2  DaniLabs
  ────────────────────────────────────────────────────────────────
  5 observations over 2.0 days

  paid miners                3 → 10    ↑  +7
  top-1 share            33.6% → 12.4% ↓  -21.1%
  gini* (paid set)       0.004 → 0.092 ↑  +0.089

  paid set turnover      2 kept, 8 new
  ────────────────────────────────────────────────────────────────
  supply base widening`;

function Direction() {
  return (
    <Band divided>
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>assay history</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            A snapshot answers what. Only history answers which way.
          </Heading>
          <Text type="body" color="secondary" display="block">
            A scan can tell you what supply looks like today. It cannot tell you that the
            paid set of netuid 2 went from three miners to two while the largest supplier&rsquo;s
            share rose from 33.6% to 50.3% — and that difference is the whole difference
            between a subnet having a bad week and a subnet losing its supply base.
          </Text>
          <Text type="body" color="secondary" display="block">
            One recording pass later it reads the other way — three paid miners to ten,
            the top share down from 33.6% to 12.4% — and both are what the store said at
            the time. The chart below is that subnet&rsquo;s five reads.
          </Text>
          <Text type="body" color="secondary" display="block">
            Storage is one append-only JSONL file per subnet. No database, no service,
            tail-able and greppable.
          </Text>
          <Banner
            status="warning"
            title="A trend needs three observations"
            description="Below three, the report says so instead of drawing a line. Two points describe a straight line between two points, not a direction."
          />
        </VStack>

        <VStack gap={5}>
          <OutputBlock code={historyOutput} title="assay history --netuid 2" />
          <VStack gap={2}>
            <Text type="label" display="block">
              Recording an observation
            </Text>
            <OutputBlock code={`$ assay history --record --top 24`} />
            <Text type="supporting" color="secondary" display="block">
              Run it on a schedule. The value of this command is wall-clock time, and every
              day not recorded is a day that cannot be recovered.
            </Text>
          </VStack>
        </VStack>
      </Grid>

      <div className="flip-wrap">
        <FlipChart
          maxPaid={10}
          title="Three miners became two, then ten. The middle reading was correct when it was made."
          reads={[
            { block: 9611776, paid: 3, share: 0.336, looksLike: "narrowing" },
            { block: 9615457, paid: 3, share: 0.338, looksLike: "narrowing" },
            { block: 9619118, paid: 2, share: 0.505, looksLike: "narrowing on both measures" },
            { block: 9622721, paid: 2, share: 0.503, looksLike: "narrowing on both measures" },
            { block: 9626323, paid: 10, share: 0.124, looksLike: "widening" },
          ]}
        />
      </div>
    </Band>
  );
}

/* ---------------------------------------------------------------- rating --- */

const components = [
  { name: "Independent suppliers", weight: "32%", score: "0.79", evidence: "33 miners paid" },
  { name: "Evenness of the paid set", weight: "26%", score: "0.10", evidence: "paid-set gini 0.897" },
  { name: "Largest single supplier", weight: "24%", score: "0.04", evidence: "top miner 89.7% — dominant" },
  { name: "Share of registered miners earning", weight: "10%", score: "0.67", evidence: "20.0% of registered earn" },
];

const ratingBugs = [
  {
    subnet: "42 · CADmind",
    looked: "5 paid miners, gini* 0.000",
    scored: "77.1, “broad supply”",
    why: "A sqrt curve against 8 saturated at single digits, so five miners splitting evenly read as a market.",
  },
  {
    subnet: "2 · DaniLabs",
    looked: "nobody paid",
    scored: "the same as 3 paid miners",
    why: "One ceiling covered 0 and 3 miners alike.",
  },
  {
    subnet: "18 · Zeus",
    looked: "top miner holds 90%",
    scored: "46.4",
    why: "Three mediocre components averaged the capture away.",
  },
  {
    subnet: "8 · Vanta",
    looked: "18 miners",
    scored: "labelled “broad supply”",
    why: "The grade threshold sat below the supplier ceiling, so the label was reachable.",
  },
];

function Rating() {
  return (
    <Band divided variant="muted">
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>assay rate</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            A score that cannot average a catastrophe away.
          </Heading>
          <Text type="body" color="secondary" display="block">
            The first version was a plain weighted average, and running it against sixteen
            live subnets produced four indefensible answers. The fix was not to retune
            weights. It was to stop letting one catastrophic dimension average its way out:
            supplier count and top-1 share impose hard ceilings on the composite, and grade
            thresholds are aligned with those ceilings so a label can never describe a set
            the ceiling forbids.
          </Text>
          <Text type="body" color="secondary" display="block">
            The score is never shown alone. Every component ships with its weight, sub-score
            and evidence, so a reader can disagree with the number on the evidence instead of
            trusting it.
          </Text>
        </VStack>

        <VStack gap={5}>
          <OutputBlock
            code={`  assay rate · netuid 18  Zeus
  structural   48.7 / 100   concentrated
  one operator supplies most of the commodity`}
          />
          <div className="table-scroll">
<Table density="compact" dividers="rows">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Component</TableHeaderCell>
                <TableHeaderCell>Weight</TableHeaderCell>
                <TableHeaderCell>Score</TableHeaderCell>
                <TableHeaderCell>Evidence</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {components.map((c) => (
                <TableRow key={c.name}>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>
                    <Text type="code" hasTabularNumbers>
                      {c.weight}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <Text type="code" hasTabularNumbers>
                      {c.score}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <Text type="supporting" color="secondary">
                      {c.evidence}
                    </Text>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
</div>
        </VStack>
      </Grid>

      <Divider />

      <VStack gap={4}>
        <Text type="label" display="block">
          The four times the score was wrong
        </Text>
        <Grid columns={2} gap={5}>
          {ratingBugs.map((b) => (
            <VStack gap={1} key={b.subnet}>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Text type="code">{b.subnet}</Text>
                <Badge variant="error" label={b.scored} />
              </HStack>
              <Text type="supporting" color="secondary" display="block">
                {b.looked} → {b.why}
              </Text>
            </VStack>
          ))}
        </Grid>
      </VStack>
    </Band>
  );
}

/* -------------------------------------------------------- not a rating ----- */

function NotARecommendation() {
  return (
    <Band divided>
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>What this is not</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Structure is not value.
          </Heading>
          <Text type="body" color="secondary" display="block">
            The score describes how a subnet distributes its reward. It does not say whether
            the commodity is worth anything, and it cannot see the future.
          </Text>
          <Text type="body" color="secondary" display="block">
            A subnet can distribute its reward perfectly and produce something nobody wants.
            A subnet whose commodity comes from two hotkeys has a supply problem no
            incentive design fixes — and no emission total will show it.
          </Text>
        </VStack>

        <VStack gap={3}>
          <List hasDividers>
            <Item
              marker={<StatusDot variant="error" label="not this" />}
              label="Not a price signal"
              description="Nothing here reads, models or predicts a token price."
            />
            <Item
              marker={<StatusDot variant="error" label="not this" />}
              label="Not an investment rating"
              description="A widening supply base is not a reason to hold anything, and a narrowing one is not proof of a broken mechanism."
            />
            <Item
              marker={<StatusDot variant="error" label="not this" />}
              label="Not an accusation"
              description="A zero incentive is a per-epoch fact. Nothing here attributes intent to an operator."
            />
            <Item
              marker={<StatusDot variant="success" label="this" />}
              label="An observation about structure"
              description="Which subnets are worth investigating, and whether the shape is changing."
            />
          </List>
        </VStack>
      </Grid>
    </Band>
  );
}

/* -------------------------------------------------------------- commands --- */

function Commands() {
  return (
    <Band divided variant="muted">
      <Grid columns={{ minWidth: 380 }} gap={8}>
        <VStack gap={4} maxWidth={460}>
          <BandEyebrow>The three commands</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Scan to find, rate to score, history to see the direction.
          </Heading>
          <Text type="body" color="secondary" display="block">
            All three read the chain. None of them needs a subnet owner&apos;s cooperation,
            and none of them writes to it.
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button label="Command reference" href="/docs/cli" variant="primary" size="sm" />
            <Button label="Rating details" href="/docs/rate" variant="secondary" size="sm" />
            <Button label="History details" href="/docs/history" variant="secondary" size="sm" />
          </HStack>
        </VStack>

        <VStack gap={3}>
          <OutputBlock
            code={`$ assay scan --top 24

  assay scan · 24 subnets · 2026-11-28
  netuid  name         paid  top-1   gini*   shape
  15      ORO            70  94.9%   0.950   concentrated
  6       Numinous      163   7.6%   0.895   long tail
  4       Targon          2  71.5%   0.215   thin supply
  24      ms.computer   958   0.8%   0.598   broad, uneven
  5       Hone          239   0.7%   0.197   healthy
  22      Desearch      240   0.8%   0.092   healthy
  …

  7 of 24 pay validators only
  6 of 24 have fewer than 5 paid miners`}
            title="assay scan"
            maxHeight={340}
          />
          <Text type="supporting" color="secondary" display="block">
            Numbers above are the real sample from 2026-11-28; the spacing is trimmed for
            width. Run the command for the full twenty-four.
          </Text>
        </VStack>
      </Grid>
    </Band>
  );
}
