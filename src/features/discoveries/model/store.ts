"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { slugSchema } from "@/entities/core";
import { browserStorage } from "@/shared/lib/storage";

const persistedSchema = z.object({
  /** Newest first. */
  saved: z.array(z.object({ id: slugSchema, savedAt: z.number() })),
  favouriteIds: z.array(slugSchema),
});
type PersistedDiscoveries = z.infer<typeof persistedSchema>;

interface DiscoveriesStore extends PersistedDiscoveries {
  /** Returns whether the object is saved afterwards. */
  toggleSaved: (id: string) => boolean;
  toggleFavourite: (id: string) => boolean;
}

export const useDiscoveriesStore = create<DiscoveriesStore>()(
  persist(
    (set, get) => ({
      saved: [],
      favouriteIds: [],
      toggleSaved: (id) => {
        const { saved } = get();
        const remaining = saved.filter((entry) => entry.id !== id);
        const added = remaining.length === saved.length;
        set({ saved: added ? [{ id, savedAt: Date.now() }, ...saved] : remaining });
        return added;
      },
      toggleFavourite: (id) => {
        const { favouriteIds } = get();
        const added = !favouriteIds.includes(id);
        set({
          favouriteIds: added
            ? [id, ...favouriteIds]
            : favouriteIds.filter((favourite) => favourite !== id),
        });
        return added;
      },
    }),
    {
      name: "nexus.discoveries",
      version: 1,
      storage: browserStorage<PersistedDiscoveries>(),
      partialize: ({ saved, favouriteIds }) => ({ saved, favouriteIds }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
