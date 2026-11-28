import type { Metadata } from "next";
import "./globals.css";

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
  return <html lang="en"><body>{children}</body></html>;
}
