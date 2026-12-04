import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Silkscreen } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";
import "./theme-system.css";
import "./home.css";
import "./trenches.css";
import "./workbenches.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-wordmark",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://assay-bittensor.vercel.app"),
  title: {
    default: "assay — test a Bittensor subnet's scoring rule before the miners do",
    template: "%s — assay",
  },
  description:
    "Live Bittensor subnet discovery across every registered Finney subnet, direct non-custodial Substrate wallet staking, on-chain miner supply telemetry, and seven scripted adversaries to audit incentive mechanisms before emission leaves.",
  openGraph: {
    title: "assay — test a Bittensor subnet's scoring rule before the miners do",
    description:
      "Live Finney market terminal, direct non-custodial staking, whole-network supply research, and seven adversarial tests for Bittensor incentive mechanisms. Open source, MIT.",
    type: "website",
    siteName: "assay",
  },
  twitter: {
    card: "summary_large_image",
    title: "assay — test a Bittensor subnet's scoring rule before the miners do",
    description:
      "Live Bittensor subnet markets, native wallet staking, and adversarial incentive auditing.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${silkscreen.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
