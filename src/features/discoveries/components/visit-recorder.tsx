"use client";

import { useEffect } from "react";
import { useDiscoveriesStore } from "../model/store";

/** Notes in the mission log that the Explorer opened an object or a Codex entry. */
export function VisitRecorder({ id }: { id: string }) {
  const recordVisit = useDiscoveriesStore((state) => state.recordVisit);
  useEffect(() => recordVisit(id), [recordVisit, id]);
  return null;
}
