"use client";

import { useState } from "react";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";

/**
 * A command, plus the one thing a reader wants from a command: the copy button.
 * Astryx's CodeBlock supplies that; this file adds the choice of command and the
 * line that says what it will do.
 *
 * The note is not decoration. `uvx` and `pip` reach the same package by
 * different routes and `run` is not an install at all — three commands that look
 * alike need one line each to stay distinguishable.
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

export function CommandPanel({ maxWidth = 720 }: { maxWidth?: number }) {
  const [active, setActive] = useState<VariantId>("pip");
  const current = variants.find((v) => v.id === active) ?? variants[0];

  return (
    <VStack gap={2} maxWidth={maxWidth} width="100%" className="mx-auto" hAlign="start">
      <div className="surface-toggle" role="group" aria-label="Choose a command">
        {variants.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setActive(v.id)}
            aria-pressed={active === v.id}
            data-active={active === v.id}
          >
            {v.label}
          </button>
        ))}
      </div>

      <CodeBlock
        code={current.command}
        language="bash"
        hasLanguageLabel={false}
        width="100%"
        container="card"
      />

      <HStack gap={2} vAlign="center">
        <Text type="supporting" color="secondary">
          {current.note}
        </Text>
      </HStack>
    </VStack>
  );
}
