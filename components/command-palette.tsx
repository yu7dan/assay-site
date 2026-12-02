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
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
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
import health from "@/lib/data/health-2026-12-02.json";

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
  free_slots: number | null;
  github_repo?: string;
};

const SUBNETS = ((health.subnets as MiniSubnet[]) ?? [])
  .slice()
  .sort((a, b) => (b.miner_tao ?? 0) - (a.miner_tao ?? 0));

const NAV_ITEMS = [
  { label: "Subnet Market", sub: "Modular 130-subnet discovery, supply health & direct staking", href: "/subnets", icon: Layers },
  { label: "Supply structure", sub: "130-subnet charts, Gini*, and SN2/SN28 reversals", href: "/subnets/supply", icon: Activity },
  { label: "Check a rule", sub: "Interactive 5-subnet adversarial workbench", href: "/tools/check", icon: ShieldCheck },
  { label: "Command reference", sub: "Searchable reference for all 13 CLI commands", href: "/tools/cli", icon: Terminal },
  { label: "GitHub Action", sub: "Interactive CI workflow builder & PR summary", href: "/tools/ci", icon: GitBranch },
  { label: "Documentation", sub: "Adapters, scenarios, fidelity, btauth/1", href: "/docs", icon: BookOpen },
  { label: "Reports & raw CSV", sub: "Dated chain reads with SHA-256 verification", href: "/reports", icon: FileSpreadsheet },
  { label: "Roadmap", sub: "Commercial flywheel & Phase 01–04 trajectory", href: "/roadmap", icon: Map },
];

const CLI_QUICK = [
  { cmd: "assay run <file>", desc: "Run 7 scripted adversaries against a mechanism" },
  { cmd: "assay check <path>", desc: "Auto-discover scoring rule in a repo and test it" },
  { cmd: "assay health", desc: "On-chain payout, slots, stage, and entry cost" },
  { cmd: "assay scan --top 131", desc: "Profile all subnets by reward concentration" },
  { cmd: "assay history", desc: "Detect widening, narrowing, and trend reversals" },
  { cmd: "assay rate", desc: "Structural score with hard catastrophe ceilings" },
  { cmd: "assay consensus", desc: "Validator-side stake-weighted consensus suite" },
  { cmd: "assay fidelity", desc: "Compare simulated weights against mainnet chain" },
  { cmd: "assay conformance", desc: "Verify btauth/1 golden ed25519/sr25519 vectors" },
  { cmd: "assay live", desc: "Render a single metagraph snapshot" },
  { cmd: "assay report", desc: "Render a saved JSON report" },
  { cmd: "assay init", desc: "Scaffold a new mechanism adapter" },
  { cmd: "assay list", desc: "List all 7 adversaries and thresholds" },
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

  // Show top 12 subnets when idle, or filter all 130 when searching
  const visibleSubnets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SUBNETS.slice(0, 10);
    return SUBNETS.filter(
      (s) =>
        `sn${s.netuid}`.includes(q) ||
        String(s.netuid) === q ||
        s.name.toLowerCase().includes(q) ||
        s.stage.toLowerCase().includes(q),
    ).slice(0, 24);
  }, [search]);

  return (
    <CommandPaletteContext.Provider value={{ open, setOpen, toggle }}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="cmdk-overlay" />
          <Dialog.Content className="cmdk-dialog" aria-describedby={undefined}>
            <Dialog.Title className="sr-only">
              Global command search
            </Dialog.Title>
            <Command
              className="cmdk-root"
              shouldFilter={false}
              loop
            >
              <div className="cmdk-input-wrap">
                <Search size={15} className="cmdk-search-ic" aria-hidden />
                <Command.Input
                  value={search}
                  onValueChange={setSearch}
                  placeholder="Search 130 subnets (SN19, Noah, open…), 13 CLI commands, or pages…"
                  className="cmdk-input"
                  autoFocus
                />
                {search && (
                  <button
                    type="button"
                    className="cmdk-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear query"
                  >
                    <X size={13} />
                  </button>
                )}
                <kbd className="cmdk-esc">ESC</kbd>
              </div>

              <Command.List className="cmdk-list">
                <Command.Empty className="cmdk-empty">
                  No matching subnets, commands, or pages.
                </Command.Empty>

                {/* Subnets */}
                {visibleSubnets.length > 0 && (
                  <Command.Group
                    heading={
                      search
                        ? `Subnets (${visibleSubnets.length} matches)`
                        : "Top Subnets by Miner Payout"
                    }
                    className="cmdk-group"
                  >
                    {visibleSubnets.map((s) => (
                      <Command.Item
                        key={`sn-${s.netuid}`}
                        value={`sn${s.netuid} ${s.name} ${s.stage}`}
                        onSelect={() => go(`/subnets/${s.netuid}`)}
                        className="cmdk-item"
                      >
                        <span className="cmdk-sn-badge">SN{s.netuid}</span>
                        <span className="cmdk-item-main">
                          <span className="cmdk-item-title">{s.name}</span>
                          <span className="cmdk-item-meta">
                            <span className={`cmdk-stage cmdk-stage-${s.stage}`}>
                              {s.stage}
                            </span>
                            <span>{s.paid_miners ?? 0} paid</span>
                            {s.free_slots ? (
                              <span className="cmdk-free">{s.free_slots} free</span>
                            ) : null}
                            {!s.github_repo && (
                              <span className="cmdk-norepo">no repo</span>
                            )}
                          </span>
                        </span>
                        <span className="cmdk-item-val">
                          {s.miner_tao !== null
                            ? `${s.miner_tao.toFixed(2)} τ`
                            : "—"}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* Navigation */}
                {(() => {
                  const q = search.trim().toLowerCase();
                  const items = q
                    ? NAV_ITEMS.filter(
                        (n) =>
                          n.label.toLowerCase().includes(q) ||
                          n.sub.toLowerCase().includes(q) ||
                          n.href.toLowerCase().includes(q),
                      )
                    : NAV_ITEMS;
                  if (!items.length) return null;
                  return (
                    <Command.Group heading="Surfaces & Pages" className="cmdk-group">
                      {items.map((n) => {
                        const Icon = n.icon;
                        return (
                          <Command.Item
                            key={n.href}
                            value={`${n.label} ${n.sub}`}
                            onSelect={() => go(n.href)}
                            className="cmdk-item"
                          >
                            <Icon size={15} className="cmdk-item-ic" aria-hidden />
                            <span className="cmdk-item-main">
                              <span className="cmdk-item-title">{n.label}</span>
                              <span className="cmdk-item-sub">{n.sub}</span>
                            </span>
                            <ArrowRight size={13} className="cmdk-item-arrow" aria-hidden />
                          </Command.Item>
                        );
                      })}
                    </Command.Group>
                  );
                })()}

                {/* CLI Commands */}
                {(() => {
                  const q = search.trim().toLowerCase();
                  const items = q
                    ? CLI_QUICK.filter(
                        (c) =>
                          c.cmd.toLowerCase().includes(q) ||
                          c.desc.toLowerCase().includes(q),
                      )
                    : CLI_QUICK.slice(0, 5);
                  if (!items.length) return null;
                  return (
                    <Command.Group heading="CLI Commands" className="cmdk-group">
                      {items.map((c) => (
                        <Command.Item
                          key={c.cmd}
                          value={`${c.cmd} ${c.desc}`}
                          onSelect={() =>
                            go(
                              `/tools/cli?q=${encodeURIComponent(
                                c.cmd.split(" ")[1] ?? c.cmd,
                              )}`,
                            )
                          }
                          className="cmdk-item"
                        >
                          <Terminal size={14} className="cmdk-item-ic" aria-hidden />
                          <span className="cmdk-item-main">
                            <code className="cmdk-code">{c.cmd}</code>
                            <span className="cmdk-item-sub">{c.desc}</span>
                          </span>
                          <ArrowRight size={13} className="cmdk-item-arrow" aria-hidden />
                        </Command.Item>
                      ))}
                    </Command.Group>
                  );
                })()}

                {/* Theme Action */}
                <Command.Group heading="Appearance" className="cmdk-group">
                  <Command.Item
                    value="toggle theme dark light mode"
                    onSelect={() => {
                      setTheme(resolvedTheme === "light" ? "dark" : "light");
                      setOpen(false);
                    }}
                    className="cmdk-item"
                  >
                    {resolvedTheme === "light" ? (
                      <Moon size={15} className="cmdk-item-ic" aria-hidden />
                    ) : (
                      <Sun size={15} className="cmdk-item-ic" aria-hidden />
                    )}
                    <span className="cmdk-item-main">
                      <span className="cmdk-item-title">
                        Switch to {resolvedTheme === "light" ? "Dark Terminal" : "Warm Paper Light"} mode
                      </span>
                      <span className="cmdk-item-sub">
                        Persists across all pages
                      </span>
                    </span>
                  </Command.Item>
                </Command.Group>
              </Command.List>

              <div className="cmdk-foot">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
                <span>esc close</span>
              </div>
            </Command>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </CommandPaletteContext.Provider>
  );
}
