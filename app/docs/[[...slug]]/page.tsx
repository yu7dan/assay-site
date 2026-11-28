import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { DocBody } from "@/components/doc-body";
import { flatPages, findPage, groups, neighbours } from "@/lib/docs";

type Params = { slug?: string[] };

export function generateStaticParams(): Params[] {
  // /docs with no slug lands on the first page
  return [{ slug: [] }, ...flatPages.map((p) => ({ slug: p.slug.split("/") }))];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = findPage(slug?.join("/") || flatPages[0].slug);
  if (!page) return { title: "Documentation" };
  return { title: page.title, description: page.lede };
}

export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const key = slug?.join("/") || flatPages[0].slug;
  const page = findPage(key);
  if (!page) notFound();

  const { prev, next } = neighbours(key);

  return (
    <>
      <Navigation />
      <div className="docs-shell">
        {/* --------------------------------------------------- left sidebar */}
        <aside className="docs-side" aria-label="Documentation navigation">
          <div className="docs-side-inner">
            {groups.map((group) => (
              <div className="side-group" key={group.title}>
                <h2 className="side-title">{group.title}</h2>
                <ul>
                  {group.pages.map((p) => {
                    const active = p.slug === key;
                    return (
                      <li key={p.slug}>
                        <Link
                          href={`/docs/${p.slug}`}
                          className={active ? "side-link active" : "side-link"}
                          aria-current={active ? "page" : undefined}
                        >
                          {p.nav}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* ------------------------------------------------------ the article */}
        <main className="docs-main">
          <DocBody page={page} />

          <nav className="docs-pager" aria-label="Page navigation">
            {prev ? (
              <Link href={`/docs/${prev.slug}`} className="pager prev">
                <span className="pager-label">Previous</span>
                <span className="pager-title">{prev.title}</span>
              </Link>
            ) : <span />}
            {next ? (
              <Link href={`/docs/${next.slug}`} className="pager next">
                <span className="pager-label">Next</span>
                <span className="pager-title">{next.title}</span>
              </Link>
            ) : <span />}
          </nav>
        </main>

        {/* ------------------------------------------------- right hand TOC */}
        <aside className="docs-toc" aria-label="On this page">
          <div className="docs-toc-inner">
            <h2 className="toc-title">On this page</h2>
            <ul>
              {page.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <Footer />
    </>
  );
}
