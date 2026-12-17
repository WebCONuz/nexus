"use client";

import { useEffect } from "react";
import { isProfileEdited, useProfileStore } from "@/entities/explorer";
import { useAchievements, useJourneyStats } from "@/features/discoveries";
import { getReachedIds } from "./model/notices";
import { useNotificationsStore } from "./model/store";

/** Watches the stores and raises a notification for every milestone they reach. */
export function useMilestones() {
  const { saved, articles } = useJourneyStats();
  const achievements = useAchievements();
  const profileEdited = useProfileStore(isProfileEdited);
  const raise = useNotificationsStore((state) => state.raise);

  useEffect(() => {
    const achievementIds = achievements.filter(({ unlocked }) => unlocked).map(({ id }) => id);
    raise(
      getReachedIds({ savedCount: saved, articleCount: articles, profileEdited, achievementIds }),
    );
  }, [saved, articles, achievements, profileEdited, raise]);
}
