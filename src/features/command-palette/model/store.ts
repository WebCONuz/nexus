"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { browserStorage } from "@/shared/lib/storage";

const MAX_RECENT = 5;
const persistedSchema = z.object({ recentIds: z.array(z.string()).max(MAX_RECENT) });

interface CommandPaletteStore {
  open: boolean;
  /** Ids from the search index, most recent first. */
  recentIds: string[];
  setOpen: (open: boolean) => void;
  toggle: () => void;
  addRecent: (id: string) => void;
}

export const useCommandPaletteStore = create<CommandPaletteStore>()(
  persist(
    (set) => ({
      open: false,
      recentIds: [],
      setOpen: (open) => set({ open }),
      toggle: () => set((state) => ({ open: !state.open })),
      addRecent: (id) =>
        set(({ recentIds }) => ({
          recentIds: [id, ...recentIds.filter((recent) => recent !== id)].slice(0, MAX_RECENT),
        })),
    }),
    {
      name: "nexus.recent",
      version: 2,
      storage: browserStorage<Pick<CommandPaletteStore, "recentIds">>(),
      migrate: () => ({ recentIds: [] }),
      partialize: ({ recentIds }) => ({ recentIds }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
