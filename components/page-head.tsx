import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

/**
 * The top of every inner page.
 *
 * Structure lifted from the reference: breadcrumb, then a small kicker naming
 * the kind of thing this page is, then the title, then two or three sentences
 * that say what it is, how to use it and why it is shaped that way. Then, where
 * a page has one, a line of underlined cross-links to the related entrances.
 *
 * The reason it matters: all three inner pages here used to open with a
 * display-size heading and a paragraph, which gives a reader no sense of where
 * they are or how the page relates to the rest of the site. A breadcrumb costs
 * one line and answers "where am I" before anything else is asked.
 */
export function PageHead({
  crumb,
  kicker,
  title,
  lede,
  links,
}: {
  crumb: string;
  kicker: string;
  title: ReactNode;
  lede: ReactNode;
  links?: { label: string; href: string }[];
}) {
  return (
    <header className="page-head">
      <nav className="page-crumb" aria-label="Breadcrumb">
        <Link href="/">as2ay</Link>
        <ChevronRight size={12} strokeWidth={2} aria-hidden />
        <span aria-current="page">{crumb}</span>
      </nav>

      <p className="page-kicker">{kicker}</p>
      <h1 className="page-title">{title}</h1>
      <div className="page-lede">{lede}</div>

      {links && links.length > 0 ? (
        <p className="page-links">
          {links.map((l, i) => (
            <span key={l.href}>
              {i > 0 ? <span className="page-links-sep" aria-hidden>·</span> : null}
              <Link href={l.href}>{l.label}</Link>
            </span>
          ))}
        </p>
      ) : null}
    </header>
  );
}
