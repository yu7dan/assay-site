import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band } from "@/components/band";
import health from "@/lib/data/health-2026-12-02.json";
import { SubnetBoard } from "./board";
import type { SubnetRow } from "./types";

export const metadata: Metadata = {
  title: "Subnet Trenches — Bittensor live market",
  description:
    "GMGN-style Bittensor subnet trenches and 130-subnet screener: new creations, completing slots, active payout leaders, on-chain code transparency, and non-custodial btcli entry.",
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
      <main>
        <Band gap={4} measure={1320}>
          <header className="tr-head">
            <div className="tr-head-top">
              <nav className="page-crumb" aria-label="Breadcrumb">
                <Link href="/">as2ay</Link>
                <span aria-hidden>/</span>
                <span aria-current="page">Subnet Trenches</span>
              </nav>

              <div className="tr-live-pill">
                <StatusDot
                  variant="success"
                  label="On-chain snapshot verified"
                />
                <span>
                  {asOf ? `Finney read ${asOf}` : "On-chain read"} ·{" "}
                  {rows.length} subnets · 0 unread
                </span>
              </div>
            </div>

            <div className="tr-head-row">
              <div>
                <h1 className="tr-title">Subnet Trenches</h1>
                <p className="tr-sub">
                  Every Bittensor subnet tracked from creation through open slot
                  fill to full-cap competition. Real miner-half TAO payout,
                  Top-1 concentration risk, and non-custodial entry commands.
                </p>
              </div>
              <Link href="/subnets/supply" className="tr-head-cta">
                <span>Supply structure &amp; charts</span>
                <ArrowRight size={14} strokeWidth={2.2} aria-hidden />
              </Link>
            </div>
          </header>

          <Suspense fallback={null}>
            <SubnetBoard
              rows={rows}
              counts={counts}
              totalTao={totalTao}
              asOf={asOf}
            />
          </Suspense>

          <footer className="tr-foot">
            <p>
              Produced by <code>assay health</code> directly from{" "}
              <code>SubtensorModule.Identities</code> and Finney metagraphs.
              Payout equals <code>Σ emission × alpha price</code> over the miner
              half only — never a yield forecast, and non-custodial at every
              step. Historical trends live on{" "}
              <Link href="/subnets/supply">Supply structure</Link>.
            </p>
          </footer>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
