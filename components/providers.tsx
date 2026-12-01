"use client";

import Link from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { defaultThemeSlug, themes, themeModes } from "@/src/astryx-themes";

/**
 * The two client-side providers the whole site sits inside.
 *
 * Astryx is applied as a theme rather than as a set of CSS variables on :root,
 * so every component reads the same tokens the theme editor built and checked.
 * `as2ay` is a light-only theme — it ships both halves of its colours so a toast
 * or lightbox Core draws in dark mode stays readable, but the site never asks
 * for dark mode itself, hence the fixed `mode` rather than the `system` default.
 *
 * LinkProvider teaches every Astryx link to use the Next router, so an in-app
 * `Link`, `Button href` or `TopNavItem` prefetches and does not reload the page.
 * Plain markup links would work; this keeps them from silently degrading.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? "light"}>
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}
