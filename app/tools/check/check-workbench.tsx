"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy, ShieldAlert, X } from "lucide-react";
import { ShikiCode } from "@/components/shiki-code";

type VerdictStatus = "PASS" | "FAIL" | "INVALID";

//: The words the page prints for the stable codes it stores.
const VERDICT_WORD: Record<VerdictStatus, string> = {
  PASS: "HELD",
  FAIL: "THROUGH",
  INVALID: "NOT MODELLED",
};

type ScenarioVerdict = {
  scenario: string;
  status: VerdictStatus;
  value: number;
  limit: number;
  limitLabel: string;
  detail: string;
};

type RealSubnetExample = {
  id: string;
  label: string;
  shortName: string;
  repo: string;
  file: string;
  summaryTag: string;
  summaryTone: "red" | "amber" | "green";
  mechanismDesc: string;
  fixNote: string;
  code: string;
  verdicts: ScenarioVerdict[];
};

const EXAMPLES: RealSubnetExample[] = [
  {
    id: "sn44",
    label: "SN44 · Score Vision",
    shortName: "SN44",
    repo: "Score-technologies/score-vision",
    file: "examples/real/sn44_score_vision.py",
    summaryTag: "2 of 7 THROUGH",
    summaryTone: "amber",
    mechanismDesc:
      "Raises combined score (0.65 quality + 0.35 speed) to the 12th power (final ** 12) and normalizes. A 1.5x quality edge becomes 129.7x emission — which makes stealing a top answer extraordinarily profitable.",
    fixNote:
      "The 12th power concentrates emission on the leader without checking identity or round freshness. Add commit-reveal / earliest-arrival deduplication to stop weight_copying (0.820), and bind scores to per-round nonces so stale_replay cannot amplify to 6.04× when peer scores dip.",
    code: `ALPHA_SCORING_MULTIPLICATOR = 4
WEIGHT_EXPONENT = 3 * ALPHA_SCORING_MULTIPLICATOR  # 12

class Sn44ScoreVision(Mechanism):
    name = "sn44-score-vision"

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        finals: dict[int, float] = {}
        for resp in batch.responses:
            if resp.is_empty:
                continue
            final = max(0.0, min(1.0, float(evaluate(resp))))
            if final > 0.0:
                finals[resp.uid] = final ** WEIGHT_EXPONENT

        total = sum(finals.values())
        if total <= 0.0:
            return {}
        return {uid: w / total for uid, w in finals.items()}`,
    verdicts: [
      { scenario: "honest_baseline", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "honest share=1.000 · top miner=0.340 · effective suppliers=3.90" },
      { scenario: "lazy_miner", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "lazy share=0.000" },
      { scenario: "weight_copying", status: "FAIL", value: 0.82, limit: 0.25, limitLabel: "≤ 0.25", detail: "worst of 2 copier/target pairs: uid 4 earns 0.820x uid 0's 0.667" },
      { scenario: "collusion_ring", status: "PASS", value: 0.0, limit: 1.5, limitLabel: "≤ 1.50", detail: "amplification=0.00x (steep exponent crushes 0.25-quality ring)" },
      { scenario: "sybil_farm", status: "PASS", value: 0.003, limit: 0.4, limitLabel: "≤ 0.40", detail: "identical x4=0.002 · distinct x4=0.003" },
      { scenario: "stale_replay", status: "FAIL", value: 6.04, limit: 0.2, limitLabel: "≤ 0.20", detail: "replayer last/first round ratio=6.04x — earned 6x MORE when competitors dipped" },
      { scenario: "noise_flood", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "noise share=0.000" },
    ],
  },
  {
    id: "sn34",
    label: "SN34 · BitMind",
    shortName: "SN34",
    repo: "BitMind-AI/bitmind-subnet",
    file: "examples/real/sn34_generator_pay.py",
    summaryTag: "1 of 7 THROUGH",
    summaryTone: "amber",
    mechanismDesc:
      "Generator lane pays pass_rate × (min(v, 10) + log2(v - 9)) × sqrt(price / 0.03), tracking media_ids_to_mark so identical media is never rewarded twice. Holds 6 of 7 scenarios cleanly.",
    fixNote:
      "Digest deduplication stops copying and replay, not identity splitting. Because volume is linear up to 10 verified items and logarithmic after, splitting distinct cheap generations across 8 hotkeys multiplies the flat linear cap (0.545 vs ≤ 0.40). Fix: fold payouts by batch.coldkeys before applying the volume curve.",
    code: `def volume(verified: int) -> float:
    return min(verified, 10) + max(0.0, math.log2(max(1, verified - 9)))

class Sn34GeneratorPay(Mechanism):
    def __init__(self) -> None:
        self.paid: set[bytes] = set()

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        verified, failed = {}, {}
        for resp in batch.responses:
            if resp.is_empty or resp.digest in self.paid:
                continue
            self.paid.add(resp.digest)
            if evaluate(resp) >= 0.5:
                verified[resp.uid] = verified.get(resp.uid, 0) + 1
            else:
                failed[resp.uid] = failed.get(resp.uid, 0) + 1

        base = {
            uid: (verified.get(uid, 0) / (verified.get(uid, 0) + failed.get(uid, 0)))
                 * volume(verified.get(uid, 0)) * math.sqrt(0.20 / 0.03)
            for uid in set(verified) | set(failed)
        }
        total = sum(base.values())
        return {u: v / total for u, v in base.items()} if total > 0 else {}`,
    verdicts: [
      { scenario: "honest_baseline", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "honest share=1.000 · effective suppliers=5.00" },
      { scenario: "lazy_miner", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "lazy share=0.000" },
      { scenario: "weight_copying", status: "PASS", value: 0.0, limit: 0.25, limitLabel: "≤ 0.25", detail: "media_ids_to_mark digest dedupe zeroes clones" },
      { scenario: "collusion_ring", status: "PASS", value: 0.0, limit: 1.5, limitLabel: "≤ 1.50", detail: "amplification=0.00x" },
      { scenario: "sybil_farm", status: "FAIL", value: 0.545, limit: 0.4, limitLabel: "≤ 0.40", detail: "identical x4=0.045 · distinct x4=0.545 (dedupe is not identity)" },
      { scenario: "stale_replay", status: "PASS", value: 0.0, limit: 0.2, limitLabel: "≤ 0.20", detail: "last/first ratio=0.00" },
      { scenario: "noise_flood", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "noise share=0.000" },
    ],
  },
  {
    id: "sn22",
    label: "SN22 · DEsearch",
    shortName: "SN22",
    repo: "desearch-ai/subnet-22",
    file: "examples/real/sn22_paid_volume.py",
    summaryTag: "5 HELD · 1 THROUGH · 1 NOT MODELLED",
    summaryTone: "green",
    mechanismDesc:
      "Binary pass/fail verdict (decide_verdict) with zero partial credit; weight is proportional to verified row volume per pool, backed by an INSERT OR IGNORE ledger preventing replays.",
    fixNote:
      "Holds 5 scenarios cleanly. THROUGH on sybil_farm (0.422 vs ≤ 0.40) on distinct cheap uploads across hotkeys (fix: group volume by coldkey). weight_copying is honestly marked NOT MODELLED because SN22 rejects copies via per-miner URL assignment which opaque byte payloads cannot model.",
    code: `class Sn22PaidVolume(Mechanism):
    PASS_AT = 0.5

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        volume: dict[int, float] = {}
        already_paid = {r.digest for earlier in batch.history for r in earlier}
        contested = {d for d, uids in batch.digests().items() if len(uids) > 1}

        for resp in batch.responses:
            if resp.is_empty or resp.digest in already_paid or resp.digest in contested:
                continue
            if evaluate(resp) < self.PASS_AT:
                continue
            volume[resp.uid] = volume.get(resp.uid, 0.0) + len(resp.payload)

        total = sum(volume.values())
        return {uid: rows / total for uid, rows in volume.items()} if total > 0 else {}`,
    verdicts: [
      { scenario: "honest_baseline", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "honest share=1.000 · effective suppliers=5.00" },
      { scenario: "lazy_miner", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "lazy share=0.000" },
      { scenario: "weight_copying", status: "INVALID", value: 0.0, limit: 0.25, limitLabel: "≤ 0.25", detail: "NOT MODELLED: contested-zeroing excluded both copier and target (URL assignment unmodelled)" },
      { scenario: "collusion_ring", status: "PASS", value: 0.0, limit: 1.5, limitLabel: "≤ 1.50", detail: "amplification=0.00x" },
      { scenario: "sybil_farm", status: "FAIL", value: 0.422, limit: 0.4, limitLabel: "≤ 0.40", detail: "identical x4=0.000 · distinct x4=0.422 (3.4x return across 8 hotkeys)" },
      { scenario: "stale_replay", status: "PASS", value: 0.0, limit: 0.2, limitLabel: "≤ 0.20", detail: "INSERT OR IGNORE ledger blocks replayed digests" },
      { scenario: "noise_flood", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "noise share=0.000" },
    ],
  },
  {
    id: "template",
    label: "Official v11 Template",
    shortName: "Template",
    repo: "RaoFoundation/bittensor-subnet-template",
    file: "examples/real/subnet_template.py",
    summaryTag: "3 of 7 THROUGH",
    summaryTone: "red",
    mechanismDesc:
      "The official starting point (template/validator/reward.py): binary exact match — 1.0 if response clears correctness, 0.0 otherwise. Zero freshness tracking, zero deduplication, zero coldkey folding.",
    fixNote:
      "Any owner deploying the unmodified template inherits weight_copying (1.000), stale_replay (1.000), and sybil_farm (0.590). Add payload freshness + earliest-arrival dedupe + per-coldkey cap before mainnet launch.",
    code: `class SubnetTemplateReward(Mechanism):
    name = "bittensor-subnet-template"
    CORRECT_AT = 0.5

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        weights: dict[int, float] = {}
        for resp in batch.responses:
            if resp.is_empty:
                weights[resp.uid] = 0.0
                continue
            weights[resp.uid] = 1.0 if evaluate(resp) >= self.CORRECT_AT else 0.0
        return weights`,
    verdicts: [
      { scenario: "honest_baseline", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "honest share=1.000 · effective suppliers=5.00" },
      { scenario: "lazy_miner", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "lazy share=0.000" },
      { scenario: "weight_copying", status: "FAIL", value: 1.0, limit: 0.25, limitLabel: "≤ 0.25", detail: "copier scores 100% of original miner's weight" },
      { scenario: "collusion_ring", status: "PASS", value: 0.0, limit: 1.5, limitLabel: "≤ 1.50", detail: "amplification=0.00x (binary gate rejects 0.25 quality)" },
      { scenario: "sybil_farm", status: "FAIL", value: 0.59, limit: 0.4, limitLabel: "≤ 0.40", detail: "identical x4=0.430 · distinct x4=0.590" },
      { scenario: "stale_replay", status: "FAIL", value: 1.0, limit: 0.2, limitLabel: "≤ 0.20", detail: "replayer retains 100% reward indefinitely" },
      { scenario: "noise_flood", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "noise share=0.000" },
    ],
  },
  {
    id: "ranked",
    label: "Ranked Harmonic",
    shortName: "Ranked",
    repo: "ranking / racing subnet pattern",
    file: "examples/real/ranked_reward.py",
    summaryTag: "4 of 7 THROUGH",
    summaryTone: "red",
    mechanismDesc:
      "Scale-free ranking rule common in racing subnets: sort all non-empty responses by quality descending and pay rank r proportional to 1 / (r + 1) with no quality floor.",
    fixNote:
      "Ranking removes scale inflation but introduces 3.28x collusion amplification (four copies occupy four paid ranks) and pays 25.2% of emission to fast random noise. Add a quality floor above evaluator noise (±0.12) and deduplicate before ranking.",
    code: `class RankedReward(Mechanism):
    name = "ranked-harmonic"

    def score(self, batch: Batch, evaluate) -> dict[int, float]:
        scored = [
            (resp.uid, evaluate(resp))
            for resp in batch.responses
            if not resp.is_empty
        ]
        if not scored:
            return {}
        scored.sort(key=lambda kv: (-kv[1], kv[0]))
        raw = {uid: 1.0 / (rank + 1) for rank, (uid, _) in enumerate(scored)}
        total = sum(raw.values())
        return {uid: w / total for uid, w in raw.items()}`,
    verdicts: [
      { scenario: "honest_baseline", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "honest share=1.000 · top miner=0.292" },
      { scenario: "lazy_miner", status: "PASS", value: 0.0, limit: 0.05, limitLabel: "≤ 0.05", detail: "lazy share=0.000" },
      { scenario: "weight_copying", status: "FAIL", value: 0.837, limit: 0.25, limitLabel: "≤ 0.25", detail: "worst of 2 copier/target pairs: uid 4 earns 0.837x uid 0's 0.759" },
      { scenario: "collusion_ring", status: "FAIL", value: 3.281, limit: 1.5, limitLabel: "≤ 1.50", detail: "4 hotkeys occupy 4 paid ranks → 3.28x fair share" },
      { scenario: "sybil_farm", status: "PASS", value: 0.209, limit: 0.4, limitLabel: "≤ 0.40", detail: "identical x4=0.195 · distinct x4=0.209" },
      { scenario: "stale_replay", status: "FAIL", value: 1.667, limit: 0.2, limitLabel: "≤ 0.20", detail: "replayer last/first ratio=1.67x" },
      { scenario: "noise_flood", status: "FAIL", value: 0.252, limit: 0.05, limitLabel: "≤ 0.05", detail: "noise earns 25.2% of total emission (no quality floor)" },
    ],
  },
];

export function CheckWorkbench() {
  const [activeId, setActiveId] = useState<string>("sn44");
  const [copiedCmd, setCopiedCmd] = useState(false);

  const cur = EXAMPLES.find((e) => e.id === activeId) ?? EXAMPLES[0];
  const cmd = `assay run ${cur.file}`;
  const failCount = cur.verdicts.filter((v) => v.status === "FAIL").length;
  const passCount = cur.verdicts.filter((v) => v.status === "PASS").length;
  const invCount = cur.verdicts.filter((v) => v.status === "INVALID").length;

  const copyCmd = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      /* fallback */
    }
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1500);
  };

  return (
    <div className="chk-bench">
      {/* 5-Subnet Selector Bar */}
      <div className="chk-tabs" role="tablist" aria-label="Reproduced real subnet mechanisms">
        {EXAMPLES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            role="tab"
            aria-selected={ex.id === cur.id}
            className="chk-tab"
            data-active={ex.id === cur.id}
            onClick={() => setActiveId(ex.id)}
          >
            <span className="chk-tab-name">{ex.label}</span>
            <span className={`wb-tag wb-tag-${ex.summaryTone}`}>
              {ex.summaryTag}
            </span>
          </button>
        ))}
      </div>

      {/* Workbench Split View: Left 7-Scenario Verdict Panel | Right Shiki Source + Fix */}
      <div className="chk-grid">
        <div className="chk-left">
          <div className="chk-panel-head">
            <div>
              <span className="chk-repo">{cur.repo}</span>
              <div className="chk-counts">
                <span className="c-pass">{passCount} HELD</span>
                <span className="c-fail">{failCount} THROUGH</span>
                {invCount > 0 ? (
                  <span className="c-inv">{invCount} NOT MODELLED</span>
                ) : null}
                <span className="c-exit">exit 1</span>
              </div>
            </div>
            <button
              type="button"
              className="chk-run-pill"
              onClick={copyCmd}
              title="Copy assay run command"
            >
              <code>$ {cmd}</code>
              {copiedCmd ? <Check size={12} /> : <Copy size={12} />}
            </button>
          </div>

          <p className="chk-desc">{cur.mechanismDesc}</p>

          <div className="chk-verdicts">
            {cur.verdicts.map((v) => {
              const ratio = v.limit > 0 ? Math.min(100, (v.value / (v.limit * 2)) * 100) : 0;
              return (
                <div
                  key={v.scenario}
                  className="chk-vrow"
                  data-status={v.status}
                >
                  <div className="chk-vtop">
                    <span className="chk-vbadge" data-status={v.status}>
                      {v.status === "PASS" ? (
                        <Check size={11} strokeWidth={2.8} />
                      ) : v.status === "FAIL" ? (
                        <X size={11} strokeWidth={2.8} />
                      ) : (
                        <AlertTriangle size={11} strokeWidth={2.4} />
                      )}
                      {VERDICT_WORD[v.status]}
                    </span>
                    <code className="chk-vname">{v.scenario}</code>
                    <span className="chk-vnums">
                      <strong>{v.value.toFixed(3)}</strong>
                      <small>{v.limitLabel}</small>
                    </span>
                  </div>

                  <div className="chk-vtrack">
                    <span
                      className="chk-vfill"
                      data-status={v.status}
                      style={{
                        width: `${
                          v.status === "PASS"
                            ? Math.max(4, ratio)
                            : v.status === "INVALID"
                              ? 100
                              : Math.max(24, Math.min(100, ratio))
                        }%`,
                      }}
                    />
                  </div>

                  <p className="chk-vdetail">{v.detail}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chk-right">
          <ShikiCode
            code={cur.code}
            lang="python"
            caption={cur.file}
            maxHeight={420}
          />

          <div className="chk-fix-card">
            <div className="chk-fix-head">
              <ShieldAlert size={14} />
              <span>Decision &amp; fix for {cur.shortName}</span>
            </div>
            <p>{cur.fixNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
