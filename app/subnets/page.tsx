import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { PageHead } from "@/components/page-head";
import { Band } from "@/components/band";
import health from "@/lib/data/health-2026-12-02.json";
import { SubnetBoard } from "./board";

export const metadata: Metadata = {
  title: "The network",
  description:
    "Every Bittensor subnet with what it actually paid miners last epoch: TAO distributed, how many UIDs shared it, and how much room is left.",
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
        <Band gap={4} measure={1180}>
          <PageHead
            crumb="The network"
            kicker={
              asOf
                ? `assay health · read ${asOf} · ${totalTao.toFixed(0)} TAO per round to miners`
                : "assay health"
            }
            title="What each subnet paid, and who shared it."
            lede={
              <>
                <p>
                  Two facts decide whether a subnet is worth entering: how much it
                  distributed, and how many UIDs shared it. A subnet paying 5 TAO to
                  one miner is not a 5-TAO opportunity — it is a seat already taken.
                </p>
                <p>
                  Every figure is a chain read, and nothing here forecasts what you
                  would earn: that depends on where you rank under a rule this tool
                  does not model, and on the price of the subnet&apos;s own token,
                  which moves.
                </p>
              </>
            }
          />
        </Band>

        <Band gap={2} measure={1180}>
          <SubnetBoard
            rows={rows}
            counts={counts}
            totalTao={totalTao}
            asOf={asOf}
          />
        </Band>

        <Band gap={3} measure={1180}><div className="board-foot">
          <p>
            Produced by <code>assay health</code>. Payout is{" "}
            <code>Σ emission × alpha price</code> over the miner half only —
            validators take the other half, and a UID with zero incentive is not
            in the denominator. Raw rows and the columns&apos; definitions are on{" "}
            <Link href="/subnets/supply">Supply structure</Link>.
          </p>
        </div></Band>
      </main>
      <SiteFooter />
    </>
  );
}
