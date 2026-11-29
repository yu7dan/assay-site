const rows = [
  { s: "honest_baseline", a: "0.000", b: "0.000", c: "0.000", ok: [true, true, true] },
  { s: "lazy_miner", a: "0.500", b: "0.000", c: "0.000", ok: [false, true, true] },
  { s: "weight_copying", a: "1.000", b: "0.958", c: "0.000", ok: [false, false, true] },
  { s: "collusion_ring", a: "6.40×", b: "3.20×", c: "0.00×", ok: [false, false, true] },
  { s: "sybil_farm", a: "1.000", b: "0.556", c: "0.113", ok: [false, false, true] },
  { s: "stale_replay", a: "1.000", b: "0.996", c: "0.000", ok: [false, false, true] },
  { s: "noise_flood", a: "0.500", b: "0.121", c: "0.000", ok: [false, false, true] },
];

/**
 * The comparison table. Same scenarios, same seed, three policies — the point is
 * the middle column, because it is what a competent first pass produces and it
 * still loses five of seven.
 */
export function Evidence() {
  return (
    <section className="evidence-stage section-shell" id="evidence" aria-labelledby="evidence-title">
      <div className="evidence-head">
        <p className="eyebrow">Evidence</p>
        <h2 id="evidence-title">Same suite.<br /><span>Only the policy differs.</span></h2>
        <p className="evidence-lede">
          Three reference mechanisms at three levels of care. The middle column is the one
          that matters: honest quality scoring, median of three samples, empty submissions
          rejected — and still five of seven broken.
        </p>
      </div>

      <div className="evidence-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Scenario</th>
              <th scope="col">naive flat</th>
              <th scope="col">quality only</th>
              <th scope="col">hardened</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.s}>
                <th scope="row">{r.s}</th>
                <td className={r.ok[0] ? "pass" : "fail"}>{r.a}</td>
                <td className={r.ok[1] ? "pass" : "fail"}>{r.b}</td>
                <td className={r.ok[2] ? "pass" : "fail"}>{r.c}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">result</th>
              <td className="fail">6 broken</td>
              <td className="fail">5 broken</td>
              <td className="pass">all held</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="evidence-note">
        The distance between <code>quality_only</code> and <code>hardened</code> is four
        checks, not a research project: payload freshness, content deduplication, a quality
        floor, and median-of-k sampling.
      </p>
    </section>
  );
}
