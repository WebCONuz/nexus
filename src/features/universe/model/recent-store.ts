"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { slugSchema } from "@/entities/core";
import { browserStorage } from "@/shared/lib/storage";

const LIMIT = 8;

const persistedSchema = z.object({
  /** Latest first. */
  ids: z.array(slugSchema).max(LIMIT),
});
type PersistedRecent = z.infer<typeof persistedSchema>;

interface RecentStore extends PersistedRecent {
  visit: (id: string) => void;
}

/** Objects the Explorer has flown to. */
export const useRecentStore = create<RecentStore>()(
  persist(
    (set) => ({
      ids: [],
      visit: (id) =>
        set(({ ids }) => ({ ids: [id, ...ids.filter((other) => other !== id)].slice(0, LIMIT) })),
    }),
    {
      name: "nexus.recent",
      version: 1,
      storage: browserStorage<PersistedRecent>(),
      partialize: ({ ids }) => ({ ids }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
