import type { ReactNode } from "react";

/**
 * A row whose description wraps.
 *
 * These two lists were built on Astryx's `Item`, which lays a label, a
 * description and an end badge on one line and ellipsises whatever does not fit.
 * Measured on the live page, the label column collapsed to 29px — `Deduplication`
 * rendered as `D...` — and the long ORO reading lost its last 78px. The rows were
 * not merely tight; they were dropping text.
 *
 * A description is prose, and prose does not belong in a column that has to share
 * a line with a badge. Here the label and the tag sit on one line and the
 * description owns the next, full width, wrapping as far as it needs.
 *
 * `dl`/`dt`/`dd` rather than divs: this is a term and its explanation, which is
 * what a description list is for, and no component library changes that.
 */
export function ReadingList({ children }: { children: ReactNode }) {
  return <dl className="reading-list">{children}</dl>;
}

export function Reading({
  term,
  tag,
  children,
}: {
  term: ReactNode;
  tag?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="reading">
      <dt className="reading-term">
        <span className="reading-term-text">{term}</span>
        {tag ? <span className="reading-tag">{tag}</span> : null}
      </dt>
      <dd className="reading-body">{children}</dd>
    </div>
  );
}

/**
 * A numbered list where each step is a bold lead-in and a sentence that wraps.
 *
 * Same failure as above, one step removed: a `List listStyle="decimal"` with
 * `Item label description` gave the label 29px and the description the same,
 * because the two shared a line. Here the number is a column, the lead-in starts
 * the sentence, and the sentence runs to the measure.
 */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="steps">{children}</ol>;
}

export function Step({
  lead,
  children,
}: {
  lead: string;
  children: ReactNode;
}) {
  return (
    <li className="step">
      <strong className="step-lead">{lead}</strong>{" "}
      <span className="step-body">{children}</span>
    </li>
  );
}
