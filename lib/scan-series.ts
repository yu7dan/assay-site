import scan1201 from "./data/scan-2026-12-01.json";
import scan1202 from "./data/scan-2026-12-02.json";
import scan1203 from "./data/scan-2026-12-03.json";
import scan1204 from "./data/scan-2026-12-04.json";

/**
 * Daily/day-level Finney snapshots written by `assay scan`.
 *
 * These cover the network as each pass found it (96 / 130 / 131 / 132 subnets)
 * and are the only reason every subnet page can plot a real multi-point curve:
 * the 12-hour intraday series in `reports/series-*.csv` tracks just 32 subnets.
 *
 * A pass is a panel, not the network: only the newest read every subnet the
 * chain listed, which is why `lib/scan-coverage.ts` takes the site's coverage
 * sentence from that one and never from the array as a whole.
 *
 * Nothing here is interpolated. A subnet read on only two of the four days gets
 * exactly two points.
 *
 * The list is also the site's one answer to "how many subnets exist": a pass
 * carries its own `count` (what it read) and, since 0.9.47, the registry size it
 * was drawn from. `lib/scan-coverage.ts` turns those two into every coverage
 * sentence on the site, so adding a pass here adds it everywhere.
 */
export type DailySeriesPoint = {
  /** ISO date, e.g. `2026-12-02` — used for ordering and de-duplication. */
  observed_at: string;
  /** Axis label, e.g. `12/02`. */
  label: string;
  earning_miners: number;
  registered_miners: number;
  validators: number;
  earning_fraction_pct: number;
  earning_gini: number;
  top1_pct: number;
};

type ScanSubnet = {
  netuid: number;
  earning_miners?: number | null;
  registered_miners?: number | null;
  validators?: number | null;
  earning_fraction?: number | null;
  earning_gini?: number | null;
  top1_of_earning?: number | null;
};

type ScanFile = {
  /** How many subnets the pass read. */
  count?: number;
  /** The registry size read in the same call; absent on passes before 0.9.47. */
  registered?: number | null;
  subnets?: ScanSubnet[];
};

/** One dated network read, with the two numbers a coverage claim needs. */
export type NetworkScan = {
  date: string;
  label: string;
  /** The pass's own numerator: the rows it contains. */
  read: number;
  /** Its denominator, or `null` when the pass predates the stamp or read a panel. */
  registered: number | null;
  file: ScanFile;
};

function scan(date: string, file: ScanFile): NetworkScan {
  const rows = file.subnets ?? [];
  return {
    date,
    label: `${date.slice(5, 7)}/${date.slice(8, 10)}`,
    // The rows are the numerator, not `count`: a file whose header and body
    // disagreed would otherwise report a number it does not contain.
    read: rows.length,
    registered:
      typeof file.registered === "number" && file.registered > 0
        ? file.registered
        : null,
    file,
  };
}

/** Oldest first — the order the recorder wrote them. */
export const NETWORK_SCANS: NetworkScan[] = [
  scan("2026-12-01", scan1201 as ScanFile),
  scan("2026-12-02", scan1202 as ScanFile),
  scan("2026-12-03", scan1203 as ScanFile),
  scan("2026-12-04", scan1204 as ScanFile),
];

function num(value: number | null | undefined, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

let cached: Map<number, DailySeriesPoint[]> | null = null;

function build(): Map<number, DailySeriesPoint[]> {
  const map = new Map<number, DailySeriesPoint[]>();

  for (const snapshot of NETWORK_SCANS) {
    for (const subnet of snapshot.file.subnets ?? []) {
      const list = map.get(subnet.netuid) ?? [];
      list.push({
        observed_at: snapshot.date,
        label: snapshot.label,
        earning_miners: num(subnet.earning_miners),
        registered_miners: num(subnet.registered_miners),
        validators: num(subnet.validators),
        earning_fraction_pct: Number((num(subnet.earning_fraction) * 100).toFixed(2)),
        earning_gini: Number(num(subnet.earning_gini).toFixed(4)),
        top1_pct: Number((num(subnet.top1_of_earning) * 100).toFixed(2)),
      });
      map.set(subnet.netuid, list);
    }
  }

  for (const [netuid, points] of map) {
    points.sort((a, b) => (a.observed_at < b.observed_at ? -1 : 1));
    map.set(netuid, points);
  }

  return map;
}

/** Real day-level observations for one subnet (2–4 points, never padded). */
export function getDailySeries(netuid: number): DailySeriesPoint[] {
  if (!cached) cached = build();
  return cached.get(netuid) ?? [];
}

/** Every netuid with at least one day-level observation. */
export function getDailySeriesNetuids(): number[] {
  if (!cached) cached = build();
  return [...cached.keys()].sort((a, b) => a - b);
}
