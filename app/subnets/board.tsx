"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Crown,
  Flame,
  Globe,
  LayoutGrid,
  Lock,
  MessageCircle,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Table as TableIcon,
  Unlock,
  Users,
  X,
} from "lucide-react";
import {
  bandOf,
  discordInfo,
  fmt,
  occupancyPct,
  safeExternalUrl,
  type SubnetRow,
} from "./types";
import { ScreenerTable } from "./screener-table";

type ViewMode = "board" | "screener" | "risk";
type ColKey = "new" | "open" | "active";
type ColSort = "occ" | "tao" | "newest" | "free" | "paid" | "top1";
type TableFacet =
  | "all"
  | "enterable"
  | "wide"
  | "narrow"
  | "held"
  | "void"
  | "norepo";

type ColConfig = {
  sort: ColSort;
  hideNoRepo: boolean;
  onlyWide: boolean;
  maxTop1: number | null;
};

const AVATAR_PALETTES = [
  { bg: "#13221a", fg: "#34d399" },
  { bg: "#1e1b13", fg: "#fbbf24" },
  { bg: "#141d29", fg: "#38bdf8" },
  { bg: "#241614", fg: "#ff7a45" },
  { bg: "#1a1726", fg: "#a78bfa" },
  { bg: "#132224", fg: "#2dd4bf" },
  { bg: "#26161d", fg: "#fb7185" },
  { bg: "#1b2114", fg: "#a3e635" },
];

function sortRows(list: SubnetRow[], sort: ColSort): SubnetRow[] {
  const arr = list.slice();
  arr.sort((a, b) => {
    switch (sort) {
      case "occ": {
        const oa = occupancyPct(a);
        const ob = occupancyPct(b);
        if (Math.abs(ob - oa) > 0.05) return ob - oa;
        return (b.miner_tao ?? -1) - (a.miner_tao ?? -1);
      }
      case "newest":
        return (a.age_days ?? 99999) - (b.age_days ?? 99999);
      case "free":
        return (b.free_slots ?? -1) - (a.free_slots ?? -1);
      case "paid":
        return (b.paid_miners ?? -1) - (a.paid_miners ?? -1);
      case "top1":
        return (a.top1_share ?? 2) - (b.top1_share ?? 2);
      case "tao":
      default:
        return (b.miner_tao ?? -1) - (a.miner_tao ?? -1);
    }
  });
  return arr;
}

function initialsOf(name: string, netuid: number): string {
  const cleaned = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  if (!cleaned) return String(netuid);
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return cleaned.slice(0, 2).toUpperCase();
}

function SubnetEmblem({
  row,
  occ,
  hasRepo,
}: {
  row: SubnetRow;
  occ: number;
  hasRepo: boolean;
}) {
  const pal = AVATAR_PALETTES[row.netuid % AVATAR_PALETTES.length];
  const clampedOcc = Math.max(3, Math.min(100, occ));
  const isRisk = row.stage === "held" || row.stage === "void";
  const isHot = row.stage === "nearly-full" || (occ >= 85 && occ < 100);
  const isFull = (row.free_slots ?? 0) === 0 && !isRisk;

  const ringTone = isRisk
    ? "red"
    : isHot
      ? "amber"
      : isFull
        ? "orange"
        : "green";

  return (
    <div
      className="mk-emblem"
      data-ring={ringTone}
      title={`Slots: ${fmt.int(row.registered)}/${fmt.int(row.max_slots)} (${occ.toFixed(1)}%)`}
    >
      <svg
        className="mk-ring"
        width="46"
        height="46"
        viewBox="0 0 46 46"
        aria-hidden
      >
        <rect
          x="1.5"
          y="1.5"
          width="43"
          height="43"
          rx="9"
          className="mk-ring-track"
        />
        <rect
          x="1.5"
          y="1.5"
          width="43"
          height="43"
          rx="9"
          pathLength={100}
          className="mk-ring-fill"
          strokeDasharray="100"
          strokeDashoffset={100 - clampedOcc}
        />
      </svg>

      <div
        className="mk-emblem-in"
        style={{ background: pal.bg, color: pal.fg }}
      >
        <span className="mk-emblem-mono">{initialsOf(row.name, row.netuid)}</span>
      </div>

      {!hasRepo ? (
        <span className="mk-emblem-dot red" title="No GitHub repo on-chain">
          <Lock size={8} strokeWidth={2.6} />
        </span>
      ) : isHot ? (
        <span className="mk-emblem-dot amber" title="Nearly full slots">
          <Flame size={8} strokeWidth={2.6} />
        </span>
      ) : null}
    </div>
  );
}

function MarketCard({ row }: { row: SubnetRow }) {
  const repoUrl = safeExternalUrl(row.github_repo);
  const siteUrl = safeExternalUrl(row.subnet_url);
  const disc = discordInfo(row.discord);
  const occ = occupancyPct(row);
  const band = bandOf(row.paid_miners);
  const paidCount = row.paid_miners ?? 0;
  const isHot = row.stage === "nearly-full";

  const top1Comparable = paidCount >= 2 && row.top1_share !== null;
  const top1Pct = top1Comparable ? (row.top1_share ?? 0) * 100 : null;
  const top1Tone =
    paidCount === 0
      ? "dim"
      : paidCount === 1 || (top1Pct !== null && top1Pct >= 50)
        ? "red"
        : top1Pct !== null && top1Pct >= 20
          ? "amber"
          : "green";

  return (
    <Link
      href={`/subnets/${row.netuid}`}
      className="mk-card"
      data-hot={isHot}
    >
      <div className="mk-card-top">
        <div className="mk-card-id">
          <SubnetEmblem row={row} occ={occ} hasRepo={Boolean(repoUrl)} />

          <div className="mk-id-copy">
            <div className="mk-name-row">
              <span className="mk-name">{row.name}</span>
              <span className="mk-sn">SN{row.netuid}</span>
            </div>

            <div className="mk-meta-row">
              <span className="mk-age">{fmt.age(row.age_days)}</span>
              <span className="mk-dot-sep" aria-hidden>·</span>
              <span className="mk-icons" aria-label="On-chain links">
                {repoUrl ? (
                  <Code2 size={11} className="mk-ic ok" />
                ) : (
                  <Lock size={10} className="mk-ic red" />
                )}
                {siteUrl ? <Globe size={11} className="mk-ic ok" /> : null}
                {disc ? <MessageCircle size={11} className="mk-ic ok" /> : null}
              </span>
              {row.free_slots ? (
                <>
                  <span className="mk-dot-sep" aria-hidden>·</span>
                  <span className={isHot ? "mk-slots amber" : "mk-slots green"}>
                    {fmt.int(row.registered)}/{fmt.int(row.max_slots)}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mk-pay">
          <strong className="mk-tao" data-zero={(row.miner_tao ?? 0) === 0}>
            {fmt.tao(row.miner_tao)} <small>τ/ep</small>
          </strong>
          <span className="mk-alpha">
            α {fmt.alpha(row.alpha_price)}
          </span>
        </div>
      </div>

      {/* Clean, spacious bottom signal bar — max 3 chips + Stake CTA */}
      <div className="mk-card-foot">
        <div className="mk-signals">
          <span className={`mk-sig mk-sig-${band}`} title="Paid miners this epoch">
            <Users size={10} strokeWidth={2.2} />
            {fmt.int(row.paid_miners)} paid
          </span>

          <span className={`mk-sig mk-sig-${top1Tone}`} title="Top-1 concentration">
            <Crown size={10} strokeWidth={2.2} />
            {top1Pct !== null
              ? `T1 ${top1Pct.toFixed(0)}%`
              : paidCount === 1
                ? "T1 100%"
                : "T1 —"}
          </span>

          {!repoUrl ? (
            <span className="mk-sig mk-sig-red">No Repo</span>
          ) : isHot ? (
            <span className="mk-sig mk-sig-amber">
              <Unlock size={10} strokeWidth={2.2} />
              {row.free_slots} left
            </span>
          ) : null}
        </div>

        <span className="mk-open-pill">
          <span>Stake</span>
          <ArrowRight size={11} strokeWidth={2.3} />
        </span>
      </div>
    </Link>
  );
}

function MarketColumn({
  title,
  subtitle,
  tone,
  icon,
  rows,
  config,
  onChangeConfig,
  sortOptions,
  showWideToggle = false,
}: {
  title: string;
  subtitle: string;
  tone: "blue" | "amber" | "orange";
  icon: React.ReactNode;
  rows: SubnetRow[];
  config: ColConfig;
  onChangeConfig: (patch: Partial<ColConfig>) => void;
  sortOptions: { id: ColSort; label: string }[];
  showWideToggle?: boolean;
}) {
  const [filterOpen, setFilterOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = rows;
    if (config.hideNoRepo) {
      list = list.filter((r) => Boolean(safeExternalUrl(r.github_repo)));
    }
    if (config.onlyWide) {
      list = list.filter((r) => (r.paid_miners ?? 0) >= 20);
    }
    if (config.maxTop1 !== null) {
      const cap = config.maxTop1;
      list = list.filter(
        (r) =>
          r.top1_share !== null &&
          r.top1_share <= cap &&
          (r.paid_miners ?? 0) >= 2,
      );
    }
    return sortRows(list, config.sort);
  }, [rows, config]);

  const activeFilters =
    (config.hideNoRepo ? 1 : 0) +
    (config.onlyWide ? 1 : 0) +
    (config.maxTop1 !== null ? 1 : 0);

  return (
    <section className={`mk-col mk-col-${tone}`} aria-label={title}>
      <header className="mk-col-head">
        <div className="mk-ch-l">
          <span className={`mk-ch-ic mk-ch-ic-${tone}`}>{icon}</span>
          <div>
            <div className="mk-ch-title-row">
              <h2>{title}</h2>
              <span className="mk-ch-cnt">{filtered.length}</span>
            </div>
            <p className="mk-ch-sub">{subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          className="mk-funnel"
          data-on={filterOpen || activeFilters > 0}
          onClick={() => setFilterOpen((o) => !o)}
          aria-expanded={filterOpen}
          title="Sort & filter module"
        >
          <SlidersHorizontal size={12} strokeWidth={2.1} />
          {activeFilters > 0 ? <span>{activeFilters}</span> : null}
        </button>
      </header>

      {filterOpen ? (
        <div className="mk-filter-bar">
          <div className="mk-f-row">
            <span className="mk-f-lbl">Sort</span>
            <div className="mk-f-pills">
              {sortOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="mk-f-pill"
                  data-on={config.sort === opt.id}
                  onClick={() => onChangeConfig({ sort: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mk-f-row">
            <label className="mk-f-check">
              <input
                type="checkbox"
                checked={config.hideNoRepo}
                onChange={(e) =>
                  onChangeConfig({ hideNoRepo: e.target.checked })
                }
              />
              <span>Hide No-Repo</span>
            </label>

            {showWideToggle ? (
              <label className="mk-f-check">
                <input
                  type="checkbox"
                  checked={config.onlyWide}
                  onChange={(e) =>
                    onChangeConfig({ onlyWide: e.target.checked })
                  }
                />
                <span>20+ paid</span>
              </label>
            ) : null}

            <label className="mk-f-check">
              <input
                type="checkbox"
                checked={config.maxTop1 === 0.3}
                onChange={(e) =>
                  onChangeConfig({ maxTop1: e.target.checked ? 0.3 : null })
                }
              />
              <span>Top-1 ≤30%</span>
            </label>
          </div>
        </div>
      ) : null}

      <div className="mk-feed">
        {filtered.length === 0 ? (
          <div className="mk-empty">No subnets match filter.</div>
        ) : (
          filtered.map((row) => <MarketCard key={row.netuid} row={row} />)
        )}
      </div>
    </section>
  );
}

export function SubnetBoard({
  rows,
  totalTao,
  asOf,
}: {
  rows: SubnetRow[];
  counts: Record<string, number>;
  totalTao: number;
  asOf: string | null;
}) {
  const router = useRouter();
  const [view, setView] = useState<ViewMode>("board");
  const [mobileCol, setMobileCol] = useState<ColKey>("open");
  const [query, setQuery] = useState("");
  const [tableFacet, setTableFacet] = useState<TableFacet>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  const [colNewCfg, setColNewCfg] = useState<ColConfig>({
    sort: "newest",
    hideNoRepo: false,
    onlyWide: false,
    maxTop1: null,
  });
  const [colOpenCfg, setColOpenCfg] = useState<ColConfig>({
    sort: "occ",
    hideNoRepo: false,
    onlyWide: false,
    maxTop1: null,
  });
  const [colActiveCfg, setColActiveCfg] = useState<ColConfig>({
    sort: "tao",
    hideNoRepo: false,
    onlyWide: false,
    maxTop1: null,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const inField =
        t?.tagName === "INPUT" ||
        t?.tagName === "TEXTAREA" ||
        t?.tagName === "SELECT";
      if (e.key === "/" && !inField) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const stats = useMemo(() => {
    let enterable = 0,
      freeOpen = 0,
      noRepo = 0,
      maxTao = 0;
    for (const r of rows) {
      if ((r.miner_tao ?? 0) > maxTao) maxTao = r.miner_tao ?? 0;
      if (r.enterable) {
        enterable++;
        freeOpen += r.free_slots ?? 0;
      }
      if (!safeExternalUrl(r.github_repo)) noRepo++;
    }
    return { enterable, freeOpen, noRepo, maxTao: maxTao || 1 };
  }, [rows]);

  const searchMatched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        `sn${r.netuid}`.includes(q) ||
        String(r.netuid) === q ||
        r.name.toLowerCase().includes(q) ||
        (r.about ?? "").toLowerCase().includes(q),
    );
  }, [rows, query]);

  const buckets = useMemo(() => {
    const newCol = searchMatched.filter(
      (r) => r.stage === "new" || r.stage === "launched",
    );
    const openCol = searchMatched.filter(
      (r) =>
        r.enterable ||
        ((r.free_slots ?? 0) > 0 && r.stage !== "held" && r.stage !== "void"),
    );
    const activeCol = searchMatched.filter((r) => r.stage === "listed");
    const heldPool = searchMatched.filter((r) => r.stage === "held");
    const voidPool = searchMatched.filter((r) => r.stage === "void");
    return { newCol, openCol, activeCol, heldPool, voidPool };
  }, [searchMatched]);

  const tableRows = useMemo(() => {
    switch (tableFacet) {
      case "enterable":
        return searchMatched.filter((r) => r.enterable);
      case "wide":
        return searchMatched.filter((r) => bandOf(r.paid_miners) === "wide");
      case "narrow":
        return searchMatched.filter((r) => bandOf(r.paid_miners) === "narrow");
      case "held":
        return searchMatched.filter((r) => r.stage === "held");
      case "void":
        return searchMatched.filter((r) => r.stage === "void");
      case "norepo":
        return searchMatched.filter((r) => !safeExternalUrl(r.github_repo));
      default:
        return searchMatched;
    }
  }, [searchMatched, tableFacet]);

  const jumpToFacet = (facet: TableFacet) => {
    setTableFacet(facet);
    setView("screener");
  };

  const riskCount = buckets.heldPool.length + buckets.voidPool.length;

  return (
    <div className="mk-root">
      {/* Clean 48px Market Control Bar */}
      <div className="mk-bar">
        <div className="mk-bar-in">
          <div className="mk-bar-l">
            <div className="mk-views" role="tablist" aria-label="Market view">
              <button
                type="button"
                role="tab"
                aria-selected={view === "board"}
                className="mk-vbtn"
                data-on={view === "board"}
                onClick={() => setView("board")}
              >
                <LayoutGrid size={13} strokeWidth={2.1} />
                <span>Market Board</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "screener"}
                className="mk-vbtn"
                data-on={view === "screener"}
                onClick={() => setView("screener")}
              >
                <TableIcon size={13} strokeWidth={2.1} />
                <span>Screener</span>
                <em>{rows.length}</em>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "risk"}
                className="mk-vbtn mk-vbtn-risk"
                data-on={view === "risk"}
                onClick={() => setView("risk")}
              >
                <AlertTriangle size={13} strokeWidth={2.1} />
                <span>Risk Pool</span>
                <em>{riskCount}</em>
              </button>
            </div>

            <div className="mk-telemetry">
              <span className="mk-tel-live">
                <Activity size={12} />
                <b>{totalTao.toFixed(2)} τ/ep</b>
                <small>{asOf ?? "Finney"}</small>
              </span>

              <button
                type="button"
                className="mk-tel-chip green"
                onClick={() => jumpToFacet("enterable")}
              >
                <b>{stats.enterable}</b> Open Slots
              </button>

              <button
                type="button"
                className="mk-tel-chip amber"
                onClick={() => jumpToFacet("norepo")}
              >
                <b>{stats.noRepo}</b> No-Repo
              </button>

              <Link href="/subnets/supply" className="mk-tel-link">
                <span>Supply 130</span>
                <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>

          <div className="mk-search">
            <Search size={13} aria-hidden />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subnet or SN#…"
              aria-label="Search subnets"
            />
            {query ? (
              <button
                type="button"
                className="mk-search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={12} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
        </div>
      </div>

      {/* VIEW 1: Modular 3-Column Subnet Market Board */}
      {view === "board" ? (
        <div className="mk-stage">
          <div className="mk-grid-desktop">
            <MarketColumn
              title="New Launches"
              subtitle="Recently created · click to inspect & stake"
              tone="blue"
              icon={<Sparkles size={13} strokeWidth={2.2} />}
              rows={buckets.newCol}
              config={colNewCfg}
              onChangeConfig={(p) => setColNewCfg((c) => ({ ...c, ...p }))}
              sortOptions={[
                { id: "newest", label: "Newest" },
                { id: "tao", label: "Payout" },
                { id: "occ", label: "Fill %" },
              ]}
            />

            <MarketColumn
              title="Open Slots"
              subtitle="Active registration capacity · sorted by fill"
              tone="amber"
              icon={<Flame size={13} strokeWidth={2.2} />}
              rows={buckets.openCol}
              config={colOpenCfg}
              onChangeConfig={(p) => setColOpenCfg((c) => ({ ...c, ...p }))}
              sortOptions={[
                { id: "occ", label: "Fill %" },
                { id: "tao", label: "Payout" },
                { id: "free", label: "Free slots" },
              ]}
            />

            <MarketColumn
              title="Active Market"
              subtitle="Full-cap subnets · live miner competition"
              tone="orange"
              icon={<Activity size={13} strokeWidth={2.2} />}
              rows={buckets.activeCol}
              config={colActiveCfg}
              onChangeConfig={(p) => setColActiveCfg((c) => ({ ...c, ...p }))}
              showWideToggle
              sortOptions={[
                { id: "tao", label: "Payout" },
                { id: "paid", label: "Paid miners" },
                { id: "top1", label: "Low Top-1" },
              ]}
            />
          </div>

          {/* Mobile (< 960px): Radix Tabs across the 3 modules */}
          <div className="mk-tabs-mobile">
            <Tabs.Root
              value={mobileCol}
              onValueChange={(v) => setMobileCol(v as ColKey)}
            >
              <Tabs.List className="mk-mtab-list" aria-label="Market columns">
                <Tabs.Trigger value="new" className="mk-mtab-btn">
                  New <span>{buckets.newCol.length}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="open" className="mk-mtab-btn">
                  Open <span>{buckets.openCol.length}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="active" className="mk-mtab-btn">
                  Active <span>{buckets.activeCol.length}</span>
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="new">
                <MarketColumn
                  title="New Launches"
                  subtitle="Recently created subnets"
                  tone="blue"
                  icon={<Sparkles size={13} />}
                  rows={buckets.newCol}
                  config={colNewCfg}
                  onChangeConfig={(p) => setColNewCfg((c) => ({ ...c, ...p }))}
                  sortOptions={[
                    { id: "newest", label: "Newest" },
                    { id: "tao", label: "Payout" },
                  ]}
                />
              </Tabs.Content>

              <Tabs.Content value="open">
                <MarketColumn
                  title="Open Slots"
                  subtitle="Active registration capacity"
                  tone="amber"
                  icon={<Flame size={13} />}
                  rows={buckets.openCol}
                  config={colOpenCfg}
                  onChangeConfig={(p) => setColOpenCfg((c) => ({ ...c, ...p }))}
                  sortOptions={[
                    { id: "occ", label: "Fill %" },
                    { id: "tao", label: "Payout" },
                  ]}
                />
              </Tabs.Content>

              <Tabs.Content value="active">
                <MarketColumn
                  title="Active Market"
                  subtitle="Full-cap live competition"
                  tone="orange"
                  icon={<Activity size={13} />}
                  rows={buckets.activeCol}
                  config={colActiveCfg}
                  onChangeConfig={(p) =>
                    setColActiveCfg((c) => ({ ...c, ...p }))
                  }
                  showWideToggle
                  sortOptions={[
                    { id: "tao", label: "Payout" },
                    { id: "paid", label: "Paid" },
                  ]}
                />
              </Tabs.Content>
            </Tabs.Root>
          </div>
        </div>
      ) : null}

      {/* VIEW 2: Full 130-Subnet Sortable Screener */}
      {view === "screener" ? (
        <div className="mk-stage">
          <div className="tr-screener-pane">
            <div className="tr-facet-bar">
              {(
                [
                  ["all", "All", searchMatched.length],
                  [
                    "enterable",
                    "Open Slots",
                    searchMatched.filter((r) => r.enterable).length,
                  ],
                  [
                    "wide",
                    "Wide 20+",
                    searchMatched.filter((r) => bandOf(r.paid_miners) === "wide")
                      .length,
                  ],
                  [
                    "narrow",
                    "Narrow 6–19",
                    searchMatched.filter(
                      (r) => bandOf(r.paid_miners) === "narrow",
                    ).length,
                  ],
                  ["held", "Held (1 paid)", buckets.heldPool.length],
                  ["void", "Void (0 paid)", buckets.voidPool.length],
                  [
                    "norepo",
                    "No-Repo",
                    searchMatched.filter((r) => !safeExternalUrl(r.github_repo))
                      .length,
                  ],
                ] as [TableFacet, string, number][]
              ).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  className="tr-facet-pill"
                  data-active={tableFacet === id}
                  onClick={() => setTableFacet(id)}
                >
                  <span>{label}</span>
                  <b>{count}</b>
                </button>
              ))}

              <span className="tr-facet-sum">
                Showing <b>{tableRows.length}</b> ·{" "}
                <b>
                  {tableRows
                    .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                    .toFixed(1)}{" "}
                  τ
                </b>
                /ep
              </span>
            </div>

            <ScreenerTable
              rows={tableRows}
              maxTao={stats.maxTao}
              onSelect={(r) => router.push(`/subnets/${r.netuid}`)}
            />
          </div>
        </div>
      ) : null}

      {/* VIEW 3: Risk Pool (Held Monopolies + Void Zero-Paid) */}
      {view === "risk" ? (
        <div className="mk-stage">
          <div className="mk-risk-banner">
            <ShieldAlert size={15} strokeWidth={2.2} />
            <p>
              <b>{riskCount} subnets</b> pay one miner or zero miners this
              epoch. Isolated from the main market board so single-UID
              monopolies and zero-payout shells are clearly flagged before
              staking.
            </p>
          </div>

          <div className="mk-risk-grid">
            <section className="mk-col mk-col-red">
              <header className="mk-col-head">
                <div className="mk-ch-l">
                  <span className="mk-ch-ic mk-ch-ic-red">
                    <ShieldAlert size={13} />
                  </span>
                  <div>
                    <div className="mk-ch-title-row">
                      <h2>Held · Single-UID Monopoly</h2>
                      <span className="mk-ch-cnt">{buckets.heldPool.length}</span>
                    </div>
                    <p className="mk-ch-sub">
                      {buckets.heldPool
                        .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                        .toFixed(2)}{" "}
                      τ/ep locked to 1 paid miner
                    </p>
                  </div>
                </div>
              </header>
              <div className="mk-feed">
                {sortRows(buckets.heldPool, "tao").map((row) => (
                  <MarketCard key={row.netuid} row={row} />
                ))}
              </div>
            </section>

            <section className="mk-col mk-col-red">
              <header className="mk-col-head">
                <div className="mk-ch-l">
                  <span className="mk-ch-ic mk-ch-ic-red">
                    <AlertTriangle size={13} />
                  </span>
                  <div>
                    <div className="mk-ch-title-row">
                      <h2>Void · Zero Paid Miners</h2>
                      <span className="mk-ch-cnt">{buckets.voidPool.length}</span>
                    </div>
                    <p className="mk-ch-sub">
                      {buckets.voidPool
                        .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                        .toFixed(2)}{" "}
                      τ/ep emitted with 0 earning miner UIDs
                    </p>
                  </div>
                </div>
              </header>
              <div className="mk-feed">
                {sortRows(buckets.voidPool, "tao").map((row) => (
                  <MarketCard key={row.netuid} row={row} />
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}
