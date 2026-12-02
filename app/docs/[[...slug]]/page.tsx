import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DocsShell } from "@/components/docs-shell";
import { DocBody } from "@/components/doc-body";
import { flatPages, findPage, groups, neighbours } from "@/lib/docs";

type Params = { slug?: string[] };

export function generateStaticParams(): Params[] {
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
  const groupTitle =
    groups.find((g) => g.pages.some((p) => p.slug === key))?.title ??
    "Developer Guides";
  const toc = page.sections.map((s) => ({ id: s.id, label: s.title }));

  return (
    <>
      <SiteNav />
      <DocsShell activeHref={`/docs/${key}`} toc={toc}>
        <DocBody page={page} groupTitle={groupTitle} />

        <div className="doc-pager">
          {prev ? (
            <Link href={`/docs/${prev.slug}`} className="pager-card">
              <span>Previous</span>
              <strong>← {prev.title}</strong>
            </Link>
          ) : (
            <Link href="/tools/check" className="pager-card">
              <span>Developer Audit Studio</span>
              <strong>← Open Audit Studio</strong>
            </Link>
          )}
          {next ? (
            <Link href={`/docs/${next.slug}`} className="pager-card r">
              <span>Next</span>
              <strong>{next.title} →</strong>
            </Link>
          ) : (
            <Link href="/subnets/supply" className="pager-card r">
              <span>On-Chain Research</span>
              <strong>Supply 130 Research →</strong>
            </Link>
          )}
        </div>
      </DocsShell>
      <SiteFooter />
    </>
  );
}
