"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";

import { FACT_PYTHON } from "@/lib/facts";

/**
 * Install, run, or point it at a file — one command, one click to copy.
 *
 * This used to be two floating pieces: a pill-shaped button group and, below it,
 * a white block sitting directly on the halftone background with no border, its
 * text flush to the left edge and a copy icon pinned to the right like an
 * afterthought. Nothing held them together, and the block's edges disappeared
 * into the dither.
 *
 * Now one card: a tab strip across the top, the command below it, and the copy
 * control inside the command row where the eye already is. A hairline border and
 * a shallow shadow give it an edge against a background that is not flat white.
 */
const variants = [
  {
    id: "pip",
    label: "pip",
    command: "pip install assay-bittensor",
    note: `Python ${FACT_PYTHON}. No runtime dependencies; bittensor is an optional extra.`,
  },
  {
    id: "uvx",
    label: "uvx",
    command: "uvx --from assay-bittensor assay list",
    note: "Runs without installing anything. Prints all seven adversaries and thresholds.",
  },
  {
    id: "run",
    label: "run",
    command: "assay run assay_adapter.py",
    note: "Ten-line adapter. Exit 0 means every scenario held; 1 means at least one broke.",
  },
] as const;

type VariantId = (typeof variants)[number]["id"];

function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  }, [value]);

  return (
    <button
      type="button"
      onClick={copy}
      className="copy-button"
      data-state={state}
      aria-label={state === "done" ? "Copied" : `Copy: ${value}`}
    >
      <span className="copy-label" aria-hidden="true">
        {state === "done" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
      </span>
      {state === "done" ? (
        <Check className="copy-icon" size={15} strokeWidth={2} aria-hidden />
      ) : state === "failed" ? (
        <TriangleAlert className="copy-icon" size={15} strokeWidth={2} aria-hidden />
      ) : (
        <Copy className="copy-icon" size={15} strokeWidth={1.7} aria-hidden />
      )}
    </button>
  );
}

export function CommandPanel({ maxWidth = 720 }: { maxWidth?: number }) {
  const [active, setActive] = useState<VariantId>("pip");
  const current = variants.find((v) => v.id === active) ?? variants[0];

  return (
    <div className="command-panel" style={{ maxWidth }}>
      <div className="command-tabs" role="tablist" aria-label="Choose a command">
        {variants.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={active === v.id}
            onClick={() => setActive(v.id)}
            data-active={active === v.id}
            className="command-tab"
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="command-row">
        <span className="command-prompt" aria-hidden="true">
          $
        </span>
        <code className="command-text">{current.command}</code>
        <CopyButton value={current.command} />
      </div>

      <p className="command-note">{current.note}</p>
    </div>
  );
}
