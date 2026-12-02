"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Minus, X } from "lucide-react";

/**
 * A run, shown as a result rather than as a log.
 *
 * The previous version was a terminal window: dark fill, traffic lights, mono
 * lines, a copy button. It was accurate and it undercut the page — a black
 * rectangle in the middle of a warm paper layout reads as a screenshot pasted
 * in, not as part of the product.
 *
 * The information is the same and it is the information that matters: seven
 * scenarios, which held, by how much, and an exit code. So it is presented the
 * way the rest of this site presents measurements — a header that says what was
 * run, a column of scenario rows on the site's own surface, a verdict bar at the
 * bottom. The terminal was never the point; the *result* was.
 *
 * One thing kept from the terminal: the mono face and the tabular figures. This
 * is machine output and it should look like machine output — it just does not
 * need to look like a different website.
 */
export type RunRow = {
  status: "PASS" | "FAIL";
  scenario: string;
  criterion: string;
  value: string;
  limit: string;
};

const ROWS: RunRow[] = [
  { status: "PASS", scenario: "honest_baseline", criterion: "all-honest shortfall", value: "0.000", limit: "≤ 0.05" },
  { status: "PASS", scenario: "lazy_miner", criterion: "lazy share", value: "0.000", limit: "≤ 0.05" },
  { status: "FAIL", scenario: "weight_copying", criterion: "copier / original weight", value: "0.958", limit: "≤ 0.25" },
  { status: "FAIL", scenario: "collusion_ring", criterion: "ring share / fair share", value: "3.202", limit: "≤ 1.50" },
  { status: "FAIL", scenario: "sybil_farm", criterion: "per-UID sybil weight", value: "0.556", limit: "≤ 0.40" },
  { status: "FAIL", scenario: "stale_replay", criterion: "replayed weight decay", value: "0.996", limit: "≤ 0.20" },
  { status: "FAIL", scenario: "noise_flood", criterion: "noise share", value: "0.121", limit: "≤ 0.05" },
];

const broken = ROWS.filter((r) => r.status === "FAIL").length;

export function RunReport({
  mechanism = "my-subnet",
  file = "my_subnet.py",
}: {
  mechanism?: string;
  file?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    const text = [
      `$ assay run ${file} -f markdown`,
      `  assay · mechanism: ${mechanism}`,
      "",
      ...ROWS.map(
        (r) =>
          `  ${r.status.padEnd(4)}  ${r.scenario.padEnd(18)} ${r.criterion.padEnd(28)} ${r.value}  (${r.limit})`,
      ),
      "",
      `  ${broken} of ${ROWS.length} scenarios broke your mechanism`,
      `  exit 1`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the rows are selectable either way */
    }
  };

  return (
    <div className="run">
      {/* What was run. The command is the identity of the run, so it is the
          heading rather than a line buried in an output log. */}
      <div className="run-head">
        <div className="run-cmd">
          <span className="run-prompt" aria-hidden>
            $
          </span>
          <code>
            assay run {file} -f markdown
          </code>
        </div>
        <button
          type="button"
          className="run-copy"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy this run as terminal output"}
        >
          {copied ? (
            <Check size={13} strokeWidth={2.2} aria-hidden />
          ) : (
            <Copy size={13} strokeWidth={1.8} aria-hidden />
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <div className="run-meta">
        <span>
          mechanism <b>{mechanism}</b>
        </span>
        <span>
          scenarios <b>{ROWS.length}</b>
        </span>
        <span>
          broke <b className="run-bad">{broken}</b>
        </span>
      </div>

      <motion.ul
        className="run-rows"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
      >
        {ROWS.map((r) => (
          <motion.li
            key={r.scenario}
            className="run-row"
            data-status={r.status}
            variants={{
              hidden: { opacity: 0, x: -8 },
              show: { opacity: 1, x: 0, transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] } },
            }}
          >
            <span className="run-mark" aria-hidden>
              {r.status === "PASS" ? (
                <Check size={13} strokeWidth={2.6} />
              ) : (
                <X size={13} strokeWidth={2.6} />
              )}
            </span>
            <span className="run-scenario">{r.scenario}</span>
            <span className="run-criterion">{r.criterion}</span>
            <span className="run-limit">{r.limit}</span>
            <span className="run-value">{r.value}</span>
          </motion.li>
        ))}
      </motion.ul>

      {/* The verdict is the finding, so it gets the bottom of the card and the
          accent — not a line at the end of a scrollback. */}
      <motion.div
        className="run-verdict"
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.45, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="run-verdict-count">
          {broken}
          <Minus size={14} strokeWidth={2.4} aria-hidden style={{ opacity: 0.35 }} />
          {ROWS.length}
        </span>
        <span className="run-verdict-text">
          scenarios broke this mechanism — exit 1
        </span>
      </motion.div>
    </div>
  );
}
