import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Divider } from "@astryxdesign/core/Divider";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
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

/**
 * The reference. Three columns, kept: the tree on the left, one page in the
 * middle at a readable measure, and where-you-are on the right.
 *
 * The shape is the part that works, so it stayed. What changed is that the
 * columns now sit on the site masthead and colophon, and the prose renders
 * through Astryx primitives instead of a parallel set of hand-written doc
 * styles — one set of tokens instead of two.
 */
export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const key = slug?.join("/") || flatPages[0].slug;
  const page = findPage(key);
  if (!page) notFound();

  const { prev, next } = neighbours(key);

  return (
    <>
      <SiteNav current="/docs" />
      <div className="docs-shell">
        {/* --------------------------------------------------- left sidebar */}
        <aside className="docs-rail" aria-label="Documentation">
          <VStack gap={6} className="docs-rail-inner">
            {groups.map((group) => (
              <VStack gap={2} key={group.title}>
                <p className="font-mono text-2xs uppercase tracking-widest text-secondary">
                  {group.title}
                </p>
                <VStack gap={0}>
                  {group.pages.map((p) => {
                    const active = p.slug === key;
                    return (
                      <Link
                        key={p.slug}
                        href={`/docs/${p.slug}`}
                        className="side-link"
                        aria-current={active ? "page" : undefined}
                      >
                        {p.nav}
                      </Link>
                    );
                  })}
                </VStack>
              </VStack>
            ))}
          </VStack>
        </aside>

        {/* ------------------------------------------------------ the article */}
        <main className="docs-main">
          <VStack gap={8}>
            <DocBody page={page} />

            <VStack gap={4}>
              <Divider />
              <Grid columns={{ minWidth: 220 }} gap={4}>
                {prev ? (
                  <ClickableCard
                    href={`/docs/${prev.slug}`}
                    label={`Previous: ${prev.title}`}
                    padding={4}
                  >
                    <VStack gap={1}>
                      <p className="font-mono text-2xs uppercase tracking-widest text-secondary">
                        Previous
                      </p>
                      <Text type="label">{prev.title}</Text>
                    </VStack>
                  </ClickableCard>
                ) : (
                  <span />
                )}
                {next ? (
                  <ClickableCard
                    href={`/docs/${next.slug}`}
                    label={`Next: ${next.title}`}
                    padding={4}
                  >
                    <VStack gap={1}>
                      <p className="font-mono text-2xs uppercase tracking-widest text-secondary">
                        Next
                      </p>
                      <Text type="label">{next.title}</Text>
                    </VStack>
                  </ClickableCard>
                ) : (
                  <span />
                )}
              </Grid>
            </VStack>
          </VStack>
        </main>

        {/* ------------------------------------------------- right hand TOC */}
        <aside className="docs-toc" aria-label="On this page">
          <VStack gap={2} className="docs-toc-inner">
            <p className="font-mono text-2xs uppercase tracking-widest text-secondary">
              On this page
            </p>
            {page.sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="side-link">
                {s.title}
              </a>
            ))}
          </VStack>
        </aside>
      </div>
      <SiteFooter />
    </>
  );
}
