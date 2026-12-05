import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DeveloperAuditStudio } from "@/components/audit-studio";
import { studioSamples } from "@/lib/studio-samples";

export const metadata: Metadata = {
  title: "Developer Audit Studio — Mechanism Sandbox & Adversarial Check",
  description:
    "Four scoring rules reproduced from published Bittensor subnet code, what each one measured against a line this project drew, the change the run implies to the measured quantity, what was not modelled, and the GitHub Actions PR gate.",
};

export const dynamic = "force-static";

export default function ToolCheckPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="studio-main">
        <DeveloperAuditStudio initialTab="check" samples={studioSamples()} />
      </main>
      <SiteFooter />
    </>
  );
}
