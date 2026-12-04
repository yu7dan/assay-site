import Link from "next/link";
import { BrandMark } from "./brand-mark";

/**
 * The lockup: pixel furnace mark paired with the tight Silkscreen pixel wordmark.
 */
export function BrandLockup({
  size = 42,
  wordmark = "default",
  href = "/",
}: {
  size?: number;
  wordmark?: "default" | "large";
  href?: string | null;
}) {
  const content = (
    <span className="brand-lockup">
      <BrandMark size={size} />
      <span
        className={
          wordmark === "large"
            ? "brand-word brand-word--wordmark"
            : "brand-word"
        }
      >
        assay
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="assay, home" className="brand-lockup-link">
      {content}
    </Link>
  );
}
