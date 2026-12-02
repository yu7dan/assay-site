import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Band } from "@/components/band";
import health from "@/lib/data/health-2026-12-02.json";
import { SubnetBoard } from "./board";

export const metadata: Metadata = {
  title: "Subnet Market — The network",
  description:
    "Every Bittensor subnet with what it actually paid miners last epoch: TAO distributed, alpha price, how many UIDs shared it, and non-custodial entry commands.",
};

export const dynamic = "force-static";

export type Row = {
  netuid: number;
  name: string;
  stage: string;
  state: string;
  free_slots: number | null;
  max_slots: number | null;
  registered: number | null;
  paid_miners: number | null;
  top1_share: number | null;
  emission: number | null;
  burn_tao: number | null;
  age_days: number | null;
  sampled: string | null;
  enterable: boolean;
  miner_tao: number | null;
  per_miner_tao: number | null;
  alpha_price: number | null;
  share_of_network: number | null;

  /** From `SubtensorModule.Identities` — the owner's own claim, on the chain. */
  github_repo: string;
  subnet_url: string;
  about: string;
};

const rows = (health.subnets as Row[]) ?? [];
const counts = health.counts as Record<string, number>;
const asOf = health.as_of_scan as string | null;
const totalTao = health.network_total_tao as number;

export default function SubnetsPage() {
  return (
    <>
      <SiteNav current="/subnets" />
      <main>
        <Band gap={4} measure={1240}>
          <header className="mkt-head">
            <div className="mkt-head-top">
              <nav className="page-crumb" aria-label="Breadcrumb">
                <Link href="/">as2ay</Link>
                <span aria-hidden>/</span>
                <span aria-current="page">Subnets</span>
              </nav>

              <div className="mkt-live-pill">
                <StatusDot variant="success" label="On-chain snapshot verified" isPulsing />
                <span>
                  {asOf ? `Chain read ${asOf}` : "On-chain read"} · {rows.length} subnets
                </span>
              </div>
            </div>

            <div className="mkt-head-row">
              <div className="mkt-head-copy">
                <h1 className="mkt-title">What each subnet paid, and who shared it.</h1>
                <p className="mkt-sub">
                  Real miner-half TAO payout per epoch converted at each subnet&apos;s alpha
                  price, paired with UID concentration and non-custodial entry commands.
                  Chain reads only — nothing here forecasts future yield.
                </p>
              </div>
              <Link href="/subnets/supply" className="mkt-head-link">
                <span>Supply structure</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden />
              </Link>
            </div>
          </header>

          <SubnetBoard
            rows={rows}
            counts={counts}
            totalTao={totalTao}
            asOf={asOf}
          />

          <footer className="board-foot">
            <p>
              Produced by <code>assay health</code>. Payout is{" "}
              <code>Σ emission × alpha price</code> over the miner half only — validators
              take the other half, and UIDs with zero incentive are excluded from the
              denominator. Raw methodology and historical supply trends live on{" "}
              <Link href="/subnets/supply">Supply structure</Link>.
            </p>
          </footer>
        </Band>
      </main>
      <SiteFooter />
    </>
  );
}
