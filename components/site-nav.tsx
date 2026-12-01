import { HStack } from "@astryxdesign/core/HStack";
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav";
import { BrandLockup } from "./brand-lockup";
import { ASSAY_VERSION } from "@/lib/version";

const items = [
  { label: "Data", href: "/data" },
  { label: "Check", href: "/check" },
  { label: "Reports", href: "/reports" },
  { label: "Docs", href: "/docs" },
];

/**
 * The masthead. Three destinations, because three is what the product actually
 * has: the observation surface, the repository surface, and the reference.
 *
 * Everything else — PyPI, the source, the licence — belongs in the footer,
 * where a reader who wants it will look. A nav bar that lists eleven links
 * makes the three that matter harder to find.
 *
 * Sticky, in a semantic `<header>`: Astryx's TopNav owns the bar's look but not
 * its position in the document, and pinning a bar is a page decision.
 */
export function SiteNav({ current }: { current?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-default bg-surface nav-shell">
      <TopNav
        label="Primary"
        heading={<BrandLockup size={44} />}
        startContent={
          <HStack gap={1} vAlign="center">
            {items.map((item) => (
              <TopNavItem
                key={item.href}
                label={item.label}
                href={item.href}
                isSelected={current === item.href}
              />
            ))}
          </HStack>
        }
        endContent={
          <HStack gap={3} vAlign="center">
            <span className="nav-meta font-mono text-2xs uppercase tracking-widest text-secondary">
              assay-bittensor · {ASSAY_VERSION}
            </span>
            <TopNavItem
              label="GitHub"
              href="https://github.com/yu7dan/assay"
              icon={undefined}
              target="_blank"
              rel="noreferrer"
            />
          </HStack>
        }
      />
    </header>
  );
}
