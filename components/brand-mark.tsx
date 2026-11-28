"use client";
import Image from "next/image";

/**
 * The mark: a heavy charcoal letterform with an orange thread through it and
 * three connector nodes — a sample, mounted and measured.
 *
 * The source art is a wide cutout (roughly 1.7:1), so the box is sized from the
 * requested height and the width follows. Passing a square width/height pair
 * here is what made the mark collapse to nothing in an earlier pass.
 */
export function BrandMark({ size = 44, animated = false }: { size?: number; animated?: boolean }) {
  const height = size;
  const width = Math.round(size * 1.7);

  return (
    <span
      className={`brand-mark${animated ? " brand-mark-animated" : ""}`}
      style={{ width, height, display: "inline-flex", alignItems: "center" }}
    >
      <Image
        src="/brand/assay.png"
        alt=""
        width={width * 2}
        height={height * 2}
        preload={animated}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </span>
  );
}
