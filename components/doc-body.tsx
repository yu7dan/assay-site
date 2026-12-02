import type { ReactNode } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Code } from "@astryxdesign/core/Code";
import { Banner } from "@astryxdesign/core/Banner";
import { List } from "@astryxdesign/core/List";
import { Item } from "@astryxdesign/core/Item";
import { VStack } from "@astryxdesign/core/VStack";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@astryxdesign/core/Table";
import type { Page, Section } from "@/lib/docs";
import { OutputBlock } from "./output-block";
import { ShikiCode } from "./shiki-code";

function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <Code key={i}>{part.slice(1, -1)}</Code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function mapLang(
  language: string,
): "python" | "yaml" | "bash" | "json" | "text" {
  const l = language.toLowerCase();
  if (l === "python" || l === "py") return "python";
  if (l === "yaml" || l === "yml") return "yaml";
  if (l === "bash" || l === "sh" || l === "shell") return "bash";
  if (l === "json") return "json";
  return "text";
}

function CodeSample({ language, code }: { language: string; code: string }) {
  if (language === "terminal") {
    return <OutputBlock code={code} maxHeight={520} />;
  }
  return (
    <ShikiCode
      code={code}
      lang={mapLang(language)}
      caption={language}
      maxHeight={520}
    />
  );
}

function Block({ block }: { block: Section["body"][number] }): ReactNode {
  switch (block.kind) {
    case "p":
      return (
        <Text as="p" type="body" display="block">
          <Inline text={block.text} />
        </Text>
      );

    case "h3":
      return (
        <Heading level={3} id={block.id}>
          {block.text}
        </Heading>
      );

    case "code":
      return <CodeSample language={block.lang} code={block.code} />;

    case "note":
      return (
        <Banner
          status={block.warn ? "warning" : "info"}
          title={block.warn ? "Caution" : "Note"}
          description={<Inline text={block.text} />}
        />
      );

    case "list":
      return (
        <List listStyle="disc" density="compact">
          {block.items.map((item) => (
            <Item key={item} label={<Inline text={item} />} />
          ))}
        </List>
      );

    case "table":
      return (
        <div className="table-scroll">
          <Table density="compact" dividers="rows" textOverflow="wrap">
            <TableHeader>
              <TableRow>
                {block.head.map((h) => (
                  <TableHeaderCell key={h}>{h}</TableHeaderCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.rows.map((row, i) => (
                <TableRow key={i}>
                  {row.map((cell, j) => (
                    <TableCell key={j}>
                      {j === 0 ? (
                        <Text type="body">{cell}</Text>
                      ) : (
                        <Text type="supporting" color="secondary">
                          {cell}
                        </Text>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      );

    case "formula":
      return <ShikiCode code={block.text} lang="text" caption="formula" />;

    case "stats":
      return (
        <div className="table-scroll">
          <Table density="compact" dividers="rows">
            <TableBody>
              {block.rows.map(([k, v]) => (
                <TableRow key={k}>
                  <TableCell>
                    <Text type="body">{k}</Text>
                  </TableCell>
                  <TableCell>
                    <Text type="code" hasTabularNumbers>
                      {v}
                    </Text>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      );

    default:
      return null;
  }
}

export function DocBody({ page }: { page: Page }) {
  return (
    <article>
      <VStack gap={3} className="border-b border-default pb-6">
        <Heading level={1}>{page.title}</Heading>
        <Text type="large" color="secondary" display="block">
          {page.lede}
        </Text>
      </VStack>

      <VStack gap={8} className="pt-8">
        {page.sections.map((section) => (
          <VStack gap={4} key={section.id} id={section.id}>
            <Heading level={2} id={`${section.id}-title`}>
              {section.title}
            </Heading>
            <VStack gap={4}>
              {section.body.map((block, i) => (
                <Block block={block} key={i} />
              ))}
            </VStack>
          </VStack>
        ))}
      </VStack>
    </article>
  );
}
