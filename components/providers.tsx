"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ThemeProvider, useTheme } from "next-themes";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { defaultThemeSlug, themes } from "@/src/astryx-themes";
import { CommandPaletteProvider } from "./command-palette";

const emptySubscribe = () => () => {};

function AstryxBridge({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const mode: "dark" | "light" =
    mounted && resolvedTheme === "dark" ? "dark" : "light";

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
      defaultTheme="light"
      enableSystem={false}
      storageKey="as2ay-theme-v5"
      disableTransitionOnChange
    >
      <AstryxBridge>{children}</AstryxBridge>
    </ThemeProvider>
  );
}
