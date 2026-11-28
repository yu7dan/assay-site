import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Navigation } from "./navigation";

/**
 * The shape every inner page shares: masthead, a titled head block, the body,
 * then the colophon. Kept in one place so /docs, /scenarios and /evidence cannot
 * drift apart in spacing or heading rhythm.
 */
export function PageShell({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <Navigation />
      <main>
        <header className="page-head section-shell">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          {lede ? <p className="page-lede">{lede}</p> : null}
        </header>
        {children}
      </main>
      <Footer />
    </>
  );
}
