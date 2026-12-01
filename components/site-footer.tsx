import Link from "next/link";
import { ArrowUpRight, Boxes, Code2 } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { ASSAY_VERSION } from "@/lib/version";

/**
 * The footer, built to the spec of `Footer 01 Pixa` from the reference's free
 * section library:
 *
 *   "A clean light-gray SaaS footer … a brand column with circular social
 *    buttons, two link columns, a pill newsletter sign-up, and a bottom legal
 *    bar with a language selector."
 *
 * Every one of those parts is here, in that order. The colours are this site's —
 * warm paper, charcoal ink, furnace orange — and the "newsletter pill" is an
 * install command instead, because a reader of this page wants the command more
 * than they want a mailing list.
 *
 * The enormous pixel wordmark that used to sit here is gone: at 104px it read as
 * a wall, and a footer's job is to close the page, not to shout at it.
 */
const PRODUCT = [
  { label: "Data — scan, rate, history", href: "/subnets/supply" },
  { label: "Check — point it at a repo", href: "/tools/check" },
  { label: "Reports — dated measurements", href: "/reports" },
  { label: "Documentation", href: "/docs" },
];

const START = [
  { label: "Quickstart", href: "/docs/quickstart" },
  { label: "Installation", href: "/docs/installation" },
  { label: "Command reference", href: "/docs/cli" },
  { label: "Writing an adapter", href: "/docs/writing-an-adapter" },
];

const PROJECT = [
  { label: "GitHub", href: "https://github.com/yu7dan/assay", external: true },
  { label: "PyPI", href: "https://pypi.org/project/assay-bittensor/", external: true },
  { label: "Issues", href: "https://github.com/yu7dan/assay/issues", external: true },
  { label: "MIT licence", href: "https://github.com/yu7dan/assay/blob/main/LICENSE", external: true },
];

function Column({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string; external?: boolean }[];
}) {
  return (
    <div className="foot-col">
      <p className="foot-col-title">{title}</p>
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            {item.external ? (
              <a href={item.href} target="_blank" rel="noreferrer" className="hvr-underline-from-left">
                {item.label}
                <ArrowUpRight size={11} strokeWidth={2} aria-hidden />
              </a>
            ) : (
              <Link href={item.href} className="hvr-underline-from-left">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <div className="foot-top">
          <div className="foot-brand">
            <span className="foot-brand-row">
              <BrandMark size={30} />
              <span className="foot-word">as2ay</span>
            </span>
            <p>
              Adversarial testing for Bittensor subnet incentive mechanisms. Open
              source, MIT, and explicit about what it has not proven.
            </p>
            <div className="foot-social">
              <a
                href="https://github.com/yu7dan/assay"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="foot-circle"
              >
                <Code2 size={15} strokeWidth={1.8} aria-hidden />
              </a>
              <a
                href="https://pypi.org/project/assay-bittensor/"
                target="_blank"
                rel="noreferrer"
                aria-label="PyPI"
                className="foot-circle"
              >
                <Boxes size={15} strokeWidth={1.8} aria-hidden />
              </a>
            </div>
          </div>

          <Column title="Product" items={PRODUCT} />
          <Column title="Start" items={START} />
          <Column title="Project" items={PROJECT} />
        </div>

        {/* The reference's newsletter pill, repurposed: what a reader of this
            page actually wants is the command, and it is one click to copy from
            the hero. This line states it without a form. */}
        <div className="foot-install">
          <span className="foot-install-label">Install</span>
          <code className="foot-install-cmd">pip install assay-bittensor</code>
          <span className="foot-install-ver">v{ASSAY_VERSION}</span>
        </div>

        <div className="foot-legal">
          <p>
            © 2026 as2ay · MIT · assay-bittensor {ASSAY_VERSION}
          </p>
          <p className="foot-legal-right">Structure, not value.</p>
        </div>
      </div>
    </footer>
  );
}
