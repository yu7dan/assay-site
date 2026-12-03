import scan1201 from "./data/scan-2026-12-01.json";
import scan1202 from "./data/scan-2026-12-02.json";
import scan1203 from "./data/scan-2026-12-03.json";

/**
 * Daily/day-level Finney snapshots written by `assay scan`.
 *
 * These cover the whole network (96 / 130 / 131 subnets) and are the only
 * reason every subnet page can plot a real multi-point curve: the 12-hour
 * intraday series in `reports/series-*.csv` tracks just 32 subnets.
 *
 * Nothing here is interpolated. A subnet read on only two of the three days
 * gets exactly two points.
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

type ScanFile = { subnets?: ScanSubnet[] };

const SNAPSHOTS: { date: string; label: string; file: ScanFile }[] = [
  { date: "2026-12-01", label: "12/01", file: scan1201 as ScanFile },
  { date: "2026-12-02", label: "12/02", file: scan1202 as ScanFile },
  { date: "2026-12-03", label: "12/03", file: scan1203 as ScanFile },
];

function num(value: number | null | undefined, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

let cached: Map<number, DailySeriesPoint[]> | null = null;

function build(): Map<number, DailySeriesPoint[]> {
  const map = new Map<number, DailySeriesPoint[]>();

  for (const snapshot of SNAPSHOTS) {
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

/** Real day-level observations for one subnet (2–3 points, never padded). */
export function getDailySeries(netuid: number): DailySeriesPoint[] {
  if (!cached) cached = build();
  return cached.get(netuid) ?? [];
}

/** Every netuid with at least one day-level observation. */
export function getDailySeriesNetuids(): number[] {
  if (!cached) cached = build();
  return [...cached.keys()].sort((a, b) => a - b);
}
