"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Command output, on the page's own surface.
 *
 * Every code block on this site used to be a black rectangle with a syntax theme
 * imported from a dark palette. Nine of them. On a warm paper layout that reads
 * as a screenshot pasted in from another product — 生硬, which is the word the
 * owner used, and accurate: a hard-edged dark object dropped into a soft light
 * page has no relationship to anything around it.
 *
 * The output is not the problem. Terminal output *should* look like terminal
 * output — mono face, tabular figures, aligned columns. It just does not need to
 * be black. A light card with a hairline border, a tinted header, a left accent
 * rule and a warm code surface keeps the authority of a terminal without
 * breaking the page it sits on.
 *
 * Colour is applied per line by meaning, not by syntax highlighting: a PASS, a
 * FAIL, a heading, a dimmed aside. That is the only structure these outputs
 * carry, and highlighting keywords in shell output would be decoration.
 */
type Tone = "pass" | "fail" | "warn" | "head" | "dim" | "plain";

function toneOf(line: string): Tone {
  const t = line.trim();
  if (!t) return "plain";
  if (/^(PASS|✓|ok\b)/i.test(t)) return "pass";
  if (/^(FAIL|✗|INVALID|error\b)/i.test(t)) return "fail";
  if (/^(→|…|\.\.\.)/.test(t)) return "dim";
  if (/^\s*(assay|template\/|rewards\/|\$)/.test(line)) return "head";
  if (/^[─━─=-]{6,}$/.test(t)) return "dim";
  if (/^\s*\d+\s/.test(line)) return "plain";
  if (/^(  )?(paid|top-1|gini|turnover|\w+\s{2,}[\d.]+%?\s*→)/i.test(line)) return "warn";
  return "plain";
}

export function OutputBlock({
  code,
  title,
  maxHeight,
  showLineNumbers = true,
}: {
  code: string;
  title?: string;
  maxHeight?: number | string;
  showLineNumbers?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const lines = code.split("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the text is selectable either way */
    }
  };

  return (
    <div className="out">
      <div className="out-bar">
        <span className="out-dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="out-title">{title ?? "output"}</span>
        <button
          type="button"
          className="out-copy"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy this output"}
        >
          {copied ? (
            <Check size={12} strokeWidth={2.2} aria-hidden />
          ) : (
            <Copy size={12} strokeWidth={1.9} aria-hidden />
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <div
        className="out-body"
        style={maxHeight !== undefined ? { maxHeight, overflowY: "auto" } : undefined}
      >
        <motion.ol
          className="out-lines"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}
        >
          {lines.map((line, i) => (
            <motion.li
              key={i}
              className="out-line"
              data-tone={toneOf(line)}
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { duration: 0.24 } },
              }}
            >
              {showLineNumbers ? (
                <span className="out-n" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
              ) : null}
              <span className="out-text">{line || "\u00a0"}</span>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </div>
  );
}
