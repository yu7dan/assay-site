# assay — product site

The site for [assay](https://github.com/yu7dan/assay), a tool that tests Bittensor
subnet incentive mechanisms. Next.js App Router, TypeScript, Tailwind CSS,
Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 25 static pages
```

## Structure

| path | what lives there |
|---|---|
| `app/page.tsx` | landing page: hero, terminal, evidence, status |
| `app/docs/[[...slug]]/page.tsx` | the docs shell — three columns, `generateStaticParams` over every page |
| `lib/docs.ts` | **single source of truth** for nav, page content and tables of contents |
| `components/hero.tsx` | hero, incl. the WebGL dither background |
| `components/doc-body.tsx` | renders the `p / h3 / code / note / list / table / formula / stats` blocks |
| `app/globals.css` | design tokens derived from the logo (`--accent #e44a0a`) |

## Adding a docs page

Everything is driven by `lib/docs.ts`. Append a `Page` object to the relevant
`Group`; the sidebar, the static params, the prev/next pager and the right-hand
table of contents all follow automatically. There is no second place to register
a route.

## Colour

The palette is derived from the logo, not adjusted to fit the site: white paper,
`#17172a` ink, and the logo's orange thread as the only accent. A dark theme was
built first and discarded — it required recolouring the mark, which is backwards.
