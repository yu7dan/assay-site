import Link from "next/link";
import { BrandLockup } from "./brand-lockup";
import { ASSAY_VERSION } from "@/lib/version";

/**
 * The masthead.
 *
 * Four destinations, then a version and the repository. This was built on
 * Astryx's TopNav, which lays start and end content on the same line with a gap
 * and no rules: measured on the live page the four links ran together as
 * `Data Check Reports Docs`, the wordmark sat hard against the first link, and
 * the version string touched the GitHub link. Nothing separated a navigation
 * item from a label.
 *
 * Written directly instead. A link has padding and a hover surface so it reads
 * as a target; a hairline rule separates the destinations from the metadata; the
 * wordmark gets real air after it. Sticky and in a semantic `<header>` — pinning
 * a bar is a page decision, not a component's.
 */
const items = [
  { label: "Data", href: "/data" },
  { label: "Check", href: "/check" },
  { label: "Reports", href: "/reports" },
  { label: "Docs", href: "/docs" },
];

export function SiteNav({ current }: { current?: string }) {
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <Link href="/" className="masthead-brand" aria-label="as2ay, home">
          <BrandLockup size={40} />
        </Link>

        <nav className="masthead-links" aria-label="Primary">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="masthead-link"
              data-current={current === item.href}
              aria-current={current === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="masthead-end">
          <span className="masthead-version">
            <span className="masthead-pkg">assay-bittensor</span>
            <span className="masthead-ver">{ASSAY_VERSION}</span>
          </span>
          <a
            href="https://github.com/yu7dan/assay"
            className="masthead-link masthead-repo"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7" />
              <path d="M9 7h8v8" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
