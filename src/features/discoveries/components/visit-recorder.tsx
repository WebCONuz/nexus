"use client";

import { useEffect } from "react";
import { useDiscoveriesStore } from "../model/store";

/** Notes in the log that the visitor opened an object or an article. */
export function VisitRecorder({ id }: { id: string }) {
  const recordVisit = useDiscoveriesStore((state) => state.recordVisit);
  useEffect(() => recordVisit(id), [recordVisit, id]);
  return null;
}
