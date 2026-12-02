"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Globe,
  RotateCcw,
  Search,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import type { Row } from "./page";

/**
 * Institutional subnet market board.
 *
 * Sorted by actual TAO distributed to miners per round, never by "per UID".
 * A per-UID sort puts locked monopolies (e.g. SN120: 5.15 TAO paid to 1 UID
 * out of 1,000 slots) at the top. The metric that separates a competitive
 * market from a locked seat is how many UIDs shared the payout, so it drives
 * the top KPI telemetry, the filter pills, and the visual concentration bars.
 *
 * No scores, no yield forecasts. Every cell is an on-chain read; the only
 * arithmetic is division and share-of-total percentages.
 */

type SortKey = "tao" | "alpha" | "paid" | "per_uid" | "top1" | "slots" | "fee";
type SortDir = "desc" | "asc";
type Filter = "all" | "enterable" | "wide" | "narrow" | "held";
type StageFilter = "all" | "open_group" | "listed" | "new" | "held" | "void";

const STAGE_LABELS: Record<string, string> = {
  launched: "launched",
  open: "open",
  "nearly-full": "nearly full",
  new: "new",
  listed: "listed",
  held: "held",
  void: "void",
};

const fmt = {
  tao: (n: number | null) => {
    if (n === null) return "—";
    if (n === 0) return "0.00";
    if (n >= 100) return n.toFixed(1);
    if (n >= 1) return n.toFixed(2);
    if (n >= 0.01) return n.toFixed(3);
    return n.toFixed(4);
  },
  alpha: (n: number | null) => {
    if (n === null) return "—";
    if (n === 0) return "0.0000";
    if (n >= 1) return n.toFixed(3);
    if (n >= 0.01) return n.toFixed(4);
    return n.toFixed(5);
  },
  share: (n: number | null) => (n === null ? "—" : `${(n * 100).toFixed(1)}%`),
  pct: (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`),
  int: (n: number | null) => (n === null ? "—" : n.toLocaleString("en-US")),
  age: (days: number | null) => {
    if (days === null) return "—";
    if (days < 1) return "<1d";
    if (days < 60) return `${Math.round(days)}d`;
    if (days < 365) return `${Math.round(days / 30)}mo`;
    return `${(days / 365).toFixed(1)}y`;
  },
};

function bandOf(n: number | null): "wide" | "narrow" | "held" {
  if (n === null) return "held";
  if (n >= 20) return "wide";
  if (n >= 6) return "narrow";
  return "held";
}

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

function ActionCommandCard({
  title,
  badge,
  cmd,
  hint,
}: {
  title: string;
  badge: string;
  cmd: string;
  hint: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      /* clipboard denied — command remains selectable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="insp-action-card">
      <div className="insp-action-top">
        <span className="insp-action-title">{title}</span>
        <span className="insp-action-badge">{badge}</span>
      </div>
      <div className="insp-cmd-row">
        <span className="insp-cmd-prompt" aria-hidden>
          $
        </span>
        <code className="insp-cmd-code">{cmd}</code>
        <button
          type="button"
          className="insp-copy-btn"
          data-copied={copied}
          onClick={copy}
          aria-label={copied ? "Copied" : `Copy ${title} command`}
        >
          {copied ? <Check size={13} strokeWidth={2.3} /> : <Copy size={13} strokeWidth={1.9} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <p className="insp-action-hint">{hint}</p>
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) {
    return <ArrowUpDown size={11} strokeWidth={1.8} className="sort-ic sort-ic-idle" aria-hidden />;
  }
  return dir === "desc" ? (
    <ArrowDown size={11} strokeWidth={2.4} className="sort-ic sort-ic-on" aria-hidden />
  ) : (
    <ArrowUp size={11} strokeWidth={2.4} className="sort-ic sort-ic-on" aria-hidden />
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
  const [dir, setDir] = useState<SortDir>("desc");
  const [filter, setFilter] = useState<Filter>("all");
  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcuts: `/` focuses search, `Escape` clears search or closes drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      if (e.key === "/" && !isInput) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape") {
        if (isInput && query) {
          setQuery("");
        } else if (isInput) {
          target?.blur();
        } else if (open !== null) {
          setOpen(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [query, open]);

  // Network-level aggregates for the top financial telemetry strip
  const stats = useMemo(() => {
    let wideCount = 0;
    let wideTao = 0;
    let narrowCount = 0;
    let narrowTao = 0;
    let heldCount = 0;
    let heldTao = 0;
    let zeroPaidCount = 0;
    let enterableCount = 0;
    let totalFreeOpen = 0;
    let maxTao = 0;

    for (const r of rows) {
      const tao = r.miner_tao ?? 0;
      if (tao > maxTao) maxTao = tao;
      const b = bandOf(r.paid_miners);
      if (b === "wide") {
        wideCount++;
        wideTao += tao;
      } else if (b === "narrow") {
        narrowCount++;
        narrowTao += tao;
      } else {
        heldCount++;
        heldTao += tao;
      }
      if ((r.paid_miners ?? 0) === 0) zeroPaidCount++;
      if (r.enterable) {
        enterableCount++;
        totalFreeOpen += r.free_slots ?? 0;
      }
    }

    const denom = totalTao > 0 ? totalTao : 1;
    return {
      wideCount,
      wideTao,
      widePct: (wideTao / denom) * 100,
      narrowCount,
      narrowTao,
      narrowPct: (narrowTao / denom) * 100,
      heldCount,
      heldTao,
      heldPct: (heldTao / denom) * 100,
      zeroPaidCount,
      enterableCount,
      totalFreeOpen,
      maxTao: maxTao || 1,
    };
  }, [rows, totalTao]);

  const handleSort = (next: SortKey) => {
    if (sort === next) {
      setDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSort(next);
      // Registration fee defaults to cheapest first; all others default to highest first
      setDir(next === "fee" ? "asc" : "desc");
    }
  };

  const shown = useMemo(() => {
    let list = rows.slice();

    if (filter === "enterable") list = list.filter((r) => r.enterable);
    else if (filter === "wide") list = list.filter((r) => bandOf(r.paid_miners) === "wide");
    else if (filter === "narrow") list = list.filter((r) => bandOf(r.paid_miners) === "narrow");
    else if (filter === "held") list = list.filter((r) => bandOf(r.paid_miners) === "held");

    if (stageFilter === "open_group") {
      list = list.filter(
        (r) => r.stage === "open" || r.stage === "launched" || r.stage === "nearly-full",
      );
    } else if (stageFilter !== "all") {
      list = list.filter((r) => r.stage === stageFilter);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((r) => {
        const sn = `sn${r.netuid}`;
        return (
          sn.includes(q) ||
          String(r.netuid) === q ||
          r.name.toLowerCase().includes(q) ||
          (r.about ?? "").toLowerCase().includes(q) ||
          (r.stage ?? "").toLowerCase().includes(q)
        );
      });
    }

    const val = (r: Row): number => {
      switch (sort) {
        case "tao":
          return r.miner_tao ?? -1;
        case "alpha":
          return r.alpha_price ?? -1;
        case "paid":
          return r.paid_miners ?? -1;
        case "per_uid":
          return r.per_miner_tao ?? -1;
        case "top1":
          return r.top1_share ?? -1;
        case "slots":
          return r.free_slots ?? -1;
        case "fee":
          return r.burn_tao ?? Number.POSITIVE_INFINITY;
      }
    };

    const mul = dir === "desc" ? -1 : 1;
    return list.sort((a, b) => {
      const diff = (val(a) - val(b)) * mul;
      if (diff !== 0) return diff;
      return (b.miner_tao ?? 0) - (a.miner_tao ?? 0);
    });
  }, [rows, filter, stageFilter, query, sort, dir]);

  const shownTao = useMemo(
    () => shown.reduce((acc, r) => acc + (r.miner_tao ?? 0), 0),
    [shown],
  );
  const shownPct = totalTao > 0 ? ((shownTao / totalTao) * 100).toFixed(1) : "0.0";
  const hasActiveFilter = filter !== "all" || stageFilter !== "all" || query.trim() !== "";

  const resetAll = () => {
    setFilter("all");
    setStageFilter("all");
    setQuery("");
  };

  const tabs: { id: Filter; label: string; count: number; dot?: "wide" | "narrow" | "held" | "open" }[] = [
    { id: "all", label: "All", count: rows.length },
    { id: "enterable", label: "Enterable", count: stats.enterableCount, dot: "open" },
    { id: "wide", label: "20+ paid", count: stats.wideCount, dot: "wide" },
    { id: "narrow", label: "6–19 paid", count: stats.narrowCount, dot: "narrow" },
    { id: "held", label: "≤5 held", count: stats.heldCount, dot: "held" },
  ];

  return (
    <div className="mkt">
      {/* ── Top Market Telemetry Strip ────────────────────────────────────── */}
      <section className="kpi-grid" aria-label="Network emission summary">
        <div className="kpi-card kpi-card-primary">
          <div className="kpi-top">
            <span className="kpi-label">Network miner payout</span>
            <span className="kpi-tag kpi-tag-neutral">per epoch</span>
          </div>
          <div className="kpi-val-row">
            <strong className="kpi-val">{totalTao.toFixed(2)}</strong>
            <span className="kpi-unit">TAO</span>
          </div>
          <div className="kpi-alloc" role="img" aria-label="Payout split by UID breadth">
            <button
              type="button"
              className="kpi-seg kpi-seg-wide"
              style={{ width: `${stats.widePct}%` }}
              title={`20+ paid: ${stats.wideTao.toFixed(1)} TAO (${stats.widePct.toFixed(1)}%)`}
              onClick={() => setFilter(filter === "wide" ? "all" : "wide")}
            />
            <button
              type="button"
              className="kpi-seg kpi-seg-narrow"
              style={{ width: `${stats.narrowPct}%` }}
              title={`6–19 paid: ${stats.narrowTao.toFixed(1)} TAO (${stats.narrowPct.toFixed(1)}%)`}
              onClick={() => setFilter(filter === "narrow" ? "all" : "narrow")}
            />
            <button
              type="button"
              className="kpi-seg kpi-seg-held"
              style={{ width: `${stats.heldPct}%` }}
              title={`≤5 held: ${stats.heldTao.toFixed(1)} TAO (${stats.heldPct.toFixed(1)}%)`}
              onClick={() => setFilter(filter === "held" ? "all" : "held")}
            />
          </div>
          <div className="kpi-alloc-legend">
            <span>
              <i className="dot dot-wide" />
              {stats.widePct.toFixed(0)}% wide
            </span>
            <span>
              <i className="dot dot-narrow" />
              {stats.narrowPct.toFixed(0)}% narrow
            </span>
            <span>
              <i className="dot dot-held" />
              {stats.heldPct.toFixed(0)}% ≤5
            </span>
          </div>
        </div>

        <button
          type="button"
          className="kpi-card kpi-interactive"
          data-active={filter === "wide"}
          onClick={() => setFilter(filter === "wide" ? "all" : "wide")}
        >
          <div className="kpi-top">
            <span className="kpi-label">Widely shared (20+ UIDs)</span>
            <span className="kpi-tag kpi-tag-wide">{stats.widePct.toFixed(1)}% TAO</span>
          </div>
          <div className="kpi-val-row">
            <strong className="kpi-val">{stats.wideCount}</strong>
            <span className="kpi-unit">/ {rows.length} subnets</span>
          </div>
          <p className="kpi-sub">
            <b>{stats.wideTao.toFixed(2)} TAO</b> across competitive miner pools
          </p>
        </button>

        <button
          type="button"
          className="kpi-card kpi-interactive"
          data-active={filter === "held"}
          onClick={() => setFilter(filter === "held" ? "all" : "held")}
        >
          <div className="kpi-top">
            <span className="kpi-label">Concentrated (≤5 UIDs)</span>
            <span className="kpi-tag kpi-tag-held">{stats.heldPct.toFixed(1)}% TAO</span>
          </div>
          <div className="kpi-val-row">
            <strong className="kpi-val">{stats.heldCount}</strong>
            <span className="kpi-unit">/ {rows.length} subnets</span>
          </div>
          <p className="kpi-sub">
            <b>{stats.heldTao.toFixed(2)} TAO</b> locked · {stats.zeroPaidCount} paying zero miners
          </p>
        </button>

        <button
          type="button"
          className="kpi-card kpi-interactive"
          data-active={filter === "enterable"}
          onClick={() => setFilter(filter === "enterable" ? "all" : "enterable")}
        >
          <div className="kpi-top">
            <span className="kpi-label">Open seats right now</span>
            <span className="kpi-tag kpi-tag-open">
              <StatusDot variant="success" label="Open" isPulsing />
              live
            </span>
          </div>
          <div className="kpi-val-row">
            <strong className="kpi-val">{stats.enterableCount}</strong>
            <span className="kpi-unit">enterable</span>
          </div>
          <p className="kpi-sub">
            <b>{stats.totalFreeOpen.toLocaleString("en-US")}</b> free UID slots across active pools
          </p>
        </button>
      </section>

      {/* ── Framed Market Screener Container ──────────────────────────────── */}
      <section className="mkt-shell" aria-label="Subnet payout leaderboard">
        <div className="mkt-bar">
          <div className="mkt-tabs" role="tablist" aria-label="Filter by payout distribution">
            {tabs.map((t) => {
              const active = filter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-active={active}
                  className="mkt-tab"
                  onClick={() => setFilter(t.id)}
                >
                  {active ? (
                    <motion.span
                      layoutId="mkt-tab-pill"
                      className="mkt-tab-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                  <span className="mkt-tab-fg">
                    {t.dot ? <i className={`dot dot-${t.dot}`} aria-hidden /> : null}
                    <span>{t.label}</span>
                    <span className="mkt-tab-n">{t.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mkt-controls">
            <label className="mkt-search">
              <Search size={14} strokeWidth={1.9} className="mkt-search-ic" aria-hidden />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search SN#, name, or role…"
                aria-label="Search subnets"
                className="mkt-search-in"
              />
              {query ? (
                <button
                  type="button"
                  className="mkt-search-clear"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              ) : (
                <kbd className="mkt-kbd" aria-hidden>
                  /
                </kbd>
              )}
            </label>

            <div className="mkt-select-wrap">
              <select
                aria-label="Filter by subnet stage"
                className="mkt-select"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as StageFilter)}
              >
                <option value="all">Stage: All ({rows.length})</option>
                <option value="open_group">
                  Open / Launched ({(counts.open ?? 0) + (counts.launched ?? 0) + (counts["nearly-full"] ?? 0)})
                </option>
                <option value="listed">Listed ({counts.listed ?? 0})</option>
                <option value="new">New ({counts.new ?? 0})</option>
                <option value="held">One-miner held ({counts.held ?? 0})</option>
                <option value="void">Void ({counts.void ?? 0})</option>
              </select>
              <ChevronDown size={13} strokeWidth={2} className="mkt-select-ic" aria-hidden />
            </div>
          </div>
        </div>

        <div className="mkt-subbar">
          <div className="mkt-subbar-left">
            <span className="mkt-showing">
              Showing <b>{shown.length}</b> of {rows.length} subnets
            </span>
            <span className="mkt-sep" aria-hidden>
              ·
            </span>
            <span className="mkt-showing">
              <b>{shownTao.toFixed(2)} τ</b> ({shownPct}% of network)
            </span>
            {hasActiveFilter ? (
              <button type="button" className="mkt-reset" onClick={resetAll}>
                <RotateCcw size={11} strokeWidth={2.1} aria-hidden />
                <span>Reset</span>
              </button>
            ) : null}
          </div>
          <span className="mkt-hint">
            Click any row to inspect &amp; copy non-custodial commands · {asOf ? `read ${asOf}` : "live"}
          </span>
        </div>

        <div className="board-scroll">
          <table className="mkt-table">
            <thead>
              <tr>
                <th className="col-rank">#</th>
                <th className="col-name">Subnet</th>
                <th
                  className="num sortable"
                  data-on={sort === "tao"}
                  onClick={() => handleSort("tao")}
                >
                  <span className="th-in">
                    Paid / Round
                    <SortIcon active={sort === "tao"} dir={dir} />
                  </span>
                </th>
                <th
                  className="num sortable"
                  data-on={sort === "alpha"}
                  onClick={() => handleSort("alpha")}
                >
                  <span className="th-in">
                    <span className="th-greek">α</span> Price
                    <SortIcon active={sort === "alpha"} dir={dir} />
                  </span>
                </th>
                <th
                  className="num sortable"
                  data-on={sort === "paid"}
                  onClick={() => handleSort("paid")}
                >
                  <span className="th-in">
                    Shared By
                    <SortIcon active={sort === "paid"} dir={dir} />
                  </span>
                </th>
                <th
                  className="num sortable"
                  data-on={sort === "per_uid"}
                  onClick={() => handleSort("per_uid")}
                >
                  <span className="th-in">
                    Per UID
                    <SortIcon active={sort === "per_uid"} dir={dir} />
                  </span>
                </th>
                <th
                  className="num sortable"
                  data-on={sort === "top1"}
                  onClick={() => handleSort("top1")}
                >
                  <span className="th-in">
                    Top-1
                    <SortIcon active={sort === "top1"} dir={dir} />
                  </span>
                </th>
                <th
                  className="num sortable"
                  data-on={sort === "slots"}
                  onClick={() => handleSort("slots")}
                >
                  <span className="th-in">
                    Free
                    <SortIcon active={sort === "slots"} dir={dir} />
                  </span>
                </th>
                <th
                  className="num sortable"
                  data-on={sort === "fee"}
                  onClick={() => handleSort("fee")}
                >
                  <span className="th-in">
                    Reg Fee
                    <SortIcon active={sort === "fee"} dir={dir} />
                  </span>
                </th>
                <th className="col-act" aria-label="Expand" />
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={10} className="mkt-empty">
                    <p>No subnets match your current filters.</p>
                    <button type="button" className="mkt-empty-btn" onClick={resetAll}>
                      <RotateCcw size={13} aria-hidden />
                      <span>Reset all filters</span>
                    </button>
                  </td>
                </tr>
              ) : (
                shown.map((r, idx) => {
                  const band = bandOf(r.paid_miners);
                  const expanded = open === r.netuid;
                  const taoPctOfMax = Math.min(100, ((r.miner_tao ?? 0) / stats.maxTao) * 100);
                  const top1Pct = Math.min(100, Math.round((r.top1_share ?? 0) * 100));
                  const top1Tone = top1Pct >= 80 ? "held" : top1Pct >= 50 ? "narrow" : "wide";
                  const hasRepo = Boolean(r.github_repo?.trim());
                  const hasSite = Boolean(r.subnet_url?.trim());
                  const noId = !hasRepo && !hasSite;
                  const paidCapRatio =
                    r.paid_miners !== null && r.max_slots && r.max_slots > 0
                      ? Math.min(100, (r.paid_miners / r.max_slots) * 100)
                      : 0;
                  const regCapRatio =
                    r.registered !== null && r.max_slots && r.max_slots > 0
                      ? Math.min(100, (r.registered / r.max_slots) * 100)
                      : 0;

                  return (
                    <Fragment key={r.netuid}>
                      <tr
                        className="mkt-row"
                        data-open={expanded}
                        onClick={() => setOpen(expanded ? null : r.netuid)}
                      >
                        <td className="col-rank">{String(idx + 1).padStart(2, "0")}</td>

                        <td className="col-name">
                          <div className="sn-cell">
                            <span className="sn-badge">SN{r.netuid}</span>
                            <span className="sn-name">{r.name}</span>
                            <span className={`sn-stage stage-${r.stage}`}>
                              {STAGE_LABELS[r.stage] ?? r.stage}
                            </span>
                            {noId ? (
                              <span
                                className="sn-noid"
                                title="No GitHub repo or website published on-chain"
                              >
                                <AlertTriangle size={12} strokeWidth={2.1} aria-hidden />
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td className="num col-tao">
                          <div className="tao-cell">
                            <div className="tao-nums">
                              <span className="tao-val">{fmt.tao(r.miner_tao)}</span>
                              <span className="tao-share">{fmt.share(r.share_of_network)}</span>
                            </div>
                            <div className="mini-track" aria-hidden>
                              <div
                                className="mini-fill mini-fill-accent"
                                style={{ width: `${Math.max(taoPctOfMax, taoPctOfMax > 0 ? 3 : 0)}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="num col-alpha">
                          <span className="alpha-val">{fmt.alpha(r.alpha_price)}</span>
                          <span className="tau-unit">τ</span>
                        </td>

                        <td className="num col-shared">
                          <div className="shared-cell">
                            <span className={`band-chip band-${band}`}>
                              <i className={`dot dot-${band}`} aria-hidden />
                              <b>{r.paid_miners ?? "—"}</b>
                              <span className="band-cap">/{r.max_slots ?? "—"}</span>
                            </span>
                          </div>
                        </td>

                        <td className="num col-peruid">
                          {(r.paid_miners ?? 0) === 0 ? (
                            <span className="free-zero" title="Zero miners paid this epoch">
                              —
                            </span>
                          ) : (
                            <span
                              className={band === "held" ? "peruid-skewed" : "peruid-val"}
                              title={
                                band === "held"
                                  ? "Fewer than 6 UIDs paid — average is not a competitive rate"
                                  : undefined
                              }
                            >
                              {fmt.tao(r.per_miner_tao)}
                            </span>
                          )}
                        </td>

                        <td className="num col-top1">
                          <div className="top1-cell">
                            <span className={`top1-num top1-${top1Tone}`}>
                              {fmt.pct(r.top1_share)}
                            </span>
                            <div className="mini-track top1-track" aria-hidden>
                              <div
                                className={`mini-fill mini-fill-${top1Tone}`}
                                style={{ width: `${top1Pct}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="num col-free">
                          {r.free_slots && r.free_slots > 0 ? (
                            <span className="free-open">+{fmt.int(r.free_slots)}</span>
                          ) : (
                            <span className="free-zero">0</span>
                          )}
                        </td>

                        <td className="num col-fee">
                          <span className="fee-val">{fmt.tao(r.burn_tao)}</span>
                        </td>

                        <td className="col-act">
                          <ChevronDown size={15} className="mkt-caret" aria-hidden />
                        </td>
                      </tr>

                      <AnimatePresence initial={false}>
                        {expanded ? (
                          <tr className="mkt-detail-row">
                            <td colSpan={10}>
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                style={{ overflow: "hidden" }}
                              >
                                <div className="insp">
                                  {/* ── Inspector Header ── */}
                                  <div className="insp-head">
                                    <div className="insp-id-block">
                                      <div className="insp-title-row">
                                        <span className="sn-badge sn-badge-lg">SN{r.netuid}</span>
                                        <h3 className="insp-name">{r.name}</h3>
                                        <span className={`sn-stage stage-${r.stage}`}>
                                          {STAGE_LABELS[r.stage] ?? r.stage}
                                        </span>
                                        <span className="insp-age">Age {fmt.age(r.age_days)}</span>
                                      </div>
                                      {r.about?.trim() ? (
                                        <p className="insp-about">{r.about.trim()}</p>
                                      ) : null}
                                    </div>

                                    <div className="insp-links">
                                      {hasRepo ? (
                                        <a
                                          href={r.github_repo.trim()}
                                          target="_blank"
                                          rel="noreferrer noopener"
                                          className="insp-link-btn"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Code2 size={13} aria-hidden />
                                          <span>Repository</span>
                                          <ArrowUpRight size={12} className="insp-ext" aria-hidden />
                                        </a>
                                      ) : null}
                                      {hasSite ? (
                                        <a
                                          href={
                                            r.subnet_url.trim().startsWith("http")
                                              ? r.subnet_url.trim()
                                              : `https://${r.subnet_url.trim()}`
                                          }
                                          target="_blank"
                                          rel="noreferrer noopener"
                                          className="insp-link-btn"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Globe size={13} aria-hidden />
                                          <span className="insp-host">
                                            {hostOf(r.subnet_url.trim())}
                                          </span>
                                          <ArrowUpRight size={12} className="insp-ext" aria-hidden />
                                        </a>
                                      ) : null}
                                      {noId ? (
                                        <div className="insp-noid-banner">
                                          <ShieldAlert size={14} aria-hidden />
                                          <span>
                                            No repo or website published on{" "}
                                            <code>SubtensorModule.Identities</code>
                                          </span>
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>

                                  {/* ── 2-Column Telemetry + Non-Custodial Entry ── */}
                                  <div className="insp-grid">
                                    <div className="insp-col-left">
                                      <div className="insp-metrics">
                                        <div className="insp-metric">
                                          <span className="insp-m-label">Paid / round</span>
                                          <b className="insp-m-val">{fmt.tao(r.miner_tao)} τ</b>
                                        </div>
                                        <div className="insp-metric">
                                          <span className="insp-m-label">Network share</span>
                                          <b className="insp-m-val">
                                            {fmt.share(r.share_of_network)}
                                          </b>
                                        </div>
                                        <div className="insp-metric">
                                          <span className="insp-m-label">Alpha price</span>
                                          <b className="insp-m-val">{fmt.alpha(r.alpha_price)} τ</b>
                                        </div>
                                        <div className="insp-metric">
                                          <span className="insp-m-label">Paid / max UIDs</span>
                                          <b className="insp-m-val">
                                            {r.paid_miners ?? "—"} / {r.max_slots ?? "—"}
                                          </b>
                                        </div>
                                        <div className="insp-metric">
                                          <span className="insp-m-label">Avg / paid UID</span>
                                          <b className="insp-m-val">
                                            {(r.paid_miners ?? 0) === 0
                                              ? "—"
                                              : `${fmt.tao(r.per_miner_tao)} τ`}
                                          </b>
                                        </div>
                                        <div className="insp-metric">
                                          <span className="insp-m-label">Reg burn fee</span>
                                          <b className="insp-m-val">{fmt.tao(r.burn_tao)} τ</b>
                                        </div>
                                      </div>

                                      {/* Visual concentration & capacity gauges */}
                                      <div className="insp-gauges">
                                        <div className="insp-gauge">
                                          <div className="insp-gauge-head">
                                            <span>Top-1 miner concentration</span>
                                            <b>
                                              {fmt.pct(r.top1_share)} single largest UID
                                            </b>
                                          </div>
                                          <div className="insp-gauge-track">
                                            <div
                                              className={`insp-gauge-fill mini-fill-${top1Tone}`}
                                              style={{ width: `${top1Pct}%` }}
                                            />
                                          </div>
                                        </div>

                                        <div className="insp-gauge">
                                          <div className="insp-gauge-head">
                                            <span>Slot occupancy &amp; paid coverage</span>
                                            <b>
                                              {fmt.int(r.registered)} reg · {fmt.int(r.paid_miners)}{" "}
                                              paid · {fmt.int(r.free_slots)} free
                                            </b>
                                          </div>
                                          <div className="insp-gauge-track">
                                            <div
                                              className="insp-gauge-fill insp-gauge-reg"
                                              style={{ width: `${regCapRatio}%` }}
                                            />
                                            <div
                                              className={`insp-gauge-fill mini-fill-${band}`}
                                              style={{ width: `${paidCapRatio}%` }}
                                            />
                                          </div>
                                        </div>
                                      </div>

                                      {band === "held" ? (
                                        <div className="insp-warn">
                                          <AlertTriangle size={14} strokeWidth={2} aria-hidden />
                                          <span>
                                            Fewer than six UIDs were paid in this epoch. The
                                            per-UID average above reflects a single operator or
                                            closed set — not a market rate available to a new
                                            miner.
                                          </span>
                                        </div>
                                      ) : null}
                                    </div>

                                    <div className="insp-col-right">
                                      <div className="insp-entry-panel">
                                        <div className="insp-entry-head">
                                          <Terminal size={13} strokeWidth={2.1} aria-hidden />
                                          <span>Non-custodial entry via btcli</span>
                                        </div>

                                        <div className="insp-entry-stack">
                                          <ActionCommandCard
                                            title="Mine · Register UID"
                                            badge={`Burn ${fmt.tao(r.burn_tao)} τ · ${fmt.int(r.free_slots)} free`}
                                            cmd={`btcli subnets register --netuid ${r.netuid}`}
                                            hint="Burns the live registration fee on-chain to claim a miner UID."
                                          />
                                          <ActionCommandCard
                                            title="Stake · Add Subnet Alpha"
                                            badge={`α ${fmt.alpha(r.alpha_price)} τ`}
                                            cmd={`btcli stake add --netuid ${r.netuid} --amount <TAO>`}
                                            hint="Swaps TAO into this subnet's alpha pool with your own coldkey."
                                          />
                                        </div>

                                        <p className="insp-disclosure">
                                          Commands execute locally with your own keys — as2ay
                                          never custodies funds or signs transactions. Alpha
                                          prices float and staking carries validator slashing
                                          risk.
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        ) : null}
                      </AnimatePresence>
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mkt-legend">
        <span>
          <i className="dot dot-wide" /> <b>20+ UIDs</b> widely shared
        </span>
        <span>
          <i className="dot dot-narrow" /> <b>6–19 UIDs</b> narrow set
        </span>
        <span>
          <i className="dot dot-held" /> <b>≤5 UIDs</b> concentrated / held
        </span>
        <span className="mkt-legend-note">
          “Paid / round” = miner half of epoch emission × subnet alpha price (τ).
        </span>
      </div>
    </div>
  );
}
