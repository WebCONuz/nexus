"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { slugSchema } from "@/entities/core";
import { browserStorage } from "@/shared/lib/storage";
import { bulletins } from "./notices";

const persistedSchema = z.object({
  /** Newest first. A milestone stays here, even if what led to it is undone. */
  raised: z.array(z.object({ id: slugSchema, at: z.number() })),
  readIds: z.array(slugSchema),
});
type PersistedNotifications = z.infer<typeof persistedSchema>;

interface NotificationsStore extends PersistedNotifications {
  /** Ids that were raised before are skipped. */
  raise: (ids: readonly string[]) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export const useNotificationsStore = create<NotificationsStore>()(
  persist(
    (set, get) => ({
      raised: [],
      readIds: [],
      raise: (ids) => {
        const { raised } = get();
        const fresh = ids.filter((id) => !raised.some((entry) => entry.id === id));
        if (fresh.length === 0) return;
        const at = Date.now();
        set({ raised: [...fresh.map((id) => ({ id, at })), ...raised] });
      },
      markRead: (id) => {
        const { readIds } = get();
        if (!readIds.includes(id)) set({ readIds: [...readIds, id] });
      },
      markAllRead: () =>
        set(({ raised }) => ({ readIds: [...raised, ...bulletins].map(({ id }) => id) })),
    }),
    {
      name: "nexus.notifications",
      version: 2,
      storage: browserStorage<PersistedNotifications>(),
      migrate: () => ({ raised: [], readIds: [] }),
      partialize: ({ raised, readIds }) => ({ raised, readIds }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
