"use client";

import { useMemo } from "react";
import { getAchievements, getCoverage, getJourneyStats } from "../model/progress";
import { useDiscoveriesStore } from "../model/store";

export function useAchievements() {
  const log = useDiscoveriesStore((state) => state.log);
  const viewCount = useDiscoveriesStore((state) => state.viewCount);
  const signalRead = useDiscoveriesStore((state) => state.signalRead);
  return useMemo(
    () => getAchievements({ log, viewCount, signalRead }),
    [log, viewCount, signalRead],
  );
}

export function useCoverage() {
  const log = useDiscoveriesStore((state) => state.log);
  return useMemo(() => getCoverage({ log }), [log]);
}

export function useJourneyStats() {
  const log = useDiscoveriesStore((state) => state.log);
  const saved = useDiscoveriesStore((state) => state.saved);
  return useMemo(() => getJourneyStats({ log, saved }), [log, saved]);
}
