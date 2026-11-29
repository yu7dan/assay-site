import Link from "next/link";
import { BrandMark } from "./brand-mark";

export function Footer() {
  return (
    <>
    <footer className="site-footer" aria-label="assay footer">
      <div className="site-footer-shell section-shell">
        <div className="site-footer-top">
          <div className="site-footer-about">
            <Link className="site-footer-brand" href="/" aria-label="assay, back to top">
              <span className="site-footer-mark"><BrandMark size={42} /></span>
              <span className="brand-word">as2ay</span>
            </Link>
            <p>
              Adversarial testing for Bittensor subnet incentive mechanisms. Open source,
              MIT, and honest about what it has not proven.
            </p>
            <div className="site-footer-legal">
              <span>© 2026 assay</span>
              <span>MIT License</span>
              <span>v0.6.1</span>
            </div>
          </div>
          <nav className="site-footer-nav" aria-label="Footer navigation">
            <div className="site-footer-column">
              <h3>Product</h3>
              <Link href="/docs">Documentation</Link>
              <Link href="/docs/quickstart">Quickstart</Link>
              <Link href="/docs/cli">Command reference</Link>
            </div>
            <div className="site-footer-column">
              <h3>Resources</h3>
              <a href="https://pypi.org/project/assay-bittensor/" target="_blank" rel="noreferrer">PyPI package</a>
              <a href="https://github.com/yu7dan/assay" target="_blank" rel="noreferrer">README</a>
              <a href="https://github.com/yu7dan/assay/blob/main/LICENSE" target="_blank" rel="noreferrer">License</a>
            </div>
            <div className="site-footer-column">
              <h3>Project</h3>
              <a href="https://github.com/yu7dan/assay" target="_blank" rel="noreferrer">GitHub repository</a>
              <a href="https://github.com/yu7dan/assay/issues" target="_blank" rel="noreferrer">Issues</a>
              <a href="https://www.hackquest.io/zh-cn/hackathons/2026-Bittensor-Global-Hackathon" target="_blank" rel="noreferrer">Hackathon entry</a>
            </div>
          </nav>
        </div>
        <div className="site-footer-wordmark" aria-hidden="true">assay<span>.</span></div>
        <div className="site-footer-base">
          <span>BITTENSOR · SUBNET INCENTIVE MECHANISMS</span>
          <span>DETECT · MEASURE · REPORT · HARDEN</span>
        </div>
      </div>
    </footer>
    </>
  );
}
