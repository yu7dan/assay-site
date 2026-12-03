import type { ReactNode } from "react";
import { AlertTriangle, Info } from "lucide-react";
import type { Page, Section } from "@/lib/docs";

function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function CodeCard({ language, code }: { language: string; code: string }) {
  return (
    <div className="code-box-dark">
      <div className="code-box-head">
        <span>{language === "terminal" ? "terminal" : language}</span>
        <span>assay</span>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Block({ block }: { block: Section["body"][number] }): ReactNode {
  switch (block.kind) {
    case "p":
      return (
        <p className="doc-p">
          <Inline text={block.text} />
        </p>
      );

    case "h3":
      return (
        <h3
          id={block.id}
          style={{
            margin: "24px 0 10px",
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: "-0.015em",
            color: "var(--ink-1)",
          }}
        >
          {block.text}
        </h3>
      );

    case "code":
      return <CodeCard language={block.lang} code={block.code} />;

    case "note":
      return (
        <div
          className={`doc-callout ${block.warn ? "" : "pos"}`}
          style={
            block.warn
              ? {
                  background: "var(--warn-soft)",
                  borderColor: "rgba(217, 119, 6, 0.25)",
                }
              : undefined
          }
        >
          {block.warn ? (
            <AlertTriangle
              size={18}
              strokeWidth={2}
              style={{ color: "var(--warn-text)" }}
              aria-hidden
            />
          ) : (
            <Info size={18} strokeWidth={2} aria-hidden />
          )}
          <div>
            <strong>{block.warn ? "Caution: " : "Note: "}</strong>
            <Inline text={block.text} />
          </div>
        </div>
      );

    case "list":
      return (
        <ul
          style={{
            margin: "0 0 18px",
            paddingLeft: 20,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            color: "var(--ink-2)",
            fontSize: 15,
            lineHeight: 1.65,
          }}
        >
          {block.items.map((item) => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );

    case "table":
      return (
        <div className="doc-tbl-wrap">
          <table className="doc-tbl">
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      {j === 0 ? <b>{cell}</b> : <Inline text={cell} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "formula":
      return <CodeCard language="formula" code={block.text} />;

    case "stats":
      return (
        <div className="doc-tbl-wrap">
          <table className="doc-tbl">
            <tbody>
              {block.rows.map(([k, v]) => (
                <tr key={k}>
                  <td>
                    <b>{k}</b>
                  </td>
                  <td>
                    <span className="code-badge">{v}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    default:
      return null;
  }
}

export function DocBody({
  page,
  groupTitle,
}: {
  page: Page;
  groupTitle?: string;
}) {
  return (
    <article>
      {groupTitle ? <div className="doc-crumb">{groupTitle}</div> : null}
      <h1 className="doc-h1">{page.title}</h1>
      <p className="doc-lede">{page.lede}</p>

      {page.sections.map((section) => (
        <section key={section.id} id={section.id}>
          <h2 className="doc-h2" id={`${section.id}-title`}>
            {section.title}
          </h2>
          {section.body.map((block, i) => (
            <Block block={block} key={i} />
          ))}
        </section>
      ))}
    </article>
  );
}
