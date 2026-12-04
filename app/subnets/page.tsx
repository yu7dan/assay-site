import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import health from "@/lib/data/health-2026-12-02.json";
import { SubnetBoard } from "./board";
import type { SubnetRow } from "./types";

export const metadata: Metadata = {
  title: "Subnet Market — Live Bittensor discovery & staking",
  description:
    "Modular Bittensor subnet market across the Finney network: new launches, open slots, active payout leaders, on-chain code & Discord transparency, and direct non-custodial wallet staking.",
};

export const dynamic = "force-static";

const rows = (health.subnets as SubnetRow[]) ?? [];
const counts = health.counts as Record<string, number>;
const asOf = health.as_of_scan as string | null;
const totalTao = health.network_total_tao as number;

export default function SubnetsPage() {
  return (
    <>
      <SiteNav current="/subnets" />
      <main className="mk-main">
        <Suspense fallback={null}>
          <SubnetBoard
            rows={rows}
            counts={counts}
            totalTao={totalTao}
            asOf={asOf}
          />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
