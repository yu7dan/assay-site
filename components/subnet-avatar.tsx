import { getSubnetLogo } from "@/lib/subnet-logos";

export function SubnetAvatar({
  netuid,
  name,
  className = "",
  size,
  radius,
}: {
  netuid: number;
  name: string;
  className?: string;
  size?: number;
  radius?: number;
}) {
  const logo = getSubnetLogo(netuid);
  const style =
    size !== undefined
      ? {
          width: size,
          height: size,
          borderRadius: radius ?? Math.round(size * 0.25),
          objectFit: "cover" as const,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }
      : undefined;

  if (logo) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={logo}
        alt={name}
        loading="lazy"
        style={style}
        className={`sn-logo-img ${className}`.trim()}
      />
    );
  }
  const monogram =
    name
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 2)
      .toUpperCase() || `S${netuid}`;
  return (
    <span
      className={className}
      style={
        style
          ? {
              ...style,
              background: "var(--bg-subtle)",
              fontSize: Math.max(9, Math.round((size ?? 24) * 0.38)),
              fontWeight: 700,
              color: "var(--ink-2)",
            }
          : undefined
      }
    >
      {monogram}
    </span>
  );
}
