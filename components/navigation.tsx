import Link from "next/link";
import { BrandMark } from "./brand-mark";

export function Navigation() {
  return <header className="nav-shell">
    <Link className="brand" href="/" aria-label="assay home">
      <BrandMark size={36} /><span className="brand-word">αs2ay</span>
    </Link>
    <nav aria-label="Primary navigation">
      <Link href="/docs">Documentation</Link>
      <a href="https://github.com/yu7dan/assay" target="_blank" rel="noreferrer">GitHub</a>
    </nav>
  </header>;
}
