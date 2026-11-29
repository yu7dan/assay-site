import type { Metadata } from "next";
import { Sixtyfour } from "next/font/google";
import "./globals.css";

/**
 * Sixtyfour — the wordmark face.
 *
 * `as2ay` starts with a Greek alpha (U+03B1), which most pixel fonts do not
 * ship at all; of the ones that do, this is the only family whose lowercase
 * `s`, uppercase `S` and digit `5` do not share a silhouette. Micro 5 shipped
 * all three as the same square-cornered shape, so the mark read as "α52ay".
 *
 * The cost is size: Sixtyfour builds its glyphs out of horizontal stripes and
 * they merge below roughly 32px, so the nav bar is taller than it was.
 *
 * Loaded through next/font so it is self-hosted and served from our own origin —
 * no third-party request on first paint, and no layout shift when it arrives.
 */
const sixtyfour = Sixtyfour({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-wordmark",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://assay.vercel.app"),
  title: {
    default: "assay — test a Bittensor subnet's incentive mechanism",
    template: "%s — assay",
  },
  description:
    "Seven scripted adversaries against a subnet's reward logic. A ten-line adapter, one command, and a list of what breaks before miners find it.",
  openGraph: {
    title: "assay — test a Bittensor subnet's incentive mechanism",
    description:
      "Seven scripted adversaries against a subnet's reward logic. Open source, MIT.",
    type: "website",
    siteName: "assay",
  },
  twitter: {
    card: "summary_large_image",
    title: "assay — test a Bittensor subnet's incentive mechanism",
    description: "Seven scripted adversaries against a subnet's reward logic.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sixtyfour.variable}>
      <body>{children}</body>
    </html>
  );
}
