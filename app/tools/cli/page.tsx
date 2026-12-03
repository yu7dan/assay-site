import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DeveloperAuditStudio } from "@/components/audit-studio";

export const metadata: Metadata = {
  title: "CLI Playground — 13 Zero-Dependency assay Commands",
  description:
    "Nine assay commands with recorded output: adversarial mechanism checks and the edit each failure implies, Finney metagraph scans, Gini* supply structure, and multi-day series capture.",
};

export const dynamic = "force-static";

export default function ToolCliPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="studio-main">
        <DeveloperAuditStudio initialTab="cli" />
      </main>
      <SiteFooter />
    </>
  );
}
