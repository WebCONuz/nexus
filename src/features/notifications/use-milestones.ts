"use client";

import { useEffect } from "react";
import { isProfileEdited, useProfileStore } from "@/entities/explorer";
import { useDiscoveriesStore } from "@/features/discoveries";
import { getReachedIds } from "./model/notices";
import { useNotificationsStore } from "./model/store";

/** Watches the stores and raises a notification for every milestone they reach. */
export function useMilestones() {
  const saved = useDiscoveriesStore((state) => state.saved);
  const log = useDiscoveriesStore((state) => state.log);
  const profileEdited = useProfileStore(isProfileEdited);
  const raise = useNotificationsStore((state) => state.raise);

  useEffect(() => {
    const visitedIds = log.filter(({ action }) => action === "visited").map(({ id }) => id);
    raise(getReachedIds({ savedCount: saved.length, visitedIds, profileEdited }));
  }, [saved, log, profileEdited, raise]);
}
