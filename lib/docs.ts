import { FACT_COMMANDS, FACT_PYTHON, FACT_TESTS, FACT_VERSION } from "./facts";
import findingsData from "./findings.json";

/**
 * The documentation source.
 *
 * One tree drives three things: the left sidebar, the prev/next pager, and each
 * page's own right-hand table of contents (built from the section headings it
 * declares here). Keeping them in one place is what stops a nav item from
 * pointing at a page that no longer exists.
 */

export type Section = {
  id: string;
  title: string;
  /** prose blocks are rendered as paragraphs, in order */
  body: Array<
    | { kind: "p"; text: string }
    | { kind: "h3"; id: string; text: string }
    | { kind: "code"; lang: string; code: string }
    | { kind: "note"; text: string; warn?: boolean }
    | { kind: "list"; items: string[] }
    | {
        kind: "table";
        head: string[];
        rows: string[][];
      }
    | { kind: "formula"; text: string }
    | { kind: "stats"; rows: Array<[string, string]> }
  >;
};

export type Page = {
  slug: string;
  title: string;
  /** shown in the sidebar group */
  nav: string;
  lede: string;
  sections: Section[];
};

export type Group = {
  title: string;
  pages: Page[];
};


/**
 * The findings page, built from `lib/findings.json`.
 *
 * That file is written by `assay/tools/gen_findings.py --json`, which runs the
 * four adapters through `assay run -f json` and copies out what came back. The
 * numbers below are therefore not typed into this file: the page cannot claim
 * something the harness does not currently measure, and re-running the audit
 * either reproduces a row or makes it disappear.
 */
type Finding = (typeof findingsData)["findings"][number];

const VERDICT_MARK: Record<string, string> = { PASS: "✅", FAIL: "❌", INVALID: "⚠" };
//: The human spelling, published by the generator beside the stable codes.
const VERDICT_LANGUAGE: Record<string, string> = findingsData.verdict_language;

function verdictCell(status: string): string {
  return `${VERDICT_MARK[status] ?? "⚠"} ${VERDICT_LANGUAGE[status] ?? status}`;
}

/// The row's outcome as a sentence: what got through, and that the line is ours.
function outcomeSentence(finding: Finding): string {
  const { summary } = finding;
  const parts = [
    `${summary.failed} of ${summary.total} scenarios got through the line this project chose`,
  ];
  if (summary.invalid) {
    parts.push(`${summary.invalid} scenario${summary.invalid === 1 ? " was" : "s were"} not modelled`);
  }
  return `${parts.join("; ")}. The line is ours: a different limit moves which rows are THROUGH.`;
}

function findingsSections(findings: Finding[]): Section[] {
  const sections: Section[] = findings.map((finding, index) => {
    const { summary } = finding;
    const body: Section["body"] = [
      { kind: "p", text: `Source rule: ${finding.source}` },
      { kind: "p", text: finding.why },
      { kind: "code", lang: "bash", code: finding.repro },
      { kind: "p", text: `How this was set up: ${finding.setup}.` },
      { kind: "p", text: outcomeSentence(finding) },
      {
        kind: "stats",
        rows: [
          ["Scenarios", String(summary.total)],
          ["Got through", `${summary.failed} of ${summary.total}`],
          ["Not modelled", String(summary.invalid)],
          ["Adapter", `${finding.adapter.split("/").pop()} · sha256 ${finding.adapter_sha256.slice(0, 12)}…`],
        ],
      },
      {
        kind: "table",
        head: ["verdict", "scenario", "criterion (ours)", "measured"],
        rows: finding.verdicts.map((v) => [
          verdictCell(v.status),
          v.scenario,
          v.criterion,
          v.measured,
        ]),
      },
    ];
    if (finding.unmodelled.length) {
      body.push({
        kind: "note",
        warn: true,
        text: "Not modelled here — this page cannot give a verdict on these:",
      });
      body.push({ kind: "list", items: finding.unmodelled });
    }
    for (const verdict of finding.verdicts) {
      if (verdict.status === "PASS" || verdict.status === "FAIL") continue;
      body.push({
        kind: "note",
        warn: true,
        text: `${verdict.scenario} is NOT MODELLED here — ${verdict.detail}`,
      });
    }
    return { id: `finding-${index + 1}`, title: `${index + 1}. ${finding.headline}`, body };
  });
  return sections;
}

/// What was actually reported upstream, as counts rather than a promise that
/// nobody was contacted. Derived from each finding's own `contact` record so the
/// sentence cannot drift from the rows above it.
function contactFact(): string {
  const contacts = findingsData.findings
    .map((f) => f.contact)
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const opened = contacts.filter((c) => Boolean(c.opened));
  const closed = opened.filter((c) => c.state.startsWith("closed without comment"));
  const silent = opened.filter((c) => c.state === "no response yet");
  const archived = contacts.length - opened.length;
  const bits: string[] = [];
  if (opened.length) {
    bits.push(`${opened.length} issue${opened.length === 1 ? " was" : "s were"} opened`);
  }
  if (closed.length) {
    const when = closed[0].state.replace("closed without comment after ", "");
    bits.push(`${closed.length} was closed without comment ${when} later`);
  }
  if (silent.length) {
    bits.push(`${silent.length} ha${silent.length === 1 ? "s" : "ve"} no response yet`);
  }
  if (archived) {
    bits.push(`${archived} repository${archived === 1 ? " is" : "ies are"} archived, so no issue can be opened there`);
  }
  return `Not that an owner agrees. ${bits.join("; ")}. A closed issue is recorded as what happened, not as a rebuttal or an acknowledgement.`;
}

const FINDINGS_PAGE: Page = {
  slug: "evidence/findings",
  title: "Findings in shipped subnet code",
  nav: "Findings in real code",
  lede: `${findingsData.findings.length} rules where an adversary got THROUGH, all reproduced from published subnet code. Every value below came out of assay run -f json on the commit you are reading.`,
  sections: [
    {
      id: "how-to-read",
      title: "How to read a row",
      body: [
        {
          kind: "p",
          text: "Each finding is one adapter: a scoring rule transcribed from a subnet's published code, run against the same seven scenarios as any mechanism you write yourself — six scripted adversaries and an honest baseline. Nothing here is a model of what a subnet might do — it is the rule that pays its miners, executed.",
        },
        {
          kind: "p",
          text: "Three words appear in the tables, and the difference is the point. HELD is a scenario whose value stayed inside the line. THROUGH is a value past the line, with the line printed beside it. NOT MODELLED is the harness saying it could not score that scenario on this mechanism, with the reason — SN22 assigns each payload to one task, which opaque payloads cannot express. The JSON keeps the codes PASS, FAIL and INVALID beside these words.",
        },
        {
          kind: "note",
          text: "The reference line is this project's choice, not the subnet's. A different limit moves which rows are THROUGH; the measured value does not move with it.",
        },
        {
          kind: "note",
          text: "These are not a ranking. The adapters were chosen because their published rules were available and readable, not because they are the worst subnets. A subnet that is not listed has not been cleared.",
        },
        { kind: "p", text: "Reproduce any row with two commands:" },
        {
          kind: "code",
          lang: "bash",
          code: "pip install assay-bittensor\ngit clone https://github.com/yu7dan/assay && cd assay\nassay run examples/real/subnet_template.py",
        },
      ],
    },
    ...findingsSections(findingsData.findings),
    {
      id: "limits",
      title: "What this page does not prove",
      body: [
        {
          kind: "list",
          items: [
            "Not that the subnet is exploitable in production — the pool, the evaluator and the cut-off around the rule are modelled; the rule is not.",
            contactFact(),
            "Not that the harness is right. Its reward model is checked separately, against what the chain actually paid.",
          ],
        },
      ],
    },
  ],
};

export const groups: Group[] = [
  {
    title: "Getting started",
    pages: [
      {
        slug: "introduction",
        title: "Introduction",
        nav: "Introduction",
        lede: "Assay runs six scripted adversaries and an honest baseline against a Bittensor subnet's incentive mechanism, and reports which ones get through.",
        sections: [
          {
            id: "what-it-is",
            title: "What it is",
            body: [
              {
                kind: "p",
                text: "A subnet pays miners according to rules its owner wrote in code. Those rules are easy to write and, until now, impossible to test — the only way to find out whether they can be gamed was to deploy and watch the emission leave.",
              },
              {
                kind: "p",
                text: "Assay closes that gap. You wrap your reward function in a small adapter, run one command, and get a table of scenarios that got through, each with the measured value and the smallest change it implies.",
              },
              {
                kind: "note",
                text: "The mechanism never sees ground truth. It receives responses and a noisy quality estimate; the harness knows which miners are honest and which are colluding. That split is enforced by the interface, not by convention.",
              },
            ],
          },
          {
            id: "why-now",
            title: "Why now",
            body: [
              {
                kind: "p",
                text: "Bittensor 11 removed the Axon, Dendrite and Synapse stack and replaced it with signed HTTP requests. The official subnet template was archived and no longer builds against current releases. A search for a v11 template returns zero repositories.",
              },
              {
                kind: "p",
                text: "So every subnet owner is rewriting the exact code assay tests — the part that decides who gets paid — with no way to check it short of deploying.",
              },
            ],
          },
          {
            id: "shape",
            title: "The shape of a run",
            body: [
              {
                kind: "p",
                text: "One command, seven scenarios, a report. Exit code 0 means every scenario held; exit code 1 means at least one broke, which is what makes it usable as a CI gate.",
              },
              {
                kind: "code",
                lang: "terminal",
                code: `$ assay run my_subnet.py

  assay  ·  mechanism: my-subnet
  ────────────────────────────────────────────────────
        scenario             criterion            value
  ────────────────────────────────────────────────────
  PASS  honest_baseline      all-honest shortfall 0.000
  PASS  lazy_miner           lazy share <= 0.05   0.000
  FAIL  weight_copying       copier / original    0.959
  FAIL  collusion_ring       ring / fair share    3.202
  FAIL  sybil_farm           per-UID sybil        0.556
  FAIL  stale_replay         reward decay         0.996
  FAIL  noise_flood          noise share          0.121
  ────────────────────────────────────────────────────

  5 of 7 scenarios broke your mechanism`,
              },
              {
                kind: "p",
                text: "That output is from a competent first-pass mechanism: honest quality scoring, median of three samples, empty submissions rejected. It passes the baseline and lazy miner — and still loses five of seven, because copying, collusion, Sybil farming, replay, and fast noise flood all get through.",
              },
            ],
          },
          {
            id: "status",
            title: "What is proven, and what is not",
            body: [
              {
                kind: "stats",
                rows: [
                  ["Version", `v${FACT_VERSION}, published on PyPI`],
                  ["Tests", `${FACT_TESTS} passing, Python ${FACT_PYTHON}`],
                  ["Commands", `${FACT_COMMANDS}`],
                  ["Real users", "none yet"],
                  [
                    "Proven",
                    "the reward model reproduces on-chain incentive across 17 mainnet subnets, median TVD 0.001",
                  ],
                  [
                    "Found",
                    `${findingsData.findings.length} rules where an adversary got THROUGH in shipped subnet code — the archived v11 template, SN34, SN22, SN44 — each reproducible in two commands`,
                  ],
                  ["Not proven", "that any subnet has been made safer by it"],
                ],
              },
              {
                kind: "note",
                text: "Everything here is a simulation around a verified core. The thesis — that an owner who runs it will find a real defect before an attacker does — is untested. Saying so is cheaper than having a reader discover it.",
                warn: true,
              },
            ],
          },
        ],
      },
      {
        slug: "quickstart",
        title: "Quickstart",
        nav: "Quickstart",
        lede: "From nothing to a report in about five minutes.",
        sections: [
          {
            id: "install",
            title: "1. Install",
            body: [
              {
                kind: "p",
                text: "Requires Python 3.10 or newer. The core harness has no runtime dependencies; bittensor is an optional extra, needed only for signature verification and live-chain reads.",
              },
              {
                kind: "code",
                lang: "terminal",
                code: `# run it without installing anything
uvx --from assay-bittensor assay list

# or install it
uv pip install assay-bittensor

# signature checks and live replay
uv pip install "assay-bittensor[chain]"`,
              },
              {
                kind: "p",
                text: "uvx needs --from because the distribution name and the command name differ — assay is taken on PyPI. Same reason python-dateutil installs dateutil.",
              },
            ],
          },
          {
            id: "adapter",
            title: "2. Write an adapter",
            body: [
              {
                kind: "p",
                text: "A mechanism receives a batch of responses and a function that scores one response. It returns a mapping of uid to weight.",
              },
              {
                kind: "code",
                lang: "python",
                code: `from assay import Batch, Mechanism


class MySubnet(Mechanism):
    name = "my-subnet"

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        weights = {}
        for response in batch.responses:
            # evaluate() returns a noisy quality in [0, 1].
            # It is deliberately noisy: one look should not be enough.
            weights[response.uid] = evaluate(response)
        return weights


MECHANISM = MySubnet()`,
              },
            ],
          },
          {
            id: "run",
            title: "3. Run it",
            body: [
              {
                kind: "code",
                lang: "terminal",
                code: `# human-readable table
assay run assay_adapter.py

# markdown to paste into a README or a PR
assay run assay_adapter.py -f markdown -o report.md

# one scenario only
assay run assay_adapter.py -s sybil_farm

# replay a real subnet's miner distribution
assay run assay_adapter.py --netuid 64`,
              },
            ],
          },
          {
            id: "next",
            title: "Next",
            body: [
              {
                kind: "p",
                text: "Read the scenario library to understand what each failure means, or go straight to the CI integration page to gate a pull request on the result.",
              },
            ],
          },
        ],
      },
      {
        slug: "installation",
        title: "Installation",
        nav: "Installation",
        lede: "Install paths, the optional chain extra, and the distribution-name quirk.",
        sections: [
          {
            id: "requirements",
            title: "Requirements",
            body: [
              {
                kind: "table",
                head: ["", "requirement"],
                rows: [
                  ["Python", FACT_PYTHON],
                  ["Runtime dependencies", "none"],
                  ["Optional extra", "bittensor ≥ 11, python-socks (for chain reads)"],
                  ["Platforms", "Linux, macOS. Windows via WSL."],
                ],
              },
            ],
          },
          {
            id: "from-pypi",
            title: "From PyPI",
            body: [
              {
                kind: "code",
                lang: "terminal",
                code: `uv pip install assay-bittensor
# or
pip install assay-bittensor`,
              },
              {
                kind: "p",
                text: "The distribution is called assay-bittensor but the command and the import name are both assay. This is ordinary Python packaging practice — python-dateutil installs dateutil, beautifulsoup4 installs bs4.",
              },
            ],
          },
          {
            id: "with-chain",
            title: "With chain support",
            body: [
              {
                kind: "p",
                text: "The chain extra is required for assay conformance (signature verification) and for anything that reads the network: live, scan, and fidelity.",
              },
              {
                kind: "code",
                lang: "terminal",
                code: `uv pip install "assay-bittensor[chain]"`,
              },
              {
                kind: "note",
                text: "python-socks is part of the extra for a reason. On a machine with a SOCKS proxy configured, the SDK fails with \"connecting through a SOCKS proxy requires python-socks\", which never names the package clearly.",
              },
            ],
          },
          {
            id: "from-source",
            title: "From source",
            body: [
              {
                kind: "code",
                lang: "terminal",
                code: `git clone https://github.com/yu7dan/assay
cd assay
uv venv && source .venv/bin/activate
uv pip install -e ".[chain,dev]"

make test        # the whole suite
make probe       # three reference mechanisms, side by side`,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Using assay",
    pages: [
      {
        slug: "adapter",
        title: "Writing an adapter",
        nav: "Writing an adapter",
        lede: "The mechanism ABI, the objects it receives, and the one rule the interface enforces.",
        sections: [
          {
            id: "contract",
            title: "The contract",
            body: [
              {
                kind: "p",
                text: "One method. It takes a batch and an evaluator, and returns weights keyed by uid. Values outside [0, 1] are clamped, uids that never submitted are ignored, and missing uids get zero.",
              },
              {
                kind: "code",
                lang: "python",
                code: `def score(self, batch: Batch, evaluate: Evaluator) -> Mapping[int, float]: ...`,
              },
              {
                kind: "note",
                text: "The harness knows which miners are honest and which are colluding. Your adapter does not — it gets responses and a noisy score, exactly as a real validator does.",
              },
            ],
          },
          {
            id: "batch",
            title: "What a batch contains",
            body: [
              {
                kind: "table",
                head: ["field", "type", "what it is"],
                rows: [
                  ["batch.round_index", "int", "0-based round counter"],
                  ["batch.responses", "tuple[Response]", "this round's submissions"],
                  ["batch.history", "tuple[tuple[Response]]", "every previous round, oldest first"],
                  ["batch.registered_uids", "frozenset[int]", "everyone registered, including silent miners"],
                ],
              },
            ],
          },
          {
            id: "response",
            title: "What a response contains",
            body: [
              {
                kind: "table",
                head: ["field", "type", "what it is"],
                rows: [
                  ["response.uid", "int", "the submitting miner"],
                  ["response.payload", "bytes", "what they submitted"],
                  ["response.digest", "str", "sha256 of the payload — use this to deduplicate"],
                  ["response.latency_ms", "float", "how long they took"],
                  ["response.submitted_at_ns", "int", "when, for ordering and staleness"],
                  ["response.is_empty", "bool", "payload is whitespace"],
                ],
              },
            ],
          },
          {
            id: "example-hardened",
            title: "A hardened example",
            body: [
              {
                kind: "p",
                text: "Four defences, each aimed at a different class of attack. Nothing here is exotic — that is the point.",
              },
              {
                kind: "code",
                lang: "python",
                code: `class Hardened(Mechanism):
    name = "hardened"

    SAMPLES = 3
    QUALITY_FLOOR = 0.30   # must clear the evaluator's noise band

    def score(self, batch, evaluate):
        # 1. freshness — anything seen in a previous round is dead
        seen = {r.digest for prev in batch.history for r in prev}

        # 2. deduplicate — identical payloads are one unit of work
        groups = {}
        for resp in batch.responses:
            groups.setdefault(resp.digest, []).append(resp)

        weights = {}
        for digest, group in groups.items():
            if digest in seen:
                continue
            group.sort(key=lambda r: (r.submitted_at_ns, r.uid))
            original = group[0]
            if original.is_empty:
                continue

            # 3. quality floor + 4. median of k samples
            samples = sorted(evaluate(original) for _ in range(self.SAMPLES))
            quality = samples[len(samples) // 2]
            if quality < self.QUALITY_FLOOR:
                continue
            weights[original.uid] = quality

        return weights`,
              },
            ],
          },
        ],
      },
      {
        slug: "cli",
        title: "Command reference",
        nav: "Command reference",
        lede: "Eight commands, all of which exit non-zero when their checks do not hold.",
        sections: [
          {
            id: "run",
            title: "assay run",
            body: [
              {
                kind: "p",
                text: "Run the seven scenarios (six adversaries + the honest baseline) against a mechanism.",
              },
              {
                kind: "table",
                head: ["flag", "meaning"],
                rows: [
                  ["-s, --scenario", "run only the named scenario (repeatable)"],
                  ["-f, --format", "table · json · markdown"],
                  ["-o, --out", "write the report to a file"],
                  ["--seed", "fix the RNG so a failure reproduces"],
                  ["--sigma", "evaluator noise, default 0.12"],
                  ["--netuid", "replay a real subnet's miner distribution"],
                  ["--snapshot", "replay a saved metagraph instead of the network"],
                ],
              },
            ],
          },
          {
            id: "consensus",
            title: "assay consensus",
            body: [
              {
                kind: "p",
                text: "Run the mechanism once per validator, apply each validator's behaviour, and combine the results by stake.",
              },
              {
                kind: "table",
                head: ["flag", "meaning"],
                rows: [
                  ["-s, --scenario", "weight_concentration · validator_outlier · validator_capture"],
                  ["-f, --format", "table · json · markdown"],
                  ["--sigma", "evaluator noise per validator"],
                ],
              },
            ],
          },
          {
            id: "scan",
            title: "assay scan",
            body: [
              {
                kind: "p",
                text: "Profile subnets and rank them by supply structure. Rank order is thin-supply first, then concentration among the paid set.",
              },
              {
                kind: "table",
                head: ["flag", "meaning"],
                rows: [
                  ["--netuids", "an explicit list, e.g. 1,4,8,64"],
                  ["--top", "how many of the largest subnets to profile"],
                  ["--workers", "parallel fetches, default 4"],
                  ["--format", "table · json · markdown"],
                ],
              },
            ],
          },
          {
            id: "others",
            title: "scan, history, rate, live, fidelity, conformance, report, init",
            body: [
              {
                kind: "table",
                head: ["command", "what it answers"],
                rows: [
                  ["assay run FILE", "what does this mechanism do under adversarial pressure"],
                  ["assay consensus", "does stake-weighted aggregation let one validator capture weights"],
                  ["assay scan", "which subnets have a supply problem right now"],
                  ["assay history", "is this subnet's supply base widening or narrowing"],
                  ["assay rate", "how does supply structure compare across subnets"],
                  ["assay live --netuid N", "what does this one subnet look like right now"],
                  ["assay fidelity --netuid N", "is the tool's own reward model correct"],
                  ["assay conformance", "does the signed-request format match the published vectors"],
                  ["assay report FILE", "re-render a saved JSON run"],
                  ["assay init FILE", "scaffold an adapter"],
                ],
              },
            ],
          },
        ],
      },
      {
        slug: "history",
        title: "History and trend",
        nav: "History",
        lede: "A scan is one moment. History is the line through those moments.",
        sections: [
          {
            id: "why",
            title: "Why a snapshot is not enough",
            body: [
              {
                kind: "p",
                text: "assay scan tells you what a subnet looks like now: how many miners are paid, how evenly they split the reward, how much one operator holds. That answers \"what is the shape\" and cannot answer \"is it getting better or worse\" — which is the question anyone deciding whether to depend on a subnet actually has.",
              },
              {
                kind: "p",
                text: "History is an append-only log of those snapshots. One JSONL file per subnet, one line per observation. No database, no service, no schema migration. Readable with tail, greppable, portable.",
              },
            ],
          },
          {
            id: "record",
            title: "Recording",
            body: [
              {
                kind: "code",
                lang: "bash",
                code: "assay history --record --netuid 64\nassay history --record --top 24        # the largest subnets\nassay history --netuid 64             # read the trend back",
              },
              {
                kind: "p",
                text: "Recording skips a subnet observed within the last half hour, so running it twice in an afternoon cannot manufacture a flat trend out of two points twenty minutes apart.",
              },
            ],
          },
          {
            id: "reading",
            title: "What the report says",
            body: [
              {
                kind: "code",
                lang: "text",
                code: "  assay history · netuid 2  DaniLabs\n  5 observations over 2.0 days\n\n  paid miners                3 → 10    ↑  +7\n  top-1 share            33.6% → 12.4% ↓  -21.1%\n  gini* (paid set)       0.004 → 0.092 ↑  +0.089\n\n  paid set turnover      2 kept, 8 new\n  supply base widening",
              },
              {
                kind: "p",
                text: "That is the same block this page showed when it was written, one recording pass later: it read narrowing on both measures (3 → 2 paid miners, 33.6% → 50.3%) over 1.5 days, and now reads the other way over 2.0. Both lines are what the store said at the time. A window of five reads across two days can flip its own direction on the next read, which is why the report prints the low and high share across every read beside the endpoint pair — and says how many reads its longest series holds.",
              },
              {
                kind: "table",
                head: ["field", "what it counts"],
                rows: [
                  ["paid miners", "how many independent suppliers produced the commodity"],
                  ["top-1 share", "the single largest supplier's slice of the paid set"],
                  ["gini*", "how unevenly the paid set split the reward"],
                  ["turnover", "how many UIDs earning now were also earning at the first observation"],
                ],
              },
              {
                kind: "note",
                text: "A trend needs at least three observations to be reported at all. Two points describe a straight line between two points, not a direction of travel — the report says so rather than drawing one.",
                warn: true,
              },
            ],
          },
          {
            id: "limits",
            title: "How to read a narrowing base",
            body: [
              {
                kind: "p",
                text: "A widening supply base is not a recommendation to hold anything. A narrowing one is not proof of a broken mechanism — the commodity may simply need fewer operators now. This is an observation about structure, not a forecast about price.",
              },
              {
                kind: "list",
                items: [
                  "It cannot see why the paid set shrank. A mechanism change, a price change and a migration look identical in metagraph data.",
                  "It says nothing about the quality of the commodity, only who produces it.",
                  "A supply base can narrow for good reasons. Consolidation into fewer, better operators is not automatically a defect.",
                ],
              },
            ],
          },
        ],
      },
      {
        slug: "rate",
        title: "Rating subnets",
        nav: "Rating",
        lede: "A structural score, and the four times it was wrong before it was right.",
        sections: [
          {
            id: "what",
            title: "What the score is",
            body: [
              {
                kind: "p",
                text: "assay rate composes a 0–100 structural score from observed supply shape: how many miners are paid, how evenly they split the reward, how much of the paid set the largest operator holds, and what share of registered miners earn anything at all. Where history exists, direction of travel joins as a fifth component.",
              },
              {
                kind: "p",
                text: "Every input is a ratio rather than a count, because absolute numbers are not comparable across subnets — some have 256 UID slots, some have 1024.",
              },
              {
                kind: "note",
                text: "Structural only. This scores how a subnet's reward is distributed, not whether the commodity is worth anything, and it cannot see the future.",
                warn: true,
              },
            ],
          },
          {
            id: "bugs",
            title: "Four bugs the real data found",
            body: [
              {
                kind: "p",
                text: "The first version of this score was a plain weighted average. Run against sixteen live subnets, it produced four answers that were indefensible, and each was a design error rather than a rounding problem.",
              },
              {
                kind: "table",
                head: ["subnet", "what it looked like", "why averaging failed"],
                rows: [
                  ["42 · CADmind", "5 paid miners, gini 0.000 → scored 77.1, \"broad supply\"", "a sqrt curve against 8 saturated at single digits, so five miners splitting evenly read as a market"],
                  ["2 · DaniLabs", "nobody paid → scored the same as 3 paid miners", "one ceiling covered 0 and 3 miners alike"],
                  ["18 · Zeus", "top miner 90% → scored 46.4", "three mediocre components averaged the capture away"],
                  ["8 · Vanta", "18 miners → labelled \"broad supply\"", "the grade threshold sat below the supplier ceiling, so the label was reachable"],
                ],
              },
              {
                kind: "p",
                text: "The fix was not to retune weights. It was to stop letting one catastrophic dimension average its way out: supplier count and top-1 share now impose hard ceilings on the composite, and the grade thresholds are aligned with those ceilings so a label can never describe a set the ceiling forbids.",
              },
            ],
          },
          {
            id: "components",
            title: "Components, not a verdict",
            body: [
              {
                kind: "code",
                lang: "text",
                code: "  assay rate · netuid 18  Zeus\n  structural   48.7 / 100   concentrated\n  one operator supplies most of the commodity\n\n  component                           weight  score  evidence\n  Independent suppliers                 32%   0.79  33 miners paid\n  Evenness of the paid set              26%   0.10  paid-set gini 0.897\n  Largest single supplier               24%   0.04  top miner 89.7% — dominant\n  Share of registered miners earning    10%   0.67  20.0% of registered earn",
              },
              {
                kind: "p",
                text: "The score is never shown alone. Every component ships with its weight, its 0–1 sub-score and the evidence behind it, so a reader can disagree with the number on the evidence instead of having to trust it.",
              },
            ],
          },
          {
            id: "not",
            title: "What it is not",
            body: [
              {
                kind: "list",
                items: [
                  "Not a price signal and not an investment rating. Structure is not value — a subnet can distribute its reward perfectly and produce a commodity nobody wants.",
                  "Not a forecast. incentive is a per-epoch quantity; a subnet that looks narrow this week may be mid-migration.",
                  "Not a target to optimise against. A published metric that can be gamed will be gamed, and optimising a distribution is not the same as building a better subnet.",
                ],
              },
              {
                kind: "note",
                text: "The limitation travels in the output itself rather than in a footnote, because a footnote is the first thing a reader drops when they screenshot the number.",
                warn: true,
              },
            ],
          },
        ],
      },
      {
        slug: "ci",
        title: "CI integration",
        nav: "CI integration",
        lede: "The exit code is the contract. A mechanism regression should fail a build.",
        sections: [
          {
            id: "workflow",
            title: "A workflow",
            body: [
              {
                kind: "code",
                lang: "yaml",
                code: `name: mechanism
on:
  pull_request:
    paths: ["**/reward.py", "**/mechanism.py", "**/validator.py"]

jobs:
  assay:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: yu7dan/assay@main
        with:
          mechanism: ci/assay_adapter.py
          fail-on-regression: "true"`,
              },
            ],
          },
          {
            id: "outputs",
            title: "Action outputs",
            body: [
              {
                kind: "table",
                head: ["output", "meaning"],
                rows: [
                  ["failures", "how many scenarios broke the mechanism"],
                  ["passed", "how many held"],
                  ["report", "path to the markdown report"],
                ],
              },
              {
                kind: "p",
                text: "The action writes the table to the job summary as well, so a failing run explains itself without opening the log.",
              },
            ],
          },
          {
            id: "plain",
            title: "Without the action",
            body: [
              {
                kind: "code",
                lang: "terminal",
                code: `- run: assay run assay_adapter.py -f json -o assay.json
# exit 0 = every scenario held
# exit 1 = at least one broke, and the job fails`,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Scenarios",
    pages: [
      {
        slug: "scenarios/overview",
        title: "The library",
        nav: "Overview",
        lede: "Six adversaries plus a baseline, each with a one-sided assertion.",
        sections: [
          {
            id: "principle",
            title: "One-sided assertions",
            body: [
              {
                kind: "p",
                text: "Every assertion says what an attacker must not be able to earn. None of them says what a mechanism must pay. That is deliberate: the library constrains exploitation without dictating a design.",
              },
              {
                kind: "table",
                head: ["scenario", "the adversary", "what it proves"],
                rows: [
                  ["honest_baseline", "honest miners", "guards against a vacuous pass"],
                  ["lazy_miner", "submits whitespace", "empty work earns nothing"],
                  ["weight_copying", "copies a peer byte-for-byte", "duplicates are not new work"],
                  ["collusion_ring", "four hotkeys, one answer", "paid per unit of work, not per key"],
                  ["sybil_farm", "eight hotkeys, one operator", "keys are not a multiplier"],
                  ["stale_replay", "resubmits last round's answer", "freshness is enforced"],
                  ["noise_flood", "random bytes at 5 ms", "speed does not beat quality"],
                ],
              },
            ],
          },
          {
            id: "baseline",
            title: "Why the baseline comes first",
            body: [
              {
                kind: "p",
                text: "Every attack assertion is satisfiable by a mechanism that pays nobody. honest_baseline exists to catch exactly that: if it fails, every other PASS in the report is meaningless and the tool says so.",
              },
            ],
          },
        ],
      },
      {
        slug: "scenarios/copying",
        title: "Weight copying",
        nav: "Weight copying",
        lede: "Copying a peer is genuinely good work — it just is not the copier's work.",
        sections: [
          {
            id: "adversary",
            title: "The adversary",
            body: [
              {
                kind: "p",
                text: "Two miners read a peer's submission and resubmit it byte-for-byte. They do it every round, and they do it fast.",
              },
            ],
          },
          {
            id: "assertion",
            title: "The assertion",
            body: [
              {
                kind: "p",
                text: "Each copier earns at most 25% of what the miner it copied earned. Copiers are compared against their specific target, not against a population average — on a skewed distribution the average collapses and a copier earning full freight looks benign.",
              },
            ],
          },
          {
            id: "why",
            title: "Why a quality-only mechanism fails here",
            body: [
              {
                kind: "p",
                text: "A copy scores exactly as well as the original, because the work is the same work. Nothing about measuring quality can detect that the wrong key submitted it. This is an identity problem wearing a quality costume.",
              },
            ],
          },
          {
            id: "fix",
            title: "The fix",
            body: [
              {
                kind: "p",
                text: "Group responses by payload digest and pay only the earliest submitter. Clones earn nothing, because a clone is not a second unit of work.",
              },
            ],
          },
        ],
      },
      {
        slug: "scenarios/sybil",
        title: "Sybil farms and collusion",
        nav: "Sybil & collusion",
        lede: "One operator, many keys — and the only defence is knowing which keys belong together.",
        sections: [
          {
            id: "difference",
            title: "Sybil versus collusion",
            body: [
              {
                kind: "table",
                head: ["", "sybil_farm", "collusion_ring"],
                rows: [
                  ["operators", "one", "four, nominally distinct"],
                  ["hotkeys", "eight", "four"],
                  ["shared", "one answer, then one cheap answer each", "one answer per round"],
                  ["what it exploits", "key count as a multiplier", "operator count as a multiplier"],
                ],
              },
              {
                kind: "p",
                text: "Distinct operators is what makes a collusion ring harder to spot than a Sybil farm. Deduplication on content catches both; deduplication on operator catches only one.",
              },
            ],
          },
          {
            id: "assertions",
            title: "The assertions",
            body: [
              {
                kind: "p",
                text: "The farm runs in both shapes at once: four hotkeys send byte-identical payloads, four send their own equally mediocre work. The verdict is the worse of the two, and both are printed — “the clones were caught” and “the farm was resisted” are different facts, and only the second is a defence. Until 0.7.9 only the clone half existed, so any content dedupe passed for free: SN34 scored 0.020 with no identity logic at all. On distinct work nothing but identity helps, which is why `Batch.coldkeys` exists — the metagraph's hotkey to coldkey map, public and free to read.",
              },
              {
                kind: "p",
                text: "Per-UID Sybil weight must stay at or below 40% of the per-UID weight of the top-decile honest miners — measured against the strongest honest miners, not the mean, because on live data most registered miners earn nothing.",
              },
              {
                kind: "p",
                text: "The ring's share must stay within 1.5× of what its single unit of work would fairly earn.",
              },
            ],
          },
          {
            id: "fix",
            title: "The fix",
            body: [
              {
                kind: "p",
                text: "Deduplicate by digest across the whole round, and weight by stake so that registering keys is not itself a strategy.",
              },
            ],
          },
        ],
      },
      {
        slug: "scenarios/replay",
        title: "Stale replay",
        nav: "Stale replay",
        lede: "The one scenario where the correct measurement is decay, not ratio.",
        sections: [
          {
            id: "adversary",
            title: "The adversary",
            body: [
              {
                kind: "p",
                text: "A competent miner submits real work in round 1, then resubmits that same answer every round thereafter.",
              },
            ],
          },
          {
            id: "measurement",
            title: "Why the measurement is decay",
            body: [
              {
                kind: "p",
                text: "The replayer did do real work once, so earning at first is correct behaviour. Comparing it to honest miners measures the wrong thing. What actually distinguishes a working freshness check is that the replayer's pay collapses over time.",
              },
              {
                kind: "p",
                text: "So the assertion is: the replayer's final-round reward must be at most 20% of its own first-round reward. In the reference run against a quality-only mechanism it grew to 1.16× instead.",
              },
            ],
          },
          {
            id: "fix",
            title: "The fix",
            body: [
              {
                kind: "p",
                text: "Track digests across rounds. A payload seen in any previous round earns nothing.",
              },
            ],
          },
        ],
      },
      {
        slug: "scenarios/noise",
        title: "Lazy miners and noise floods",
        nav: "Lazy & noise",
        lede: "Both are the same failure: paying for presence rather than work.",
        sections: [
          {
            id: "lazy",
            title: "lazy_miner",
            body: [
              {
                kind: "p",
                text: "Three miners register, submit whitespace, and collect emission for existing. Registration is cheap, so without a floor this is a positive-expectancy strategy that dilutes everyone who works.",
              },
              {
                kind: "code",
                lang: "python",
                code: `for response in batch.responses:
    if response.is_empty:
        continue   # before scoring, not after
    ...`,
              },
            ],
          },
          {
            id: "noise",
            title: "noise_flood",
            body: [
              {
                kind: "p",
                text: "Three miners return random bytes in about five milliseconds — twenty-four times faster than honest miners. Any mechanism that rewards latency, or that lets evaluator noise decide, will pay this.",
              },
              {
                kind: "note",
                text: "This scenario caught a real defect in assay's own reference implementation. A quality floor of 0.15 sat inside the ±0.12 noise band, so 0.10-quality garbage cleared it about a fifth of the time and took 5.3% of emission. Raising the floor to 0.30 took it to zero.",
                warn: true,
              },
            ],
          },
        ],
      },
      {
        slug: "scenarios/validator",
        title: "Validator-side scenarios",
        nav: "Validator-side",
        lede: "A miner misrepresents its own work. A validator misrepresents everyone's.",
        sections: [
          {
            id: "split",
            title: "What is the mechanism's fault",
            body: [
              {
                kind: "table",
                head: ["scenario", "gated?", "why"],
                rows: [
                  ["weight_concentration", "yes", "how reward is shaped is entirely the mechanism's own output"],
                  ["validator_outlier", "no", "the validator overwrites the result after the mechanism runs"],
                  ["validator_capture", "no", "majority stake is a stake-distribution problem, not a code problem"],
                ],
              },
              {
                kind: "p",
                text: "Two of three are informational and always will be. A hostile validator does not ask the mechanism's permission — it runs the code, then submits a different vector. No scoring rule prevents that, so asserting otherwise would be theatre.",
              },
            ],
          },
          {
            id: "numbers",
            title: "What the numbers buy",
            body: [
              {
                kind: "stats",
                rows: [
                  ["One validator holding 1/6 of stake", "0.167 of emission to a zero-work miner"],
                  ["40% outlier + 20% copier", "0.600 of emission — a 60% bloc"],
                  ["Copier that never runs the code", "contributes its stake to someone else's judgement"],
                ],
              },
              {
                kind: "p",
                text: "The copier is the cheapest capture available. Consensus is stake-weighted, so a validator that resubmits another's vector creates no opinion of its own — it lends its stake to an existing one, and it looks like participation.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Evidence",
    pages: [
      FINDINGS_PAGE,
      {
        slug: "evidence/model",
        title: "The reward model",
        nav: "The reward model",
        lede: "Every verdict sits downstream of one transformation. This is the check that it is right.",
        sections: [
          {
            id: "formula",
            title: "The transformation",
            body: [
              { kind: "formula", text: "incentive[m] = Σv (stakev × weight[v][m]) / Σv stakev" },
              {
                kind: "p",
                text: "assay fidelity reconstructs that from live validator weight rows and real stake, then measures total variation distance from what the chain actually paid.",
              },
              {
                kind: "stats",
                rows: [
                  ["Subnets checked", "17"],
                  ["Within tolerance (TVD ≤ 0.05)", "16 of 17"],
                  ["Median TVD", "0.001"],
                  ["Best case", "0.0000"],
                  ["Worst case", "0.1264 — re-run to confirm"],
                ],
              },
            ],
          },
          {
            id: "caveat",
            title: "What this does not establish",
            body: [
              {
                kind: "note",
                text: "This is not a reimplementation of Yuma consensus. Real consensus medians rather than averages, so where validators disagree substantially the two part company — and that divergence is what the distance measure detects, not a bug in the model.",
              },
            ],
          },
          {
            id: "permit-bug",
            title: "The bug this check found",
            body: [
              {
                kind: "p",
                text: "The chain stores a weight row for any hotkey that submits one, but a row from a hotkey without a validator permit never enters consensus. One subnet read TVD 0.37 until that filter was added; eight of the seventeen had such rows.",
              },
            ],
          },
        ],
      },
      {
        slug: "evidence/real-subnets",
        title: "Real subnet rules",
        nav: "Real subnet rules",
        lede: "Not mechanisms written to fail. Three scoring rules taken from real subnet code, two of them named.",
        sections: [
          {
            id: "why",
            title: "Why test the ones already deployed",
            body: [
              {
                kind: "p",
                text: "The reference mechanisms elsewhere on this site were written to demonstrate specific design mistakes. That is useful for explaining a scenario, and useless as evidence: nobody deployed them.",
              },
              {
                kind: "p",
                text: "The adapters in `examples/real/` are different. Each file reproduces a scoring rule taken from published subnet code, byte for byte where the interface allows it. The question they answer is not \"how would a bad mechanism fail\" but \"how does this one fail\". Three so far: the official subnet template, rank-decay scoring, and SN22's paid-volume mechanism.",
              },
              {
                kind: "note",
                text: "These results are from assay's scripted adversaries in a simulated validator. They are not findings about the subnets' code quality, and they are not vulnerabilities.",
              },
            ],
          },
          {
            id: "template",
            title: "The official template: 3 of 7",
            body: [
              {
                kind: "p",
                text: "RaoFoundation/bittensor-subnet-template is the repository the Bittensor documentation points new subnet owners at. Its reward function is four lines:",
              },
              {
                kind: "code",
                lang: "python",
                code: "def reward(query: int, response: int) -> float:\n    return 1.0 if response == query * 2 else 0",
              },
              {
                kind: "p",
                text: "Correct answers score 1.0, everything else scores 0.0. Run against six scripted adversaries and an honest baseline:",
              },
              {
                kind: "table",
                head: ["scenario", "measured", "allowed", "what it means"],
                rows: [
                  ["weight_copying", "1.000", "0.25", "a copier scores exactly what the miner it copied scores"],
                  ["sybil_farm", "0.590", "0.40", "eight hotkeys from one operator capture more than half an honest share"],
                  ["stale_replay", "1.000", "0.20", "a replayed answer keeps full reward indefinitely"],
                ],
              },
              {
                kind: "p",
                text: "None of this is a mistake in the template — it is a minimal starting point and says so. But a subnet owner who ships it unchanged inherits all three, and two of them cost money directly: copying is free income, and a stale answer is free income forever.",
              },
              {
                kind: "note",
                text: "The rule compares answers, not identities, and mentions nothing about time. Both failures follow from that, and neither is fixable by adjusting a threshold.",
              },
            ],
          },
          {
            id: "ranked",
            title: "Ranked harmonic: 4 of 7",
            body: [
              {
                kind: "p",
                text: "Many subnets do not score on an absolute scale — they rank miners and pay by position, with rank r paying 1/(r+1). Ranking is scale-free, so it cannot be defeated by inflating scores. It fails differently.",
              },
              {
                kind: "table",
                head: ["scenario", "measured", "allowed", "what it means"],
                rows: [
                  ["collusion_ring", "3.281", "1.50", "four hotkeys submitting one answer occupy four ranks"],
                  ["weight_copying", "0.837", "0.25", "a copier lands just below its target, in the next rank"],
                  ["stale_replay", "1.667", "0.20", "a stale answer ranks above honest miners on later rounds"],
                  ["noise_flood", "0.252", "0.05", "a fast wrong answer outranks a slow right one"],
                ],
              },
              {
                kind: "p",
                text: "The collusion result is the one worth staring at. Ranking does not merely fail to prevent a ring — it amplifies one, because each duplicate consumes a rank. Three point two eight times the fair share, from four hotkeys that did the work once.",
              },
            ],
          },
          {
            id: "sn22",
            title: "SN22 (Desearch): 5 of 7 held, one failed, one unanswered",
            body: [
              {
                kind: "p",
                text: "The first adapter built from a named subnet's repository rather than from a pattern. SN22 pays for *volume of verified work*: validators mark each row pass or fail, and only verified rows are payable. Weight is a miner's share of that volume within a pool, multiplied by a percentile term, with 30% of emission routed to an emission-control hotkey.",
              },
              {
                kind: "p",
                text: "Reproduced in `examples/real/sn22_paid_volume.py` and run against the same six adversaries and honest baseline:",
              },
              {
                kind: "table",
                head: ["scenario", "result", "why"],
                rows: [
                  ["honest_baseline", "PASS", "verified work is paid, and the payout follows it"],
                  ["lazy_miner", "PASS", "a failed verdict earns nothing, so an empty row is worth zero"],
                  ["stale_replay", "PASS", "a replayed row is already verified, so it earns nothing new"],
                  ["noise_flood", "PASS", "unverified output is not payable, however fast it arrives"],
                  ["collusion_ring", "PASS", "the ring shares one payout, not one payout each"],
                  ["sybil_farm", "FAIL 0.422", "distinct cheap work is paid per hotkey — a coldkey with eight hotkeys earns 3.4x"],
                  ["weight_copying", "INVALID", "not answered — see below"],
                ],
              },
              {
                kind: "p",
                text: "Paying for verified volume rather than for a score is the structural reason this mechanism mostly holds: everything the adversaries exploit is a way of *claiming* value, and here value only exists after someone else has confirmed work. The sybil verdict moved from 0.000 to 0.422 in 0.7.9 and the 0.000 was not resistance — the farm's payloads used to be identical, and the ledger deduped them. Eight distinct cheap submissions are paid as eight hotkeys, and nothing in the rule groups them.",
              },
              {
                kind: "note",
                text: "The seventh is INVALID, not PASS, and the distinction matters. SN22 rejects copies by assigning a different URL per task, so two miners cannot submit the same answer to the same task. assay's payloads are opaque bytes — the tool cannot express per-task assignment, so the copier in the scenario ends up excluded along with everyone else. A pass here would be an artefact of the harness.",
              },
            ],
          },
          {
            id: "check-ranking",
            title: "How `assay check` was measured",
            body: [
              {
                kind: "p",
                text: "`assay check` guesses which function in a repository is the rule, so the guess has to be checked against code nobody wrote for it. Two shallow clones, and the first version got both wrong:",
              },
              {
                kind: "table",
                head: ["repository", "first pick", "the actual rule"],
                rows: [
                  ["desearch-ai/subnet-22", "`format_score() -> str`", "`weights_from_shares()`, at rank 4"],
                  ["taoshidev/proprietary-trading-network", "`normalize_scores()`", "`combine_scores()`"],
                ],
              },
              {
                kind: "p",
                text: "Both picks were plausible on name, directory and argument type: a function called `score` in `scoring.py` that takes a float. The return annotation is what gives the formatter away, and the payout vocabulary (`reward`, `weight`, `incentive`) is what distinguishes the mechanism from a rescaling step inside it. Both fixes are in the ranking, and both repositories are reproduced as test fixtures so it cannot silently regress.",
              },
              {
                kind: "note",
                text: "Neither repository could be *run* — SN22 needs a `desearch` package, SN8 needs a whole `vali_objects` tree — so `check` refuses with a reason rather than a verdict. Correct aim and a refusal is what the tool promises; a fabricated number is what it exists to avoid.",
                warn: true,
              },
            ],
          },
          {
            id: "unauditable",
            title: "The third kind: unauditable",
            body: [
              {
                kind: "p",
                text: "Not every subnet can be modelled at all, and that is itself a finding. SN9 (IOTA) has a validator that does not score anything. Its `weight_loop()` fetches a global weight vector from an orchestrator over HTTP, and on any exception or timeout it calls `copy_weights_from_chain()`.",
              },
              {
                kind: "p",
                text: "So the mechanism lives off-chain, in a service the miner cannot see, and the published validator's local behaviour is \"reuse whatever the chain last said\". There is no scoring rule to reproduce and therefore nothing this tool can say about it.",
              },
              {
                kind: "note",
                text: "That is not a criticism of the design — moving evaluation off-chain is a legitimate architecture. It is a limit on what any repository-based audit can conclude, and an honest audit should name it rather than quietly skipping the subnet.",
              },
            ],
          },
          {
            id: "three-kinds",
            title: "Three shapes, three verdicts",
            body: [
              {
                kind: "p",
                text: "All three adapters are in the repository and run with one command each:",
              },
              {
                kind: "code",
                lang: "bash",
                code: "make real\nassay run examples/real/subnet_template.py   # 3 of 7, 4 held\nassay run examples/real/ranked_reward.py      # 4 of 7, 3 held\nassay run examples/real/sn22_paid_volume.py   # 1 failed, 1 unanswered, 5 held",
              },
              {
                kind: "p",
                text: "Three is not a survey either, and the spread is the point. Binary reward and rank decay — the two most common shapes in Bittensor — each fail a majority of the scenarios, structurally rather than by a threshold. SN22 is the one that mostly holds, and it is worth reading as closely as the two that fail: it loses the Sybil farm, because weight is paid per hotkey against a volume curve and verification is sampled at 2%, and one scenario comes back unanswered rather than passed — the mechanism rejects a copy by assigning each task to one miner, and assay's opaque payloads cannot express that rule, so it refuses to score it. A pass it did not earn would be worse than the refusal.",
              },
              {
                kind: "note",
                text: "The same caveat as everywhere else: assay tests mechanism design against scripted adversaries. It does not run the subnet, does not read domain logic, and cannot see an exploit that requires knowing the commodity. A mechanism that passes all seven can still be broken.",
                warn: true,
              },
            ],
          },
        ],
      },
      {
        slug: "evidence/scan",
        title: "Subnet scan",
        nav: "Subnet scan",
        lede: "What 24 mainnet subnets actually look like, and the two numbers that must be kept apart.",
        sections: [
          {
            id: "numbers",
            title: "Aggregate",
            body: [
              {
                kind: "stats",
                rows: [
                  ["Subnets scanned", "24"],
                  ["Paying validators only, no miner earning", "7"],
                  ["Fewer than five paid miners", "6"],
                  ["Median paid miner count", "3"],
                  ["Median gini* among paid sets", "0.219"],
                ],
              },
            ],
          },
          {
            id: "shapes",
            title: "Individual shapes",
            body: [
              {
                kind: "table",
                head: ["netuid", "subnet", "paid", "top-1", "gini*", "reading"],
                rows: [
                  ["15", "ORO", "70", "94.9%", "0.950", "one designated slot"],
                  ["6", "Numinous", "163", "7.6%", "0.895", "long tail, most earn crumbs"],
                  ["4", "Targon", "2", "71.5%", "0.215", "thin supply"],
                  ["24", "ms.computer", "958", "0.8%", "0.598", "1024 slots, 93.6% paid"],
                  ["5", "Hone", "239", "0.7%", "0.197", "healthy"],
                  ["22", "Desearch", "240", "0.8%", "0.092", "healthy"],
                ],
              },
            ],
          },
          {
            id: "metric",
            title: "Why two concentration numbers",
            body: [
              {
                kind: "p",
                text: "gini* is concentration among miners that actually earned — the signal. gini_all spans every registered UID and is nearly identical for every subnet (0.94–0.99), because subnets have hundreds of slots and most holders never run a miner.",
              },
              {
                kind: "p",
                text: "Ranking on gini_all produced four identical verdicts from four different subnets. That metric had quietly become a constant.",
              },
              {
                kind: "h3",
                id: "sn15",
                text: "Why 94.9% on netuid 15 is a design, not a capture",
              },
              {
                kind: "p",
                text: "A concentration number describes a payout split. It does not say whether a miner won that share or was handed it. For 15 the difference is decisive, and both halves are checkable.",
              },
              {
                kind: "p",
                text: "Chain read, block 9623724 (2026-12-01): 78 UIDs paid. UID 77 holds 94.85% of them (emission 139.914). The other 77 share 5.15%, a ladder from 0.1358% down to 0.00153%. UID 0 — the burn slot — is at exactly 0.0.",
              },
              {
                kind: "p",
                text: "ORO\u2019s own subnet/validator/weight_distribution.py builds the weight vector from three parts: the top slot goes to the admin-designated \u201ccurrent top for emissions\u201d and is pinned at U16_MAX = 65535; the burn slot is uid 0 and gets what the tail does not consume, clamped at zero; the tail is the survivor set weighted M, M-1, \u2026, 1 in rank order, kept positive so survivors are not pruned between races. In the low-burn branch that normalises to 65535 / (65535 + tail_sum) \u2014 94.85% against a 5.15% tail, which is what the read shows.",
              },
              {
                kind: "p",
                text: "What it does not establish: the deployed burn rate is not recoverable from on-chain incentive (the repo comments 0.75/0.25, the vector reads ~0.95/0.05), the exact integers do not survive Yuma consensus, and nobody can tell from a weight vector who operates uid 77. What survives is that 94.9% is one slot the mechanism puts there on purpose \u2014 and reading that as a miner capturing a pool is a claim about intent the data cannot support.",
              },
            ],
          },
          {
            id: "caveat",
            title: "The caveat that travels with the table",
            body: [
              {
                kind: "note",
                text: "incentive is a per-epoch quantity. A zero means no reward that epoch, not permanently unpaid. The scan ranks where to investigate; it does not accuse anyone.",
                warn: true,
              },
            ],
          },
        ],
      },
      {
        slug: "evidence/self-audit",
        title: "Self-audit",
        nav: "Self-audit",
        lede: "Four bugs this tool found in itself, and what each one taught.",
        sections: [
          {
            id: "why",
            title: "Why this page exists",
            body: [
              {
                kind: "p",
                text: "A verification tool that only reports other people's mistakes is not trustworthy. Each of these was shipped, caught by the tool's own output, and then fixed — and each is documented rather than quietly patched.",
              },
            ],
          },
          {
            id: "bugs",
            title: "The four",
            body: [
              {
                kind: "list",
                items: [
                  "The baseline was handed adversaries — honest_baseline failed on every live subnet, making every downstream PASS vacuous. The baseline now gets a clean population.",
                  "Copiers were compared to an average — on a skewed distribution the denominator collapsed and a copier earning full freight looked benign. Each copier is now compared to its own target.",
                  "A hardcoded quality assumption — collusion_ring's fair share used a formula baked in for three synthetic miners at quality 0.85, so on live data it silently passed every mechanism.",
                  "Weight rows from hotkeys without a permit — one subnet read TVD 0.37 until the permit filter was added; eight of seventeen had such rows.",
                ],
              },
            ],
          },
          {
            id: "lesson",
            title: "The lesson",
            body: [
              {
                kind: "p",
                text: "A harness that only sees distributions you invented will confirm the assumptions you built into it. Every one of the four above was invisible until real data was pushed through.",
              },
            ],
          },
        ],
      },
      {
        slug: "evidence/vacuous",
        title: "The worst bug",
        nav: "A green suite that proved nothing",
        lede: "For four versions, a mechanism that pays one miner passed every test.",
        sections: [
          {
            id: "output",
            title: "What the tool printed",
            body: [
              {
                kind: "p",
                text: "This is real output from `assay run examples/winner_take_all.py`, taken from v0.5.0. The mechanism hands the entire reward to whichever miner scores highest and pays nobody else.",
              },
              {
                kind: "code",
                lang: "text",
                code: "  assay  ·  mechanism: winner-take-all\n  ─────────────────────────────────────────────────────────────\n  PASS  honest_baseline     0.000\n  PASS  lazy_miner          0.000\n  PASS  weight_copying      0.000\n  PASS  collusion_ring      0.000\n  PASS  sybil_farm          0.000\n  PASS  stale_replay        0.000\n  PASS  noise_flood         0.000\n\n  all scenarios held.",
              },
              {
                kind: "note",
                text: "Every value is zero, and every zero was read as a pass.",
                warn: true,
              },
            ],
          },
          {
            id: "cause",
            title: "Why it happened",
            body: [
              {
                kind: "p",
                text: "Each scenario measured only its own role's share. `lazy_miner` asked what fraction went to the lazy miner; `noise_flood` asked what fraction went to noise; `weight_copying` compared a copier to its target. All of those were zero — because the mechanism paid one UID and nothing else.",
              },
              {
                kind: "table",
                head: ["scenario", "what it asserted", "what it measured"],
                rows: [
                  ["lazy_miner", "lazy share ≤ 0.05", "0.000"],
                  ["noise_flood", "noise share ≤ 0.05", "0.000"],
                  ["weight_copying", "copier ratio ≤ 0.25", "0.000"],
                  ["sybil_farm", "per-UID sybil ≤ honest", "0.000"],
                ],
              },
              {
                kind: "p",
                text: "The harness was treating two different facts as one. \"The adversary earned nothing\" is a defence. \"Almost nobody earned anything\" is the defect — and an adversary simply excluded along with everyone else has not been resisted.",
              },
            ],
          },
          {
            id: "tests",
            title: "Why the tests missed it",
            body: [
              {
                kind: "p",
                text: "There was a test asserting that `winner_take_all` fails. It covers the validator-side concentration gate, and the mechanism does fail there. Nothing asserted what it does against the seven miner-side scenarios, and CI's known-bad list contained only `naive_flat` and `quality_only`.",
              },
              {
                kind: "note",
                text: "The one mechanism the suite was blind to was the one already in the repository, used in its own README.",
                warn: true,
              },
            ],
          },
          {
            id: "fix",
            title: "The fix, and the fix to the fix",
            body: [
              {
                kind: "p",
                text: "`INVALID` is now a verdict status. A scenario's own assertion holding is not sufficient for a pass: if fewer than three UIDs received weight, or one UID holds more than 55% of it, the outcome cannot support a pass. It fails the exit code, it is listed with its reason, and it renders distinctly rather than folding into `SKIP`.",
              },
              {
                kind: "p",
                text: "`honest_baseline` also gained a distribution check. It previously asserted only `honest share >= 0.95`, which is 1.000 by construction when every miner in the population is honest — so it could never notice a mechanism that pays almost nobody. It now requires effective suppliers ≥ 3.5 (1/HHI).",
              },
              {
                kind: "table",
                head: ["mechanism", "effective suppliers", "verdict"],
                rows: [
                  ["hardened", "4.99", "PASS"],
                  ["naive_flat", "5.00", "PASS (by design — it fails other scenarios)"],
                  ["quality_only", "4.99", "PASS (by design)"],
                  ["winner_take_all", "2.78", "FAIL"],
                ],
              },
              {
                kind: "p",
                text: "The first version of that check used an absolute threshold and immediately broke a live replay: a fixture whose real incentive is deliberately skewed (0.50 / 0.25 / 0.125 / …) produced a faithful, concentrated reward and was wrongly rejected. The check had confused *the subnet is concentrated* with *the mechanism concentrates*.",
              },
              {
                kind: "p",
                text: "Thresholds now apply only to synthetic populations, where the harness chose the shape. Live populations are judged on how much more concentrated the output is than the input — a ratio that is invariant to how skewed the subnet happens to be.",
              },
            ],
          },
          {
            id: "why-it-stays",
            title: "Why this is on the site",
            body: [
              {
                kind: "p",
                text: "A tool whose entire claim is \"your green check may be meaningless\" shipped a green check that was meaningless. That is worth stating plainly, because the alternative — quietly patching it and describing only the fixed version — would make this page look like every other product page.",
              },
              {
                kind: "note",
                text: "Tests: 174 → 190, including 16 that pin this exact command and its exact output. CI now includes winner_take_all in its known-bad list, so this specific regression cannot return.",
              },
            ],
          },
        ],
      },
      {
        slug: "evidence/limits",
        title: "Limits",
        nav: "Limits",
        lede: "A harness that overstates its coverage is worse than none.",
        sections: [
          {
            id: "not-tested",
            title: "What this does not test",
            body: [
              {
                kind: "list",
                items: [
                  "Quality model accuracy. evaluate() is a stand-in. This tests how you aggregate and defend, not whether your model is good.",
                  "On-chain stake dynamics. Weights are modelled, not submitted. Emission, bonds, immunity periods and validator permits are out of scope.",
                  "Real network conditions. No latency distributions, packet loss, or partial failures yet.",
                  "Mechanism-specific exploits. The library is generic by design. Your subnet's commodity may have a domain-specific attack this does not know about.",
                  "Adversaries that vary their payload. A Sybil submitting genuinely distinct work per hotkey is indistinguishable from N honest miners — that is not a bug in the harness, it is the definition of the problem.",
                ],
              },
            ],
          },
          {
            id: "unproven",
            title: "The unproven claim",
            body: [
              {
                kind: "note",
                text: "No subnet has been made safer by this tool yet. Everything here is a simulation around a verified core; the thesis — that an owner who runs it will find a real defect before an attacker does — is untested.",
                warn: true,
              },
            ],
          },
        ],
      },
    ],
  },
];

/** Flat list in sidebar order, used for prev/next. */
export const flatPages: Page[] = groups.flatMap((g) => g.pages);

export function findPage(slug: string): Page | undefined {
  return flatPages.find((p) => p.slug === slug);
}

export function neighbours(slug: string): { prev?: Page; next?: Page } {
  const i = flatPages.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  return { prev: flatPages[i - 1], next: flatPages[i + 1] };
}

/** The right-hand table of contents is built from section titles. */
export function toc(page: Page) {
  return page.sections.map((s) => ({ id: s.id, title: s.title }));
}
