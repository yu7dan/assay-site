"use client";

import { SyntaxTheme } from "@astryxdesign/core/theme";
import { githubDark } from "@astryxdesign/core/theme/syntax";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";

/**
 * Terminal output, rendered as terminal output.
 *
 * The rest of the site is paper; a block of stdout on paper reads as quoted
 * text. Wrapping it in a dark syntax theme is the same convention the README
 * uses and the same one the SVG captures in the repo use — so a figure quoted
 * on this site looks like the figure a reader will see when they run it.
 *
 * The code is passed in verbatim, including alignment. Rewriting output to look
 * tidier would be a claim of its own.
 */
export function OutputBlock({
  code,
  title,
  maxHeight,
}: {
  code: string;
  title?: string;
  maxHeight?: number | string;
}) {
  return (
    <SyntaxTheme theme={githubDark}>
      <CodeBlock
        code={code}
        language="bash"
        title={title}
        hasLanguageLabel={false}
        width="100%"
        size="sm"
        container="card"
        maxHeight={maxHeight}
      />
    </SyntaxTheme>
  );
}
