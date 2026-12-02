# AGENTS.md

Project-specific guidance for coding agents working in `site/`.

> **IMPORTANT (2026-12-02):** Legacy `Astryx` template / no-`<div>` / no-raw-hex rules have been **REVOKED** by the project owner. Do **NOT** follow old Astryx constraints. Strip out Astryx's `#212136` dark surface override (`themes/as2ay/as2ay.css`) and build with institutional trading-terminal quality.

Read `../HANDOFF.md` first for:
- The approved 4-part 2nd-round redesign spec (48px full-width terminal topbar + pure charcoal dark tokens, pixel-dense GMGN `/subnets` Trenches with `discord`/`earning_gini`/`validators`, dark-mode fixed `/` terminal homepage, and Phase 01–04 vertical `/roadmap`).
- Exact file/line locations of known dark-mode bugs (`app/theme-system.css` mismatched selectors, `themes/as2ay/as2ay.css#L195-L199`).
- Node/Puppeteer/mobile verification and Vercel deployment commands.
