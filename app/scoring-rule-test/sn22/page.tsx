import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: "Scoring-rule test: SN22 paid-volume (former)",
  description:
    "SN22's paid-volume rule: one operator with 8 hotkeys reaches 0.422× an honest miner; the reference line is 0.40, so it is THROUGH. The rule pays per UID, not per coldkey. Scripted populations; not a production finding.",
};

export const dynamic = "force-static";

/**
 * The page is a generated artefact, not a component.
 *
 * `make share` in the assay repo renders `share/sn22-scoring-rule-test` from a
 * `record/1` record and its `view/1` view set, and the fragment is published
 * to `public/share/`. Every number on it came from
 * `assay run examples/real/sn22_paid_volume.py`; the repo's `make share-check`
 * fails when the committed page stops matching that run.
 *
 * The markup is inserted as-is rather than re-expressed in React for the same
 * reason `reports/[slug]/route.ts` serves files verbatim: a second copy of the
 * table would drift. It is safe to insert because the renderer autoescapes
 * every string and emits no `<script>`; both are tested in the assay repo.
 */
export default function ScoringRuleTestPage() {
  const fragment = readFileSync(
    join(process.cwd(), "public", "share", "sn22-scoring-rule-test.fragment.html"),
    "utf8",
  );

  return (
    <>
      <SiteNav />
      <main
        id="main"
        className="share-host"
        dangerouslySetInnerHTML={{ __html: fragment }}
      />
      <div className="share-host-cta">
        <span>Scripted populations · not a production finding · no subnet changed.</span>
        <Link href="/owner">Test your own rule →</Link>
      </div>
      <SiteFooter />
    </>
  );
}
