import type { ReactNode } from "react";
import { Text } from "@astryxdesign/core/Text";

/**
 * A paragraph that understands `backticks`.
 *
 * The copy across these pages names commands inline — `assay check`, `assay run`,
 * `assay history` — and plain strings render the backticks literally, which looks
 * like an unfinished draft. This splits on them and wraps each span in a real
 * <code>, so no page has to hand-build the same three-line parser.
 */
export function Prose({
  children,
  type = "body",
  color = "secondary",
  display = "block",
}: {
  children: string;
  type?: "body" | "large" | "supporting";
  color?: "primary" | "secondary";
  display?: "block" | "inline";
}) {
  const parts = children.split(/(`[^`]+`)/g);
  const nodes: ReactNode[] = parts.map((part, i) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={i} className="doc-inline-code">
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={i}>{part}</span>
    ),
  );

  return (
    <Text type={type} color={color} display={display}>
      {nodes}
    </Text>
  );
}
