import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DeveloperAuditStudio } from "@/components/audit-studio";

export const metadata: Metadata = {
  title: "Developer Audit Studio — Mechanism Sandbox & Adversarial Check",
  description:
    "Inspect real Bittensor mainnet mechanism audits with live hardened patch diffs, explore all 13 zero-dependency CLI commands, and preview the GitHub Actions PR gate.",
};

export const dynamic = "force-static";

export default function ToolCheckPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="studio-main">
        <DeveloperAuditStudio initialTab="check" />
      </main>
      <SiteFooter />
    </>
  );
}
