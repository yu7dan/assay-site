import Link from "next/link";
import { BookOpen } from "lucide-react";
import { groups } from "@/lib/docs";

export type TocEntry = { id: string; label: string };

export function DocsShell({
  activeHref,
  toc = [],
  children,
}: {
  activeHref: string;
  toc?: TocEntry[];
  children: React.ReactNode;
}) {
  return (
    <div className="doc-bg">
      <div className="doc-shell-v5">
        {/* Left Sticky Unified Sidebar */}
        <aside className="doc-rail-v5" aria-label="Documentation and research">
          <div className="doc-grp-v5">
            <h5>On-Chain Research</h5>
            <ul>
              <li>
                <Link
                  href="/subnets/supply"
                  className="doc-link-v5"
                  data-active={activeHref === "/subnets/supply"}
                >
                  <span>Supply Research</span>
                  <span className="doc-tag">LIVE</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/reports"
                  className="doc-link-v5"
                  data-active={activeHref.startsWith("/reports")}
                >
                  <span>Dated Audit Reports</span>
                  <span className="doc-tag">SHA</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="doc-grp-v5">
            <h5>Protocol &amp; Vision</h5>
            <ul>
              <li>
                <Link
                  href="/roadmap"
                  className="doc-link-v5"
                  data-active={activeHref === "/roadmap"}
                >
                  <span>Roadmap &amp; Flywheel</span>
                  <span className="doc-tag">01–04</span>
                </Link>
              </li>
            </ul>
          </div>

          {groups.map((grp) => (
            <div className="doc-grp-v5" key={grp.title}>
              <h5>{grp.title}</h5>
              <ul>
                {grp.pages.map((p) => {
                  const href = `/docs/${p.slug}`;
                  const isActive =
                    activeHref === href ||
                    (activeHref === "/docs" && p.slug === groups[0].pages[0].slug);
                  return (
                    <li key={p.slug}>
                      <Link
                        href={href}
                        className="doc-link-v5"
                        data-active={isActive}
                      >
                        <span>{p.nav}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        {/* Mobile Horizontal Docs Sub-Nav */}
        <div className="doc-mob-nav">
          <Link
            href="/docs"
            className="doc-mob-pill"
            data-active={activeHref.startsWith("/docs")}
          >
            Guides
          </Link>
          <Link
            href="/subnets/supply"
            className="doc-mob-pill"
            data-active={activeHref === "/subnets/supply"}
          >
            Supply Research
          </Link>
          <Link
            href="/roadmap"
            className="doc-mob-pill"
            data-active={activeHref === "/roadmap"}
          >
            Roadmap
          </Link>
          <Link
            href="/reports"
            className="doc-mob-pill"
            data-active={activeHref.startsWith("/reports")}
          >
            Reports
          </Link>
        </div>

        {/* Center Editorial & Interactive Canvas */}
        <main className="doc-main-v5">{children}</main>

        {/* Right Sticky On-This-Page TOC */}
        <aside className="doc-toc-v5" aria-label="On this page">
          {toc.length > 0 ? (
            <>
              <h6>
                <BookOpen size={13} strokeWidth={2} aria-hidden />
                <span>On this page</span>
              </h6>
              <ul>
                {toc.map((t, idx) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} data-first={idx === 0}>
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
