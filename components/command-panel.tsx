"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
    note: "Python 3.10 – 3.13. No runtime dependencies; bittensor is an optional extra.",
  },
  {
    id: "uvx",
    label: "uvx",
    command: "uvx --from assay-bittensor assay list",
    note: "Runs without installing anything. Lists the twelve commands.",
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
      <svg
        className="copy-icon"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {state === "done" ? (
          <path d="M20 6 9 17l-5-5" />
        ) : (
          <>
            <rect x="9" y="9" width="12" height="12" rx="2.5" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </>
        )}
      </svg>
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
