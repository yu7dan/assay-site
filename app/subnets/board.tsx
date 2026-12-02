"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart2,
  Check,
  Code2,
  Crown,
  Flame,
  Globe,
  LayoutGrid,
  Lock,
  MessageCircle,
  Search,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Table as TableIcon,
  Unlock,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  bandOf,
  discordInfo,
  fmt,
  occupancyPct,
  repoSlug,
  safeExternalUrl,
  type SubnetRow,
} from "./types";
import { SubnetDrawer } from "./subnet-drawer";
import { ScreenerTable } from "./screener-table";

type ViewMode = "trenches" | "screener" | "risk";
type ColKey = "new" | "almost" | "migrated";
type ColSort = "occ" | "tao" | "newest" | "free" | "burn" | "paid" | "top1";
type PresetId = "P1" | "P2" | "P3";
type TableFacet =
  | "all"
  | "enterable"
  | "wide"
  | "narrow"
  | "held"
  | "void"
  | "norepo";

type ColConfig = {
  query: string;
  sort: ColSort;
  preset: PresetId;
  amount: string;
  hideNoRepo: boolean;
  onlyFree: boolean;
  onlyWide: boolean;
  maxTop1: number | null; // e.g. 0.5 or 0.2
  minTao: number | null; // e.g. 0.5 or 2
};

type CustomizeState = {
  showAbout: boolean;
  showRepoSlug: boolean;
  showGini: boolean;
  showValidators: boolean;
  showRegOnHover: boolean;
};

const PRESET_AMOUNTS: Record<PresetId, string> = {
  P1: "0.5",
  P2: "1",
  P3: "5",
};

const AVATAR_PALETTES = [
  { bg: "#13221a", fg: "#34d399", grid: "rgba(52,211,153,0.18)" },
  { bg: "#1e1b13", fg: "#fbbf24", grid: "rgba(251,191,36,0.18)" },
  { bg: "#141d29", fg: "#38bdf8", grid: "rgba(56,189,248,0.18)" },
  { bg: "#241614", fg: "#ff7a45", grid: "rgba(255,122,69,0.18)" },
  { bg: "#1a1726", fg: "#a78bfa", grid: "rgba(167,139,250,0.18)" },
  { bg: "#132224", fg: "#2dd4bf", grid: "rgba(45,212,191,0.18)" },
  { bg: "#26161d", fg: "#fb7185", grid: "rgba(251,113,133,0.18)" },
  { bg: "#1b2114", fg: "#a3e635", grid: "rgba(163,230,53,0.18)" },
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

function formatCompactSlots(row: SubnetRow): string {
  if (!row.max_slots) return `SN${row.netuid}`;
  if ((row.free_slots ?? 0) === 0) return `SN${row.netuid} · FULL`;
  const cap =
    row.max_slots >= 1000
      ? `${(row.max_slots / 1000).toFixed(row.max_slots % 1000 === 0 ? 0 : 1)}k`
      : String(row.max_slots);
  return `SN${row.netuid} · ${row.registered ?? 0}/${cap}`;
}

function initialsOf(name: string, netuid: number): string {
  const cleaned = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  if (!cleaned) return String(netuid);
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function SubnetAvatar({
  row,
  occ,
  hasRepo,
  hotkeyNum,
}: {
  row: SubnetRow;
  occ: number;
  hasRepo: boolean;
  hotkeyNum: number | null;
}) {
  const pal = AVATAR_PALETTES[row.netuid % AVATAR_PALETTES.length];
  const clampedOcc = Math.max(2, Math.min(100, occ));
  const isRisk = row.stage === "held" || row.stage === "void";
  const isNearlyFull = row.stage === "nearly-full" || (occ >= 85 && occ < 100);
  const isFull = (row.free_slots ?? 0) === 0 && !isRisk;

  const ringTone = isRisk
    ? "red"
    : isNearlyFull
      ? "amber"
      : isFull
        ? "orange"
        : "green";

  // Deterministic 3x3 symmetric pixel cells from netuid
  const seed = (row.netuid * 2654435761) >>> 0;
  const cells: [number, number][] = [];
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 2; x++) {
      const bit = (seed >> (y * 2 + x)) & 1;
      if (bit) {
        cells.push([x, y]);
        if (x === 0) cells.push([2, y]);
      }
    }
  }

  const slotTitle = `Slots: ${fmt.int(row.registered)}/${fmt.int(row.max_slots)} (${occ.toFixed(1)}%)${
    row.free_slots ? ` · ${fmt.int(row.free_slots)} free` : " · FULL"
  }`;

  const badgeTone = !hasRepo
    ? "norepo"
    : isNearlyFull
      ? "hot"
      : row.enterable
        ? "open"
        : isRisk
          ? "risk"
          : "full";

  return (
    <div className="gm-av-col" title={slotTitle}>
      <div className="gm-av-wrap" data-ring={ringTone}>
        <svg
          className="gm-av-ring"
          width="56"
          height="56"
          viewBox="0 0 56 56"
          aria-hidden
        >
          <rect
            x="1.5"
            y="1.5"
            width="53"
            height="53"
            rx="8"
            className="gm-ring-track"
          />
          <rect
            x="1.5"
            y="1.5"
            width="53"
            height="53"
            rx="8"
            pathLength={100}
            className="gm-ring-fill"
            strokeDasharray="100"
            strokeDashoffset={100 - clampedOcc}
          />
        </svg>

        <div
          className="gm-av-box"
          style={{ background: pal.bg, color: pal.fg }}
        >
          <svg
            className="gm-av-grid"
            viewBox="0 0 30 30"
            width="46"
            height="46"
            aria-hidden
          >
            {cells.map(([cx, cy], idx) => (
              <rect
                key={idx}
                x={3 + cx * 8}
                y={3 + cy * 8}
                width="7"
                height="7"
                rx="1.5"
                fill={pal.grid}
              />
            ))}
          </svg>
          <span className="gm-av-mono">{initialsOf(row.name, row.netuid)}</span>
          <span className="gm-av-num">{row.netuid}</span>
        </div>

        <span className={`gm-av-badge gm-av-badge-${badgeTone}`}>
          {!hasRepo ? (
            <Lock size={9} strokeWidth={2.5} />
          ) : isNearlyFull ? (
            <Flame size={9} strokeWidth={2.5} />
          ) : row.enterable ? (
            <Unlock size={9} strokeWidth={2.5} />
          ) : isRisk ? (
            <AlertTriangle size={9} strokeWidth={2.5} />
          ) : (
            <Zap size={9} strokeWidth={2.5} />
          )}
        </span>

        {hotkeyNum !== null ? (
          <span className="gm-hotkey-num">{hotkeyNum}</span>
        ) : null}
      </div>

      <span className="gm-av-cap">{formatCompactSlots(row)}</span>
    </div>
  );
}

function TrenchRow({
  row,
  amount,
  custom,
  hotkeyNum,
  onInspect,
  onCopyCmd,
}: {
  row: SubnetRow;
  amount: string;
  custom: CustomizeState;
  hotkeyNum: number | null;
  onInspect: (r: SubnetRow) => void;
  onCopyCmd: (cmd: string, label: string) => void;
}) {
  const repoUrl = safeExternalUrl(row.github_repo);
  const siteUrl = safeExternalUrl(row.subnet_url);
  const disc = discordInfo(row.discord);
  const slug = repoSlug(row.github_repo);
  const occ = occupancyPct(row);
  const band = bandOf(row.paid_miners);
  const isHot = row.stage === "nearly-full";

  const paidCount = row.paid_miners ?? 0;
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

  const giniComparable = paidCount >= 2 && row.earning_gini !== null;
  const gini = giniComparable ? row.earning_gini : null;
  const giniTone =
    gini === null
      ? "dim"
      : gini >= 0.75
        ? "red"
        : gini >= 0.45
          ? "amber"
          : "green";

  const ageTone =
    row.age_days !== null && row.age_days <= 30
      ? "green"
      : row.age_days !== null && row.age_days <= 120
        ? "amber"
        : "dim";

  const paidRatioPct =
    row.registered && row.registered > 0 && row.paid_miners !== null
      ? Math.max(0, Math.min(100, (row.paid_miners / row.registered) * 100))
      : 0;

  const cleanAmt =
    Number.isFinite(Number(amount)) && Number(amount) > 0 ? amount : "1";

  const handleQuickStake = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cmd = `btcli stake add --netuid ${row.netuid} --amount ${cleanAmt}`;
    onCopyCmd(cmd, `SN${row.netuid} · ${cleanAmt} τ`);
  };

  const handleQuickReg = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cmd = `btcli subnets register --netuid ${row.netuid}`;
    onCopyCmd(cmd, `Register SN${row.netuid}`);
  };

  return (
    <article
      className="gm-row"
      data-hot={isHot}
      data-hotkey={hotkeyNum !== null}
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
      <SubnetAvatar
        row={row}
        occ={occ}
        hasRepo={Boolean(repoUrl)}
        hotkeyNum={hotkeyNum}
      />

      <div className="gm-body">
        <div className="gm-top">
          {/* Middle 3 tight lines */}
          <div className="gm-mid">
            <div className="gm-l1">
              <span className="gm-name">{row.name}</span>
              {custom.showAbout && row.about ? (
                <span className="gm-about">{row.about}</span>
              ) : null}
            </div>

            <div className="gm-l2">
              <span className={`gm-age gm-age-${ageTone}`}>
                {fmt.age(row.age_days)}
              </span>

              <span className="gm-icons">
                {repoUrl ? (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="gm-ic"
                    title={`GitHub: ${slug || repoUrl}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Code2 size={11} strokeWidth={2.1} />
                  </a>
                ) : (
                  <span
                    className="gm-ic gm-ic-danger"
                    title="No GitHub repository published on-chain"
                  >
                    <Lock size={10} strokeWidth={2.4} />
                  </span>
                )}

                {siteUrl ? (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="gm-ic"
                    title="Subnet website"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Globe size={11} strokeWidth={2.1} />
                  </a>
                ) : null}

                {disc ? (
                  disc.url ? (
                    <a
                      href={disc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="gm-ic gm-ic-disc"
                      title="On-chain Discord"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MessageCircle size={11} strokeWidth={2.1} />
                    </a>
                  ) : (
                    <span
                      className="gm-ic gm-ic-disc"
                      title={`Discord: ${disc.label}`}
                    >
                      <MessageCircle size={11} strokeWidth={2.1} />
                    </span>
                  )
                ) : null}
              </span>

              <span className="gm-stat-mini" title="Paid miners this epoch">
                <Users size={10} strokeWidth={2.2} />
                {fmt.int(row.paid_miners)}
              </span>

              {custom.showValidators && row.validators !== null ? (
                <span className="gm-stat-mini" title="Active validators">
                  <Shield size={10} strokeWidth={2.2} />
                  {row.validators}
                </span>
              ) : null}
            </div>

            {custom.showRepoSlug ? (
              <div className="gm-l3">
                {slug ? (
                  <span className="gm-repo-slug">{slug}</span>
                ) : (
                  <span className="gm-repo-miss">
                    no-repo · identity missing
                  </span>
                )}
              </div>
            ) : null}
          </div>

          {/* Right 2 crisp financial lines */}
          <div className="gm-fin">
            <div className="gm-fin-1">
              <span className="gm-k">P</span>
              <strong
                className="gm-tao"
                data-zero={(row.miner_tao ?? 0) === 0}
              >
                {fmt.tao(row.miner_tao)}τ
              </strong>
              {row.alpha_price !== null ? (
                <span className="gm-alpha">
                  <span className="gm-k">α</span>
                  {fmt.alpha(row.alpha_price)}
                </span>
              ) : null}
            </div>

            <div className="gm-fin-2">
              <span className="gm-fee">
                <span className="gm-k">Fee</span> {fmt.burn(row.burn_tao)}τ
              </span>
              <span className="gm-uid">
                <span className="gm-k">UID</span> {row.paid_miners ?? 0}/
                {row.registered ?? 0}
              </span>
              <span
                className="gm-ratio"
                title={`Paid ratio: ${paidRatioPct.toFixed(1)}% (${row.paid_miners ?? 0}/${row.registered ?? 0})`}
              >
                <i
                  className="gm-ratio-g"
                  style={{ width: `${paidRatioPct}%` }}
                />
              </span>
            </div>
          </div>
        </div>

        {/* Bottom 24px bar: risk micro-chips + GMGN emerald lightning CTA */}
        <div className="gm-foot">
          <div className="gm-chips">
            <span
              className={`gm-chip gm-chip-${band}`}
              title="Paid miners this epoch"
            >
              <Users size={10} strokeWidth={2.2} />
              <span>{fmt.int(row.paid_miners)}</span>
            </span>

            <span
              className={`gm-chip gm-chip-${top1Tone}`}
              title="Top-1 miner concentration share"
            >
              <Crown size={10} strokeWidth={2.2} />
              <span>
                T1{" "}
                {top1Pct !== null
                  ? `${top1Pct.toFixed(0)}%`
                  : (row.paid_miners ?? 0) === 1
                    ? "100%"
                    : "—"}
              </span>
            </span>

            {custom.showGini ? (
              <span
                className={`gm-chip gm-chip-${giniTone}`}
                title="Earning Gini* across paid miners"
              >
                <BarChart2 size={10} strokeWidth={2.2} />
                <span>G* {fmt.gini(gini)}</span>
              </span>
            ) : null}

            {!repoUrl ? (
              <span
                className="gm-chip gm-chip-red"
                title="No GitHub repo published on-chain"
              >
                <ShieldAlert size={10} strokeWidth={2.2} />
                <span>NoRepo</span>
              </span>
            ) : (row.free_slots ?? 0) > 0 ? (
              <span
                className={`gm-chip ${isHot ? "gm-chip-amber" : "gm-chip-green"}`}
                title={`${fmt.int(row.free_slots)} open registration slots`}
              >
                <Unlock size={10} strokeWidth={2.2} />
                <span>{fmt.int(row.free_slots)} left</span>
              </span>
            ) : null}
          </div>

          <div className="gm-actions">
            {custom.showRegOnHover ? (
              <button
                type="button"
                className="gm-reg-btn"
                onClick={handleQuickReg}
                title={`Copy: btcli subnets register --netuid ${row.netuid}`}
              >
                Reg
              </button>
            ) : null}

            <button
              type="button"
              className="gm-zap-btn"
              onClick={handleQuickStake}
              title={`Copy: btcli stake add --netuid ${row.netuid} --amount ${cleanAmt}`}
            >
              <Zap size={10} strokeWidth={2.6} fill="currentColor" />
              <span>{cleanAmt} τ</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function TrenchColumn({
  colKey,
  title,
  tone,
  icon,
  rows,
  config,
  custom,
  spaceHeld,
  isActiveCol,
  onActivateCol,
  onChangeConfig,
  onInspect,
  onCopyCmd,
  sortOptions,
  showFreeToggle = false,
  showWideToggle = false,
}: {
  colKey: ColKey;
  title: string;
  tone: "blue" | "amber" | "orange";
  icon: React.ReactNode;
  rows: SubnetRow[];
  config: ColConfig;
  custom: CustomizeState;
  spaceHeld: boolean;
  isActiveCol: boolean;
  onActivateCol: (k: ColKey) => void;
  onChangeConfig: (patch: Partial<ColConfig>) => void;
  onInspect: (r: SubnetRow) => void;
  onCopyCmd: (cmd: string, label: string) => void;
  sortOptions: { id: ColSort; label: string }[];
  showFreeToggle?: boolean;
  showWideToggle?: boolean;
}) {
  const [filterOpen, setFilterOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = config.query.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = list.filter(
        (r) =>
          `sn${r.netuid}`.includes(q) ||
          String(r.netuid) === q ||
          r.name.toLowerCase().includes(q) ||
          (r.about ?? "").toLowerCase().includes(q),
      );
    }
    if (config.hideNoRepo) {
      list = list.filter((r) => Boolean(safeExternalUrl(r.github_repo)));
    }
    if (config.onlyFree) {
      list = list.filter((r) => r.enterable || (r.free_slots ?? 0) > 0);
    }
    if (config.onlyWide) {
      list = list.filter((r) => (r.paid_miners ?? 0) >= 20);
    }
    if (config.maxTop1 !== null) {
      const cap = config.maxTop1;
      list = list.filter(
        (r) => r.top1_share !== null && r.top1_share <= cap && (r.paid_miners ?? 0) >= 2,
      );
    }
    if (config.minTao !== null) {
      const floor = config.minTao;
      list = list.filter((r) => (r.miner_tao ?? 0) >= floor);
    }
    return sortRows(list, config.sort);
  }, [rows, config]);

  const activeFilterCount =
    (config.hideNoRepo ? 1 : 0) +
    (config.onlyFree ? 1 : 0) +
    (config.onlyWide ? 1 : 0) +
    (config.maxTop1 !== null ? 1 : 0) +
    (config.minTao !== null ? 1 : 0);

  return (
    <section
      className={`gm-col gm-col-${tone}`}
      data-active-col={isActiveCol && spaceHeld}
      aria-label={title}
      onMouseEnter={() => onActivateCol(colKey)}
    >
      {/* 36px GMGN Column Header */}
      <header className="gm-col-head">
        <div className="gm-ch-left">
          <span className={`gm-ch-ic gm-ch-ic-${tone}`}>{icon}</span>
          <h2 className="gm-ch-title">{title}</h2>
          <span className="gm-ch-cnt">{filtered.length}</span>
        </div>

        <div className="gm-ch-right">
          <label className="gm-ch-search">
            <Search size={10} strokeWidth={2.2} aria-hidden />
            <input
              type="text"
              value={config.query}
              onChange={(e) => onChangeConfig({ query: e.target.value })}
              placeholder="Filter"
              aria-label={`Filter ${title}`}
            />
            {config.query ? (
              <button
                type="button"
                className="gm-ch-clear"
                onClick={() => onChangeConfig({ query: "" })}
                aria-label="Clear column search"
              >
                <X size={9} />
              </button>
            ) : null}
          </label>

          <div className="gm-amt-group" title="Quick stake amount (TAO)">
            <Zap size={10} className="gm-amt-ic" aria-hidden />
            <input
              type="text"
              inputMode="decimal"
              value={config.amount}
              onChange={(e) => onChangeConfig({ amount: e.target.value })}
              className="gm-amt-in"
              aria-label={`${title} quick TAO amount`}
            />
          </div>

          <div className="gm-presets" role="group" aria-label="Amount presets">
            {(["P1", "P2", "P3"] as PresetId[]).map((pid) => (
              <button
                key={pid}
                type="button"
                className="gm-pbtn"
                data-on={config.preset === pid}
                onClick={() =>
                  onChangeConfig({
                    preset: pid,
                    amount: PRESET_AMOUNTS[pid],
                  })
                }
                title={`${pid}: ${PRESET_AMOUNTS[pid]} TAO`}
              >
                {pid}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="gm-funnel-btn"
            data-on={filterOpen || activeFilterCount > 0}
            onClick={() => setFilterOpen((o) => !o)}
            aria-expanded={filterOpen}
            title="Column sort & micro-filters"
          >
            <SlidersHorizontal size={11} strokeWidth={2.1} />
            {activeFilterCount > 0 ? <span>{activeFilterCount}</span> : null}
          </button>
        </div>
      </header>

      {/* Inline Funnel Filter Drawer */}
      {filterOpen ? (
        <div className="gm-filter-pop">
          <div className="gm-fp-row">
            <span className="gm-fp-label">Sort</span>
            <div className="gm-fp-pills">
              {sortOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="gm-fp-pill"
                  data-on={config.sort === opt.id}
                  onClick={() => onChangeConfig({ sort: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="gm-fp-row">
            <span className="gm-fp-label">Top-1</span>
            <div className="gm-fp-pills">
              {[
                { label: "Any", val: null },
                { label: "≤50%", val: 0.5 },
                { label: "≤20%", val: 0.2 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className="gm-fp-pill"
                  data-on={config.maxTop1 === opt.val}
                  onClick={() => onChangeConfig({ maxTop1: opt.val })}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <span className="gm-fp-label gm-fp-sep">Min τ</span>
            <div className="gm-fp-pills">
              {[
                { label: "Any", val: null },
                { label: "≥0.5τ", val: 0.5 },
                { label: "≥2τ", val: 2 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className="gm-fp-pill"
                  data-on={config.minTao === opt.val}
                  onClick={() => onChangeConfig({ minTao: opt.val })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="gm-fp-checks">
            <label className="gm-fp-check">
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
              <label className="gm-fp-check">
                <input
                  type="checkbox"
                  checked={config.onlyFree}
                  onChange={(e) =>
                    onChangeConfig({ onlyFree: e.target.checked })
                  }
                />
                <span>Free slots only</span>
              </label>
            ) : null}
            {showWideToggle ? (
              <label className="gm-fp-check">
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
            {activeFilterCount > 0 ? (
              <button
                type="button"
                className="gm-fp-reset"
                onClick={() =>
                  onChangeConfig({
                    hideNoRepo: false,
                    onlyFree: false,
                    onlyWide: false,
                    maxTop1: null,
                    minTao: null,
                  })
                }
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Independent Scroll Feed */}
      <div className="gm-feed">
        {filtered.length === 0 ? (
          <div className="gm-empty">No subnets match column filter.</div>
        ) : (
          filtered.map((row, idx) => (
            <TrenchRow
              key={row.netuid}
              row={row}
              amount={config.amount}
              custom={custom}
              hotkeyNum={spaceHeld && isActiveCol && idx < 9 ? idx + 1 : null}
              onInspect={onInspect}
              onCopyCmd={onCopyCmd}
            />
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
  const [mobileCol, setMobileCol] = useState<ColKey>("almost");
  const [query, setQuery] = useState("");
  const [tableFacet, setTableFacet] = useState<TableFacet>("all");
  const [manualSelected, setManualSelected] = useState<SubnetRow | null>(null);
  const [dismissedSn, setDismissedSn] = useState<string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [activeCol, setActiveCol] = useState<ColKey>("almost");
  const [toast, setToast] = useState<{ cmd: string; label: string } | null>(
    null,
  );
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [custom, setCustom] = useState<CustomizeState>({
    showAbout: true,
    showRepoSlug: true,
    showGini: true,
    showValidators: true,
    showRegOnHover: true,
  });

  const [colNewCfg, setColNewCfg] = useState<ColConfig>({
    query: "",
    sort: "newest",
    preset: "P2",
    amount: "1",
    hideNoRepo: false,
    onlyFree: false,
    onlyWide: false,
    maxTop1: null,
    minTao: null,
  });

  const [colAlmostCfg, setColAlmostCfg] = useState<ColConfig>({
    query: "",
    sort: "occ",
    preset: "P2",
    amount: "1",
    hideNoRepo: false,
    onlyFree: false,
    onlyWide: false,
    maxTop1: null,
    minTao: null,
  });

  const [colMigratedCfg, setColMigratedCfg] = useState<ColConfig>({
    query: "",
    sort: "tao",
    preset: "P2",
    amount: "1",
    hideNoRepo: false,
    onlyFree: false,
    onlyWide: false,
    maxTop1: null,
    minTao: null,
  });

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

  const handleCopyCmd = useCallback((cmd: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setToast({ cmd, label });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Network-level aggregates
  const stats = useMemo(() => {
    let wide = 0,
      narrow = 0,
      held = 0,
      enterable = 0,
      freeOpen = 0,
      noRepo = 0,
      maxTao = 0;

    for (const r of rows) {
      const tao = r.miner_tao ?? 0;
      if (tao > maxTao) maxTao = tao;
      const b = bandOf(r.paid_miners);
      if (b === "wide") wide++;
      else if (b === "narrow") narrow++;
      else held++;
      if (r.enterable) {
        enterable++;
        freeOpen += r.free_slots ?? 0;
      }
      if (!safeExternalUrl(r.github_repo)) noRepo++;
    }
    return {
      wide,
      narrow,
      held,
      enterable,
      freeOpen,
      noRepo,
      maxTao: maxTao || 1,
    };
  }, [rows]);

  // Global search filter applied across all views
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

  // GMGN 3-Column Buckets + Risk Pool
  const buckets = useMemo(() => {
    const newCol = searchMatched.filter(
      (r) => r.stage === "new" || r.stage === "launched",
    );
    const almostCol = searchMatched.filter(
      (r) =>
        r.enterable ||
        ((r.free_slots ?? 0) > 0 && r.stage !== "held" && r.stage !== "void"),
    );
    const migratedCol = searchMatched.filter((r) => r.stage === "listed");
    const heldPool = searchMatched.filter((r) => r.stage === "held");
    const voidPool = searchMatched.filter((r) => r.stage === "void");
    return { newCol, almostCol, migratedCol, heldPool, voidPool };
  }, [searchMatched]);

  // Space hotkey to highlight rows 1-9 and press 1-9 for instant quick-copy
  useEffect(() => {
    const inEditable = (el: EventTarget | null) => {
      const t = el as HTMLElement | null;
      return (
        t?.tagName === "INPUT" ||
        t?.tagName === "TEXTAREA" ||
        t?.tagName === "SELECT" ||
        t?.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (inEditable(e.target)) return;

      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (e.code === "Space" && view === "trenches" && !selected) {
        e.preventDefault();
        setSpaceHeld(true);
        return;
      }

      if (spaceHeld && view === "trenches" && /^[1-9]$/.test(e.key)) {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        const list =
          activeCol === "new"
            ? sortRows(buckets.newCol, colNewCfg.sort)
            : activeCol === "almost"
              ? sortRows(buckets.almostCol, colAlmostCfg.sort)
              : sortRows(buckets.migratedCol, colMigratedCfg.sort);
        const target = list[idx];
        if (target) {
          const amt =
            activeCol === "new"
              ? colNewCfg.amount
              : activeCol === "almost"
                ? colAlmostCfg.amount
                : colMigratedCfg.amount;
          const cleanAmt =
            Number.isFinite(Number(amt)) && Number(amt) > 0 ? amt : "1";
          handleCopyCmd(
            `btcli stake add --netuid ${target.netuid} --amount ${cleanAmt}`,
            `SN${target.netuid} · ${cleanAmt} τ`,
          );
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setSpaceHeld(false);
      }
    };

    const onBlur = () => setSpaceHeld(false);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [
    view,
    selected,
    spaceHeld,
    activeCol,
    buckets,
    colNewCfg,
    colAlmostCfg,
    colMigratedCfg,
    handleCopyCmd,
  ]);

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
    <div className="gm-root" data-view={view}>
      {/* ── 40px Top Trench Control Ribbon ─────────────────────────────────── */}
      <div className="gm-ribbon">
        <div className="gm-rib-left">
          <div className="gm-views" role="tablist" aria-label="Market view">
            <button
              type="button"
              role="tab"
              aria-selected={view === "trenches"}
              className="gm-vbtn"
              data-active={view === "trenches"}
              onClick={() => setView("trenches")}
            >
              <LayoutGrid size={12} strokeWidth={2.1} />
              <span>Trenches</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "screener"}
              className="gm-vbtn"
              data-active={view === "screener"}
              onClick={() => setView("screener")}
            >
              <TableIcon size={12} strokeWidth={2.1} />
              <span>Screener</span>
              <em>{rows.length}</em>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "risk"}
              className="gm-vbtn gm-vbtn-risk"
              data-active={view === "risk"}
              onClick={() => setView("risk")}
            >
              <AlertTriangle size={12} strokeWidth={2.1} />
              <span>Held &amp; Void</span>
              <em>{riskCount}</em>
            </button>
          </div>

          <span className="gm-rib-sep" aria-hidden />

          <div className="gm-ticker" aria-label="Live Finney telemetry">
            <span
              className="gm-tick-item gm-tick-live"
              title={`On-chain Finney read ${asOf ?? "latest"} · 130 subnets`}
            >
              <Activity size={11} strokeWidth={2.3} />
              <b>{totalTao.toFixed(2)} τ/ep</b>
              <small>{asOf ?? "live"}</small>
            </span>

            <button
              type="button"
              className="gm-tick-btn gm-tick-green"
              onClick={() => jumpToFacet("enterable")}
              title="Filter enterable subnets with open slots"
            >
              <b>{stats.enterable}</b> Enterable · {fmt.int(stats.freeOpen)} free
            </button>

            <button
              type="button"
              className="gm-tick-btn gm-tick-red"
              onClick={() => setView("risk")}
              title="Inspect Held (single-UID) and Void (zero-paid) pool"
            >
              <b>{riskCount}</b> Held/Void
            </button>

            <button
              type="button"
              className="gm-tick-btn gm-tick-amber"
              onClick={() => jumpToFacet("norepo")}
              title="Filter subnets without an on-chain GitHub repo"
            >
              <b>{stats.noRepo}</b> No-Repo
            </button>

            <Link href="/subnets/supply" className="gm-tick-link">
              <span>Supply 130</span>
              <ArrowUpRight size={11} strokeWidth={2.2} />
            </Link>
          </div>
        </div>

        <div className="gm-rib-right">
          <div className="gm-cust-wrap">
            <button
              type="button"
              className="gm-rib-btn"
              data-on={customizeOpen}
              onClick={() => setCustomizeOpen((o) => !o)}
              aria-expanded={customizeOpen}
            >
              <SlidersHorizontal size={12} strokeWidth={2} />
              <span>Customize</span>
            </button>

            {customizeOpen ? (
              <div className="gm-cust-pop">
                <div className="gm-cust-head">
                  <span>Row Display</span>
                  <button
                    type="button"
                    onClick={() => setCustomizeOpen(false)}
                    aria-label="Close customize"
                  >
                    <X size={12} />
                  </button>
                </div>
                <label className="gm-cust-item">
                  <input
                    type="checkbox"
                    checked={custom.showAbout}
                    onChange={(e) =>
                      setCustom((c) => ({ ...c, showAbout: e.target.checked }))
                    }
                  />
                  <span>Inline subnet description</span>
                </label>
                <label className="gm-cust-item">
                  <input
                    type="checkbox"
                    checked={custom.showRepoSlug}
                    onChange={(e) =>
                      setCustom((c) => ({
                        ...c,
                        showRepoSlug: e.target.checked,
                      }))
                    }
                  />
                  <span>GitHub owner/repo line</span>
                </label>
                <label className="gm-cust-item">
                  <input
                    type="checkbox"
                    checked={custom.showGini}
                    onChange={(e) =>
                      setCustom((c) => ({ ...c, showGini: e.target.checked }))
                    }
                  />
                  <span>Earning Gini* (G*) badge</span>
                </label>
                <label className="gm-cust-item">
                  <input
                    type="checkbox"
                    checked={custom.showValidators}
                    onChange={(e) =>
                      setCustom((c) => ({
                        ...c,
                        showValidators: e.target.checked,
                      }))
                    }
                  />
                  <span>Validator count icon</span>
                </label>
                <label className="gm-cust-item">
                  <input
                    type="checkbox"
                    checked={custom.showRegOnHover}
                    onChange={(e) =>
                      setCustom((c) => ({
                        ...c,
                        showRegOnHover: e.target.checked,
                      }))
                    }
                  />
                  <span>Hover Reg button</span>
                </label>
              </div>
            ) : null}
          </div>

          <span
            className="gm-space-hint"
            data-active={spaceHeld}
            title="Hold Space to highlight rows 1–9 in hovered column, then press 1–9 to copy btcli stake command"
          >
            <kbd>Space</kbd> + 1–9
          </span>

          <div className="gm-gsearch">
            <Search size={12} strokeWidth={2.1} aria-hidden />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SN…"
              aria-label="Global subnet search"
            />
            {query ? (
              <button
                type="button"
                className="gm-gsearch-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={11} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
        </div>
      </div>

      {/* ── VIEW 1: Full-Width Seamless 3-Column GMGN Trenches ─────────────── */}
      {view === "trenches" ? (
        <>
          <div className="gm-grid-desktop">
            <TrenchColumn
              colKey="new"
              title="New"
              tone="blue"
              icon={<Sparkles size={12} strokeWidth={2.2} />}
              rows={buckets.newCol}
              config={colNewCfg}
              custom={custom}
              spaceHeld={spaceHeld}
              isActiveCol={activeCol === "new"}
              onActivateCol={setActiveCol}
              onChangeConfig={(p) => setColNewCfg((c) => ({ ...c, ...p }))}
              onInspect={setSelected}
              onCopyCmd={handleCopyCmd}
              showFreeToggle
              sortOptions={[
                { id: "newest", label: "Newest" },
                { id: "tao", label: "Payout" },
                { id: "occ", label: "Fill %" },
                { id: "burn", label: "Burn" },
              ]}
            />

            <TrenchColumn
              colKey="almost"
              title="Almost Full"
              tone="amber"
              icon={<Flame size={12} strokeWidth={2.2} />}
              rows={buckets.almostCol}
              config={colAlmostCfg}
              custom={custom}
              spaceHeld={spaceHeld}
              isActiveCol={activeCol === "almost"}
              onActivateCol={setActiveCol}
              onChangeConfig={(p) => setColAlmostCfg((c) => ({ ...c, ...p }))}
              onInspect={setSelected}
              onCopyCmd={handleCopyCmd}
              sortOptions={[
                { id: "occ", label: "Fill %" },
                { id: "tao", label: "Payout" },
                { id: "free", label: "Free" },
                { id: "burn", label: "Burn" },
              ]}
            />

            <TrenchColumn
              colKey="migrated"
              title="Migrated"
              tone="orange"
              icon={<Zap size={12} strokeWidth={2.2} />}
              rows={buckets.migratedCol}
              config={colMigratedCfg}
              custom={custom}
              spaceHeld={spaceHeld}
              isActiveCol={activeCol === "migrated"}
              onActivateCol={setActiveCol}
              onChangeConfig={(p) => setColMigratedCfg((c) => ({ ...c, ...p }))}
              onInspect={setSelected}
              onCopyCmd={handleCopyCmd}
              showWideToggle
              sortOptions={[
                { id: "tao", label: "Payout" },
                { id: "paid", label: "Paid" },
                { id: "top1", label: "Low T1" },
                { id: "burn", label: "Burn" },
              ]}
            />
          </div>

          {/* Mobile (< 960px): Radix Tabs across the 3 trenches — zero overflow */}
          <div className="gm-tabs-mobile">
            <Tabs.Root
              value={mobileCol}
              onValueChange={(v) => setMobileCol(v as ColKey)}
            >
              <Tabs.List className="gm-mtab-list" aria-label="Trench columns">
                <Tabs.Trigger value="new" className="gm-mtab-btn">
                  New <span>{buckets.newCol.length}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="almost" className="gm-mtab-btn">
                  Almost Full <span>{buckets.almostCol.length}</span>
                </Tabs.Trigger>
                <Tabs.Trigger value="migrated" className="gm-mtab-btn">
                  Migrated <span>{buckets.migratedCol.length}</span>
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="new" className="gm-mtab-pane">
                <TrenchColumn
                  colKey="new"
                  title="New"
                  tone="blue"
                  icon={<Sparkles size={12} strokeWidth={2.2} />}
                  rows={buckets.newCol}
                  config={colNewCfg}
                  custom={custom}
                  spaceHeld={false}
                  isActiveCol={false}
                  onActivateCol={setActiveCol}
                  onChangeConfig={(p) => setColNewCfg((c) => ({ ...c, ...p }))}
                  onInspect={setSelected}
                  onCopyCmd={handleCopyCmd}
                  showFreeToggle
                  sortOptions={[
                    { id: "newest", label: "Newest" },
                    { id: "tao", label: "Payout" },
                    { id: "occ", label: "Fill %" },
                  ]}
                />
              </Tabs.Content>

              <Tabs.Content value="almost" className="gm-mtab-pane">
                <TrenchColumn
                  colKey="almost"
                  title="Almost Full"
                  tone="amber"
                  icon={<Flame size={12} strokeWidth={2.2} />}
                  rows={buckets.almostCol}
                  config={colAlmostCfg}
                  custom={custom}
                  spaceHeld={false}
                  isActiveCol={false}
                  onActivateCol={setActiveCol}
                  onChangeConfig={(p) =>
                    setColAlmostCfg((c) => ({ ...c, ...p }))
                  }
                  onInspect={setSelected}
                  onCopyCmd={handleCopyCmd}
                  sortOptions={[
                    { id: "occ", label: "Fill %" },
                    { id: "tao", label: "Payout" },
                    { id: "free", label: "Free" },
                  ]}
                />
              </Tabs.Content>

              <Tabs.Content value="migrated" className="gm-mtab-pane">
                <TrenchColumn
                  colKey="migrated"
                  title="Migrated"
                  tone="orange"
                  icon={<Zap size={12} strokeWidth={2.2} />}
                  rows={buckets.migratedCol}
                  config={colMigratedCfg}
                  custom={custom}
                  spaceHeld={false}
                  isActiveCol={false}
                  onActivateCol={setActiveCol}
                  onChangeConfig={(p) =>
                    setColMigratedCfg((c) => ({ ...c, ...p }))
                  }
                  onInspect={setSelected}
                  onCopyCmd={handleCopyCmd}
                  showWideToggle
                  sortOptions={[
                    { id: "tao", label: "Payout" },
                    { id: "paid", label: "Paid" },
                    { id: "top1", label: "Low T1" },
                  ]}
                />
              </Tabs.Content>
            </Tabs.Root>
          </div>
        </>
      ) : null}

      {/* ── VIEW 2: Full 130-Subnet Sortable Screener ──────────────────────── */}
      {view === "screener" ? (
        <div className="tr-screener-pane gm-subview">
          <div className="tr-facet-bar">
            {(
              [
                ["all", "All", searchMatched.length],
                [
                  "enterable",
                  "Enterable",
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
            onSelect={setSelected}
          />
        </div>
      ) : null}

      {/* ── VIEW 3: Risk Pool (Held Monopolies + Void Zero-Paid) ───────────── */}
      {view === "risk" ? (
        <div className="gm-risk-view">
          <div className="gm-risk-banner">
            <AlertTriangle size={14} strokeWidth={2.2} />
            <p>
              <b>{riskCount} subnets</b> pay one miner or zero miners this epoch
              — separated from the active trenches so monopolies and zero-payout
              shells do not masquerade as open competition.
            </p>
          </div>

          <div className="gm-risk-grid">
            <section className="gm-col gm-col-red">
              <header className="gm-col-head">
                <div className="gm-ch-left">
                  <span className="gm-ch-ic gm-ch-ic-red">
                    <ShieldAlert size={12} strokeWidth={2.2} />
                  </span>
                  <h2 className="gm-ch-title">Held · Single-UID Monopoly</h2>
                  <span className="gm-ch-cnt">{buckets.heldPool.length}</span>
                </div>
                <span className="gm-risk-sum">
                  {buckets.heldPool
                    .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                    .toFixed(2)}{" "}
                  τ/ep
                </span>
              </header>
              <div className="gm-feed">
                {sortRows(buckets.heldPool, "tao").map((row) => (
                  <TrenchRow
                    key={row.netuid}
                    row={row}
                    amount="1"
                    custom={custom}
                    hotkeyNum={null}
                    onInspect={setSelected}
                    onCopyCmd={handleCopyCmd}
                  />
                ))}
              </div>
            </section>

            <section className="gm-col gm-col-red">
              <header className="gm-col-head">
                <div className="gm-ch-left">
                  <span className="gm-ch-ic gm-ch-ic-red">
                    <AlertTriangle size={12} strokeWidth={2.2} />
                  </span>
                  <h2 className="gm-ch-title">Void · Zero Paid Miners</h2>
                  <span className="gm-ch-cnt">{buckets.voidPool.length}</span>
                </div>
                <span className="gm-risk-sum">
                  {buckets.voidPool
                    .reduce((s, r) => s + (r.miner_tao ?? 0), 0)
                    .toFixed(2)}{" "}
                  τ/ep
                </span>
              </header>
              <div className="gm-feed">
                {sortRows(buckets.voidPool, "tao").map((row) => (
                  <TrenchRow
                    key={row.netuid}
                    row={row}
                    amount="1"
                    custom={custom}
                    hotkeyNum={null}
                    onInspect={setSelected}
                    onCopyCmd={handleCopyCmd}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {/* Right-Hand Slide-Over Diagnostic Drawer */}
      <SubnetDrawer row={selected} onClose={() => setSelected(null)} />

      {/* Terminal Copy Toast */}
      {toast ? (
        <div className="gm-toast" role="status" aria-live="polite">
          <span className="gm-toast-ic">
            <Check size={12} strokeWidth={2.8} />
          </span>
          <div className="gm-toast-copy">
            <span className="gm-toast-label">Copied · {toast.label}</span>
            <code className="gm-toast-cmd">{toast.cmd}</code>
          </div>
        </div>
      ) : null}
    </div>
  );
}
