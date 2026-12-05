"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { FACT_COMMANDS } from "@/lib/facts";
import {
  Activity,
  ArrowRight,
  BookOpen,
  FileSpreadsheet,
  GitBranch,
  Layers,
  Map,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { SubnetAvatar } from "@/components/subnet-avatar";
import health from "@/lib/data/health-current.json";

type PaletteCtx = {
  open: boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;
};

const CommandPaletteContext = createContext<PaletteCtx>({
  open: false,
  setOpen: () => {},
  toggle: () => {},
});

export function useCommandPalette() {
  return useContext(CommandPaletteContext);
}

type MiniSubnet = {
  netuid: number;
  name: string;
  stage: string;
  miner_tao: number | null;
  paid_miners: number | null;
};

const SUBNETS = ((health.subnets as MiniSubnet[]) ?? [])
  .slice()
  .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0));

const NAV_ITEMS = [
  {
    label: "Subnet Markets",
    sub: "Subnet discovery, supply health & market telemetry",
    href: "/subnets",
    icon: Layers,
  },
  {
    label: "Developer Audit Studio",
    sub: "4 reproduced subnet rules, and the edit each failure implies",
    href: "/tools/check",
    icon: ShieldCheck,
  },
  {
    label: "CLI Playground",
    sub: `${FACT_COMMANDS} zero-dependency commands, with the output each one prints`,
    href: "/tools/cli",
    icon: Terminal,
  },
  {
    label: "GitHub Action CI Gate",
    sub: "Workflow YAML & automated PR verdict bot",
    href: "/tools/ci",
    icon: GitBranch,
  },
  {
    label: "Developer Guides",
    sub: "Quickstart, six adversaries + an honest baseline, adapters & exit 0–4",
    href: "/docs",
    icon: BookOpen,
  },
  {
    label: "Pre-registered tests",
    sub: "Two claims fixed before their window, with commit and hash",
    href: "/prereg",
    icon: GitBranch,
  },
  {
    label: "Changes in the four rules",
    sub: "What changed in the published source of the four reproduced rules",
    href: "/changes",
    icon: GitBranch,
  },
  {
    label: "Supply Research",
    sub: "Full Finney miner breadth, Gini* & SN2/SN28 reversals",
    href: "/subnets/supply",
    icon: Activity,
  },
  {
    label: "Protocol Roadmap & Flywheel",
    sub: "4-stage proof-gated trajectory & Audit–Capital Firewall",
    href: "/roadmap",
    icon: Map,
  },
  {
    label: "Dated Audit Reports",
    sub: "Block-pinned HTML reports & SHA-256 CSV exports",
    href: "/reports",
    icon: FileSpreadsheet,
  },
];

export function CommandPaletteProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = useCallback(() => setOpen((o) => !o), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      setSearch("");
      router.push(href);
    },
    [router],
  );

  const q = search.trim().toLowerCase();

  const visibleSubnets = useMemo(() => {
    if (!q) return SUBNETS.slice(0, 8);
    return SUBNETS.filter(
      (s) =>
        `sn${s.netuid}`.includes(q) ||
        String(s.netuid) === q ||
        s.name.toLowerCase().includes(q) ||
        s.stage.toLowerCase().includes(q),
    ).slice(0, 16);
  }, [q]);

  const visiblePages = useMemo(() => {
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter(
      (n) =>
        n.label.toLowerCase().includes(q) ||
        n.sub.toLowerCase().includes(q) ||
        n.href.toLowerCase().includes(q),
    );
  }, [q]);

  return (
    <CommandPaletteContext.Provider value={{ open, setOpen, toggle }}>
      {children}
      {open ? (
        <div
          className="cmdk-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Global command search"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="cmdk-dialog">
            <div className="cmdk-top">
              <Search size={16} strokeWidth={2} aria-hidden />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subnets (e.g. SN19, Chutes), docs, or tools..."
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setOpen(false)}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "var(--ink-3)",
                  cursor: "pointer",
                  display: "inline-flex",
                  padding: 4,
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="cmdk-list">
              {visibleSubnets.length > 0 ? (
                <>
                  <div
                    style={{
                      padding: "6px 12px 4px",
                      fontSize: 10.5,
                      fontWeight: 700,
                      letterSpacing: "0.07em",
                      textTransform: "uppercase",
                      color: "var(--ink-3)",
                    }}
                  >
                    Bittensor Subnets ({visibleSubnets.length})
                  </div>
                  {visibleSubnets.map((s) => (
                    <button
                      key={s.netuid}
                      type="button"
                      className="cmdk-row"
                      onClick={() => go(`/subnets/${s.netuid}`)}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 10,
                          minWidth: 0,
                        }}
                      >
                        <SubnetAvatar
                          netuid={s.netuid}
                          name={s.name}
                          size={24}
                          radius={7}
                        />
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <strong>SN{s.netuid}</strong> {s.name}
                        </span>
                      </span>
                      <span className="cmdk-sub">
                        {(s.miner_tao ?? 0).toFixed(2)}τ · {s.paid_miners ?? 0}p
                      </span>
                    </button>
                  ))}
                </>
              ) : null}

              {visiblePages.length > 0 ? (
                <>
                  <div
                    style={{
                      padding: "10px 12px 4px",
                      fontSize: 10.5,
                      fontWeight: 700,
                      letterSpacing: "0.07em",
                      textTransform: "uppercase",
                      color: "var(--ink-3)",
                    }}
                  >
                    Pages &amp; Tools
                  </div>
                  {visiblePages.map((n) => {
                    const Icon = n.icon;
                    return (
                      <button
                        key={n.href}
                        type="button"
                        className="cmdk-row"
                        onClick={() => go(n.href)}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 10,
                            minWidth: 0,
                          }}
                        >
                          <Icon
                            size={15}
                            style={{ color: "var(--ink-3)", flexShrink: 0 }}
                            aria-hidden
                          />
                          <span>{n.label}</span>
                        </span>
                        <ArrowRight
                          size={13}
                          style={{ color: "var(--ink-3)", flexShrink: 0 }}
                          aria-hidden
                        />
                      </button>
                    );
                  })}
                </>
              ) : null}

              <div
                style={{
                  padding: "10px 12px 4px",
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                  color: "var(--ink-3)",
                }}
              >
                Appearance
              </div>
              <button
                type="button"
                className="cmdk-row"
                onClick={() => {
                  setTheme(resolvedTheme === "dark" ? "light" : "dark");
                  setOpen(false);
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  {resolvedTheme === "dark" ? (
                    <Sun size={15} style={{ color: "var(--accent-text)" }} aria-hidden />
                  ) : (
                    <Moon size={15} style={{ color: "var(--ink-3)" }} aria-hidden />
                  )}
                  <span>
                    Switch to{" "}
                    {resolvedTheme === "dark"
                      ? "Light Flagship"
                      : "Soft Obsidian Dark"}{" "}
                    mode
                  </span>
                </span>
                <span className="cmdk-sub">theme</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </CommandPaletteContext.Provider>
  );
}
