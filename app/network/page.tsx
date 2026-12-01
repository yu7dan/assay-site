import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band, BandEyebrow } from "@/components/band";
import { PageHead } from "@/components/page-head";
import health from "@/lib/data/health-2026-12-02.json";

export const metadata: Metadata = {
  title: "The network",
  description:
    "Every Bittensor subnet, staged by what a new miner would actually find: free UID slots, miners paid in the last epoch, the largest miner's share, and when the subnet was created.",
};

export const dynamic = "force-static";

type Row = {
  netuid: number;
  name: string;
  stage: string;
  state: string;
  free_slots: number | null;
  max_slots: number | null;
  registered: number | null;
  paid_miners: number | null;
  top1_share: number | null;
  emission: number | null;
  burn_tao: number | null;
  age_days: number | null;
  sampled: string | null;
  enterable: boolean;
};

const rows = (health.subnets as Row[]) ?? [];
const counts = health.counts as Record<string, number>;
const asOf = health.as_of_scan as string | null;

/** The stages in the order a newcomer cares about, with the sentence that
 * explains what the label means. A label with no explanation is what makes a
 * tool feel like an oracle. */
const STAGES: { key: string; label: string; blurb: string }[] = [
  {
    key: "launched",
    label: "just launched",
    blurb: "Young, paying two or more miners, slots still free. The window where entry costs least.",
  },
  {
    key: "open",
    label: "open",
    blurb: "Established and paying, with room left. Less exciting than a launch and usually the safer entry.",
  },
  {
    key: "nearly-full",
    label: "nearly full",
    blurb: "Paying, and under 10% of slots are free.",
  },
  {
    key: "new",
    label: "new",
    blurb: "Registered within 30 days and nobody is paid yet. Too early to read the zero.",
  },
  {
    key: "listed",
    label: "listed",
    blurb: "No free slots and paying. Waiting is the only entry.",
  },
  {
    key: "held",
    label: "one miner held",
    blurb: "Exactly one miner is paid; the paid set is a set of one.",
  },
  {
    key: "void",
    label: "void",
    blurb: "Older than 30 days and nobody is paid. Not a slow start — a state.",
  },
];

const fmt = {
  int: (n: number | null) => (n === null ? "—" : n.toLocaleString("en-US")),
  pct: (n: number | null) => (n === null ? "—" : `${(n * 100).toFixed(0)}%`),
  tao: (n: number | null) => (n === null ? "—" : n < 0.01 ? n.toFixed(5) : n.toFixed(3)),
  age: (n: number | null) => (n === null ? "—" : n < 1 ? "<1d" : `${Math.round(n)}d`),
};

const voidCount = counts.void ?? 0;
const total = rows.length;
const freeAndPaying = rows.filter((r) => r.enterable).length;

export default function Network() {
  return (
    <>
      <SiteNav current="/network" />
      <main>
        <Band gap={4} measure={1000}>
          <PageHead
            crumb="The network"
            kicker={asOf ? `assay health · read ${asOf}` : "assay health"}
            title="Every subnet, staged by what a new miner would actually find."
            lede={
              <>
                <p>
                  Not a ranking. Each row is four chain facts — free UID slots, how
                  many miners were paid in the last epoch, the largest miner&apos;s
                  share of that paid set, and when the subnet was registered — plus a
                  sentence saying what those four add up to.
                </p>
                <p>
                  There is no score. A score invites its own optimisation: an owner
                  tunes the subnet until the number moves, and then the number stops
                  meaning anything. None of the four facts above can be changed by
                  editing a description.
                </p>
              </>
            }
          />
        </Band>

        <Band divided gap={5} measure={1000}>
          <BandEyebrow>coverage, before anything else</BandEyebrow>
          <div className="net-figures">
            <div>
              <b>{total}</b>
              <span>subnets on the chain</span>
            </div>
            <div>
              <b>{freeAndPaying}</b>
              <span>a new miner can enter today</span>
            </div>
            <div>
              <b>{voidCount}</b>
              <span>pay no miner at all</span>
            </div>
            <div>
              <b>{counts.held ?? 0}</b>
              <span>pay exactly one miner</span>
            </div>
          </div>
          <p className="net-note">
            “Pays no miner” is a statement about the epoch observed, not proof a
            subnet is abandoned. A zero is a fact about that epoch; the{" "}
            {counts.new ?? 0} subnets inside their first 30 days are counted
            separately, because on those a zero means nothing yet.
          </p>
        </Band>

        <Band divided gap={5} measure={1000}>
          <BandEyebrow>the stages</BandEyebrow>
          <div className="net-stages">
            {STAGES.filter((s) => (counts[s.key] ?? 0) > 0).map((s) => (
              <div key={s.key} className={`net-stage net-stage-${s.key}`}>
                <div className="net-stage-head">
                  <span className="net-stage-name">{s.label}</span>
                  <span className="net-stage-count">{counts[s.key]}</span>
                </div>
                <p>{s.blurb}</p>
              </div>
            ))}
          </div>
        </Band>

        <Band divided gap={5} measure={1000}>
          <BandEyebrow>enterable today · free slots and at least two miners paid</BandEyebrow>
          <div className="net-scroll"><table className="net-table">
            <thead>
              <tr>
                <th>subnet</th>
                <th className="num">free</th>
                <th className="num">paid</th>
                <th className="num">top-1</th>
                <th className="num">burn (TAO)</th>
                <th className="num">age</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((r) => r.enterable)
                .map((r) => (
                  <tr key={r.netuid}>
                    <td>
                      <span className="net-id">SN{r.netuid}</span> {r.name}
                    </td>
                    <td className="num">
                      {fmt.int(r.free_slots)}
                      <span className="net-of">/{fmt.int(r.max_slots)}</span>
                    </td>
                    <td className="num">{fmt.int(r.paid_miners)}</td>
                    <td className="num">{fmt.pct(r.top1_share)}</td>
                    <td className="num">{fmt.tao(r.burn_tao)}</td>
                    <td className="num">{fmt.age(r.age_days)}</td>
                  </tr>
                ))}
            </tbody>
          </table></div>
          <p className="net-note">
            &ldquo;Burn&rdquo; is what registering one UID costs at the moment of the
            read — it floats with demand, so it is a snapshot, not a price list.
          </p>
        </Band>

        <Band divided gap={5} measure={1000}>
          <BandEyebrow>
            the rest · every subnet, in stage order
          </BandEyebrow>
          <div className="net-scroll"><table className="net-table net-table-dense">
            <thead>
              <tr>
                <th>subnet</th>
                <th>stage</th>
                <th className="num">free</th>
                <th className="num">paid</th>
                <th className="num">top-1</th>
                <th className="num">age</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((r) => !r.enterable)
                .map((r) => (
                  <tr key={r.netuid}>
                    <td>
                      <span className="net-id">SN{r.netuid}</span> {r.name}
                    </td>
                    <td>
                      <span className={`net-pill net-pill-${r.stage}`}>
                        {STAGES.find((s) => s.key === r.stage)?.label ?? r.stage}
                      </span>
                    </td>
                    <td className="num">{fmt.int(r.free_slots)}</td>
                    <td className="num">{fmt.int(r.paid_miners)}</td>
                    <td className="num">{fmt.pct(r.top1_share)}</td>
                    <td className="num">{fmt.age(r.age_days)}</td>
                  </tr>
                ))}
            </tbody>
          </table></div>
        </Band>

        <Band gap={4} measure={1000}>
          <p className="net-close">
            Produced by <code>assay health</code>. The thresholds that decide each
            stage are named constants in the package, and{" "}
            <code>tests/test_health.py</code> pins the boundaries that decide a live
            subnet&apos;s label: exactly half is not concentrated, one free seat is
            not room, and an unknown age falls back to <code>void</code> rather than{" "}
            <code>new</code>.
          </p>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
