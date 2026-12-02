"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import {
  AlertTriangle,
  Clock,
  Code2,
  Flame,
  Globe,
  LayoutGrid,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Table as TableIcon,
  Terminal,
  X,
} from "lucide-react";
import {
  bandOf,
  fmt,
  occupancyPct,
  safeExternalUrl,
  type SubnetRow,
} from "./types";
import { SubnetDrawer } from "./subnet-drawer";
import { ScreenerTable } from "./screener-table";

type ViewMode = "trenches" | "screener" | "risk";
type ColSort = "tao" | "newest" | "free" | "burn" | "paid" | "top1";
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
  onlyFree: boolean;
  onlyWide: boolean;
};

function sortRows(list: SubnetRow[], sort: ColSort): SubnetRow[] {
  const arr = list.slice();
  arr.sort((a, b) => {
    switch (sort) {
      case "newest":
        return (a.age_days ?? 99999) - (b.age_days ?? 99999);
      case "free":
        return (b.free_slots ?? -1) - (a.free_slots ?? -1);
      case "burn":
        return (a.burn_tao ?? 99999) - (b.burn_tao ?? 99999);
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

function TrenchCard({
  row,
  onInspect,
}: {
  row: SubnetRow;
  onInspect: (r: SubnetRow) => void;
}) {
  const repoUrl = safeExternalUrl(row.github_repo);
  const siteUrl = safeExternalUrl(row.subnet_url);
  const band = bandOf(row.paid_miners);
  const occ = occupancyPct(row);
  const isNearlyFull = row.stage === "nearly-full";
  const top1Comparable = (row.paid_miners ?? 0) >= 2 && row.top1_share !== null;
  const top1Pct = top1Comparable ? (row.top1_share ?? 0) * 100 : null;
  const top1Tone =
    (row.paid_miners ?? 0) === 1 || (top1Pct !== null && top1Pct >= 50)
      ? "red"
      : top1Pct !== null && top1Pct >= 20
        ? "amber"
        : "green";

  return (
    <article
      className="tr-card"
      data-hot={isNearlyFull}
      onClick={() => onInspect(row)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect(row);
        }
      }}
    >
      {/* Top row: SN badge, Name, Age, External links / No-Repo alert | Right: TAO & Alpha */}
      <div className="tr-card-top">
        <div className="tr-card-id">
          <div className="tr-sn-box" data-stage={row.stage}>
            <span>SN</span>
            <b>{row.netuid}</b>
          </div>

          <div className="tr-id-meta">
            <div className="tr-name-line">
              <span className="tr-name">{row.name}</span>
              <span className="tr-age">{fmt.age(row.age_days)}</span>
            </div>
            <div className="tr-ext-line">
              {repoUrl ? (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tr-ext-ic"
                  title="GitHub repository"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Code2 size={11} />
                </a>
              ) : (
                <span className="tr-norepo-tag" title="No GitHub repo published on-chain">
                  <ShieldAlert size={10} /> No Repo
                </span>
              )}
              {siteUrl ? (
                <a
                  href={siteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tr-ext-ic"
                  title="Subnet website"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Globe size={11} />
                </a>
              ) : null}
              <span className={`tr-stage-mini tr-stage-${row.stage}`}>
                {row.stage}
              </span>
            </div>
          </div>
        </div>

        <div className="tr-card-pay">
          <strong className="tr-tao" data-zero={(row.miner_tao ?? 0) === 0}>
            {fmt.tao(row.miner_tao)} <small>τ</small>
          </strong>
          <span className="tr-alpha">α {fmt.alpha(row.alpha_price)}</span>
        </div>
      </div>

      {/* Middle: GMGN Bonding-Curve / Slot Fill Progress Bar + One-line About */}
      <div className="tr-curve">
        <div className="tr-curve-meta">
          <span className="tr-curve-slots">
            {fmt.int(row.registered)}/{fmt.int(row.max_slots)} slots
          </span>
          {isNearlyFull ? (
            <span className="tr-curve-hot">
              {occ.toFixed(1)}% · {row.free_slots} LEFT
            </span>
          ) : row.free_slots ? (
            <span className="tr-curve-free">
              {occ.toFixed(0)}% · {fmt.int(row.free_slots)} free
            </span>
          ) : (
            <span className="tr-curve-full">100% FULL</span>
          )}
        </div>
        <div className="tr-curve-track">
          <span
            className="tr-curve-fill"
            data-tone={
              isNearlyFull ? "hot" : row.free_slots ? "open" : "full"
            }
            style={{ width: `${occ}%` }}
          />
        </div>
      </div>

      <p className="tr-about">
        {row.about || "No on-chain description published."}
      </p>

      {/* Bottom: 3 Micro-Risk Telemetry Chips + Enter Command Button */}
      <div className="tr-card-foot">
        <div className="tr-risks">
          <span
            className={`tr-pill tr-pill-${band}`}
            title="Paid miners this epoch"
          >
            <b>{fmt.int(row.paid_miners)}</b> paid
          </span>

          <span
            className={`tr-pill tr-pill-t1-${top1Tone}`}
            title="Top-1 miner concentration share"
          >
            T1{" "}
            <b>
              {top1Pct !== null
                ? `${top1Pct.toFixed(0)}%`
                : (row.paid_miners ?? 0) === 1
                  ? "100%"
                  : "—"}
            </b>
          </span>

          <span className="tr-pill tr-pill-burn" title="Registration burn fee">
            Fee <b>{fmt.burn(row.burn_tao)}τ</b>
          </span>
        </div>

        <button
          type="button"
          className="tr-enter-btn"
          onClick={(e) => {
            e.stopPropagation();
            onInspect(row);
          }}
        >
          <Terminal size={11} />
          <span>Enter</span>
        </button>
      </div>
    </article>
  );
}

function TrenchColumn({
  title,
  subtitle,
  tone,
  icon,
  rows,
  config,
  onChangeConfig,
  onInspect,
  sortOptions,
  showWideToggle = false,
  showFreeToggle = false,
}: {
  title: string;
  subtitle: string;
  tone: "blue" | "green" | "orange";
  icon: React.ReactNode;
  rows: SubnetRow[];
  config: ColConfig;
  onChangeConfig: (patch: Partial<ColConfig>) => void;
  onInspect: (r: SubnetRow) => void;
  sortOptions: { id: ColSort; label: string }[];
  showWideToggle?: boolean;
  showFreeToggle?: boolean;
}) {
  const [filterOpen, setFilterOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = rows;
    if (config.hideNoRepo) {
      list = list.filter((r) => Boolean(safeExternalUrl(r.github_repo)));
    }
    if (config.onlyFree) {
      list = list.filter((r) => (r.free_slots ?? 0) > 0);
    }
    if (config.onlyWide) {
      list = list.filter((r) => (r.paid_miners ?? 0) >= 20);
    }
    return sortRows(list, config.sort);
  }, [rows, config]);

  const colTao = useMemo(
    () => filtered.reduce((acc, r) => acc + (r.miner_tao ?? 0), 0),
    [filtered],
  );

  const activeFilters =
    (config.hideNoRepo ? 1 : 0) +
    (config.onlyFree ? 1 : 0) +
    (config.onlyWide ? 1 : 0);

  return (
    <section className={`tr-col tr-col-${tone}`} aria-label={title}>
      <header className="tr-col-head">
        <div className="tr-col-title-wrap">
          <span className={`tr-col-ic tr-col-ic-${tone}`}>{icon}</span>
          <div>
            <div className="tr-col-title-row">
              <h2 className="tr-col-title">{title}</h2>
              <span className="tr-col-count">{filtered.length}</span>
            </div>
            <p className="tr-col-sub">
              {subtitle} · <b>{colTao.toFixed(1)} τ</b>/ep
            </p>
          </div>
        </div>

        <button
          type="button"
          className="tr-col-filter-btn"
          data-active={filterOpen || activeFilters > 0}
          onClick={() => setFilterOpen((o) => !o)}
          aria-expanded={filterOpen}
          title="Column sort & micro-filters"
        >
          <SlidersHorizontal size={12} />
          {activeFilters > 0 ? <span>{activeFilters}</span> : null}
        </button>
      </header>

      {filterOpen ? (
        <div className="tr-col-filters">
          <div className="tr-cf-row">
            <span className="tr-cf-label">Sort</span>
            <div className="tr-cf-pills">
              {sortOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="tr-cf-pill"
                  data-on={config.sort === opt.id}
                  onClick={() => onChangeConfig({ sort: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="tr-cf-toggles">
            <label className="tr-cf-check">
              <input
                type="checkbox"
                checked={config.hideNoRepo}
                onChange={(e) =>
                  onChangeConfig({ hideNoRepo: e.target.checked })
                }
              />
              <span>Hide No-Repo</span>
            </label>
            {showFreeToggle ? (
              <label className="tr-cf-check">
                <input
                  type="checkbox"
                  checked={config.onlyFree}
                  onChange={(e) =>
                    onChangeConfig({ onlyFree: e.target.checked })
                  }
                />
                <span>Has free slots</span>
              </label>
            ) : null}
            {showWideToggle ? (
              <label className="tr-cf-check">
                <input
                  type="checkbox"
                  checked={config.onlyWide}
                  onChange={(e) =>
                    onChangeConfig({ onlyWide: e.target.checked })
                  }
                />
                <span>20+ paid only</span>
              </label>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="tr-col-feed">
        {filtered.length === 0 ? (
          <div className="tr-col-empty">No subnets match column filter.</div>
        ) : (
          filtered.map((row) => (
            <TrenchCard key={row.netuid} row={row} onInspect={onInspect} />
          ))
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
  const searchParams = useSearchParams();
  const [view, setView] = useState<ViewMode>("trenches");
  const [mobileCol, setMobileCol] = useState("completing");
  const [query, setQuery] = useState("");
  const [tableFacet, setTableFacet] = useState<TableFacet>("all");
  const [manualSelected, setManualSelected] = useState<SubnetRow | null>(null);
  const [dismissedSn, setDismissedSn] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const snParam = searchParams.get("sn");
  const paramMatch = useMemo(() => {
    if (!snParam || snParam === dismissedSn) return null;
    const id = Number(snParam);
    if (!Number.isFinite(id)) return null;
    return rows.find((r) => r.netuid === id) ?? null;
  }, [snParam, dismissedSn, rows]);

  const selected = manualSelected ?? paramMatch;
  const setSelected = (next: SubnetRow | null) => {
    setManualSelected(next);
    if (next === null && snParam) {
      setDismissedSn(snParam);
    }
  };

  const [colNewCfg, setColNewCfg] = useState<ColConfig>({
    sort: "newest",
    hideNoRepo: false,
    onlyFree: false,
    onlyWide: false,
  });
  const [colOpenCfg, setColOpenCfg] = useState<ColConfig>({
    sort: "tao",
    hideNoRepo: false,
    onlyFree: false,
    onlyWide: false,
  });
  const [colListedCfg, setColListedCfg] = useState<ColConfig>({
    sort: "tao",
    hideNoRepo: false,
    onlyFree: false,
    onlyWide: false,
  });

  // `/` focuses quick filter search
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

  // Network-level aggregates
  const stats = useMemo(() => {
    let wide = 0,
      wideTao = 0,
      narrow = 0,
      narrowTao = 0,
      held = 0,
      heldTao = 0,
      enterable = 0,
      freeOpen = 0,
      noRepo = 0,
      maxTao = 0;

    for (const r of rows) {
      const tao = r.miner_tao ?? 0;
      if (tao > maxTao) maxTao = tao;
      const b = bandOf(r.paid_miners);
      if (b === "wide") {
        wide++;
        wideTao += tao;
      } else if (b === "narrow") {
        narrow++;
        narrowTao += tao;
      } else {
        held++;
        heldTao += tao;
      }
      if (r.enterable) {
        enterable++;
        freeOpen += r.free_slots ?? 0;
      }
      if (!safeExternalUrl(r.github_repo)) noRepo++;
    }
    const d = totalTao > 0 ? totalTao : 1;
    return {
      wide,
      wideTao,
      widePct: (wideTao / d) * 100,
      narrow,
      narrowTao,
      narrowPct: (narrowTao / d) * 100,
      held,
      heldTao,
      heldPct: (heldTao / d) * 100,
      enterable,
      freeOpen,
      noRepo,
      maxTao: maxTao || 1,
    };
  }, [rows, totalTao]);

  // Global search filter applied across BOTH Trenches and Screener
  const searchMatched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        `sn${r.netuid}`.includes(q) ||
        String(r.netuid) === q ||
        r.name.toLowerCase().includes(q) ||
        (r.about ?? "").toLowerCase().includes(q) ||
        (r.stage ?? "").toLowerCase().includes(q),
    );
  }, [rows, query]);

  // GMGN 3 Trenches + Risk Pool partitions
  const buckets = useMemo(() => {
    const newCol = searchMatched.filter(
      (r) => r.stage === "new" || r.stage === "launched",
    );
    const openCol = searchMatched.filter(
      (r) =>
        r.stage === "nearly-full" ||
        r.stage === "open" ||
        r.stage === "launched",
    );
    const listedCol = searchMatched.filter((r) => r.stage === "listed");
    const heldPool = searchMatched.filter((r) => r.stage === "held");
    const voidPool = searchMatched.filter((r) => r.stage === "void");
    return { newCol, openCol, listedCol, heldPool, voidPool };
  }, [searchMatched]);

  // Filtered rows for Screener Table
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

  return (
    <div className="tr-root">
      {/* ── Top Compact Financial Telemetry Strip ──────────────────────────── */}
      <div className="tr-telemetry">
        <div className="tr-tel-card tr-tel-primary">
          <div className="tr-tel-top">
            <span>Network miner payout</span>
            <span className="tr-tel-tag">{asOf ?? "latest"}</span>
          </div>
          <div className="tr-tel-val">
            <strong>{totalTao.toFixed(2)}</strong>
            <span>TAO / epoch</span>
          </div>
          <div className="tr-alloc-bar" title="Payout split: Wide (20+) / Narrow (6-19) / Held (≤5)">
            <button
              type="button"
              className="tr-alloc-seg wide"
              style={{ width: `${stats.widePct}%` }}
              onClick={() => jumpToFacet("wide")}
              title={`20+ paid: ${stats.wideTao.toFixed(1)} τ (${stats.widePct.toFixed(1)}%)`}
            />
            <button
              type="button"
              className="tr-alloc-seg narrow"
              style={{ width: `${stats.narrowPct}%` }}
              onClick={() => jumpToFacet("narrow")}
              title={`6–19 paid: ${stats.narrowTao.toFixed(1)} τ (${stats.narrowPct.toFixed(1)}%)`}
            />
            <button
              type="button"
              className="tr-alloc-seg held"
              style={{ width: `${stats.heldPct}%` }}
              onClick={() => setView("risk")}
              title={`≤5 held/void: ${stats.heldTao.toFixed(1)} τ (${stats.heldPct.toFixed(1)}%)`}
            />
          </div>
          <div className="tr-alloc-leg">
            <span><i className="dot wide" /> {stats.widePct.toFixed(0)}% wide ({stats.wide})</span>
            <span><i className="dot narrow" /> {stats.narrowPct.toFixed(0)}% narrow ({stats.narrow})</span>
            <span><i className="dot held" /> {stats.heldPct.toFixed(0)}% ≤5 ({stats.held})</span>
          </div>
        </div>

        <button
          type="button"
          className="tr-tel-card tr-tel-btn"
          onClick={() => jumpToFacet("enterable")}
        >
          <div className="tr-tel-top">
            <span>Enterable now</span>
            <span className="tr-tel-pill green">OPEN</span>
          </div>
          <div className="tr-tel-val">
            <strong>{stats.enterable}</strong>
            <span>subnets</span>
          </div>
          <p className="tr-tel-foot">
            <b>{fmt.int(stats.freeOpen)}</b> free slots · SN82 has <b>1</b> left
          </p>
        </button>

        <button
          type="button"
          className="tr-tel-card tr-tel-btn"
          onClick={() => setView("risk")}
        >
          <div className="tr-tel-top">
            <span>Risk pool (Held + Void)</span>
            <span className="tr-tel-pill red">
              {buckets.heldPool.length + buckets.voidPool.length}
            </span>
          </div>
          <div className="tr-tel-val">
            <strong>
              {(
                buckets.heldPool.reduce((s, r) => s + (r.miner_tao ?? 0), 0) +
                buckets.voidPool.reduce((s, r) => s + (r.miner_tao ?? 0), 0)
              ).toFixed(1)}
            </strong>
            <span>TAO locked</span>
          </div>
          <p className="tr-tel-foot">
            {buckets.heldPool.length} single-UID monopolies · {buckets.voidPool.length} zero-paid
          </p>
        </button>

        <button
          type="button"
          className="tr-tel-card tr-tel-btn"
          onClick={() => jumpToFacet("norepo")}
        >
          <div className="tr-tel-top">
            <span>Code transparency</span>
            <span className="tr-tel-pill amber">{stats.noRepo} missing</span>
          </div>
          <div className="tr-tel-val">
            <strong>{rows.length - stats.noRepo}</strong>
            <span>/ {rows.length} repos</span>
          </div>
          <p className="tr-tel-foot">
            On-chain <code>Identities</code> · {stats.noRepo} unpublished
          </p>
        </button>
      </div>

      {/* ── Command Bar: Trenches / Screener / Risk Pool + Live Search ─────── */}
      <div className="tr-bar">
        <div className="tr-modes" role="tablist" aria-label="Market view mode">
          <button
            type="button"
            role="tab"
            aria-selected={view === "trenches"}
            className="tr-mode-btn"
            data-active={view === "trenches"}
            onClick={() => setView("trenches")}
          >
            <LayoutGrid size={14} />
            <span>Trenches</span>
            <span className="tr-mode-cnt">3 cols</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={view === "screener"}
            className="tr-mode-btn"
            data-active={view === "screener"}
            onClick={() => setView("screener")}
          >
            <TableIcon size={14} />
            <span>Screener</span>
            <span className="tr-mode-cnt">{rows.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={view === "risk"}
            className="tr-mode-btn tr-mode-risk"
            data-active={view === "risk"}
            onClick={() => setView("risk")}
          >
            <AlertTriangle size={14} />
            <span>Held &amp; Void</span>
            <span className="tr-mode-cnt">
              {buckets.heldPool.length + buckets.voidPool.length}
            </span>
          </button>
        </div>

        <div className="tr-search-box">
          <Search size={14} className="tr-search-ic" aria-hidden />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by SN#, name, or description…"
            className="tr-search-input"
            aria-label="Filter subnets"
          />
          {query ? (
            <button
              type="button"
              className="tr-search-clear"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="tr-kbd">/</kbd>
          )}
        </div>
      </div>

      {/* ── VIEW 1: GMGN 3-Column Trenches ─────────────────────────────────── */}
      {view === "trenches" ? (
        <>
          {/* Desktop: 3-column side-by-side independent scroll feeds */}
          <div className="tr-grid-desktop">
            <TrenchColumn
              title="New Creations"
              subtitle="stage: new + launched"
              tone="blue"
              icon={<Sparkles size={14} />}
              rows={buckets.newCol}
              config={colNewCfg}
              onChangeConfig={(p) => setColNewCfg((c) => ({ ...c, ...p }))}
              onInspect={setSelected}
              showFreeToggle
              sortOptions={[
                { id: "newest", label: "Newest" },
                { id: "tao", label: "Payout" },
                { id: "free", label: "Free slots" },
                { id: "burn", label: "Low burn" },
              ]}
            />

            <TrenchColumn
              title="Open & Completing"
              subtitle="enterable · bonding fill"
              tone="green"
              icon={<Clock size={14} />}
              rows={buckets.openCol}
              config={colOpenCfg}
              onChangeConfig={(p) => setColOpenCfg((c) => ({ ...c, ...p }))}
              onInspect={setSelected}
              sortOptions={[
                { id: "tao", label: "Payout" },
                { id: "free", label: "Free slots" },
                { id: "paid", label: "Paid UIDs" },
                { id: "burn", label: "Low burn" },
              ]}
            />

            <TrenchColumn
              title="Migrated / Active"
              subtitle="full slots · live competition"
              tone="orange"
              icon={<Flame size={14} />}
              rows={buckets.listedCol}
              config={colListedCfg}
              onChangeConfig={(p) => setColListedCfg((c) => ({ ...c, ...p }))}
              onInspect={setSelected}
              showWideToggle
              sortOptions={[
                { id: "tao", label: "Payout" },
                { id: "paid", label: "Paid UIDs" },
                { id: "top1", label: "Low Top-1" },
                { id: "burn", label: "Low burn" },
              ]}
            />
          </div>

          {/* Mobile (< 960px): Radix Tabs switcher across the 3 trenches — zero overflow */}
          <div className="tr-tabs-mobile">
            <Tabs.Root value={mobileCol} onValueChange={setMobileCol}>
              <Tabs.List className="tr-mtab-list" aria-label="Trench columns">
                <Tabs.Trigger value="new" className="tr-mtab-btn">
                  New <span>{buckets.newCol.length}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="completing" className="tr-mtab-btn">
                  Completing <span>{buckets.openCol.length}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="listed" className="tr-mtab-btn">
                  Active <span>{buckets.listedCol.length}</span>
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="new" className="tr-mtab-pane">
                <TrenchColumn
                  title="New Creations"
                  subtitle="stage: new + launched"
                  tone="blue"
                  icon={<Sparkles size={14} />}
                  rows={buckets.newCol}
                  config={colNewCfg}
                  onChangeConfig={(p) => setColNewCfg((c) => ({ ...c, ...p }))}
                  onInspect={setSelected}
                  showFreeToggle
                  sortOptions={[
                    { id: "newest", label: "Newest" },
                    { id: "tao", label: "Payout" },
                    { id: "free", label: "Free slots" },
                  ]}
                />
              </Tabs.Content>

              <Tabs.Content value="completing" className="tr-mtab-pane">
                <TrenchColumn
                  title="Open & Completing"
                  subtitle="enterable · bonding fill"
                  tone="green"
                  icon={<Clock size={14} />}
                  rows={buckets.openCol}
                  config={colOpenCfg}
                  onChangeConfig={(p) => setColOpenCfg((c) => ({ ...c, ...p }))}
                  onInspect={setSelected}
                  sortOptions={[
                    { id: "tao", label: "Payout" },
                    { id: "free", label: "Free slots" },
                    { id: "paid", label: "Paid UIDs" },
                  ]}
                />
              </Tabs.Content>

              <Tabs.Content value="listed" className="tr-mtab-pane">
                <TrenchColumn
                  title="Migrated / Active"
                  subtitle="full slots · live competition"
                  tone="orange"
                  icon={<Flame size={14} />}
                  rows={buckets.listedCol}
                  config={colListedCfg}
                  onChangeConfig={(p) =>
                    setColListedCfg((c) => ({ ...c, ...p }))
                  }
                  onInspect={setSelected}
                  showWideToggle
                  sortOptions={[
                    { id: "tao", label: "Payout" },
                    { id: "paid", label: "Paid UIDs" },
                    { id: "top1", label: "Low Top-1" },
                  ]}
                />
              </Tabs.Content>
            </Tabs.Root>
          </div>
        </>
      ) : null}

      {/* ── VIEW 2: Full 130-Subnet @tanstack/react-table Screener ─────────── */}
      {view === "screener" ? (
        <div className="tr-screener-pane">
          <div className="tr-facet-bar">
            {(
              [
                { id: "all", label: "All", cnt: searchMatched.length },
                {
                  id: "enterable",
                  label: "Enterable",
                  cnt: searchMatched.filter((r) => r.enterable).length,
                },
                {
                  id: "wide",
                  label: "20+ paid",
                  cnt: searchMatched.filter(
                    (r) => bandOf(r.paid_miners) === "wide",
                  ).length,
                },
                {
                  id: "narrow",
                  label: "6–19 paid",
                  cnt: searchMatched.filter(
                    (r) => bandOf(r.paid_miners) === "narrow",
                  ).length,
                },
                {
                  id: "held",
                  label: "Held (1 UID)",
                  cnt: buckets.heldPool.length,
                },
                {
                  id: "void",
                  label: "Void (0 paid)",
                  cnt: buckets.voidPool.length,
                },
                {
                  id: "norepo",
                  label: "No Repo",
                  cnt: searchMatched.filter(
                    (r) => !safeExternalUrl(r.github_repo),
                  ).length,
                },
              ] as { id: TableFacet; label: string; cnt: number }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className="tr-facet-pill"
                data-active={tableFacet === f.id}
                onClick={() => setTableFacet(f.id)}
              >
                <span>{f.label}</span>
                <b>{f.cnt}</b>
              </button>
            ))}

            <span className="tr-facet-sum">
              Showing <b>{tableRows.length}</b> ·{" "}
              <b>
                {tableRows
                  .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                  .toFixed(2)}{" "}
                τ
              </b>
            </span>
          </div>

          <ScreenerTable
            rows={tableRows}
            maxTao={stats.maxTao}
            onSelect={setSelected}
          />
        </div>
      ) : null}

      {/* ── VIEW 3: Risk Pool (Held 1-UID Monopoly + Void 0-Miner Payout) ─── */}
      {view === "risk" ? (
        <div className="tr-risk-grid">
          <section className="tr-col tr-col-red">
            <header className="tr-col-head">
              <div className="tr-col-title-wrap">
                <span className="tr-col-ic tr-col-ic-red">
                  <ShieldAlert size={14} />
                </span>
                <div>
                  <div className="tr-col-title-row">
                    <h2 className="tr-col-title">Held · Single-UID Capture</h2>
                    <span className="tr-col-count">{buckets.heldPool.length}</span>
                  </div>
                  <p className="tr-col-sub">
                    100% of miner emission to 1 UID ·{" "}
                    <b>
                      {buckets.heldPool
                        .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                        .toFixed(2)}{" "}
                      τ
                    </b>
                    /ep
                  </p>
                </div>
              </div>
            </header>
            <div className="tr-col-feed">
              {sortRows(buckets.heldPool, "tao").map((r) => (
                <TrenchCard key={r.netuid} row={r} onInspect={setSelected} />
              ))}
            </div>
          </section>

          <section className="tr-col tr-col-amber">
            <header className="tr-col-head">
              <div className="tr-col-title-wrap">
                <span className="tr-col-ic tr-col-ic-amber">
                  <AlertTriangle size={14} />
                </span>
                <div>
                  <div className="tr-col-title-row">
                    <h2 className="tr-col-title">Void · Zero Miners Paid</h2>
                    <span className="tr-col-count">{buckets.voidPool.length}</span>
                  </div>
                  <p className="tr-col-sub">
                    Validators emit, 0 miner UIDs paid ·{" "}
                    <b>
                      {buckets.voidPool
                        .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                        .toFixed(2)}{" "}
                      τ
                    </b>
                    /ep
                  </p>
                </div>
              </div>
            </header>
            <div className="tr-col-feed">
              {sortRows(buckets.voidPool, "tao").map((r) => (
                <TrenchCard key={r.netuid} row={r} onInspect={setSelected} />
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* Right-hand Radix Sheet Institutional Inspector Drawer */}
      <SubnetDrawer row={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
