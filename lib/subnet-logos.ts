import logoMap from "./data/subnet-logos.json";

const LOGOS = logoMap as Record<string, string>;

export function getSubnetLogo(netuid: number): string | null {
  return LOGOS[String(netuid)] ?? null;
}
