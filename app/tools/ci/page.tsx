import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DeveloperAuditStudio } from "@/components/audit-studio";
import { studioSamples } from "@/lib/studio-samples";

export const metadata: Metadata = {
  title: "GitHub Action CI Gate — Automated Mechanism PR Verdicts",
  description:
    "Drop a seven-scenario deterministic mechanism audit into GitHub Actions with exit codes 0–4 and automatic PR comment verdicts.",
};

export const dynamic = "force-static";

export default function ToolCiPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="studio-main">
        <DeveloperAuditStudio initialTab="ci" samples={studioSamples()} />
      </main>
      <SiteFooter />
    </>
  );
}
