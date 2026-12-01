import { createReadStream, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";

/**
 * Serve a generated report verbatim.
 *
 * The reports are produced by `assay history --html` and `assay scan`, each a
 * single self-contained file — no framework, no network loads, openable offline.
 * Rewriting them as React components would mean maintaining the same page twice
 * and letting the two drift apart.
 *
 * So the file is read from disk and returned as it is.
 */
const REPORTS = join(process.cwd(), "reports");

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  // A slug is never a path. Anything with a separator or a dot-dot is refused
  // rather than resolved: this route serves a directory of generated reports,
  // it is not a file server.
  if (!/^[a-z0-9][a-z0-9.-]*$/i.test(slug) || slug.includes("..")) {
    return new NextResponse("not found", { status: 404 });
  }

  const name = /\.(html|md|json|csv)$/.test(slug) ? slug : `${slug}.html`;
  const path = join(REPORTS, name);

  if (!path.startsWith(REPORTS) || !existsSync(path) || !statSync(path).isFile()) {
    return new NextResponse("not found", { status: 404 });
  }

  const ext = name.slice(name.lastIndexOf("."));
  const stream = createReadStream(path);
  return new NextResponse(stream as unknown as ReadableStream, {
    headers: {
      "content-type": TYPES[ext] ?? "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
