"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { content } from "@/shared/content";
import { browserStorage } from "@/shared/lib/storage";
import { explorer } from "./data";

/** Pictures that still read as one at 32 pixels. */
export const avatarKeys = ["neptune", "earth", "saturn", "mars", "jupiter", "cartwheel"] as const;
export type AvatarKey = (typeof avatarKeys)[number];

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(24),
  motto: z.string().trim().max(80),
  avatar: z.enum(avatarKeys),
});
export type Profile = z.infer<typeof profileSchema>;

export const defaultProfile: Profile = {
  name: explorer.name,
  motto: content.landing.hero.title.join(" "),
  avatar: "neptune",
};

export const isProfileEdited = ({ name, motto, avatar }: Profile) =>
  name !== defaultProfile.name ||
  motto !== defaultProfile.motto ||
  avatar !== defaultProfile.avatar;

interface ProfileStore extends Profile {
  update: (profile: Profile) => void;
}

/** What the Explorer changed about themselves. Their progress comes from the log. */
export const useProfileStore = create<ProfileStore>()(
  persist((set) => ({ ...defaultProfile, update: (profile) => set(profile) }), {
    name: "nexus.profile",
    version: 1,
    storage: browserStorage<Profile>(),
    partialize: ({ name, motto, avatar }) => ({ name, motto, avatar }),
    merge: (persisted, current) => {
      const parsed = profileSchema.safeParse(persisted);
      return parsed.success ? { ...current, ...parsed.data } : current;
    },
  }),
);
