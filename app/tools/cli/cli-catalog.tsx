"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, ChevronDown, Copy, Search, Terminal, X } from "lucide-react";
import { ShikiCode } from "@/components/shiki-code";

type Category = "all" | "mechanism" | "chain" | "history" | "verify";

type CliCommand = {
  name: string;
  usage: string;
  category: Exclude<Category, "all">;
  featured?: boolean;
  summary: string;
  flags: string[];
  sampleLang: "bash" | "json";
  sample: string;
};

const COMMANDS: CliCommand[] = [
  {
    name: "run",
    usage: "assay run <adapter.py>",
    category: "mechanism",
    featured: true,
    summary:
      "Execute all seven scripted adversaries against a mechanism adapter and return a CI-ready exit code (0 held / 1 broken).",
    flags: ["-f json | markdown | table", "--seed 0", "--sigma 0.12", "--scenario NAME", "--suggest", "--diff before.json", "--out report.json"],
    sampleLang: "json",
    sample: `{
  "mechanism": "sn44-score-vision",
  "summary": { "total": 7, "passed": 5, "failed": 2, "exit_code": 1 },
  "verdicts": [
    { "scenario": "weight_copying", "status": "FAIL", "value": 0.8200, "threshold": 0.25 },
    { "scenario": "stale_replay",   "status": "FAIL", "value": 6.0400, "threshold": 0.20 }
  ]
}`,
  },
  {
    name: "check",
    usage: "assay check <repo-or-file>",
    category: "mechanism",
    featured: true,
    summary:
      "Auto-discover candidate scoring functions in an unfamiliar repository, rank by explainable signals, run the suite, or exit 3 with a real signature scaffold.",
    flags: ["--install", "--format json", "--suggest", "--out report.json"],
    sampleLang: "bash",
    sample: `$ assay check ./my-subnet-repo
  ranked #1  validator/reward.py:42  score_responses()
  exit 3 — could not reproduce without 'torch'
  wrote assay_adapter.py with real signature TODOs`,
  },
  {
    name: "health",
    usage: "assay health",
    category: "chain",
    featured: true,
    summary:
      "Classify all 130 subnets into 7 lifecycle stages (new, launched, open, nearly-full, listed, held, void) with miner-half TAO payout, alpha price, free slots, burn cost, and on-chain Identities.",
    flags: ["-f json", "--enterable", "--stage open", "--out health.json"],
    sampleLang: "json",
    sample: `{
  "netuid": 82,
  "name": "Noah",
  "stage": "nearly-full",
  "miner_tao": 3.814,
  "alpha_price": 0.015076,
  "paid_miners": 78,
  "free_slots": 1,
  "burn_tao": 0.99,
  "github_repo": "https://github.com/..."
}`,
  },
  {
    name: "scan",
    usage: "assay scan --top 131",
    category: "chain",
    featured: true,
    summary:
      "Pull Finney metagraphs across the network, compute paid-miner counts, Top-1 shares, and paid-set Gini*, reporting any unread subnets explicitly.",
    flags: ["--top 131", "--network finney", "-f json", "--out scan.json"],
    sampleLang: "bash",
    sample: `$ assay scan --top 131 -f json --out data/scan-2026-12-02.json
  read 130 / 130 subnets · 0 unread · 200.65 TAO/epoch`,
  },
  {
    name: "list",
    usage: "assay list",
    category: "mechanism",
    featured: true,
    summary:
      "Print all seven built-in adversarial scenarios, attack policies, and exact one-sided pass/fail thresholds.",
    flags: ["-f json"],
    sampleLang: "bash",
    sample: `$ assay list
  honest_baseline   all-honest shortfall <= 0.05
  lazy_miner        lazy share <= 0.05
  weight_copying    copier / original weight <= 0.25
  collusion_ring    ring share / fair share <= 1.50
  sybil_farm        per-UID sybil / honest <= 0.40
  stale_replay      replayer last / first round <= 0.20
  noise_flood       noise share <= 0.05`,
  },
  {
    name: "history",
    usage: "assay history [--record | --report | --netuid N]",
    category: "history",
    summary:
      "Append dated metagraph snapshots to JSONL, compute multi-pass supply direction, detect mid-window trend reversals (SN2, SN28), and export SHA-256 cited CSV/HTML reports.",
    flags: ["--record --top 30", "--report", "--netuid 28", "--export series.csv"],
    sampleLang: "bash",
    sample: `$ assay history --netuid 28
  6 observations · blocks 9,611,792 → 9,628,937
  paid miners   120 → 127   (widening)
  top-1 share   22.7% → 7.3%  (REVERSAL: peaked 45.4% at pass 4)`,
  },
  {
    name: "rate",
    usage: "assay rate --netuid <n>",
    category: "chain",
    summary:
      "Compose a 0–100 structural supply score with transparent component weights and hard catastrophe ceilings (so 1-miner capture can never be averaged away).",
    flags: ["--netuid 18", "-f json"],
    sampleLang: "bash",
    sample: `$ assay rate --netuid 18
  netuid 18 · Zeus · 48.7 / 100 · concentrated (ceiling applied: top-1 89.7%)`,
  },
  {
    name: "consensus",
    usage: "assay consensus <validator_rule.py>",
    category: "mechanism",
    summary:
      "Run the validator-side adversarial suite: tests stake-weighted consensus against bond-clipping, weight-copying validators, and stake concentration.",
    flags: ["-f json", "--seed 0"],
    sampleLang: "bash",
    sample: `$ assay consensus examples/validator_rule.py -f markdown`,
  },
  {
    name: "live",
    usage: "assay live --netuid <n>",
    category: "chain",
    summary:
      "Fetch and render a single live metagraph snapshot directly from Finney without writing to the history store.",
    flags: ["--netuid 19", "--network finney", "-f json"],
    sampleLang: "bash",
    sample: `$ assay live --netuid 19
  SN19 blockmachine · 256/256 slots · 35 paid · top-1 16.7% · 22.52 τ/ep`,
  },
  {
    name: "fidelity",
    usage: "assay fidelity",
    category: "verify",
    summary:
      "Compare assay's local weights-into-rewards simulation against real mainnet chain incentive across 17 subnets (median TVD 0.001).",
    flags: ["--netuids 1,5,19", "-f json"],
    sampleLang: "bash",
    sample: `$ assay fidelity
  17 mainnet subnets compared · median TVD = 0.001`,
  },
  {
    name: "conformance",
    usage: "assay conformance",
    category: "verify",
    summary:
      "Verify byte-for-byte Bittensor v11 btauth/1 signature conformance against published golden ed25519 and sr25519 vectors.",
    flags: ["-f json"],
    sampleLang: "bash",
    sample: `$ assay conformance
  PASS  ed25519 golden vector (227-byte payload, //Alice)
  PASS  sr25519 round-trip + tamper rejection`,
  },
  {
    name: "report",
    usage: "assay report <saved.json>",
    category: "history",
    summary:
      "Re-render any previously saved JSON run or scan report into Markdown, terminal table, or standalone HTML.",
    flags: ["-f markdown | html | table", "--out report.html"],
    sampleLang: "bash",
    sample: `$ assay report data/scan-2026-12-02.json -f html --out network.html`,
  },
  {
    name: "init",
    usage: "assay init [filename.py]",
    category: "verify",
    summary:
      "Generate a clean ten-line Mechanism adapter scaffold pre-wired with Batch, Response, and evaluate() types.",
    flags: ["--force"],
    sampleLang: "bash",
    sample: `$ assay init my_mechanism.py
  created my_mechanism.py — run: assay run my_mechanism.py`,
  },
];

const CATS: { id: Category; label: string }[] = [
  { id: "all", label: "All 13" },
  { id: "mechanism", label: "Mechanism" },
  { id: "chain", label: "Chain & Market" },
  { id: "history", label: "History & Reports" },
  { id: "verify", label: "Verification & Setup" },
];

export function CliCatalog() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [cat, setCat] = useState<Category>("all");
  const [expanded, setExpanded] = useState<string | null>(() => {
    if (initialQ) {
      const exact = COMMANDS.find((c) => c.name === initialQ.toLowerCase());
      if (exact) return exact.name;
    }
    return "run";
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = COMMANDS;
    if (cat !== "all") list = list.filter((c) => c.category === cat);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.includes(q) ||
          c.usage.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.flags.some((f) => f.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [cat, query]);

  const copyOne = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* fallback */
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="cli-cat">
      {/* Search + Category Pills */}
      <div className="tr-bar">
        <div className="cli-cats" role="tablist" aria-label="Command category">
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              className="tr-facet-pill"
              data-active={cat === c.id}
              onClick={() => setCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="tr-search-box">
          <Search size={14} className="tr-search-ic" aria-hidden />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter commands or flags (--format, health, check…)"
            className="tr-search-input"
            aria-label="Filter CLI commands"
          />
          {query ? (
            <button
              type="button"
              className="tr-search-clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          ) : null}
        </div>
      </div>

      {/* Command Cards */}
      <div className="cli-list">
        {filtered.length === 0 ? (
          <div className="cli-empty">No commands match “{query}”.</div>
        ) : (
          filtered.map((c) => {
            const isOpen = expanded === c.name;
            const isCopied = copiedKey === c.name;
            return (
              <div
                key={c.name}
                className="cli-card"
                data-open={isOpen}
              >
                <div
                  className="cli-card-top"
                  onClick={() => setExpanded(isOpen ? null : c.name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setExpanded(isOpen ? null : c.name);
                    }
                  }}
                >
                  <div className="cli-card-left">
                    <span className="cli-ic">
                      <Terminal size={13} />
                    </span>
                    <code className="cli-usage">{c.usage}</code>
                    {c.featured ? (
                      <span className="wb-tag wb-tag-green">CORE</span>
                    ) : null}
                    <span className="cli-cat-pill">{c.category}</span>
                  </div>

                  <div className="cli-card-right">
                    <button
                      type="button"
                      className="sh-cmd-copy"
                      data-copied={isCopied}
                      onClick={(e) => {
                        e.stopPropagation();
                        copyOne(c.name, c.usage);
                      }}
                      aria-label={`Copy ${c.usage}`}
                    >
                      {isCopied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{isCopied ? "Copied" : "Copy"}</span>
                    </button>
                    <ChevronDown
                      size={15}
                      className="cli-chev"
                      data-open={isOpen}
                    />
                  </div>
                </div>

                <p className="cli-summary">{c.summary}</p>

                {isOpen ? (
                  <div className="cli-drawer">
                    <div className="cli-flags">
                      <span className="cli-flags-label">Flags</span>
                      {c.flags.map((f) => (
                        <code key={f} className="cli-flag-chip">
                          {f}
                        </code>
                      ))}
                    </div>
                    <ShikiCode
                      code={c.sample}
                      lang={c.sampleLang}
                      caption={`assay ${c.name} example`}
                    />
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
