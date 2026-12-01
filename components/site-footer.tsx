import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { BrandLockup } from "./brand-lockup";
import { ASSAY_VERSION } from "@/lib/version";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Data — scan, rate, history", href: "/data" },
      { label: "Check — point it at a repo", href: "/check" },
      { label: "Documentation", href: "/docs" },
    ],
  },
  {
    title: "Start",
    links: [
      { label: "Quickstart", href: "/docs/quickstart" },
      { label: "Installation", href: "/docs/installation" },
      { label: "Command reference", href: "/docs/cli" },
      { label: "Writing an adapter", href: "/docs/adapter" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", href: "https://github.com/yu7dan/assay", external: true },
      { label: "PyPI", href: "https://pypi.org/project/assay-bittensor/", external: true },
      { label: "Issues", href: "https://github.com/yu7dan/assay/issues", external: true },
      {
        label: "MIT licence",
        href: "https://github.com/yu7dan/assay/blob/main/LICENSE",
        external: true,
      },
    ],
  },
];

/**
 * The colophon: three link columns, a plain statement of what the tool is, the
 * wordmark at the size the pixel face was drawn for.
 *
 * The "structure, not value" block is here rather than buried in a legal line
 * because it has to be reachable from every page — including the two that show
 * a number.
 */
export function SiteFooter() {
  return (
    <footer>
      <Divider />
      <Section variant="muted" paddingInline={6} paddingBlock={8}>
        <VStack gap={8} className="mx-auto w-full max-w-6xl">
          <Grid columns={{ minWidth: 200 }} gap={6}>
            <VStack gap={3} maxWidth={300}>
              <BrandLockup size={32} />
              <Text type="supporting" color="secondary" display="block">
                Adversarial testing for Bittensor subnet incentive mechanisms. Open
                source, MIT, and explicit about what it has not proven.
              </Text>
            </VStack>

            {columns.map((column) => (
              <VStack gap={2} key={column.title}>
                <p className="font-mono text-2xs uppercase tracking-widest text-secondary">
                  {column.title}
                </p>
                {column.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    type="body"
                    size="sm"
                    color="primary"
                    isExternalLink={"external" in link && Boolean(link.external)}
                  >
                    {link.label}
                  </Link>
                ))}
              </VStack>
            ))}
          </Grid>

          <VStack gap={3} maxWidth={620}>
            <Heading level={2} type="display-3">
              Structure, not value.
            </Heading>
            <Text type="body" color="secondary" display="block">
              Every number on this site describes how a subnet distributes its reward.
              None of it says whether the commodity is worth anything, and none of it is
              a price signal or investment advice.
            </Text>
          </VStack>

          <VStack gap={4}>
            <div className="overflow-hidden">
              <span className="brand-word brand-word--wordmark" aria-hidden="true">
                as2ay
              </span>
            </div>
            <Divider />
            <HStack
              gap={3}
              vAlign="center"
              hAlign="between"
              wrap="wrap"
              className="font-mono text-2xs uppercase tracking-widest text-secondary"
            >
              <HStack gap={3} wrap="wrap">
                <span>© 2026 as2ay</span>
                <span>MIT</span>
                <span>assay-bittensor {ASSAY_VERSION}</span>
              </HStack>
              <span>Detect · Measure · Report · Harden</span>
            </HStack>
          </VStack>
        </VStack>
      </Section>
    </footer>
  );
}
