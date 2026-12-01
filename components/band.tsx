import type { ReactNode } from "react";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";

/**
 * One horizontal band of a page: the container owns the padding, the content
 * column owns the measure.
 *
 * Every band on the site is this shape, which is what stops two sections from
 * drifting apart in rhythm. Astryx's Section has no className, so the centred
 * measure lives on the inner VStack — one element deeper, and no :root override.
 */
export function Band({
  children,
  variant = "section",
  divided = false,
  gap = 6,
  measure = 1152,
}: {
  children: ReactNode;
  variant?: "section" | "transparent" | "muted";
  divided?: boolean;
  gap?: 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
  measure?: number;
}) {
  return (
    <Section
      variant={variant}
      paddingInline={6}
      paddingBlock={8}
      dividers={divided ? ["top"] : undefined}
    >
      <VStack gap={gap} className="mx-auto w-full" maxWidth={measure}>
        {children}
      </VStack>
    </Section>
  );
}

/** The small uppercase label above a heading. Monospace, because it is a label. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow font-mono text-2xs uppercase tracking-widest text-accent">{children}</p>
  );
}

/** The label that opens a band. Same type, more room above it. */
export function BandEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow band-eyebrow font-mono text-2xs uppercase tracking-widest text-accent">
      {children}
    </p>
  );
}
