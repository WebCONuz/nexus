"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Subscribes to a media query. Returns `false` during SSR and hydration. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Below the `md` breakpoint, where panels become bottom sheets. */
export const useIsMobile = () => useMediaQuery("(max-width: 767px)");
