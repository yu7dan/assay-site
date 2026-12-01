import { BandEyebrow } from "./band";

/**
 * One subnet's paid-set count across every read, with the point where the
 * reading reversed marked.
 *
 * The prose version of this story was three paragraphs long and a reader had to
 * hold five numbers in their head to see it. The claim is simple and visual — a
 * direction appeared and was then overturned — so it is drawn: five reads along
 * an axis, the count as bars, the top share as a line above them, and the two
 * competing readings named at the points where they were computed.
 *
 * The geometry is the data: bar heights are the counts, line position is the
 * share. Nothing is smoothed or interpolated between reads — a reader can count
 * the bars and check them against the CSV, which is the only reason a chart
 * belongs on a page like this.
 */
export type Read = {
  block: number;
  paid: number;
  share: number;
  /** What the series looked like if it had ended here. */
  looksLike?: string;
};

const INK = "#17172a";
const ACCENT = "#e44a0a";
const MUTED = "#a8a49c";
const GREEN = "#1c6b3c";

export function FlipChart({
  reads,
  maxPaid,
  title,
}: {
  reads: Read[];
  maxPaid: number;
  title: string;
}) {
  const W = 720;
  const H = 250;
  const padL = 54;
  const padR = 62;
  const barTop = 118;
  const barBase = 208;
  const span = W - padL - padR;
  const step = reads.length > 1 ? span / (reads.length - 1) : 0;
  const x = (i: number) => padL + i * step;
  const barW = Math.min(34, step * 0.42);

  // Bars are proportional to the paid count; the tallest read touches barTop.
  const barH = (n: number) => ((barBase - barTop) * n) / Math.max(maxPaid, 1);

  // The share line lives in the band above the bars, 0–100%.
  const lineTop = 60;
  const lineBot = 100;
  const yShare = (s: number) => lineBot - (lineBot - lineTop) * s;

  const path = reads
    .map((r, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${yShare(r.share).toFixed(1)}`)
    .join(" ");

  return (
    <figure className="flip">
      <figcaption className="flip-head">
        <BandEyebrow>netuid 2 · DaniLabs · five reads</BandEyebrow>
        <h3 className="flip-title">{title}</h3>
      </figcaption>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="flip-svg"
        role="img"
        aria-label={reads
          .map((r) => `block ${r.block}: ${r.paid} paid miners, top-1 ${(r.share * 100).toFixed(1)}%`)
          .join("; ")}
      >
        {/* share axis */}
        {[0, 0.5, 1].map((s) => (
          <g key={s}>
            <line
              x1={padL}
              x2={W - padR}
              y1={yShare(s)}
              y2={yShare(s)}
              stroke="#eee9e0"
              strokeWidth={1}
            />
            <text x={padL} y={yShare(s) - 4} className="flip-axis">
              {(s * 100).toFixed(0)}%
            </text>
          </g>
        ))}

        {/* the share line */}
        <path d={path} fill="none" stroke={MUTED} strokeWidth={1.6} strokeDasharray="3 3" />
        {reads.map((r, i) => (
          <circle key={i} cx={x(i)} cy={yShare(r.share)} r={3.2} fill={MUTED} />
        ))}

        {/* the paid counts */}
        {reads.map((r, i) => {
          const h = barH(r.paid);
          return (
            <g key={i}>
              <rect
                x={x(i) - barW / 2}
                y={barBase - h}
                width={barW}
                height={h}
                rx={2}
                fill={i === reads.length - 1 ? ACCENT : INK}
                opacity={i === reads.length - 1 ? 1 : 0.82}
              />
              <text
                x={x(i)}
                y={barBase - h - 7}
                textAnchor="middle"
                className="flip-value"
                fill={i === reads.length - 1 ? ACCENT : INK}
              >
                {r.paid}
              </text>
              <text x={x(i)} y={barBase + 16} textAnchor="middle" className="flip-block">
                {String(r.block).slice(-7).replace(/^(\d{3})(\d{4})$/, "$1,$2")}
              </text>
            </g>
          );
        })}

        {/* the readings that compete */}
        <g>
          <line
            x1={x(2)}
            x2={x(2)}
            y1={barTop - 34}
            y2={barBase + 26}
            stroke="#e2ddd4"
            strokeWidth={1}
          />
          <text x={x(2) + 8} y={barTop - 30} className="flip-note flip-note--narrow">
            narrowing
          </text>
        </g>
        <g>
          <text
            x={x(reads.length - 1)}
            y={barTop - 30}
            textAnchor="end"
            className="flip-note flip-note--wide"
          >
            widening
          </text>
        </g>
      </svg>

      <div className="flip-legend">
        <span>
          <i className="flip-key flip-key--bar" aria-hidden /> paid miners
        </span>
        <span>
          <i className="flip-key flip-key--line" aria-hidden /> top-1 share
        </span>
        <span className="flip-legend-note">
          Both labels were correct about the reads they were computed from.
        </span>
      </div>
    </figure>
  );
}
