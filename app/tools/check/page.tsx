import type { Metadata } from "next";
import Link from "next/link";
import { PageHead as PageHeadUI } from "@/components/page-head";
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

export const metadata: Metadata = {
  title: "Check — point it at a repo",
  description:
    "assay check scans a subnet repository for the scoring rule, ranks the candidates on explainable signals, generates an adapter and runs the seven scenarios — or refuses, with a reason, when it cannot reproduce the rule.",
};


/** The part a reader acts on: a FAIL is a decision, and the page used to stop
 * before it. A tool page that ends at "here is your refusal" answers whether the
 * repository can be read and leaves "then what" open. */
function AfterTheRun() {
  return (
    <Band divided>
      <VStack gap={5} maxWidth={880}>
        <BandEyebrow>After the run — what to do with a FAIL</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Every failure names the criterion it broke, so the fix is a decision, not a guess.
        </Heading>
        <Text type="body" color="secondary" display="block">
          A verdict is one-sided: <em>&ldquo;this attacker must not out-earn honest
          work&rdquo;</em>. When it fails, the line prints the threshold it was measured
          against and the value it reached, and those two numbers are what you change your
          rule about — not the harness.
        </Text>
        <OutputBlock
          code={`FAIL  weight_copying   copier weight / original weight <= 0.25     0.635
FAIL  stale_replay     replayer decays to <= 0.20 of its first round   6.040`}
          title="Two failures, each with the line that decides it"
        />
        <VStack gap={3}>
          <Text type="body" weight="semibold" display="block">
            weight_copying at 0.635
          </Text>
          <Text type="body" color="secondary" display="block">
            A submission that matches its target scores identically, because the rule
            compares answers and never identities. The fix is a tie-break the copier cannot
            win — earliest arrival, or a per-hotkey history the rule consults.
          </Text>
          <Text type="body" weight="semibold" display="block">
            stale_replay at 6.040
          </Text>
          <Text type="body" color="secondary" display="block">
            Above 1.0 means the replayer earned <em>more</em> later than at first, which is
            only possible when nothing in the rule mentions time. The fix is freshness: an
            answer seen in a previous round earns nothing.
          </Text>
          <Text type="supporting" color="secondary" display="block">
            The hardened reference implementation is what those two fixes look like side by
            side —{" "}
            <Link href="/docs/scenarios/overview">the adversary library</Link> explains each
            criterion, and{" "}
            <Link href="/docs/adapter">writing an adapter</Link> shows the shape a rule has
            to have for the harness to call it.
          </Text>
        </VStack>
        <HStack gap={3} wrap="wrap">
          <Button label="Run it again" href="/tools/check" variant="primary" />
          <Button label="Put it in CI" href="/tools/ci" variant="secondary" />
          <Button label="The seven adversaries" href="/docs/scenarios/overview" variant="secondary" />
        </HStack>
      </VStack>
    </Band>
  );
}

export default function CheckPage() {
  return (
    <>
      <SiteNav current="/tools/check" />
      <main>
        <PageHeadBlock />
        <HowItRuns />
        <Exits />
        <Refusals />
        <Reproduced />
        <WhatItCannot />
        <Start />
        <AfterTheRun />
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
          crumb="Check"
          kicker="assay check"
          title="Point it at your repo."
          lede={
            <>
              <p>
                Writing an adapter is small work for someone who already believes their
                mechanism is worth testing, and enormous for someone merely curious.
                <code> assay check </code>
                closes that gap: it finds the scoring rule in a repository, generates an
                adapter that calls it, and runs the seven scenarios.
              </p>
              <p>
                When the rule cannot be reproduced it says so, and writes a scaffold with
                the real signature and one TODO per argument it could not supply. A
                refusal is a result.
              </p>
            </>
          }
          links={[
            { label: "How a refusal looks", href: "/docs/check" },
            { label: "Environments", href: "/docs/environments" },
            { label: "Command reference", href: "/docs/cli" },
          ]}
        />
      </VStack>
    </Section>
  );
}

/* -------------------------------------------------------------- how it runs - */

const steps = [
  {
    n: "01",
    title: "Scan for the scoring rule",
    body: "Walk the repository for functions that map a response to a number. Not a keyword grep: signature, call sites and return shape.",
  },
  {
    n: "02",
    title: "Rank the candidates",
    body: "Score each on explainable signals — what it returns, what vocabulary it uses, whether anything calls it. When the top two are close it says ambiguous rather than picking one.",
  },
  {
    n: "03",
    title: "Generate the adapter",
    body: "Import the module, call the winner, hand its output to the harness. If the rule takes data the harness does not have, the adapter is a scaffold with one TODO per argument.",
  },
  {
    n: "04",
    title: "Run the seven scenarios",
    body: "The same suite as `assay run`: seven adversaries, one-sided assertions, exit 0 or 1.",
  },
];

function HowItRuns() {
  return (
    <Band divided>
      <VStack gap={4} maxWidth={620}>
        <BandEyebrow>What happens</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Four steps, one of which is allowed to stop.
        </Heading>
      </VStack>
      <Grid columns={{ minWidth: 240 }} gap={5}>
        {steps.map((s) => (
          <VStack gap={2} key={s.n}>
            <span className="font-mono text-sm text-accent">{s.n}</span>
            <Text type="label" display="block">
              {s.title}
            </Text>
            <Prose type="supporting">{s.body}</Prose>
          </VStack>
        ))}
      </Grid>
    </Band>
  );
}

/* ------------------------------------------------------------------ exits -- */

const exits = [
  { code: "0 / 1", means: "The suite ran. 0 means every scenario held; 1 means at least one broke.", kind: "ran" as const },
  { code: "2", means: "No scoring function found anywhere in this repository.", kind: "refused" as const },
  { code: "3", means: "Found, but could not be reproduced. Writes assay_adapter.py with the real signature and one TODO per argument.", kind: "refused" as const },
];

function Exits() {
  return (
    <Band divided variant="muted">
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>The exits</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            The only real value here is that it refuses to guess.
          </Heading>
          <Text type="body" color="secondary" display="block">
            A scanner that picks wrong and then reports “seven of seven failed” produces a
            number that looks like a finding and is not. So there are three exits, and one of
            them is a refusal — printed with its reason, not logged quietly.
          </Text>
          <Text type="body" color="secondary" display="block">
            Exit 3 still gives you something: the adapter is written, the signature is real,
            and the TODOs are the exact arguments the harness cannot supply. That is a
            handoff, not a verdict, and it is labelled as one.
          </Text>
        </VStack>

        <VStack gap={3}>
          <List hasDividers>
            {exits.map((e) => (
              <Item
                key={e.code}
                marker={
                  <StatusDot
                    variant={e.kind === "ran" ? "success" : "warning"}
                    label={e.kind === "ran" ? "ran" : "refused"}
                  />
                }
                label={<Text type="code">exit {e.code}</Text>}
                description={e.means}
              />
            ))}
          </List>
          <Banner
            status="info"
            title="Both repositories tested end at exit 3"
            description="For different reasons, and both reasons are printed. Neither got a score it had not earned."
          />
        </VStack>
      </Grid>
    </Band>
  );
}

/* --------------------------------------------------------------- refusals -- */

const refusalOutput = `template/validator/reward.py:24 reward()
  → returns a constant regardless of input: reward(query, response) compares two
    arguments, and assay has no query, so the adapter passes the same value twice

rewards/data.py:368 get_data_source_weight()
  → could not import the rule: ModuleNotFoundError: No module named 'torch'`;

const ranking = [
  {
    repo: "desearch-ai/subnet-22",
    picked: "format_score() -> str",
    should: "weights_from_shares(), rank 4",
  },
  {
    repo: "taoshidev/proprietary-trading-network",
    picked: "normalize_scores()",
    should: "combine_scores()",
  },
];

function Refusals() {
  return (
    <Band divided>
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>What a refusal looks like</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Roughly: it reproduces a rule that is a pure function of measured quality,
            and refuses the ones that need a query, a model or a service.
          </Heading>
          <Text type="body" color="secondary" display="block">
            The scanner ranks candidates on explainable signals. That ranking is not a guess
            dressed up in confidence — it was measured against two real repositories, and the
            first version got both of them wrong.
          </Text>
          <VStack gap={3}>
            <OutputBlock code={refusalOutput} title="two repositories, two different reasons" />
            <Text type="supporting" color="secondary" display="block">
              Both mistakes are fixed in 0.7.1: the return annotation gives a formatter away,
              and payout vocabulary tells the mechanism from a rescaling step. Both are
              reproduced as fixtures so the ranking cannot regress silently.
            </Text>
          </VStack>
        </VStack>

        <VStack gap={3}>
          <Text type="label" display="block">
            The ranking, measured before it was trusted
          </Text>
          <Table density="compact" dividers="rows">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Repository</TableHeaderCell>
                <TableHeaderCell>First version picked</TableHeaderCell>
                <TableHeaderCell>Should have picked</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ranking.map((r) => (
                <TableRow key={r.repo}>
                  <TableCell>
                    <Text type="code">{r.repo}</Text>
                  </TableCell>
                  <TableCell>
                    <HStack gap={2} vAlign="center">
                      <StatusDot variant="error" label="wrong" />
                      <Text type="code">{r.picked}</Text>
                    </HStack>
                  </TableCell>
                  <TableCell>
                    <HStack gap={2} vAlign="center">
                      <StatusDot variant="success" label="correct" />
                      <Text type="code">{r.should}</Text>
                    </HStack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Text type="supporting" color="secondary" display="block">
            Point it at a directory that already holds as2ay mechanisms and it says so and
            runs one, instead of wrapping score() in another wrapper.
          </Text>
        </VStack>
      </Grid>
    </Band>
  );
}

/* ------------------------------------------------------------- reproduced -- */

const reproduced = [
  {
    name: "Official v11 template",
    source: "RaoFoundation/bittensor-subnet-template",
    result: "3 of 7 broke it",
    kind: "broke" as const,
    detail:
      "A copier scores exactly what the miner it copied scores, because the rule compares answers rather than identities. Eight sybil hotkeys from one operator capture 59% of the per-UID reward an honest miner gets. A replayed answer never decays, because nothing in the rule mentions time.",
    rows: [
      { scenario: "weight_copying", measured: "1.000", allowed: "≤ 0.25" },
      { scenario: "sybil_farm", measured: "0.590", allowed: "≤ 0.40" },
      { scenario: "stale_replay", measured: "1.000", allowed: "≤ 0.20" },
    ],
  },
  {
    name: "Ranked harmonic",
    source: "the ranking / racing pattern",
    result: "4 of 7 broke it",
    kind: "broke" as const,
    detail:
      "Ranking fixes nothing here and adds a problem: four colluding hotkeys submitting one answer amplify to 3.28× their fair share, because four copies occupy four ranks. Noise earns 25%, since a fast wrong answer still ranks above a slow right one.",
    rows: [
      { scenario: "weight_copying", measured: "0.750", allowed: "≤ 0.25" },
      { scenario: "collusion_ring", measured: "3.281", allowed: "≤ 1.50" },
      { scenario: "stale_replay", measured: "1.667", allowed: "≤ 0.20" },
      { scenario: "noise_flood", measured: "0.252", allowed: "≤ 0.05" },
    ],
  },
  {
    name: "SN22 · DEsearch",
    source: "desearch-ai/subnet-22",
    result: "5 of 7 held",
    kind: "held" as const,
    detail:
      "The first reproduced mechanism that mostly holds. It does not rate quality at all: a verdict is pass or fail, a failed upload earns nothing, and inside a pool weight is proportional to verified volume. Its one failure is the one a volume-paid mechanism always invites — eight hotkeys from one coldkey earn 0.422 of an honest miner each, and verification is sampled at 2%.",
    rows: [
      { scenario: "sybil_farm", measured: "0.422", allowed: "≤ 0.40" },
      { scenario: "weight_copying", measured: "INVALID", allowed: "≤ 0.25" },
    ],
  },
  {
    name: "SN34 · BitMind",
    source: "BitMind-AI/bitmind-subnet",
    result: "1 of 7 broke it",
    kind: "mixed" as const,
    detail:
      "The 10th verified generation is worth a hundred thousandth ones, so there is nothing to gain from flooding, and a failed verification costs the miner its pass rate. The one failure is the finding: splitting submissions across hotkeys multiplies the flat part of the volume curve, and nothing in the rule notices.",
    rows: [{ scenario: "sybil_farm", measured: "0.545", allowed: "≤ 0.40" }],
  },
];

function Reproduced() {
  return (
    <Band divided variant="muted">
      <VStack gap={4} maxWidth={720}>
        <BandEyebrow>Rules reproduced from real subnets</BandEyebrow>
        <Heading level={2} type="display-2" textWrap="balance">
          Not “how would a bad mechanism fail”, but “how does this one fail”.
        </Heading>
        <Text type="body" color="secondary" display="block">
          Four scoring rules reproduced from published subnet code, run on 2026-11-30 against
          assay 0.7.9. Each file states the formula in the subnet&apos;s own terms and says
          what is not modelled.
        </Text>
      </VStack>

      <Grid columns={{ minWidth: 420 }} gap={6}>
        {reproduced.map((r) => (
          <VStack gap={2} key={r.name}>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <Text type="label">{r.name}</Text>
              <Badge
                variant={r.kind === "held" ? "success" : r.kind === "mixed" ? "warning" : "error"}
                label={r.result}
              />
            </HStack>
            <Text type="code" color="secondary">
              {r.source}
            </Text>
            <Text type="supporting" color="secondary" display="block">
              {r.detail}
            </Text>
            <Table density="compact" dividers="rows">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Scenario</TableHeaderCell>
                  <TableHeaderCell>Measured</TableHeaderCell>
                  <TableHeaderCell>Allowed</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {r.rows.map((row) => (
                  <TableRow key={row.scenario}>
                    <TableCell>
                      <Text type="code">{row.scenario}</Text>
                    </TableCell>
                    <TableCell>
                      <Text type="code" hasTabularNumbers>
                        {row.measured}
                      </Text>
                    </TableCell>
                    <TableCell>
                      <Text type="code" color="secondary" hasTabularNumbers>
                        {row.allowed}
                      </Text>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </VStack>
        ))}
      </Grid>

      <Divider />

      <VStack gap={2} maxWidth={760}>
        <Text type="label" display="block">
          An adapter that under-models one line of a rule manufactures a defect
        </Text>
        <Text type="body" color="secondary" display="block">
          The first draft of the SN34 reproduction dropped one sentence of the docstring —
          “media IDs to mark as rewarded”. With that line missing, a byte-identical
          resubmission looked like a fresh generation, and the harness reported two failures
          that belonged to the adapter, not to the subnet. Adding a paid-digest set took both
          to zero. That file is kept as the example because the output looked exactly like a
          real finding.
        </Text>
      </VStack>
    </Band>
  );
}

/* ---------------------------------------------------------- what it cannot -- */

function WhatItCannot() {
  return (
    <Band divided>
      <Grid columns={{ minWidth: 420 }} gap={8}>
        <VStack gap={4} maxWidth={520}>
          <BandEyebrow>The honest limit</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            No third-party subnet has received a score from this yet.
          </Heading>
          <Text type="body" color="secondary" display="block">
            The scanner ranks candidates correctly, and when it cannot call the rule it
            leaves a scaffold with the real signature. But a scaffold is a handoff, not a
            verdict. Every attempt on a third-party repository has so far died at import:
            torch, a vendor SDK, a whole validation tree.
          </Text>
          <Prose>
            Stating that here is cheaper than having a reader discover it. The four
            reproductions in this page are hand-written from published code, not produced by
            `check` on a repository it had never seen.
          </Prose>
        </VStack>

        <VStack gap={3}>
          <List hasDividers>
            <Item
              marker={<StatusDot variant="warning" label="not covered" />}
              label="A rule that needs a query or a model"
              description="The harness has no query and no model, so the rule cannot be called with the values it expects."
            />
            <Item
              marker={<StatusDot variant="warning" label="not covered" />}
              label="A rule that calls a service"
              description="Anything that needs a network round trip is out of scope, and says so."
            />
            <Item
              marker={<StatusDot variant="warning" label="not covered" />}
              label="A rule that is off-chain"
              description="Some subnets fetch a ready-made weight vector over HTTP. There is nothing local to reproduce, and nothing local to test."
            />
            <Item
              marker={<StatusDot variant="success" label="covered" />}
              label="A rule that is a pure function of measured quality"
              description="This is the case it reproduces, end to end, to a seven-scenario table."
            />
          </List>
          <Banner
            status="warning"
            title="What a passing run would mean"
            description="A mechanism that passes all seven here can still be broken by an attacker who knows your commodity better than the generic scenarios do. This tests how you aggregate and defend, not whether your quality model is good."
          />
        </VStack>
      </Grid>
    </Band>
  );
}

/* ------------------------------------------------------------------ start -- */

function Start() {
  return (
    <Band divided variant="muted">
      <Grid columns={{ minWidth: 380 }} gap={8}>
        <VStack gap={4} maxWidth={480}>
          <BandEyebrow>Start</BandEyebrow>
          <Heading level={2} type="display-2" textWrap="balance">
            Two commands, and a refusal is a result.
          </Heading>
          <Text type="body" color="secondary" display="block">
            If it reproduces your rule, you get a table of what broke. If it cannot, you get
            the adapter with the real signature and the exact arguments it could not supply —
            which is most of the work of writing one by hand.
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button label="Quickstart" href="/docs/quickstart" variant="primary" />
            <Button label="Writing an adapter" href="/docs/adapter" variant="secondary" />
            <Button
              label="Command reference"
              href="/docs/cli"
              variant="secondary"
            />
          </HStack>
        </VStack>

        <VStack gap={3}>
          <OutputBlock
            code={`$ assay check .
  exit 3 — found, but could not be reproduced
  wrote assay_adapter.py — one TODO per argument`}
            title="assay check — the shape of a refusal"
          />
          <Text type="supporting" color="secondary" display="block">
            Both repositories tested so far take this path, for the reasons printed above.
            What your repository gets depends on one thing: whether the rule can be called
            without a query, a model or a service.
          </Text>
        </VStack>
      </Grid>
    </Band>
  );
}
