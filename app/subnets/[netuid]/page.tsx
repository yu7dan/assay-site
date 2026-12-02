import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Code2,
  Globe,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import {
  getAllSubnets,
  getNetworkMeta,
  getSeriesForSubnet,
  getSubnetById,
  getSubnetRank,
} from "@/lib/subnet-series";
import {
  discordInfo,
  fmt,
  repoSlug,
  safeExternalUrl,
} from "../types";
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
    title: `SN${row.netuid} ${row.name} — Stake & On-Chain Supply`,
    description: `Live Finney supply structure, miner payout (${fmt.tao(row.miner_tao)} τ/ep), alpha price (${fmt.alpha(row.alpha_price)} τ), and direct non-custodial wallet staking for Bittensor SN${row.netuid} ${row.name}.`,
  };
}

export default async function SubnetDetailPage({
  params,
}: {
  params: Promise<{ netuid: string }>;
}) {
  const { netuid } = await params;
  const id = Number(netuid);
  const row = Number.isFinite(id) ? getSubnetById(id) : null;
  if (!row) notFound();

  const meta = getNetworkMeta();
  const series = getSeriesForSubnet(row.netuid);
  const { payoutRank, total, peers } = getSubnetRank(row.netuid);

  const repoUrl = safeExternalUrl(row.github_repo);
  const siteUrl = safeExternalUrl(row.subnet_url);
  const disc = discordInfo(row.discord);
  const slug = repoSlug(row.github_repo);

  return (
    <>
      <SiteNav current="/subnets" />
      <main className="sd-main">
        <div className="sd-wrap">
          {/* Top Breadcrumb + Target Header */}
          <header className="sd-head">
            <div className="sd-head-top">
              <Link href="/subnets" className="sd-back">
                <ArrowLeft size={13} strokeWidth={2.2} />
                <span>Subnet Market</span>
              </Link>

              <span className="sd-head-snap">
                Finney {meta.asOf} · Rank #{payoutRank}/{total}
              </span>
            </div>

            <div className="sd-head-row">
              <div className="sd-title-grp">
                <span className="sd-sn-badge">SN{row.netuid}</span>
                <div>
                  <div className="sd-title-line">
                    <h1 className="sd-title">{row.name}</h1>
                    <span className={`tr-stage tr-stage-${row.stage}`}>
                      {row.stage}
                    </span>
                  </div>
                  <p className="sd-sub-meta">
                    Age {fmt.age(row.age_days)} · {fmt.int(row.paid_miners)} paid
                    miners · {row.validators ?? 0} validators · Burn{" "}
                    {fmt.burn(row.burn_tao)} τ
                  </p>
                </div>
              </div>

              <div className="sd-head-links">
                {repoUrl ? (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-ext-btn"
                  >
                    <Code2 size={13} />
                    <span>{slug || "GitHub"}</span>
                    <ArrowUpRight size={11} />
                  </a>
                ) : (
                  <span className="sd-ext-warn">
                    <ShieldAlert size={13} /> No Repo
                  </span>
                )}
                {siteUrl ? (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-ext-btn"
                  >
                    <Globe size={13} />
                    <span>Website</span>
                    <ArrowUpRight size={11} />
                  </a>
                ) : null}
                {disc?.url ? (
                  <a
                    href={disc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-ext-btn"
                  >
                    <MessageCircle size={13} />
                    <span>Discord</span>
                    <ArrowUpRight size={11} />
                  </a>
                ) : null}
              </div>
            </div>
          </header>

          {/* 2-Column Trading / Analytics Layout: Left Data Canvas, Right Stake Widget */}
          <div className="sd-grid">
            <DetailCanvas
              row={row}
              series={series}
              peers={peers}
              payoutRank={payoutRank}
              totalSubnets={total}
            />
            <StakeWidget row={row} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
