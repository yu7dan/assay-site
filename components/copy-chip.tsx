"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyChip({
  value,
  label,
  compact = false,
}: {
  value: string;
  label?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* fallback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      className={compact ? "copy-chip compact" : "copy-chip"}
      data-copied={copied}
      onClick={copy}
      title={`Copy: ${value}`}
    >
      {copied ? <Check size={11} strokeWidth={2.5} /> : <Copy size={11} strokeWidth={2} />}
      <span>{copied ? "Copied" : (label ?? "Copy")}</span>
    </button>
  );
}
