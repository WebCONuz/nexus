"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { slugSchema } from "@/entities/core";
import { browserStorage } from "@/shared/lib/storage";

/** `visited`: opened the page or the preview of an object, or an article. */
const actionSchema = z.enum(["visited", "saved", "favourited"]);
export type LogAction = z.infer<typeof actionSchema>;

const logSchema = z.array(z.object({ action: actionSchema, id: slugSchema, at: z.number() }));
export type ActionLog = z.infer<typeof logSchema>;

const persistedSchema = z.object({
  /** Newest first. */
  saved: z.array(z.object({ id: slugSchema, savedAt: z.number() })),
  favouriteIds: z.array(slugSchema),
  /** Newest first, with each action on an object at most once. */
  log: logSchema,
  /** Every opened page counts, also of an object that was opened before. */
  viewCount: z.number().int().nonnegative(),
  /** Whether the visitor has reached the end of the First Signal on the landing page. */
  signalRead: z.boolean(),
});
export type PersistedDiscoveries = z.infer<typeof persistedSchema>;

/** Undoing an action takes it out again, so the log never claims what is no longer true. */
function updateLog(log: ActionLog, action: LogAction, id: string, added: boolean): ActionLog {
  const others = log.filter((entry) => entry.action !== action || entry.id !== id);
  return added ? [{ action, id, at: Date.now() }, ...others] : others;
}

interface DiscoveriesStore extends PersistedDiscoveries {
  /** Returns whether the object is saved afterwards. */
  toggleSaved: (id: string) => boolean;
  toggleFavourite: (id: string) => boolean;
  /** Only the first visit gets into the log. */
  recordVisit: (id: string) => void;
  markSignalRead: () => void;
}

export const emptyArchive: PersistedDiscoveries = {
  saved: [],
  favouriteIds: [],
  log: [],
  viewCount: 0,
  signalRead: false,
};

export const useDiscoveriesStore = create<DiscoveriesStore>()(
  persist(
    (set, get) => ({
      ...emptyArchive,
      toggleSaved: (id) => {
        const { saved, log } = get();
        const remaining = saved.filter((entry) => entry.id !== id);
        const added = remaining.length === saved.length;
        set({
          saved: added ? [{ id, savedAt: Date.now() }, ...saved] : remaining,
          log: updateLog(log, "saved", id, added),
        });
        return added;
      },
      toggleFavourite: (id) => {
        const { favouriteIds, log } = get();
        const added = !favouriteIds.includes(id);
        set({
          favouriteIds: added
            ? [id, ...favouriteIds]
            : favouriteIds.filter((favourite) => favourite !== id),
          log: updateLog(log, "favourited", id, added),
        });
        return added;
      },
      recordVisit: (id) => {
        const { log, viewCount } = get();
        const known = log.some((entry) => entry.action === "visited" && entry.id === id);
        set({
          viewCount: viewCount + 1,
          log: known ? log : updateLog(log, "visited", id, true),
        });
      },
      markSignalRead: () => {
        if (!get().signalRead) set({ signalRead: true });
      },
    }),
    {
      name: "nexus.discoveries",
      // Version 1 held objects of the first edition. They are gone, so it is not migrated.
      version: 2,
      storage: browserStorage<PersistedDiscoveries>(),
      partialize: ({ saved, favouriteIds, log, viewCount, signalRead }) => ({
        saved,
        favouriteIds,
        log,
        viewCount,
        signalRead,
      }),
      migrate: () => emptyArchive,
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
