import Link from "next/link";
import { HStack } from "@astryxdesign/core/HStack";
import { BrandMark } from "./brand-mark";

/**
 * The lockup: furnace mark, then the wordmark in Sixtyfour.
 *
 * The mark is pixel art, so it is sized to a multiple of its own grid (28/32px)
 * and never scaled by a fractional transform — that is what keeps the edges
 * square. The wordmark is not set in the body face at any size; `.brand-word`
 * carries the pixel family and its legibility floor.
 */
export function BrandLockup({
  size = 30,
  wordmark = "default",
  href = "/",
}: {
  size?: number;
  wordmark?: "default" | "large";
  href?: string | null;
}) {
  const content = (
    <HStack gap={2} vAlign="center" className="text-primary">
      <BrandMark size={size} />
      <span className={wordmark === "large" ? "brand-word brand-word--wordmark" : "brand-word"}>
        as2ay
      </span>
    </HStack>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="as2ay, home" className="inline-flex">
      {content}
    </Link>
  );
}
