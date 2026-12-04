import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import health from "@/lib/data/health-2026-12-02.json";
import { getDailySeries } from "@/lib/scan-series";
import type { SubnetRow } from "@/app/subnets/types";

export type SeriesPoint = {
  observed_at: string;
  label: string;
  /** Block height — only intraday CSV reads carry one. */
  block: number | null;
  /** `intraday` = 12-hour `assay history` reads; `daily` = `assay scan` snapshot. */
  granularity: "intraday" | "daily";
  earning_miners: number;
  registered_miners: number;
  validators: number;
  earning_fraction_pct: number;
  earning_gini: number;
  top1_pct: number;
};

let cachedSeries: Map<number, SeriesPoint[]> | null = null;
let cachedFiles: string[] | null = null;

/**
 * Every dated `assay history --csv` export in `reports/`, merged.
 *
 * Each export is a cumulative dump of the recorder's store, so files overlap;
 * rows are de-duplicated on `netuid + observed_at` and sorted by time. Loading
 * all of them means a new export extends the intraday track without touching
 * code.
 */
function seriesFiles(): string[] {
  if (cachedFiles) return cachedFiles;
  try {
    cachedFiles = readdirSync(path.join(process.cwd(), "reports"))
      .filter((f) => /^series-\d{4}-\d{2}-\d{2}\.csv$/.test(f))
      .sort();
  } catch {
    cachedFiles = [];
  }
  return cachedFiles;
}

function loadSeriesMap(): Map<number, SeriesPoint[]> {
  if (cachedSeries) return cachedSeries;
  const map = new Map<number, SeriesPoint[]>();
  const seen = new Set<string>();

  for (const file of seriesFiles()) {
    let raw = "";
    try {
      raw = readFileSync(path.join(process.cwd(), "reports", file), "utf8");
    } catch {
      continue;
    }
    const lines = raw.trim().split(/\r?\n/);
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",");
      if (cols.length < 11) continue;
      const netuid = Number(cols[0]);
      if (!Number.isFinite(netuid)) continue;
      const iso = cols[1];
      const block = Number(cols[2]) || 0;
      // A read is identified by the subnet and when it was taken, not by the
      // block it saw: the recorder sometimes reads a block the chain had
      // already produced, and keying on `netuid@block` collapsed those two
      // passes into one, so this file counted fewer reads than the CSV holds
      // and disagreed with `assay status` about the same bytes. The dates are
      // what identify a read; the block is what it saw.
      const key = `${netuid}@${iso}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const reg = Number(cols[4]) || 0;
      const val = Number(cols[5]) || 0;
      const earning = Number(cols[6]) || 0;
      const frac = Number(cols[7]) || 0;
      const gini = Number(cols[8]) || 0;
      const top1 = Number(cols[9]) || 0;

      // Format short UTC timestamp like "11/29 09:43"
      const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
      const label = m ? `${m[2]}/${m[3]} ${m[4]}` : iso.slice(5, 16);

      const list = map.get(netuid) ?? [];
      list.push({
        observed_at: iso,
        label,
        block,
        granularity: "intraday",
        earning_miners: earning,
        registered_miners: reg,
        validators: val,
        earning_fraction_pct: Number((frac * 100).toFixed(2)),
        earning_gini: Number(gini.toFixed(3)),
        top1_pct: Number((top1 * 100).toFixed(1)),
      });
      map.set(netuid, list);
    }
  }

  for (const [netuid, list] of map) {
    list.sort((a, b) => (a.observed_at < b.observed_at ? -1 : 1));
    map.set(netuid, list);
  }

  cachedSeries = map;
  return map;
}

/** Headline numbers for the research page, computed from the real exports. */
/**
 * The CLI's own threshold (`MIN_POINTS_FOR_TREND` in `assay/history.py`): below
 * three observations a "direction" is two numbers and a guess. The site repeats
 * it here rather than inventing a friendlier one, and every page that counts
 * "subnets with a series" says which of the two it means.
 */
export const TREND_MIN_POINTS = 3;

export function getSeriesSummary(): {
  totalReads: number;
  trackedSubnets: number;
  readableSubnets: number;
  exports: number;
  firstAt: string | null;
  lastAt: string | null;
} {
  const map = loadSeriesMap();
  let totalReads = 0;
  let firstAt: string | null = null;
  let lastAt: string | null = null;
  for (const list of map.values()) {
    totalReads += list.length;
    for (const p of list) {
      if (!firstAt || p.observed_at < firstAt) firstAt = p.observed_at;
      if (!lastAt || p.observed_at > lastAt) lastAt = p.observed_at;
    }
  }
  let readableSubnets = 0;
  for (const list of map.values()) {
    if (list.length >= TREND_MIN_POINTS) readableSubnets += 1;
  }
  return {
    totalReads,
    trackedSubnets: map.size,
    readableSubnets,
    exports: seriesFiles().length,
    firstAt,
    lastAt,
  };
}

export function getAllSubnets(): SubnetRow[] {
  return (health.subnets as SubnetRow[]) ?? [];
}

export function getNetworkMeta() {
  return {
    asOf: (health.as_of_scan as string) ?? "2026-12-02",
    totalTao: (health.network_total_tao as number) ?? 0,
    totalSubnets: ((health.subnets as SubnetRow[]) ?? []).length,
  };
}

export function getSubnetById(netuid: number): SubnetRow | null {
  return getAllSubnets().find((s) => s.netuid === netuid) ?? null;
}

/**
 * Every subnet's real observation history, in one consistent shape.
 *
 * Layering rules — no interpolation, no padding, no synthetic points:
 *   1. The 12-hour `assay history` CSV wins when it has ≥ 2 reads (it carries
 *      real block heights), and any `assay scan` day-level snapshot taken after
 *      the last intraday read is appended so the curve reaches today.
 *   2. Otherwise the subnet gets its day-level `assay scan` snapshots only
 *      (2–3 points across 2026-12-01 → 2026-12-03).
 *
 * Before this, only 30 of 130 subnets had ≥ 2 points, so 100 subnet pages fell
 * back to a peer-comparison bar chart that meant something else entirely.
 */
export function getSeriesForSubnet(netuid: number): SeriesPoint[] {
  const intraday = loadSeriesMap().get(netuid) ?? [];
  const daily: SeriesPoint[] = getDailySeries(netuid).map((p) => ({
    observed_at: p.observed_at,
    label: p.label,
    block: null,
    granularity: "daily",
    earning_miners: p.earning_miners,
    registered_miners: p.registered_miners,
    validators: p.validators,
    earning_fraction_pct: p.earning_fraction_pct,
    earning_gini: p.earning_gini,
    top1_pct: p.top1_pct,
  }));

  if (intraday.length >= 2) {
    const lastDay = intraday[intraday.length - 1].observed_at.slice(0, 10);
    return [...intraday, ...daily.filter((d) => d.observed_at > lastDay)];
  }

  // One intraday read is still a real observation — keep it, then add days after it.
  if (intraday.length === 1) {
    const lastDay = intraday[0].observed_at.slice(0, 10);
    const merged = [
      intraday[0],
      ...daily.filter((d) => d.observed_at > lastDay),
    ];
    if (merged.length >= 2) return merged;
  }

  return daily;
}

export function getSubnetRank(netuid: number): {
  payoutRank: number;
  total: number;
  peers: SubnetRow[];
} {
  const all = getAllSubnets();
  const sorted = all
    .slice()
    .sort((a, b) => (b.miner_tao ?? -1) - (a.miner_tao ?? -1));
  const idx = sorted.findIndex((s) => s.netuid === netuid);
  const start = Math.max(0, idx - 3);
  const peers = sorted.slice(start, start + 7);
  return {
    payoutRank: idx >= 0 ? idx + 1 : all.length,
    total: all.length,
    peers,
  };
}
