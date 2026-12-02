import { readFileSync } from "node:fs";
import path from "node:path";
import health from "@/lib/data/health-2026-12-02.json";
import type { SubnetRow } from "@/app/subnets/types";

export type SeriesPoint = {
  observed_at: string;
  label: string;
  block: number;
  earning_miners: number;
  registered_miners: number;
  validators: number;
  earning_fraction_pct: number;
  earning_gini: number;
  top1_pct: number;
};

let cachedSeries: Map<number, SeriesPoint[]> | null = null;

function loadSeriesMap(): Map<number, SeriesPoint[]> {
  if (cachedSeries) return cachedSeries;
  const map = new Map<number, SeriesPoint[]>();
  try {
    const csvPath = path.join(
      process.cwd(),
      "reports",
      "series-2026-12-02.csv",
    );
    const raw = readFileSync(csvPath, "utf8");
    const lines = raw.trim().split(/\r?\n/);
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",");
      if (cols.length < 11) continue;
      const netuid = Number(cols[0]);
      if (!Number.isFinite(netuid)) continue;
      const iso = cols[1];
      const block = Number(cols[2]) || 0;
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
        earning_miners: earning,
        registered_miners: reg,
        validators: val,
        earning_fraction_pct: Number((frac * 100).toFixed(2)),
        earning_gini: Number(gini.toFixed(3)),
        top1_pct: Number((top1 * 100).toFixed(1)),
      });
      map.set(netuid, list);
    }
  } catch {
    // Graceful empty fallback if CSV unavailable
  }
  cachedSeries = map;
  return map;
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

export function getSeriesForSubnet(netuid: number): SeriesPoint[] {
  return loadSeriesMap().get(netuid) ?? [];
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
