"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Globe,
  MessageCircle,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react";
import {
  bandOf,
  discordInfo,
  fmt,
  hostOf,
  occupancyPct,
  repoSlug,
  safeExternalUrl,
  type SubnetRow,
} from "./types";

function EntryCommandCard({
  title,
  badge,
  cmd,
  hint,
  tone = "default",
}: {
  title: string;
  badge: string;
  cmd: string;
  hint: string;
  tone?: "default" | "warn";
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      /* fallback selectable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="sh-cmd-card" data-tone={tone}>
      <div className="sh-cmd-head">
        <span className="sh-cmd-title">{title}</span>
        <span className="sh-cmd-badge">{badge}</span>
      </div>
      <div className="sh-cmd-line">
        <span className="sh-cmd-prompt" aria-hidden>
          $
        </span>
        <code className="sh-cmd-code">{cmd}</code>
        <button
          type="button"
          className="sh-cmd-copy"
          data-copied={copied}
          onClick={copy}
          aria-label={copied ? "Copied" : `Copy ${title}`}
        >
          {copied ? (
            <Check size={12} strokeWidth={2.4} />
          ) : (
            <Copy size={12} strokeWidth={2} />
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <p className="sh-cmd-hint">{hint}</p>
    </div>
  );
}

export function SubnetDrawer({
  row,
  onClose,
}: {
  row: SubnetRow | null;
  onClose: () => void;
}) {
  const open = row !== null;
  const repoUrl = row ? safeExternalUrl(row.github_repo) : null;
  const siteUrl = row ? safeExternalUrl(row.subnet_url) : null;
  const disc = row ? discordInfo(row.discord) : null;
  const band = row ? bandOf(row.paid_miners) : "held";
  const occ = row ? occupancyPct(row) : 0;
  const paidRatio =
    row && row.registered && row.paid_miners !== null
      ? Math.min(100, (row.paid_miners / row.registered) * 100)
      : 0;
  const top1Comparable = (row?.paid_miners ?? 0) >= 2 && row?.top1_share !== null;
  const top1Pct =
    top1Comparable && row !== null && row.top1_share !== null
      ? row.top1_share * 100
      : 0;
  const giniVal = row?.earning_gini ?? null;
  const giniTone =
    giniVal === null
      ? "neutral"
      : giniVal >= 0.75
        ? "red"
        : giniVal >= 0.45
          ? "amber"
          : "green";

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sh-overlay" />
        <Dialog.Content className="sh-sheet" aria-describedby={undefined}>
          {row ? (
            <>
              <div className="sh-header">
                <div className="sh-title-block">
                  <div className="sh-title-row">
                    <span className="sh-sn-pill">SN{row.netuid}</span>
                    <Dialog.Title className="sh-title">{row.name}</Dialog.Title>
                    <span className={`tr-stage tr-stage-${row.stage}`}>
                      {row.stage}
                    </span>
                  </div>
                  <p className="sh-sub">
                    Age {fmt.age(row.age_days)} · {row.validators ?? 0} validators ·{" "}
                    {row.sampled ? `Read ${row.sampled}` : "On-chain read"}
                  </p>
                </div>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="sh-close"
                    aria-label="Close subnet inspector"
                  >
                    <X size={16} strokeWidth={2.2} />
                  </button>
                </Dialog.Close>
              </div>

              <div className="sh-scroll">
                <div className="sh-identity">
                  <p className="sh-about">
                    {row.about || "No description published in SubtensorModule.Identities."}
                  </p>
                  <div className="sh-links">
                    {repoUrl ? (
                      <a
                        href={repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="sh-link-btn sh-link-code"
                      >
                        <Code2 size={13} />
                        <span>{repoSlug(row.github_repo) || "GitHub"}</span>
                        <ArrowUpRight size={12} />
                      </a>
                    ) : (
                      <span className="sh-norepo-alert">
                        <ShieldAlert size={13} />
                        <span>No GitHub repo published on-chain</span>
                      </span>
                    )}

                    {siteUrl ? (
                      <a
                        href={siteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="sh-link-btn"
                      >
                        <Globe size={13} />
                        <span>{hostOf(row.subnet_url) || "Website"}</span>
                        <ArrowUpRight size={12} />
                      </a>
                    ) : null}

                    {disc ? (
                      disc.url ? (
                        <a
                          href={disc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="sh-link-btn sh-link-discord"
                        >
                          <MessageCircle size={13} />
                          <span>Discord</span>
                          <ArrowUpRight size={12} />
                        </a>
                      ) : (
                        <span className="sh-link-btn">
                          <MessageCircle size={13} />
                          <span>@{disc.label}</span>
                        </span>
                      )
                    ) : null}
                  </div>
                </div>

                {/* 8-tile Financial & Structural Telemetry Grid */}
                <div className="sh-metrics">
                  <div className="sh-metric sh-metric-accent">
                    <span className="sh-m-label">Miner payout / epoch</span>
                    <strong className="sh-m-val">{fmt.tao(row.miner_tao)} τ</strong>
                    <span className="sh-m-sub">
                      {fmt.share(row.share_of_network)} of network
                    </span>
                  </div>

                  <div className="sh-metric">
                    <span className="sh-m-label">Alpha price</span>
                    <strong className="sh-m-val">{fmt.alpha(row.alpha_price)} τ</strong>
                    <span className="sh-m-sub">1 α in TAO</span>
                  </div>

                  <div className="sh-metric">
                    <span className="sh-m-label">Paid miners</span>
                    <strong className={`sh-m-val sh-band-${band}`}>
                      {fmt.int(row.paid_miners)}
                    </strong>
                    <span className="sh-m-sub">
                      of {fmt.int(row.registered)} registered · {row.validators ?? 0} val
                    </span>
                  </div>

                  <div className="sh-metric">
                    <span className="sh-m-label">Earning Gini* (G*)</span>
                    <strong className={`sh-m-val sh-gini-${giniTone}`}>
                      {fmt.gini(row.earning_gini)}
                    </strong>
                    <span className="sh-m-sub">
                      {giniVal === null
                        ? "unavailable"
                        : giniVal >= 0.75
                          ? "steep skew"
                          : giniVal >= 0.45
                            ? "moderate skew"
                            : "broadly spread"}
                    </span>
                  </div>

                  <div className="sh-metric">
                    <span className="sh-m-label">Slot capacity</span>
                    <strong className="sh-m-val">
                      {fmt.int(row.registered)} / {fmt.int(row.max_slots)}
                    </strong>
                    <span className="sh-m-sub">
                      {row.free_slots
                        ? `${fmt.int(row.free_slots)} free slots`
                        : "Full (deregister to enter)"}
                    </span>
                  </div>

                  <div className="sh-metric">
                    <span className="sh-m-label">Registration burn</span>
                    <strong className="sh-m-val">{fmt.burn(row.burn_tao)} τ</strong>
                    <span className="sh-m-sub">
                      avg/paid {(row.paid_miners ?? 0) > 0 ? `${fmt.tao(row.per_miner_tao)} τ` : "—"}
                    </span>
                  </div>
                </div>

                {/* Risk & Occupancy Gauges */}
                <div className="sh-gauges">
                  <div className="sh-gauge">
                    <div className="sh-gauge-top">
                      <span>Slot fill (Bonding occupancy)</span>
                      <span className="sh-mono">
                        {occ.toFixed(1)}% ·{" "}
                        {row.free_slots
                          ? `${fmt.int(row.free_slots)} open`
                          : "FULL"}
                      </span>
                    </div>
                    <div className="sh-track">
                      <span
                        className="sh-fill"
                        data-tone={
                          row.stage === "nearly-full"
                            ? "amber"
                            : row.free_slots
                              ? "green"
                              : "neutral"
                        }
                        style={{ width: `${occ}%` }}
                      />
                    </div>
                  </div>

                  <div className="sh-gauge">
                    <div className="sh-gauge-top">
                      <span>Top-1 miner concentration</span>
                      <span className="sh-mono">
                        {top1Comparable
                          ? `${top1Pct.toFixed(1)}%`
                          : (row.paid_miners ?? 0) === 1
                            ? "100% (single UID)"
                            : "— (no paid set)"}
                      </span>
                    </div>
                    <div className="sh-track">
                      <span
                        className="sh-fill"
                        data-tone={
                          (row.paid_miners ?? 0) === 1 || top1Pct >= 50
                            ? "red"
                            : top1Pct >= 20
                              ? "amber"
                              : "green"
                        }
                        style={{
                          width: `${
                            (row.paid_miners ?? 0) === 1 ? 100 : top1Pct
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="sh-gauge">
                    <div className="sh-gauge-top">
                      <span>Registered UIDs actually earning</span>
                      <span className="sh-mono">{paidRatio.toFixed(1)}%</span>
                    </div>
                    <div className="sh-track">
                      <span
                        className="sh-fill"
                        data-tone={
                          band === "wide"
                            ? "green"
                            : band === "narrow"
                              ? "amber"
                              : "red"
                        }
                        style={{ width: `${paidRatio}%` }}
                      />
                    </div>
                  </div>
                </div>

                {(row.paid_miners ?? 0) <= 5 ? (
                  <div className="sh-risk-box">
                    <AlertTriangle size={15} className="sh-risk-ic" />
                    <div>
                      <strong>
                        {(row.paid_miners ?? 0) === 0
                          ? "Zero miners paid on this read"
                          : `Concentrated payout (${row.paid_miners} paid UID${row.paid_miners === 1 ? "" : "s"})`}
                      </strong>
                      <p>
                        {(row.paid_miners ?? 0) === 0
                          ? "Validators received emission, while no miner UID recorded positive incentive this epoch. Inspect validator weights before burning registration TAO."
                          : "Fewer than six UIDs shared the entire miner epoch payout. High average per-UID figures on thin sets do not indicate open competition."}
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Non-custodial Entry Commands */}
                <div className="sh-entry">
                  <div className="sh-entry-head">
                    <Terminal size={14} />
                    <span>Non-custodial entry commands</span>
                    <span className="sh-entry-tag">Your own wallet · btcli</span>
                  </div>

                  <EntryCommandCard
                    title="Mine · Register UID"
                    badge={
                      row.free_slots
                        ? `${fmt.burn(row.burn_tao)} τ · ${fmt.int(row.free_slots)} free`
                        : `${fmt.burn(row.burn_tao)} τ · full`
                    }
                    cmd={`btcli subnets register --netuid ${row.netuid}`}
                    tone={row.free_slots ? "default" : "warn"}
                    hint={
                      row.free_slots
                        ? `Open slot available (${fmt.int(row.free_slots)} free). Burns ${fmt.burn(row.burn_tao)} TAO non-refundable registration fee.`
                        : "All slots are occupied — registering displaces the lowest-performing immune-expired UID."
                    }
                  />

                  <EntryCommandCard
                    title="Stake · Add Subnet Alpha"
                    badge={`α = ${fmt.alpha(row.alpha_price)} τ`}
                    cmd={`btcli stake add --netuid ${row.netuid} --amount 1.0`}
                    hint="Converts TAO into this subnet's dynamic alpha token directly via your local Bittensor wallet."
                  />

                  <EntryCommandCard
                    title="Audit · Live Chain Snapshot"
                    badge="read-only"
                    cmd={`assay live --netuid ${row.netuid}`}
                    hint="Reads the current Finney metagraph locally and prints miner payout distribution, Gini*, and validator weights."
                  />
                </div>
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
