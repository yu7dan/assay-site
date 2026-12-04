import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { HomeInteractive, type HomeSubnet } from "@/components/home-interactive";
import health from "@/lib/data/health-2026-12-02.json";
import siteFacts from "@/lib/site-facts.json";
import { getSeriesSummary } from "@/lib/subnet-series";
import { LATEST_COVERAGE } from "@/lib/scan-coverage";

export const dynamic = "force-static";

type RawSubnet = {
  netuid: number;
  name: string;
  miner_tao?: number | null;
  alpha_price?: number | null;
  paid_miners?: number | null;
  top1_share?: number | null;
  free_slots?: number | null;
  github_repo?: string | null;
  enterable?: boolean;
};

const rawSubnets = (health.subnets as RawSubnet[]) ?? [];
const sorted = [...rawSubnets].sort(
  (a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0),
);

const SUBNETS: HomeSubnet[] = sorted.map((s, idx) => ({
  netuid: s.netuid,
  name: s.name,
  tao: Number((s.miner_tao ?? 0).toFixed(4)),
  alpha: s.alpha_price ? Number(s.alpha_price.toFixed(6)) : null,
  paid: s.paid_miners ?? 0,
  top1:
    s.top1_share !== null && s.top1_share !== undefined
      ? Number((s.top1_share * 100).toFixed(1))
      : null,
  free: s.free_slots ?? 0,
  rank: idx + 1,
}));

/**
 * What the network paid its miners in the cross-section's epoch, or nothing.
 *
 * This used to be `Number(health.network_total_tao ?? 200.65)`: a fallback that
 * only fires when the field is missing, which is exactly when a number is not
 * known. `200.65 τ/ep` would then print over a file that does not contain it —
 * the one invented number on a site whose every other figure is counted from a
 * committed file. A missing total renders `—`.
 */
const NETWORK_TAO =
  typeof health.network_total_tao === "number" ? health.network_total_tao : null;

const OPEN_COUNT = rawSubnets.filter((s) => s.enterable).length;
const FREE_UID_TOTAL = rawSubnets.reduce(
  (acc, s) => acc + (s.free_slots ?? 0),
  0,
);
const BROAD_COUNT = SUBNETS.filter((s) => s.paid >= 20).length;
const REPO_COUNT = rawSubnets.filter((s) =>
  Boolean((s.github_repo ?? "").trim()),
).length;

export default function HomePage() {
  return (
    <>
      <SiteNav current="/" />
      <HomeInteractive
        asOf={siteFacts.as_of}
        subnetsRead={siteFacts.subnets_read}
        seriesReads={getSeriesSummary().totalReads}
        totalTao={NETWORK_TAO}
        openCount={OPEN_COUNT}
        freeUidTotal={FREE_UID_TOTAL}
        broadCount={BROAD_COUNT}
        repoCount={REPO_COUNT}
        subnets={SUBNETS}
        coverage={LATEST_COVERAGE.phrase}
      />
      <SiteFooter />
    </>
  );
}
