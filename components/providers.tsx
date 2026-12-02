"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ThemeProvider, useTheme } from "next-themes";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { defaultThemeSlug, themes } from "@/src/astryx-themes";
import { CommandPaletteProvider } from "./command-palette";

const emptySubscribe = () => () => {};

/**
 * Bridges `next-themes` into Astryx `<Theme>` using `useSyncExternalStore` so
 * SSR and initial hydration never mismatch on Astryx's wrapper `data-theme`,
 * and saved light/dark preferences sync cleanly across full page reloads.
 */
function AstryxBridge({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const mode: "dark" | "light" =
    mounted && resolvedTheme === "light" ? "light" : "dark";

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <LinkProvider component={Link}>
        <CommandPaletteProvider>{children}</CommandPaletteProvider>
      </LinkProvider>
    </Theme>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="dark"
      enableSystem={false}
      storageKey="as2ay-theme"
      disableTransitionOnChange
    >
      <AstryxBridge>{children}</AstryxBridge>
    </ThemeProvider>
  );
}
