"use client";

import { useCallback, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * A block of commands with one copy control.
 *
 * `CommandPanel` does one command with a tab strip — it is the install card on
 * the home page, and it earns its size there. A tools page usually needs four
 * or five commands in a row with nothing to switch between, so this is the
 * smaller shape: the whole block is copyable, comments included, because the
 * comments are the part a reader would otherwise retype wrong.
 *
 * Copy is one button and no dropdown: there is exactly one sensible thing to
 * copy here, and a menu would make the reader choose.
 */
export function CopyBlock({
  lines,
  caption,
}: {
  /** One entry per line. An empty string is a blank line. */
  lines: string[];
  caption?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard access can be denied (insecure context, permission). Fall
      // back to a hidden textarea so the button never silently does nothing.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }, [lines]);

  return (
    <div className="copyblock">
      <div className="copyblock-head">
        {caption ? <span className="copyblock-caption">{caption}</span> : <span />}
        <button type="button" className="copyblock-btn" onClick={copy}>
          {copied ? (
            <>
              <Check size={12} strokeWidth={2.6} aria-hidden /> Copied
            </>
          ) : (
            <>
              <Copy size={12} strokeWidth={2.4} aria-hidden /> Copy
            </>
          )}
        </button>
      </div>
      <pre className="copyblock-body">
        {lines.map((line, i) => (
          <span key={i} className={line.trimStart().startsWith("#") ? "cm" : undefined}>
            {line || " "}
            {"\n"}
          </span>
        ))}
      </pre>
    </div>
  );
}
