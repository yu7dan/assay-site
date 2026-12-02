import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import health from "@/lib/data/health-2026-12-02.json";
import { SubnetBoard } from "./board";
import type { SubnetRow } from "./types";

export const metadata: Metadata = {
  title: "Subnet Trenches — Bittensor live market",
  description:
    "GMGN-style Bittensor subnet trenches and 130-subnet screener: new creations, almost-full bonding slots, migrated payout leaders, on-chain code & Discord transparency, and non-custodial btcli entry.",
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
      <main className="tr-workbench">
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
