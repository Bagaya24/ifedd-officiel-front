"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Points de rupture identiques à ceux de Tailwind. */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

/**
 * Suit une media query. Rendu serveur et hydratation : `serverFallback`
 * (pas de décalage d'hydratation), puis valeur réelle côté navigateur.
 */
export function useMediaQuery(query: string, serverFallback = false): boolean {
  const subscribe = useCallback(
    (callback: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", callback);
      return () => media.removeEventListener("change", callback);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

export type BreakpointValues<T> = { base: T } & Partial<Record<keyof typeof BREAKPOINTS, T>>;

/**
 * Valeur adaptée à la largeur d'écran (mobile-first, comme Tailwind).
 * Remplace les écouteurs `resize` manuels (nombre de slides d'un carrousel, par exemple).
 */
export function useBreakpointValue<T>(values: BreakpointValues<T>): T {
  const sm = useMediaQuery(`(min-width: ${BREAKPOINTS.sm}px)`);
  const md = useMediaQuery(`(min-width: ${BREAKPOINTS.md}px)`);
  const lg = useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`);
  const xl = useMediaQuery(`(min-width: ${BREAKPOINTS.xl}px)`);
  const xl2 = useMediaQuery(`(min-width: ${BREAKPOINTS["2xl"]}px)`);

  if (xl2 && values["2xl"] !== undefined) return values["2xl"];
  if (xl && values.xl !== undefined) return values.xl;
  if (lg && values.lg !== undefined) return values.lg;
  if (md && values.md !== undefined) return values.md;
  if (sm && values.sm !== undefined) return values.sm;
  return values.base;
}
