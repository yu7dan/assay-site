"use client";

import { useEffect, useState } from "react";
import { Check, Code2, Copy } from "lucide-react";

type Lang = "python" | "yaml" | "bash" | "json" | "text";

let highlighterPromise: Promise<{
  codeToHtml: (
    code: string,
    opts: {
      lang: string;
      themes: { dark: string; light: string };
      defaultColor: false;
    },
  ) => string;
}> | null = null;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = import("shiki").then(({ createHighlighter }) =>
      createHighlighter({
        themes: ["github-dark-default", "github-light-default"],
        langs: ["python", "yaml", "bash", "json"],
      }),
    );
  }
  return highlighterPromise;
}

/**
 * Dual-theme Shiki code viewer with copy button.
 * Uses CSS variables (`--shiki-dark` / `--shiki-light`) so theme switches
 * update syntax colors instantly without re-tokenizing.
 */
export function ShikiCode({
  code,
  lang = "python",
  caption,
  maxHeight,
}: {
  code: string;
  lang?: Lang;
  caption?: string;
  maxHeight?: number | string;
}) {
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (lang === "text") {
      return;
    }
    getHighlighter()
      .then((hl) => {
        if (!active) return;
        const rendered = hl.codeToHtml(code, {
          lang,
          themes: {
            dark: "github-dark-default",
            light: "github-light-default",
          },
          defaultColor: false,
        });
        setHtml(rendered);
      })
      .catch(() => {
        if (active) setHtml(null);
      });
    return () => {
      active = false;
    };
  }, [code, lang]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* fallback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="shiki-card">
      <div className="shiki-head">
        <span className="shiki-caption">
          <Code2 size={12} strokeWidth={2.2} aria-hidden />
          <span>{caption ?? lang}</span>
          <span className="shiki-lang">{lang}</span>
        </span>
        <button
          type="button"
          className="shiki-copy"
          data-copied={copied}
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? (
            <>
              <Check size={12} strokeWidth={2.4} /> Copied
            </>
          ) : (
            <>
              <Copy size={12} strokeWidth={2} /> Copy
            </>
          )}
        </button>
      </div>
      <div
        className="shiki-body"
        style={
          maxHeight !== undefined
            ? { maxHeight, overflowY: "auto" }
            : undefined
        }
      >
        {lang !== "text" && html ? (
          <div
            className="shiki-html"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <pre className="shiki-fallback">
            <code>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
