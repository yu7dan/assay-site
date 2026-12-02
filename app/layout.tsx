import type { Metadata } from "next";
import { Silkscreen } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";
import "./theme-system.css";
import "./home.css";
import "./trenches.css";
import "./workbenches.css";

/**
 * Silkscreen — the compact solid pixel wordmark face.
 *
 * Replaces Sixtyfour (whose horizontal stripes spread the letters wide and
 * blurred below 26px). Silkscreen 700 keeps crisp, square pixel geometry with
 * tight tracking that matches the 42px pixel furnace mark, and distinguishes
 * `s` from `2` cleanly at every nav and footer scale.
 */
const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-wordmark",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://assay-bittensor.vercel.app"),
  title: {
    default: "as2ay — Bittensor subnet market & incentive mechanism auditor",
    template: "%s — as2ay",
  },
  description:
    "Live Bittensor subnet discovery, direct non-custodial wallet staking, on-chain miner payout structure across all 130 subnets, and seven scripted adversaries to audit incentive mechanisms before emission leaves.",
  openGraph: {
    title: "as2ay — Bittensor subnet market & incentive mechanism auditor",
    description:
      "Live 130-subnet market, direct non-custodial staking, supply structure telemetry, and seven adversarial tests for Bittensor incentive mechanisms. Open source, MIT.",
    type: "website",
    siteName: "as2ay",
  },
  twitter: {
    card: "summary_large_image",
    title: "as2ay — Bittensor subnet market & incentive mechanism auditor",
    description:
      "Live Bittensor subnet market, native wallet staking, and adversarial incentive auditing.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-astryx-theme="as2ay"
      data-theme="dark"
      suppressHydrationWarning
      className={silkscreen.variable}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
