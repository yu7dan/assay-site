"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  Filter,
  Flame,
  GitBranch,
  Globe,
  MessageCircle,
  Search,
  ShieldAlert,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { SubnetAvatar } from "@/components/subnet-avatar";
import { getSubnetLogo } from "@/lib/subnet-logos";
import { DELTA_FROM, DELTA_TO, getSubnetDelta } from "@/lib/scan-deltas";
import { StakeWidget } from "./[netuid]/stake-widget";
import { type SubnetRow } from "./types";

function fmtAge(days: number | null): string {
  if (days === null || days === undefined) return "—";
  if (days < 30) return `${Math.max(1, Math.round(days))}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}

function ProgressRing({ ratio, color }: { ratio: number; color: string }) {
  const r = Math.max(0.03, Math.min(1, ratio));
  const dash = (r * 166).toFixed(1);
  return (
    <svg className="ring-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="13"
        stroke="var(--hairline-strong)"
        strokeWidth="2"
      />
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="13"
        stroke={color}
        strokeWidth="2.3"
        strokeDasharray={`${dash} 176`}
        strokeLinecap="round"
        transform="rotate(-90 24 24)"
      />
    </svg>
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
  const [view, setView] = useState<"board" | "all" | "risk">("board");
  const [mobCol, setMobCol] = useState<"new" | "open" | "active">("open");
  const [query, setQuery] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [hideNoRepo, setHideNoRepo] = useState(false);
  const [quickAmt, setQuickAmt] = useState("5");
  const [activeSort, setActiveSort] = useState<"tao" | "paid" | "top1">("tao");

  // Per-column filter drawers
  const [newFilterOpen, setNewFilterOpen] = useState(false);
  const [newOnlyRepo, setNewOnlyRepo] = useState(false);
  const [openFilterOpen, setOpenFilterOpen] = useState(false);
  const [openMinPaid, setOpenMinPaid] = useState(false);
  const [actFilterOpen, setActFilterOpen] = useState(false);
  const [actMaxTop1, setActMaxTop1] = useState(false);

  // Instant Slide-Over Quick-Stake Drawer
  const [drawerRow, setDrawerRow] = useState<SubnetRow | null>(null);

  const openCount = useMemo(
    () => rows.filter((r) => r.enterable).length,
    [rows],
  );
  const noRepoCount = useMemo(
    () => rows.filter((r) => !(r.github_repo ?? "").trim()).length,
    [rows],
  );
  const riskCount = useMemo(
    () => rows.filter((r) => (r.paid_miners ?? 0) <= 1).length,
    [rows],
  );

  const rankMap = useMemo(() => {
    const sorted = [...rows].sort(
      (a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0),
    );
    const map = new Map<number, number>();
    sorted.forEach((r, i) => map.set(r.netuid, i + 1));
    return map;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((s) => {
      if (hideNoRepo && !(s.github_repo ?? "").trim()) return false;
      if (onlyOpen && (s.free_slots ?? 0) <= 0) return false;
      if (q && !`${s.name} sn${s.netuid} ${s.netuid}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [rows, hideNoRepo, onlyOpen, query]);

  const newest = useMemo(
    () =>
      filtered
        .filter(
          (s) =>
            s.age_days !== null &&
            s.age_days <= 30 &&
            (!newOnlyRepo || Boolean((s.github_repo ?? "").trim())),
        )
        .sort((a, b) => (a.age_days ?? 999) - (b.age_days ?? 999)),
    [filtered, newOnlyRepo],
  );

  const openSlots = useMemo(
    () =>
      filtered
        .filter(
          (s) =>
            (s.free_slots ?? 0) > 0 &&
            s.stage !== "held" &&
            s.stage !== "void" &&
            (!openMinPaid || (s.paid_miners ?? 0) >= 10),
        )
        .sort(
          (a, b) =>
            (b.registered ?? 0) / Math.max(1, b.max_slots ?? 1) -
            (a.registered ?? 0) / Math.max(1, a.max_slots ?? 1),
        ),
    [filtered, openMinPaid],
  );

  const activeMarket = useMemo(
    () =>
      filtered
        .filter(
          (s) =>
            (s.free_slots ?? 0) === 0 &&
            (s.paid_miners ?? 0) >= 2 &&
            (!actMaxTop1 ||
              (s.top1_share !== null && s.top1_share * 100 <= 30)),
        )
        .sort((a, b) => {
          if (activeSort === "paid")
            return (b.paid_miners ?? 0) - (a.paid_miners ?? 0);
          if (activeSort === "top1")
            return (a.top1_share ?? 9) - (b.top1_share ?? 9);
          return (b.miner_tao ?? 0) - (a.miner_tao ?? 0);
        }),
    [filtered, actMaxTop1, activeSort],
  );

  const heldRows = useMemo(
    () =>
      filtered
        .filter((s) => (s.paid_miners ?? 0) === 1)
        .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0)),
    [filtered],
  );

  const voidRows = useMemo(
    () =>
      filtered
        .filter((s) => (s.paid_miners ?? 0) === 0)
        .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0)),
    [filtered],
  );

  const renderCard = (s: SubnetRow, colKind: "new" | "open" | "active" | "risk") => {
    const paid = s.paid_miners ?? 0;
    const reg = s.registered ?? 0;
    const max = s.max_slots ?? 0;
    const free = s.free_slots ?? 0;
    const hasRepo = Boolean((s.github_repo ?? "").trim());
    const hasSite = Boolean((s.subnet_url ?? "").trim());
    const hasDisc = Boolean((s.discord ?? "").trim());
    const hasLogo = Boolean(getSubnetLogo(s.netuid));
    const delta = getSubnetDelta(s.netuid);

    const fillRatio = max > 0 ? reg / max : 1;
    const ringColor = !hasRepo
      ? "var(--neg)"
      : free > 0 && free <= 5
        ? "var(--warn)"
        : paid >= 20
          ? "var(--pos)"
          : paid === 0
            ? "var(--neg)"
            : "var(--info)";

    const paidPct = reg > 0 ? Math.min(100, (paid / reg) * 100) : 0;
    const barColor =
      paid >= 20 ? "var(--pos)" : paid >= 6 ? "var(--warn)" : "var(--neg)";
    const urgent = colKind === "open" && free > 0 && free <= 5;
    const paidCls = paid >= 20 ? "pos" : paid >= 6 ? "warn" : "neg";
    const t1Pct = s.top1_share !== null ? s.top1_share * 100 : null;
    const t1Cls =
      t1Pct === null ? "" : t1Pct <= 25 ? "pos" : t1Pct <= 50 ? "warn" : "neg";

    return (
      <div
        key={`${colKind}-${s.netuid}`}
        className={`tr-card ${urgent ? "urgent" : ""}`}
        onClick={() => router.push(`/subnets/${s.netuid}`)}
      >
        <div className="tr-main">
          <div className="tr-l">
            <div className="av-ring">
              <ProgressRing ratio={fillRatio} color={ringColor} />
              <div className={`av-inner ${!hasLogo && !hasRepo ? "anon" : ""}`}>
                <SubnetAvatar netuid={s.netuid} name={s.name} />
              </div>
            </div>
            <div className="tr-meta">
              <div className="tr-name-row">
                <Link
                  href={`/subnets/${s.netuid}`}
                  className="tr-name"
                  onClick={(e) => e.stopPropagation()}
                >
                  {s.name}
                </Link>
                <span className="tr-sn">SN{s.netuid}</span>
              </div>
              <div className="tr-sub-row tabular">
                <span className="tr-age">{fmtAge(s.age_days)}</span>
                <span className="tr-icons">
                  {hasRepo ? (
                    <span className="has" title="Verified GitHub Repo">
                      <GitBranch size={12} strokeWidth={2} />
                    </span>
                  ) : (
                    <span className="miss" title="No On-Chain Repo">
                      <ShieldAlert size={12} strokeWidth={2} />
                    </span>
                  )}
                  {hasSite ? (
                    <span className="has" title="Official Website">
                      <Globe size={12} strokeWidth={2} />
                    </span>
                  ) : null}
                  {hasDisc ? (
                    <span className="has" title="Discord">
                      <MessageCircle size={12} strokeWidth={2} />
                    </span>
                  ) : null}
                </span>
                <span>
                  {free > 0 ? `${reg}/${max}` : `${s.validators ?? 0}v`}
                </span>
              </div>
            </div>
          </div>

          <div className="tr-r">
            <div className="tr-nums tabular">
              <div className="tr-tao">
                {(s.miner_tao ?? 0).toFixed(2)}
                <small>τ</small>
              </div>
              <div className="tr-alpha">
                {s.alpha_price ? `α ${s.alpha_price.toFixed(4)}` : "—"}
              </div>
            </div>
            <button
              type="button"
              className="q-stake"
              onClick={(e) => {
                e.stopPropagation();
                setDrawerRow(s);
              }}
              title={`Instant Quick Stake ${quickAmt}τ`}
            >
              <Zap size={11} strokeWidth={2.2} />
              <span>{quickAmt}τ</span>
            </button>
          </div>
        </div>

        <div className="tr-foot">
          <div className="tr-sigs tabular">
            <span className={`sig ${paidCls}`}>{paid}p</span>
            {delta && delta.paid !== 0 ? (
              <span
                className={`sig ${delta.paid > 0 ? "pos" : "neg"}`}
                title={`Paid miners ${paid - delta.paid} → ${paid + delta.paid} (${DELTA_FROM} → ${DELTA_TO})`}
              >
                1d {delta.paid > 0 ? "▲" : "▼"}
                {Math.abs(delta.paid)}
              </span>
            ) : null}
            {paid >= 2 && t1Pct !== null ? (
              <span className={`sig ${t1Cls}`}>T1 {Math.round(t1Pct)}%</span>
            ) : null}
            {paid >= 2 && s.earning_gini !== null ? (
              <span className="sig">G* {s.earning_gini.toFixed(2)}</span>
            ) : null}
            {urgent ? <span className="sig warn">{free} left</span> : null}
            {!hasRepo ? <span className="sig neg">No Repo</span> : null}
          </div>
          <div
            className="tr-mini-bar"
            title={`Paid ratio (${paidPct.toFixed(0)}%)`}
          >
            <div
              className="tr-mini-fill"
              style={{
                width: `${Math.max(paid > 0 ? 8 : 0, paidPct).toFixed(0)}%`,
                background: barColor,
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderNewCol = () => (
    <section className="mk-col">
      <header className="mk-col-head">
        <div className="mk-col-title">
          <span className="mk-col-ic new">
            <Sparkles size={14} strokeWidth={2} />
          </span>
          <h2>New Launches</h2>
          <span className="mk-col-cnt">{newest.length}</span>
        </div>
        <button
          type="button"
          className="col-btn"
          data-on={newFilterOpen || newOnlyRepo}
          onClick={() => setNewFilterOpen((v) => !v)}
        >
          <Filter size={11} strokeWidth={2} />
          <span>Filter</span>
        </button>
      </header>
      {newFilterOpen ? (
        <div className="col-filter-drawer">
          <button
            type="button"
            className="cf-pill"
            data-on={newOnlyRepo}
            onClick={() => setNewOnlyRepo((v) => !v)}
          >
            Verified Repo Only
          </button>
          <span style={{ color: "var(--ink-3)" }}>Sorted by Age ≤ 30d</span>
        </div>
      ) : null}
      <div className="mk-feed">
        {newest.length ? (
          newest.map((s) => renderCard(s, "new"))
        ) : (
          <div style={{ padding: 28, textAlign: "center", color: "var(--ink-3)", fontSize: 13 }}>
            No matching launches
          </div>
        )}
      </div>
    </section>
  );

  const renderOpenCol = () => (
    <section className="mk-col">
      <header className="mk-col-head">
        <div className="mk-col-title">
          <span className="mk-col-ic open">
            <Flame size={14} strokeWidth={2} />
          </span>
          <h2>Open Slots</h2>
          <span className="mk-col-cnt">{openSlots.length}</span>
        </div>
        <button
          type="button"
          className="col-btn"
          data-on={openFilterOpen || openMinPaid}
          onClick={() => setOpenFilterOpen((v) => !v)}
        >
          <Filter size={11} strokeWidth={2} />
          <span>Filter</span>
        </button>
      </header>
      {openFilterOpen ? (
        <div className="col-filter-drawer">
          <button
            type="button"
            className="cf-pill"
            data-on={openMinPaid}
            onClick={() => setOpenMinPaid((v) => !v)}
          >
            ≥ 10 Paid Miners
          </button>
          <span style={{ color: "var(--ink-3)" }}>Sorted by Fill %</span>
        </div>
      ) : null}
      <div className="mk-feed">
        {openSlots.length ? (
          openSlots.map((s) => renderCard(s, "open"))
        ) : (
          <div style={{ padding: 28, textAlign: "center", color: "var(--ink-3)", fontSize: 13 }}>
            No open slots match filter
          </div>
        )}
      </div>
    </section>
  );

  const renderActiveCol = () => (
    <section className="mk-col">
      <header className="mk-col-head">
        <div className="mk-col-title">
          <span className="mk-col-ic active">
            <Activity size={14} strokeWidth={2} />
          </span>
          <h2>Active Market</h2>
          <span className="mk-col-cnt">{activeMarket.length}</span>
        </div>
        <div className="col-actions">
          <button
            type="button"
            className="col-btn"
            data-on={activeSort === "tao"}
            onClick={() => setActiveSort("tao")}
          >
            τ/ep
          </button>
          <button
            type="button"
            className="col-btn"
            data-on={activeSort === "paid"}
            onClick={() => setActiveSort("paid")}
          >
            Paid
          </button>
          <button
            type="button"
            className="col-btn"
            data-on={actFilterOpen || actMaxTop1}
            onClick={() => setActFilterOpen((v) => !v)}
            aria-label="Filter active market"
          >
            <Filter size={11} strokeWidth={2} />
          </button>
        </div>
      </header>
      {actFilterOpen ? (
        <div className="col-filter-drawer">
          <button
            type="button"
            className="cf-pill"
            data-on={actMaxTop1}
            onClick={() => setActMaxTop1((v) => !v)}
          >
            Top-1 ≤ 30%
          </button>
          <button
            type="button"
            className="cf-pill"
            data-on={activeSort === "top1"}
            onClick={() => setActiveSort("top1")}
          >
            Sort Lowest Top-1
          </button>
        </div>
      ) : null}
      <div className="mk-feed">
        {activeMarket.map((s) => renderCard(s, "active"))}
      </div>
    </section>
  );

  return (
    <div className="mk-wrap">
      {/* Compact Terminal Topbar */}
      <div className="mk-topbar">
        <div className="mk-tb-l">
          <div className="mk-seg" role="tablist">
            <button
              type="button"
              role="tab"
              className="mk-seg-btn"
              data-on={view === "board"}
              onClick={() => setView("board")}
            >
              Live Board
            </button>
            <button
              type="button"
              role="tab"
              className="mk-seg-btn"
              data-on={view === "all"}
              onClick={() => setView("all")}
            >
              Screener <em>{rows.length}</em>
            </button>
            <button
              type="button"
              role="tab"
              className="mk-seg-btn risk"
              data-on={view === "risk"}
              onClick={() => setView("risk")}
            >
              Risk Watch <em>{riskCount}</em>
            </button>
          </div>

          <span className="mk-block-live tabular">
            <i aria-hidden />
            {totalTao.toFixed(2)} τ/ep <small>{asOf ?? "date not recorded"}</small>
          </span>

          <button
            type="button"
            className="mk-stat-pill"
            data-on={onlyOpen}
            onClick={() => setOnlyOpen((v) => !v)}
          >
            <b className="pos">{openCount}</b> Open
          </button>
          <button
            type="button"
            className="mk-stat-pill"
            data-on={hideNoRepo}
            onClick={() => setHideNoRepo((v) => !v)}
          >
            <b className="warn">{noRepoCount}</b> Hide No-Repo
          </button>
        </div>

        <div className="mk-tb-r">
          <div className="quick-buy">
            <span className="qb-lbl">
              <Zap size={13} strokeWidth={2.2} />
              Quick
            </span>
            <input
              className="qb-in tabular"
              type="number"
              min="0.1"
              step="1"
              value={quickAmt}
              onChange={(e) => setQuickAmt(e.target.value)}
              aria-label="Quick stake amount in TAO"
            />
            {["1", "5", "10"].map((v) => (
              <button
                key={v}
                type="button"
                className="qb-chip"
                data-on={quickAmt === v}
                onClick={() => setQuickAmt(v)}
              >
                {v}τ
              </button>
            ))}
          </div>

          <label className="mk-search">
            <Search size={14} strokeWidth={2} />
            <input
              type="text"
              placeholder="Filter SN or name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* VIEW 1: 3-COLUMN MODULAR LIVE BOARD */}
      {view === "board" ? (
        <>
          <div className="mk-grid">
            {renderNewCol()}
            {renderOpenCol()}
            {renderActiveCol()}
          </div>

          <div className="mk-mobile-tabs">
            <div className="mk-mtab-bar">
              <button
                type="button"
                className="mk-mtab-btn"
                data-on={mobCol === "new"}
                onClick={() => setMobCol("new")}
              >
                New ({newest.length})
              </button>
              <button
                type="button"
                className="mk-mtab-btn"
                data-on={mobCol === "open"}
                onClick={() => setMobCol("open")}
              >
                Open ({openSlots.length})
              </button>
              <button
                type="button"
                className="mk-mtab-btn"
                data-on={mobCol === "active"}
                onClick={() => setMobCol("active")}
              >
                Active ({activeMarket.length})
              </button>
            </div>
            {mobCol === "new"
              ? renderNewCol()
              : mobCol === "open"
                ? renderOpenCol()
                : renderActiveCol()}
          </div>
        </>
      ) : null}

      {/* VIEW 2: FULL-NETWORK SCREENER TABLE */}
      {view === "all" ? (
        <div className="sc-card">
          <table className="sc-tbl tabular">
            <thead>
              <tr>
                <th>Subnet</th>
                <th>Payout / ep</th>
                <th>Alpha Price</th>
                <th>Paid Miners</th>
                <th title={`Δ ${DELTA_FROM} → ${DELTA_TO} daily Finney scan`}>1d Δ</th>
                <th>Top-1 Share</th>
                <th>Earning Gini*</th>
                <th>Slots</th>
                <th>Quick Stake</th>
              </tr>
            </thead>
            <tbody>
              {[...filtered]
                .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0))
                .map((s) => {
                  const paid = s.paid_miners ?? 0;
                  const t1 = s.top1_share !== null ? s.top1_share * 100 : null;
                  return (
                    <tr
                      key={s.netuid}
                      onClick={() => router.push(`/subnets/${s.netuid}`)}
                    >
                      <td>
                        <div className="sc-sn-cell">
                          <div className="sc-logo">
                            <SubnetAvatar netuid={s.netuid} name={s.name} />
                          </div>
                          <div>
                            <b>{s.name}</b>{" "}
                            <span
                              className="mono"
                              style={{ color: "var(--ink-3)", fontSize: 12 }}
                            >
                              SN{s.netuid}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <b>{(s.miner_tao ?? 0).toFixed(2)} τ</b>
                      </td>
                      <td className="mono">
                        {s.alpha_price ? s.alpha_price.toFixed(5) : "—"}
                      </td>
                      <td>
                        {paid}{" "}
                        <span style={{ color: "var(--ink-3)" }}>
                          / {s.validators ?? 0}v
                        </span>
                      </td>
                      <td>
                        {(() => {
                          const d = getSubnetDelta(s.netuid);
                          if (!d) {
                            return <span style={{ color: "var(--ink-3)" }}>—</span>;
                          }
                          if (d.paid === 0) {
                            return <span style={{ color: "var(--ink-3)" }}>=</span>;
                          }
                          const up = d.paid > 0;
                          return (
                            <span
                              style={{
                                color: up ? "var(--pos-text)" : "var(--neg-text)",
                                fontWeight: 600,
                              }}
                            >
                              {up ? "▲" : "▼"} {Math.abs(d.paid)}
                            </span>
                          );
                        })()}
                      </td>
                      <td
                        style={{
                          color:
                            t1 !== null && t1 > 50
                              ? "var(--neg)"
                              : "var(--pos)",
                          fontWeight: 600,
                        }}
                      >
                        {paid >= 2 && t1 !== null ? `${t1.toFixed(1)}%` : "—"}
                      </td>
                      <td className="mono">
                        {paid >= 2 && s.earning_gini !== null
                          ? s.earning_gini.toFixed(2)
                          : "—"}
                      </td>
                      <td className="mono">
                        {s.registered ?? 0}/{s.max_slots ?? 0}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="q-stake"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDrawerRow(s);
                          }}
                        >
                          <Zap size={11} strokeWidth={2.2} />
                          <span>{quickAmt}τ</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* VIEW 3: RISK WATCH (HELD + VOID) */}
      {view === "risk" ? (
        <div className="mk-grid-2">
          <section className="mk-col">
            <header className="mk-col-head">
              <div className="mk-col-title">
                <span className="mk-col-ic risk">
                  <ShieldAlert size={14} strokeWidth={2} />
                </span>
                <h2>Held · Single-UID Monopoly</h2>
                <span className="mk-col-cnt">{heldRows.length}</span>
              </div>
            </header>
            <div className="mk-feed">
              {heldRows.map((s) => renderCard(s, "risk"))}
            </div>
          </section>

          <section className="mk-col">
            <header className="mk-col-head">
              <div className="mk-col-title">
                <span className="mk-col-ic risk">
                  <ShieldAlert size={14} strokeWidth={2} />
                </span>
                <h2>Void · Zero Paid Miners</h2>
                <span className="mk-col-cnt">{voidRows.length}</span>
              </div>
            </header>
            <div className="mk-feed">
              {voidRows.map((s) => renderCard(s, "risk"))}
            </div>
          </section>
        </div>
      ) : null}

      {/* INSTANT SLIDE-OVER QUICK-STAKE DRAWER (Real Substrate Wallet Signing!) */}
      {drawerRow ? (
        <>
          <div
            className="drawer-backdrop"
            onClick={() => setDrawerRow(null)}
            aria-hidden="true"
          />
          <div className="stake-drawer" role="dialog" aria-label={`Quick stake SN${drawerRow.netuid}`}>
            <div className="dr-head">
              <div className="dr-id">
                <div className="dr-logo">
                  <SubnetAvatar
                    netuid={drawerRow.netuid}
                    name={drawerRow.name}
                  />
                </div>
                <div>
                  <h3>{drawerRow.name}</h3>
                  <span>
                    SN{drawerRow.netuid} · {drawerRow.paid_miners ?? 0} paid ·{" "}
                    {drawerRow.validators ?? 0} validators
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="dr-close"
                onClick={() => setDrawerRow(null)}
                aria-label="Close quick stake drawer"
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>

            <StakeWidget
              key={`${drawerRow.netuid}-${quickAmt}`}
              row={drawerRow}
              rank={rankMap.get(drawerRow.netuid)}
              initialAmount={quickAmt}
              inDrawer
            />

            <Link
              href={`/subnets/${drawerRow.netuid}`}
              className="dr-full-link"
              onClick={() => setDrawerRow(null)}
            >
              Open Full Telemetry &amp; Chart Page →
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
