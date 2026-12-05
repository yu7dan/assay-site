import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DeveloperAuditStudio } from "@/components/audit-studio";
import { studioSamples } from "@/lib/studio-samples";

export const metadata: Metadata = {
  title: "Developer Audit Studio — Mechanism Sandbox & Adversarial Check",
  description:
    "Four scoring rules reproduced from published Bittensor subnet code, what each one measured against a line this project drew, the smallest change to the measured quantity, what was not modelled, and the GitHub Actions PR gate.",
};

export const dynamic = "force-static";

export default function ToolCheckPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="studio-main">
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "14px 24px 0", fontSize: 13 }}>
          <Link href="/xray/sn22">Prototype: X-ray the SN22 paid-volume rule →</Link>
        </div>
        <DeveloperAuditStudio initialTab="check" samples={studioSamples()} />
      </main>
      <SiteFooter />
    </>
  );
}
