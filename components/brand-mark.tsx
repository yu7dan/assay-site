"use client";
import Image from "next/image";

/**
 * The mark: a pixel-art furnace with molten gold running out of it and pooling
 * into an A — a sample, melted down and read for its content. That is what an
 * assayer does, and it is what the first line of the README says.
 *
 * The source art is square (1:1), so the box is square and the image is
 * `object-fit: contain`. An earlier mark was a wide 1.7:1 cutout and the box was
 * sized from that ratio; keeping that here would squash this one flat.
 */
export function BrandMark({ size = 44, animated = false }: { size?: number; animated?: boolean }) {
  return (
    <span
      className={`brand-mark${animated ? " brand-mark-animated" : ""}`}
      style={{ width: size, height: size, display: "inline-flex", alignItems: "center" }}
    >
      <Image
        src="/brand/assay.png"
        alt=""
        width={size * 2}
        height={size * 2}
        preload={animated}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </span>
  );
}
