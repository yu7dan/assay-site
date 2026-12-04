/**
 * A captured session, split into the three shapes of line a terminal prints.
 *
 * The Audit Studio shows what commands actually printed, and several of those
 * commands draw tables: `assay conformance` and `assay run --diff` align columns
 * with spaces, `assay health` and `assay report` print markdown. Both are
 * columns, and columns do not survive a proportional measure. Measured at 390
 * on the health panel: the row `| SN82 Noah | nearly full | 1 | 78 | 4% | 0.9900
 * | 66 |` broke after `4%`, so `0.9900` and `66` — one subnet's burn and age —
 * landed on the next line starting under `| SN82 Noah |`.
 *
 * The bytes are the evidence, so they are not re-flowed into cells on a guess.
 * A block of *values* is set in `pre` and scrolls inside its own box — the rule
 * this site already applies to a wide comparison table — while prose keeps
 * wrapping, because a PASS criterion or a caveat is longer than any card and a
 * horizontal scrollbar on a sentence is worse than a second line.
 *
 * A block is a table only if it is a table of *figures*: every row has three or
 * more cells, at least one cell is a bare number, and no cell is a sentence. The
 * number is the test because a number under the wrong heading is the misread
 * this file exists for — `0.9900` read as another subnet's burn is a false
 * statement about the chain, while a wrapped criterion is only ugly. So
 * `assay conformance`'s `PASS  receiver binding  receiver is part of the signed
 * payload` still wraps, and the diff's `honest_baseline  PASS  0.000` keeps its
 * columns.
 *
 * A block is decided as a whole, not per line: a header held in `pre` over rows
 * that wrap would line up with nothing.
 */

export type TranscriptBlock =
  /** Lines that read as prose: wrapped, never scrolled. */
  | { kind: "text"; text: string }
  /** Rows whose spacing carries the meaning: kept byte for byte, scrolled. */
  | { kind: "table"; text: string }
  /** A separator too wide for the card: clipped and swipeable, but not dimmed. */
  | { kind: "rule"; text: string };

/** What separates two cells: the command pads columns with two or more spaces. */
const CELL_GAP = /\s{2,}/;

/** A full-width separator: box drawing, ASCII dashes, or a markdown rule. */
const RULE_LINE = /^\s*[─━═\-_=]{8,}\s*$/;

/**
 * The longest cell a table can hold on the narrowest card.
 *
 * At 390 the transcript box is 316px wide and the monospace face measures about
 * 7.7px a character, so one line holds roughly 41. A cell longer than that is a
 * sentence, and `assay report` puts a whole criterion in every row; a table of
 * those cannot be shown in a column at any width, so it wraps instead.
 */
const VALUE = 40;

/** A cell that carries a figure — what a column is for. `0.9900`, `+0.000`, `4%`. */
const NUMBER = /^[+-]?\d+(?:\.\d+)?%?$/;

/** The cells of a markdown row, which are delimited and need no guessing. */
function pipeCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** The cells of a space-aligned row, which are runs of two or more spaces. */
function gapCells(line: string): string[] {
  return line.trim().split(CELL_GAP);
}

/**
 * Could this line be a row of a table?
 *
 * `·` disqualifies a line. The commands put two spaces around a middot when they
 * join clauses — `assay fidelity  ·  netuid 64  ·  finney`, `**assay health** · 1
 * of 130 subnets read  ·  payout through 2026-12-04` — and those are sentences
 * with parts, not columns.
 */
function rowish(line: string): boolean {
  const text = line.trim();
  if (!text || text.includes("·")) return false;
  if (text.startsWith("|")) return true;
  return gapCells(line).length >= 3;
}

const cellsOf = (line: string) => (line.trim().startsWith("|") ? pipeCells(line) : gapCells(line));

export function transcriptBlocks(output: string): TranscriptBlock[] {
  const lines = output.split("\n");
  const row = lines.map(rowish);

  // A rule line belongs to the table it separates. Left out, the header and its
  // rows would be scroll boxes that move apart, and the columns would line up
  // only at offset zero. Extend until nothing changes, so a rule between two
  // table blocks joins them rather than splitting the table in two.
  for (let grew = true; grew; ) {
    grew = false;
    for (let i = 0; i < lines.length; i++) {
      if (row[i] || !RULE_LINE.test(lines[i])) continue;
      if (row[i - 1] || row[i + 1]) {
        row[i] = true;
        grew = true;
      }
    }
  }

  const blocks: TranscriptBlock[] = [];
  for (let i = 0; i < lines.length; ) {
    let end = i + 1;
    while (end < lines.length && row[end] === row[i]) end++;

    const chunk = lines.slice(i, end);
    const rows = chunk.filter((line) => !RULE_LINE.test(line));
    const cells = rows.flatMap(cellsOf);
    const kind =
      row[i] && cells.length > 0 && cells.every((cell) => cell.length <= VALUE) && cells.some((cell) => NUMBER.test(cell))
        ? "table"
        : "text";

    for (const line of chunk) {
      // A separator outside a table is still not prose: it is one drawn line,
      // and wrapping it turns one rule into two.
      const lineKind = kind === "table" ? "table" : RULE_LINE.test(line) ? "rule" : "text";
      const last = blocks[blocks.length - 1];
      if (last?.kind === lineKind) last.text += `\n${line}`;
      else blocks.push({ kind: lineKind, text: line });
    }
    i = end;
  }
  return blocks;
}
