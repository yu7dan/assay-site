export type SubnetRow = {
  netuid: number;
  name: string;
  stage: string;
  state: string;
  free_slots: number | null;
  max_slots: number | null;
  registered: number | null;
  paid_miners: number | null;
  top1_share: number | null;
  emission: number | null;
  burn_tao: number | null;
  age_days: number | null;
  sampled: string | null;
  enterable: boolean;
  miner_tao: number | null;
  per_miner_tao: number | null;
  alpha_price: number | null;
  share_of_network: number | null;
  /** From SubtensorModule.Identities — on-chain claim by subnet owner. */
  github_repo: string;
  subnet_url: string;
  about: string;
  /** Merged from the registry pass the health snapshot names. */
  discord: string;
  /** Merged from the same day's `assay scan` by `tools/gen_site_facts.py`. */
  earning_gini: number | null;
  validators: number | null;
  earning_fraction: number | null;
  validator_only: boolean;
  thin_supply: boolean;
};

export const fmt = {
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
  burn: (n: number | null) => {
    if (n === null) return "—";
    if (n < 0.001) return n.toFixed(4);
    if (n < 0.1) return n.toFixed(3);
    return n.toFixed(2);
  },
  gini: (n: number | null) => (n === null ? "—" : n.toFixed(2)),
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

export function bandOf(paid: number | null): "wide" | "narrow" | "held" {
  if (paid === null) return "held";
  if (paid >= 20) return "wide";
  if (paid >= 6) return "narrow";
  return "held";
}

export function occupancyPct(r: SubnetRow): number {
  if (!r.max_slots || r.registered === null) return 0;
  return Math.min(100, Math.max(0, (r.registered / r.max_slots) * 100));
}

export function safeExternalUrl(raw: string): string | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(s)) return `https://${s}`;
  return null;
}

export function hostOf(raw: string): string {
  const u = safeExternalUrl(raw);
  if (!u) return "";
  try {
    return new URL(u).host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function repoSlug(raw: string): string {
  const u = safeExternalUrl(raw);
  if (!u) return "";
  try {
    const url = new URL(u);
    const parts = url.pathname.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
    if (url.host.includes("github.com") && parts.length >= 2) {
      return `${parts[0]}/${parts[1]}`;
    }
    if (parts.length >= 1) {
      return `${url.host.replace(/^www\./, "")}/${parts[0]}`;
    }
    return url.host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function discordInfo(
  raw: string,
): { url: string | null; label: string; raw: string } | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) {
    return { url: s, label: "Discord", raw: s };
  }
  if (/^(discord\.gg|discord\.com|discordapp\.com)\//i.test(s)) {
    return { url: `https://${s}`, label: "Discord", raw: s };
  }
  return { url: null, label: s, raw: s };
}
