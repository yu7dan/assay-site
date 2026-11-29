import type { Page, Section } from "@/lib/docs";

/** Render one content block. Kept flat and explicit so the source stays readable. */
/** Render `inline code` inside a paragraph, without pulling in a markdown lib. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i} className="doc-inline-code">{part.slice(1, -1)}</code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function Block({ block }: { block: Section["body"][number] }) {
  switch (block.kind) {
    case "p":
      return (
        <p className="doc-p">
          <Inline text={block.text} />
        </p>
      );
    case "h3":
      return <h3 className="doc-h3" id={block.id}>{block.text}</h3>;
    case "code":
      return (
        <div className="doc-code">
          <div className="doc-code-cap">{block.lang}</div>
          <pre><code>{block.code}</code></pre>
        </div>
      );
    case "note":
      return (
        <div className={`doc-note${block.warn ? " warn" : ""}`}>
          <Inline text={block.text} />
        </div>
      );
    case "list":
      return (
        <ul className="doc-list">
          {block.items.map((it) => <li key={it}>{it}</li>)}
        </ul>
      );
    case "table":
      return (
        <div className="doc-table">
          <table>
            <thead>
              <tr>{block.head.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className={j === 0 ? "cell-key" : ""}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "formula":
      return <div className="doc-formula">{block.text}</div>;
    case "stats":
      return (
        <dl className="doc-stats">
          {block.rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      );
    default:
      return null;
  }
}

export function DocBody({ page }: { page: Page }) {
  return (
    <article className="doc-article">
      <header className="doc-article-head">
        <h1>{page.title}</h1>
        <p className="doc-lede">{page.lede}</p>
      </header>

      {page.sections.map((section) => (
        <section className="doc-sec" id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          {section.body.map((block, i) => <Block block={block} key={i} />)}
        </section>
      ))}
    </article>
  );
}
