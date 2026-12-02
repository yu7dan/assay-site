"use client";
import Image from "next/image";

/**
 * The mark: a pixel-art furnace with molten gold pooling into an A —
 * an assayer melting a sample to read its true content.
 * Rendered nearest-neighbour (`image-rendering: pixelated`) so pixel edges stay razor sharp.
 */
export function BrandMark({
  size = 42,
  animated = false,
}: {
  size?: number;
  animated?: boolean;
}) {
  return (
    <span
      className={`brand-mark${animated ? " brand-mark-animated" : ""}`}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Image
        src="/brand/assay.png"
        alt=""
        width={size * 2}
        height={size * 2}
        priority={animated}
        unoptimized
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          imageRendering: "pixelated",
        }}
      />
    </span>
  );
}
