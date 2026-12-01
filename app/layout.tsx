import type { Metadata } from "next";
import { Sixtyfour } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

/**
 * Sixtyfour — the wordmark face.
 *
 * The wordmark is `as2ay`. An earlier draft used a Greek alpha for the first
 * letter, and Sixtyfour does ship U+03B1 — but it draws that codepoint as an
 * ordinary curved glyph, not a pixel one, so the mark had one smooth letter
 * inside a striped word. Latin `a` keeps all five letters in one hand.
 *
 * Of the pixel families that render this text legibly, this is the only one
 * whose lowercase `s` and digit `5` do not share a silhouette. Micro 5 drew all
 * three the same way, so the word read as "a52ay".
 *
 * The cost is size: Sixtyfour builds its glyphs out of horizontal stripes and
 * they merge below roughly 26px, so the wordmark sets its own floor.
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
  metadataBase: new URL("https://assay-bittensor.vercel.app"),
  title: {
    default: "as2ay — test a Bittensor subnet's incentive mechanism",
    template: "%s — as2ay",
  },
  description:
    "Seven scripted adversaries against a subnet's reward logic. A ten-line adapter, one command, and a list of what breaks before miners find it.",
  openGraph: {
    title: "as2ay — test a Bittensor subnet's incentive mechanism",
    description:
      "Seven scripted adversaries against a subnet's reward logic. Open source, MIT.",
    type: "website",
    siteName: "as2ay",
  },
  twitter: {
    card: "summary_large_image",
    title: "as2ay — test a Bittensor subnet's incentive mechanism",
    description: "Seven scripted adversaries against a subnet's reward logic.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    /* The theme name is set on <html> as well as on the provider: the server
       render then already carries the right tokens, so nothing flashes at its
       default colours between first paint and hydration. */
    <html lang="en" data-astryx-theme="as2ay" data-theme="light" className={sixtyfour.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
