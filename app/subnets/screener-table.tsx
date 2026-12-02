"use client";

import { useMemo, useState } from "react";
import { flexRender, type SortingState } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  Code2,
  Globe,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import {
  bandOf,
  discordInfo,
  fmt,
  occupancyPct,
  safeExternalUrl,
  type SubnetRow,
} from "./types";

function SortGlyph({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (!sorted) {
    return (
      <ArrowUpDown size={11} strokeWidth={1.8} className="sc-sort-ic idle" />
    );
  }
  return sorted === "desc" ? (
    <ArrowDown size={11} strokeWidth={2.4} className="sc-sort-ic on" />
  ) : (
    <ArrowUp size={11} strokeWidth={2.4} className="sc-sort-ic on" />
  );
}

export function ScreenerTable({
  rows,
  maxTao,
  onSelect,
}: {
  rows: SubnetRow[];
  maxTao: number;
  onSelect: (r: SubnetRow) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "miner_tao", desc: true },
  ]);

  const columns = useMemo<LegacyColumnDef<SubnetRow>[]>(
    () => [
      {
        id: "rank",
        header: "#",
        enableSorting: false,
        cell: ({ row, table }) => {
          const pos = table.getRowModel().rows.findIndex((r) => r.id === row.id);
          return <span className="sc-rank">{pos >= 0 ? pos + 1 : row.index + 1}</span>;
        },
      },
      {
        accessorKey: "name",
        header: "Subnet",
        cell: ({ row }) => {
          const r = row.original;
          const hasRepo = Boolean(safeExternalUrl(r.github_repo));
          const hasSite = Boolean(safeExternalUrl(r.subnet_url));
          const hasDisc = Boolean(discordInfo(r.discord));
          return (
            <div className="sc-sn">
              <span className="sc-sn-id">SN{r.netuid}</span>
              <div className="sc-sn-copy">
                <span className="sc-sn-name">{r.name}</span>
                <span className="sc-sn-flags">
                  {hasRepo ? (
                    <span className="sc-ic-ok" title="GitHub repository published">
                      <Code2 size={11} />
                    </span>
                  ) : (
                    <span className="sc-norepo" title="No GitHub repo on-chain">
                      <ShieldAlert size={10} /> No Repo
                    </span>
                  )}
                  {hasSite ? (
                    <span className="sc-ic-ok" title="Website published">
                      <Globe size={11} />
                    </span>
                  ) : null}
                  {hasDisc ? (
                    <span className="sc-ic-ok" title="Discord published">
                      <MessageCircle size={11} />
                    </span>
                  ) : null}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "stage",
        header: "Stage",
        cell: ({ row }) => (
          <span className={`tr-stage tr-stage-${row.original.stage}`}>
            {row.original.stage}
          </span>
        ),
      },
      {
        id: "miner_tao",
        accessorFn: (r) => r.miner_tao ?? -1,
        header: "Paid / Ep",
        cell: ({ row }) => {
          const val = row.original.miner_tao ?? 0;
          const pct = maxTao > 0 ? Math.min(100, (val / maxTao) * 100) : 0;
          return (
            <div className="sc-tao-cell">
              <span className="sc-tao-bg" style={{ width: `${pct}%` }} />
              <span className="sc-tao-val">
                {fmt.tao(row.original.miner_tao)} τ
              </span>
            </div>
          );
        },
      },
      {
        id: "alpha_price",
        accessorFn: (r) => r.alpha_price ?? -1,
        header: () => (
          <span>
            <span style={{ textTransform: "none" }}>α</span> Price
          </span>
        ),
        cell: ({ row }) => (
          <span className="sc-num">{fmt.alpha(row.original.alpha_price)}</span>
        ),
      },
      {
        id: "paid_miners",
        accessorFn: (r) => r.paid_miners ?? -1,
        header: "Paid / Val",
        cell: ({ row }) => {
          const r = row.original;
          const b = bandOf(r.paid_miners);
          return (
            <div className="sc-paid-val">
              <span className={`tr-chip tr-chip-${b}`}>
                {fmt.int(r.paid_miners)}
              </span>
              <span className="sc-val-cnt">{r.validators ?? 0}v</span>
            </div>
          );
        },
      },
      {
        id: "top1_share",
        accessorFn: (r) => r.top1_share ?? -1,
        header: "Top-1 %",
        cell: ({ row }) => {
          const r = row.original;
          const comparable = (r.paid_miners ?? 0) >= 2 && r.top1_share !== null;
          if (!comparable) {
            return (
              <span className="sc-dim">
                {(r.paid_miners ?? 0) === 1 ? "100%" : "—"}
              </span>
            );
          }
          const pct = (r.top1_share ?? 0) * 100;
          const tone = pct >= 50 ? "red" : pct >= 20 ? "amber" : "green";
          return (
            <div className="sc-top1">
              <span className={`sc-top1-num tone-${tone}`}>
                {pct.toFixed(1)}%
              </span>
              <span className="sc-top1-track">
                <span
                  className={`sc-top1-bar tone-${tone}`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </span>
            </div>
          );
        },
      },
      {
        id: "earning_gini",
        accessorFn: (r) => r.earning_gini ?? -1,
        header: "G*",
        cell: ({ row }) => {
          const g = row.original.earning_gini;
          if (g === null) return <span className="sc-dim">—</span>;
          const tone = g >= 0.75 ? "red" : g >= 0.45 ? "amber" : "green";
          return <span className={`sc-gini tone-${tone}`}>{g.toFixed(2)}</span>;
        },
      },
      {
        id: "free_slots",
        accessorFn: (r) => r.free_slots ?? -1,
        header: "Slots",
        cell: ({ row }) => {
          const r = row.original;
          const occ = occupancyPct(r);
          return (
            <div className="sc-slots">
              <span className="sc-slots-txt">
                {r.free_slots ? (
                  <strong className="sc-free">
                    {fmt.int(r.free_slots)} free
                  </strong>
                ) : (
                  <span className="sc-dim">Full</span>
                )}
                <span className="sc-slots-sub">
                  {fmt.int(r.registered)}/{fmt.int(r.max_slots)}
                </span>
              </span>
              <span className="sc-slot-bar">
                <span
                  className="sc-slot-fill"
                  data-almost={r.stage === "nearly-full"}
                  style={{ width: `${occ}%` }}
                />
              </span>
            </div>
          );
        },
      },
      {
        id: "burn_tao",
        accessorFn: (r) => r.burn_tao ?? 999999,
        header: "Burn",
        cell: ({ row }) => (
          <span className="sc-num">{fmt.burn(row.original.burn_tao)} τ</span>
        ),
      },
      {
        id: "age_days",
        accessorFn: (r) => r.age_days ?? -1,
        header: "Age",
        cell: ({ row }) => (
          <span className="sc-dim">{fmt.age(row.original.age_days)}</span>
        ),
      },
      {
        id: "open",
        header: "",
        enableSorting: false,
        cell: () => <ChevronRight size={14} className="sc-chev" />,
      },
    ],
    [maxTao],
  );

  const table = useLegacyTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (rows.length === 0) {
    return (
      <div className="sc-empty">
        No subnets match the current search or facet.
      </div>
    );
  }

  return (
    <div className="sc-wrap">
      <table className="sc-table">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    data-col={header.id}
                    aria-sort={
                      sorted === "asc"
                        ? "ascending"
                        : sorted === "desc"
                          ? "descending"
                          : "none"
                    }
                  >
                    {canSort ? (
                      <button
                        type="button"
                        className="sc-th-btn"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        <SortGlyph sorted={sorted} />
                      </button>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="sc-row"
              onClick={() => onSelect(row.original)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(row.original);
                }
              }}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} data-col={cell.column.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
