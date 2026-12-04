import scanPrev from "./data/scan-2026-12-03.json";
import scanCurr from "./data/scan-2026-12-04.json";

/**
 * Real 1-day deltas between the last two `assay scan` network snapshots.
 *
 * Both files are whole-network Finney reads, so a subnet that appears in both
 * gets a delta computed from observed numbers only — no interpolation, no
 * "estimated" fallback. A subnet present in just one of the two returns null and
 * the UI omits the chip rather than printing a fake zero.
 */
export type DailyDelta = {
  paid: number;
  top1pp: number | null;
  gini: number | null;
  registered: number;
  fractionPp: number;
};

type ScanSubnet = {
  netuid: number;
  earning_miners?: number | null;
  registered_miners?: number | null;
  earning_fraction?: number | null;
  earning_gini?: number | null;
  top1_of_earning?: number | null;
};

type ScanFile = { subnets?: ScanSubnet[] };

export const DELTA_FROM = "2026-12-03";
export const DELTA_TO = "2026-12-04";

const prev = new Map<number, ScanSubnet>();
for (const s of (scanPrev as ScanFile).subnets ?? []) prev.set(s.netuid, s);

const curr = new Map<number, ScanSubnet>();
for (const s of (scanCurr as ScanFile).subnets ?? []) curr.set(s.netuid, s);

const num = (v: number | null | undefined): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

const deltas = new Map<number, DailyDelta>();
for (const [netuid, a] of prev) {
  const b = curr.get(netuid);
  if (!b) continue;

  const paidA = num(a.earning_miners);
  const paidB = num(b.earning_miners);
  if (paidA === null || paidB === null) continue;

  const top1A = num(a.top1_of_earning);
  const top1B = num(b.top1_of_earning);
  const giniA = num(a.earning_gini);
  const giniB = num(b.earning_gini);
  const fracA = num(a.earning_fraction);
  const fracB = num(b.earning_fraction);
  const regA = num(a.registered_miners) ?? 0;
  const regB = num(b.registered_miners) ?? 0;

  deltas.set(netuid, {
    paid: paidB - paidA,
    // Both sides must be comparable: a 0/1-miner set makes Top-1 arithmetic.
    top1pp:
      top1A !== null && top1B !== null && paidA >= 2 && paidB >= 2
        ? Number(((top1B - top1A) * 100).toFixed(1))
        : null,
    gini:
      giniA !== null && giniB !== null && paidA >= 2 && paidB >= 2
        ? Number((giniB - giniA).toFixed(3))
        : null,
    registered: regB - regA,
    fractionPp:
      fracA !== null && fracB !== null
        ? Number(((fracB - fracA) * 100).toFixed(2))
        : 0,
  });
}

export function getSubnetDelta(netuid: number): DailyDelta | null {
  return deltas.get(netuid) ?? null;
}

export function getDeltaCoverage(): { covered: number; total: number } {
  return { covered: deltas.size, total: prev.size };
}
