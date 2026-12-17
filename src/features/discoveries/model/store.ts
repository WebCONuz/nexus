"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { slugSchema } from "@/entities/core";
import { browserStorage } from "@/shared/lib/storage";

/** `visited`: opened the page or the preview of an object, or a Codex entry. */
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
});
type PersistedDiscoveries = z.infer<typeof persistedSchema>;

/** Archives from before the log get one from their saved objects. */
const storedSchema = persistedSchema
  .extend({ log: logSchema.optional() })
  .transform(({ log, ...rest }): PersistedDiscoveries => ({
    ...rest,
    log: log ?? rest.saved.map(({ id, savedAt }) => ({ action: "saved", id, at: savedAt })),
  }));

/** Undoing an action takes it out again, so the log never claims what is no longer true. */
function updateLog(log: ActionLog, action: LogAction, id: string, added: boolean): ActionLog {
  const others = log.filter((entry) => entry.action !== action || entry.id !== id);
  return added ? [{ action, id, at: Date.now() }, ...others] : others;
}

interface DiscoveriesStore extends PersistedDiscoveries {
  /** Returns whether the object is saved afterwards. */
  toggleSaved: (id: string) => boolean;
  toggleFavourite: (id: string) => boolean;
  /** Only the first visit counts. */
  recordVisit: (id: string) => void;
}

export const useDiscoveriesStore = create<DiscoveriesStore>()(
  persist(
    (set, get) => ({
      saved: [],
      favouriteIds: [],
      log: [],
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
        const { log } = get();
        if (log.some((entry) => entry.action === "visited" && entry.id === id)) return;
        set({ log: updateLog(log, "visited", id, true) });
      },
    }),
    {
      name: "nexus.discoveries",
      version: 1,
      storage: browserStorage<PersistedDiscoveries>(),
      partialize: ({ saved, favouriteIds, log }) => ({ saved, favouriteIds, log }),
      merge: (persisted, current) => {
        const parsed = storedSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
