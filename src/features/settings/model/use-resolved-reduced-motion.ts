"use client";

import { useMediaQuery } from "@/shared/hooks";
import { useSettingsStore } from "./store";

export function useResolvedReducedMotion(): boolean {
  const systemPrefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return useSettingsStore((state) =>
    state.followSystemMotion ? systemPrefersReduced : state.reduceMotion,
  );
}
