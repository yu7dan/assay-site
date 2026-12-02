"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Copy,
  Check,
  TriangleAlert,
  ArrowUpRight,
  Code as CodeIcon,
  Globe,
} from "lucide-react";
import type { Row } from "./page";

/**
 * The board.
 *
 * Sorted by what was actually distributed, not by "per miner". A per-miner sort
 * puts SN120 first — 5.15 TAO, shared by one UID, 999 slots free — and that is
 * the shape of a seat nobody can take. The number that separates an opportunity
 * from a locked seat is how many UIDs shared the payout, so it is a column, a
 * colour, and a filter, and the per-miner figure is derived from it rather than
 * competing with it for the top of the list.
 *
 * No score, no forecast. Every cell is a chain read; the only arithmetic is
 * division, and the dividends are stated so a reader can check them.
 */
type SortKey = "tao" | "paid" | "slots" | "fee";
type Filter = "all" | "enterable" | "wide" | "held";

const LABELS: Record<string, string> = {
  launched: "just launched",
  open: "open",
  "nearly-full": "nearly full",
  new: "new",
  listed: "listed",
  held: "one miner held",
  void: "void",
};

const fmt = {
  tao: (n: number | null) =>
    n === null ? "—" : n >= 100 ? n.toFixed(0) : n >= 1 ? n.toFixed(2) : n.toFixed(3),
  share: (n: number | null) => (n === null ? "—" : `${(n * 100).toFixed(1)}%`),
  pct: (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`),
};

function CopyCommand({ netuid, kind }: { netuid: number; kind: "register" | "stake" }) {
  const [copied, setCopied] = useState(false);
  const cmd =
    kind === "register"
      ? `btcli subnets register --netuid ${netuid}`
      : `btcli stake add --netuid ${netuid} --amount <TAO>`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      /* clipboard denied — the command is on screen and selectable either way */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" className="enter-cmd" onClick={copy}>
      <code>{cmd}</code>
      {copied ? <Check size={12} /> : <Copy size={12} />}
    </button>
  );
}

/** How many UIDs shared a subnet's payout.
 *
 * The single number that separates an opportunity from a locked seat. Defined
 * here rather than passed in because a function cannot cross the server/client
 * boundary, and this is a presentation rule, not data. */
function bandOf(n: number | null): "wide" | "narrow" | "held" {
  if (n === null) return "held";
  if (n >= 20) return "wide";
  if (n >= 6) return "narrow";
  return "held";
}

/**
 * What the owner put on the chain about the subnet, above the numbers.
 *
 * `SubtensorModule.Identities` is written by the subnet owner, not scraped, so
 * these three lines belong to the same evidence class as the payout beside them.
 * They come before the figures on purpose: how much a subnet pays is only
 * actionable once you know what it pays for, and a subnet that has published
 * nothing is telling you something before you spend the registration fee.
 *
 * Six of the 130 subnets on the 2026-12-02 read have neither a code repository
 * nor a site. The absence is printed, not hidden — a missing row would read as
 * "we did not look", and we did.
 */
/** Just the host, so a reader sees where a link goes before clicking it. */
function hostOf(url: string): string {
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).host.replace(
      /^www\./,
      "",
    );
  } catch {
    return "";
  }
}

function SubnetIdentity({ row }: { row: Row }) {
  const repo = row.github_repo?.trim();
  const site = row.subnet_url?.trim();
  const about = row.about?.trim();

  if (!repo && !site) {
    return (
      <p className="enter-src enter-src-empty">
        <TriangleAlert size={13} aria-hidden />
        <span>
          No repository and no website on the chain. Whatever this subnet does is
          not published where a depositor can check it.
        </span>
      </p>
    );
  }

  return (
    <div className="enter-src">
      {about ? <p className="enter-about">{about}</p> : null}
      <div className="enter-links">
        {repo ? (
          <a href={repo} target="_blank" rel="noreferrer noopener" className="src-link">
            <CodeIcon size={13} aria-hidden />
            <span>Code</span>
            <ArrowUpRight size={11} aria-hidden className="src-out" />
          </a>
        ) : null}
        {site ? (
          <a
            href={site.startsWith("http") ? site : `https://${site}`}
            target="_blank"
            rel="noreferrer noopener"
            className="src-link"
          >
            <Globe size={13} aria-hidden />
            <span>Site</span>
            <span className="src-host">{hostOf(site)}</span>
            <ArrowUpRight size={11} aria-hidden className="src-out" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function SubnetBoard({
  rows,
  counts,
  totalTao,
  asOf,
}: {
  rows: Row[];
  counts: Record<string, number>;
  totalTao: number;
  asOf: string | null;
}) {
  const [sort, setSort] = useState<SortKey>("tao");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);

  const shown = useMemo(() => {
    let list = rows.slice();
    if (filter === "enterable") list = list.filter((r) => r.enterable);
    else if (filter === "wide") list = list.filter((r) => bandOf(r.paid_miners) === "wide");
    else if (filter === "held") list = list.filter((r) => bandOf(r.paid_miners) === "held");

    const key = (r: Row) => {
      switch (sort) {
        case "tao":
          return -(r.miner_tao ?? -1);
        case "paid":
          return -(r.paid_miners ?? -1);
        case "slots":
          return -(r.free_slots ?? -1);
        case "fee":
          return r.burn_tao ?? Number.POSITIVE_INFINITY;
      }
    };
    return list.sort((a, b) => key(a) - key(b));
  }, [rows, sort, filter]);

  const heldCount = rows.filter((r) => bandOf(r.paid_miners) === "held").length;
  const wideCount = rows.filter((r) => bandOf(r.paid_miners) === "wide").length;

  return (
    <div className="board">
      <div className="board-bar">
        <div className="board-tabs" role="tablist">
          {(
            [
              ["all", `All ${rows.length}`],
              ["enterable", `Enterable ${counts.open ?? 0}`],
              ["wide", `20+ paid ${wideCount}`],
              ["held", `≤5 paid ${heldCount}`],
            ] as [Filter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={filter === id}
              className="board-tab"
              data-active={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="board-stamp">{asOf ? `read ${asOf}` : "live read"}</span>
      </div>

      <div className="board-scroll">
        <table className="board-table">
          <thead>
            <tr>
              <th className="col-name">subnet</th>
              <th className="num sortable" data-on={sort === "tao"} onClick={() => setSort("tao")}>
                paid / round
              </th>
              <th className="num sortable" data-on={sort === "paid"} onClick={() => setSort("paid")}>
                shared by
              </th>
              <th className="num">per uid</th>
              <th className="num">of network</th>
              <th className="num sortable" data-on={sort === "slots"} onClick={() => setSort("slots")}>
                free
              </th>
              <th className="num">top-1</th>
              <th className="num sortable" data-on={sort === "fee"} onClick={() => setSort("fee")}>
                fee
              </th>
              <th className="col-act" />
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const band = bandOf(r.paid_miners);
              const expanded = open === r.netuid;
              return (
                <>
                  <tr
                    key={r.netuid}
                    className="board-row"
                    data-open={expanded}
                    onClick={() => setOpen(expanded ? null : r.netuid)}
                  >
                    <td className="col-name">
                      <span className="board-id">SN{r.netuid}</span>
                      <span className="board-title">{r.name}</span>
                      <span className={`board-stage stage-${r.stage}`}>{LABELS[r.stage] ?? r.stage}</span>
                    </td>
                    <td className="num strong">{fmt.tao(r.miner_tao)}</td>
                    <td className="num">
                      <span className={`band band-${band}`}>
                        {r.paid_miners ?? "—"}
                        <span className="band-cap">/{r.max_slots ?? "—"}</span>
                      </span>
                    </td>
                    <td className="num dim">{fmt.tao(r.per_miner_tao)}</td>
                    <td className="num dim">{fmt.share(r.share_of_network)}</td>
                    <td className="num">{r.free_slots ?? "—"}</td>
                    <td className="num dim">{fmt.pct(r.top1_share)}</td>
                    <td className="num dim">{fmt.tao(r.burn_tao)}</td>
                    <td className="col-act">
                      <ChevronDown size={14} className="board-caret" aria-hidden />
                    </td>
                  </tr>
                  {expanded ? (
                    <tr key={`${r.netuid}-x`} className="board-detail">
                      <td colSpan={9}>
                        <div className="enter">
                          <SubnetIdentity row={r} />

                          <div className="enter-facts">
                            <div>
                              <span>paid to miners, per round</span>
                              <b>{fmt.tao(r.miner_tao)} TAO</b>
                            </div>
                            <div>
                              <span>share of the whole network</span>
                              <b>{fmt.share(r.share_of_network)}</b>
                            </div>
                            <div>
                              <span>UIDs sharing it</span>
                              <b>
                                {r.paid_miners ?? "—"} of {r.max_slots ?? "—"}
                              </b>
                            </div>
                            <div>
                              <span>average per paid UID</span>
                              <b>{fmt.tao(r.per_miner_tao)} TAO</b>
                            </div>
                            <div>
                              <span>largest single share</span>
                              <b>{fmt.pct(r.top1_share)}</b>
                            </div>
                            <div>
                              <span>registration fee now</span>
                              <b>{fmt.tao(r.burn_tao)} TAO</b>
                            </div>
                          </div>

                          {band === "held" ? (
                            <p className="enter-warn">
                              <TriangleAlert size={13} aria-hidden />
                              <span>
                                Fewer than six UIDs were paid. The average above is
                                one or two miners&apos; share, not a market rate — a
                                new entrant starts outside it.
                              </span>
                            </p>
                          ) : null}

                          <div className="enter-actions">
                            <CopyCommand netuid={r.netuid} kind="register" />
                            <CopyCommand netuid={r.netuid} kind="stake" />
                          </div>

                          <p className="enter-note">
                            Both commands run on your machine with your own keys;
                            this site never holds a stake. Staking to a validator
                            carries slashing risk — the principal can decrease.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="board-legend">
        <span className="band band-wide">20+</span> widely shared ·{" "}
        <span className="band band-narrow">6–19</span> narrow ·{" "}
        <span className="band band-held">≤5</span> effectively one operator ·
        &ldquo;paid / round&rdquo; is the miner half of one epoch&apos;s emission,
        converted at the subnet&apos;s own alpha price.
      </p>
    </div>
  );
}
