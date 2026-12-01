"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Terminal as TerminalIcon } from "lucide-react";

/**
 * A terminal window, for output that is meant to be read line by line.
 *
 * The previous block was a bare `<pre>` on a dark fill. Two things were wrong
 * with it and both were measurable: the container was 497px wide carrying a
 * single 358-character line, and `white-space: pre` had been overridden
 * somewhere so the newlines in the string never became lines — `scrollWidth`
 * equalled `clientWidth` while the text ran off the edge, which is the shape of
 * a block that is clipping rather than scrolling.
 *
 * Three decisions fix it at the cause:
 *
 *   - **Lines wrap.** Terminal output is prose-shaped: a PASS line that names a
 *     scenario and a criterion is longer than any container, and a horizontal
 *     scrollbar on evidence is worse than a second line. `pre-wrap` with a
 *     hanging indent.
 *   - **The frame is a window.** A title bar with traffic lights and a copy
 *     control, so it reads as a captured session rather than as a code sample
 *     pasted onto the page.
 *   - **Lines arrive in order.** Each line fades in as the block enters view,
 *     which is what makes it read as a run rather than as a screenshot.
 */
export type TermLine = {
  text: string;
  tone?: "pass" | "fail" | "dim" | "plain";
};

const TONES: Record<string, string> = {
  pass: "#7fd18f",
  fail: "#ff8a76",
  dim: "#7c8189",
  plain: "#d8d4cc",
};

/**
 * A scenario line, split into columns.
 *
 * The raw output is space-aligned in a terminal, and space alignment does not
 * survive a proportional measure: `<= 0.05` wrapped onto its own line and the
 * measurement landed under the scenario name. The fields are the same, so they
 * are laid out as a grid instead — status, scenario, criterion, value — and the
 * criterion takes the wrap.
 */
type Parsed =
  | { kind: "row"; status: "PASS" | "FAIL"; name: string; criterion: string; value: string }
  | { kind: "line"; text: string; tone: string };

function parse(line: string): Parsed {
  const row = line.match(/^\s*(PASS|FAIL)\s+(\S+)\s+(.*?)\s{2,}(\S+)\s*$/);
  if (row) {
    return {
      kind: "row",
      status: row[1] as "PASS" | "FAIL",
      name: row[2],
      criterion: row[3].trim(),
      value: row[4],
    };
  }
  if (/^\s*(…|\.\.\.)/.test(line)) return { kind: "line", text: line.trim(), tone: "dim" };
  if (/^\s*\d+ of \d+/.test(line)) return { kind: "line", text: line.trim(), tone: "fail" };
  return { kind: "line", text: line, tone: "plain" };
}

export function Terminal({
  title,
  code,
  lineDelay = 0.055,
}: {
  title: string;
  code: string;
  lineDelay?: number;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const lines = code.split("\n").map(parse);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable; the text is selectable either way */
    }
  };

  return (
    <div className="term">
      <div className="term-bar">
        <span className="term-lights" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="term-title">
          <TerminalIcon size={12} strokeWidth={2} aria-hidden />
          {title}
        </span>
        <button
          type="button"
          className="term-copy"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy this output"}
        >
          {copied ? (
            <Check size={13} strokeWidth={2.2} aria-hidden />
          ) : (
            <Copy size={13} strokeWidth={1.8} aria-hidden />
          )}
        </button>
      </div>

      <div className="term-body">
        <motion.ol
          className="term-lines"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: lineDelay } } }}
        >
          {lines.map((l, i) => (
            <motion.li
              key={i}
              className={l.kind === "row" ? "term-line term-row" : "term-line"}
              data-tone={l.kind === "row" ? l.status.toLowerCase() : l.tone}
              variants={{
                hidden: { opacity: 0, x: -6 },
                show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
              }}
            >
              <span className="term-n" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              {l.kind === "row" ? (
                <>
                  <span className="term-status" data-status={l.status}>
                    {l.status}
                  </span>
                  <span className="term-name">{l.name}</span>
                  <span className="term-crit">{l.criterion}</span>
                  <span className="term-val">{l.value}</span>
                </>
              ) : (
                <span
                  className="term-text"
                  style={{ color: TONES[l.tone ?? "plain"] }}
                >
                  {l.text || "\u00a0"}
                </span>
              )}
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </div>
  );
}
