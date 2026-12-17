"use client";

import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { browserStorage } from "@/shared/lib/storage";
import { distanceUnits } from "@/shared/lib/units";
import { motionLevels } from "@/shared/motion/motion-context";
import { renderQualities } from "@/shared/three/quality";

export const labelModes = ["off", "hover", "always"] as const;
export const starCountRange = { min: 10_000, max: 200_000, step: 10_000 } as const;
/** In percent. Below the minimum, text over a bright galaxy is no longer readable. */
export const hudOpacityRange = { min: 30, max: 100, step: 5 } as const;
/** In percent of the normal speed. */
export const dragSpeedRange = { min: 40, max: 200, step: 10 } as const;

export const settingsSchema = z.object({
  renderQuality: z.enum(renderQualities),
  starCount: z.number().int().min(starCountRange.min).max(starCountRange.max),
  motionLevel: z.enum(motionLevels),
  /** When true, `reduceMotion` is ignored and prefers-reduced-motion decides. */
  followSystemMotion: z.boolean(),
  reduceMotion: z.boolean(),
  masterVolume: z.number().min(0).max(100),
  ambientSound: z.boolean(),
  interfaceSounds: z.boolean(),
  labelMode: z.enum(labelModes),
  units: z.enum(distanceUnits),
  hudOpacity: z.number().min(hudOpacityRange.min).max(hudOpacityRange.max),
  dragSpeed: z.number().min(dragSpeedRange.min).max(dragSpeedRange.max),
  /** A drag moves the camera instead of the scene. */
  invertDrag: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

export const defaultSettings: Settings = {
  renderQuality: "high",
  starCount: 40_000,
  motionLevel: "cinematic",
  followSystemMotion: true,
  reduceMotion: false,
  masterVolume: 40,
  // Off until asked for: a site should not start to hum by itself.
  ambientSound: false,
  interfaceSounds: true,
  labelMode: "always",
  units: "ly",
  hudOpacity: 60,
  dragSpeed: 100,
  invertDrag: false,
};

interface SettingsStore extends Settings {
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      update: (patch) => set(patch),
      reset: () => set(defaultSettings),
    }),
    {
      name: "nexus.settings",
      version: 2,
      // The units have new names. The language is no longer a setting, and `merge` drops it.
      migrate: (stored) => ({ ...(stored as Settings), units: defaultSettings.units }),
      storage: browserStorage<Settings>(),
      partialize: ({ update: _update, reset: _reset, ...settings }) => settings,
      // Stored data is untrusted input: an old or edited value must not reach the renderer.
      merge: (persisted, current) => {
        const parsed = settingsSchema.partial().safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
