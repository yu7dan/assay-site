import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import {
  getAllSubnets,
  getSeriesForSubnet,
  getSubnetById,
  getSubnetRank,
} from "@/lib/subnet-series";
import { DetailCanvas } from "./detail-canvas";
import { StakeWidget } from "./stake-widget";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllSubnets().map((s) => ({ netuid: String(s.netuid) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ netuid: string }>;
}): Promise<Metadata> {
  const { netuid } = await params;
  const row = getSubnetById(Number(netuid));
  if (!row) return { title: "Subnet not found" };
  return {
    title: `SN${row.netuid} ${row.name} — Telemetry & Direct Staking`,
    description: `Live Finney supply structure, paid-miner curve, Earning Gini*, Top-1 concentration, and direct non-custodial Substrate staking for Bittensor SN${row.netuid} (${row.name}).`,
  };
}

export default async function SubnetDetailPage({
  params,
}: {
  params: Promise<{ netuid: string }>;
}) {
  const { netuid } = await params;
  const id = Number(netuid);
  const row = getSubnetById(id);
  if (!row) notFound();

  const rankInfo = getSubnetRank(id);
  const series = getSeriesForSubnet(id);
  const peers = rankInfo.peers.filter((p) => p.netuid !== id).slice(0, 3);

  return (
    <>
      <SiteNav current={`/subnets/${id}`} />
      <main className="uni-main">
        <div className="uni-wrap">
          <Link href="/subnets" className="uni-crumb">
            <span>Subnets</span>
            <ChevronRight size={14} strokeWidth={2} aria-hidden />
            <b>SN{row.netuid}</b>
          </Link>

          <div className="uni-grid">
            <DetailCanvas
              row={row}
              rank={rankInfo.payoutRank}
              rankTotal={rankInfo.total}
              series={series}
              peers={peers}
            />
            <StakeWidget
              row={row}
              rank={rankInfo.payoutRank}
              rankTotal={rankInfo.total}
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
