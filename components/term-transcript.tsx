"use client";

import { useEffect, useRef, useState } from "react";

import { transcriptBlocks } from "@/lib/transcript";

/**
 * One table's bytes, boxed so the columns survive a narrow card.
 *
 * The bytes stay in `pre` (see `lib/transcript.ts`), which means a table wider
 * than the card is not readable all at once — so the box says so: `data-more`
 * turns on a fade at the right edge, and a reader who swipes to the end gets the
 * last column undimmed because there is nothing past it. Without the fade the
 * card looked like a table that simply ended at `4%`, hiding the burn and age it
 * was printing.
 */
function TableBlock({ text }: { text: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > 1);
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="term-table" data-more={more ? "true" : undefined}>
      <div className="term-table-scroll" ref={scroller}>
        <pre>{text}</pre>
      </div>
      {more ? (
        <span className="term-table-more" aria-hidden>
          ›
        </span>
      ) : null}
    </div>
  );
}

/** A command's own bytes, laid out so a table stays a table. */
export function TermTranscript({ output }: { output: string }) {
  return (
    <>
      {transcriptBlocks(output).map((block, i) => {
        if (block.kind === "table") return <TableBlock text={block.text} key={i} />;
        if (block.kind === "rule")
          return (
            <div className="term-rule" key={i}>
              <pre>{block.text}</pre>
            </div>
          );
        return (
          <div className="term-text" key={i}>
            {block.text}
          </div>
        );
      })}
    </>
  );
}
