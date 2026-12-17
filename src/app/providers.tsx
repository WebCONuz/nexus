"use client";

import { useMemo, type ReactNode } from "react";
import { CommandPalette } from "@/features/command-palette";
import { HyperspaceOverlay } from "@/features/hyperspace";
import { getDragSpeed, useResolvedReducedMotion, useSettingsStore } from "@/features/settings";
import { SoundSystem } from "@/features/sound";
import { MotionProvider } from "@/shared/motion";
import { SceneSettingsContext } from "@/shared/three/quality";
import { GlossaryScope, Toaster, TooltipProvider } from "@/shared/ui";

/**
 * Connects the settings store to the motion and 3D layers. `shared` must not import features, so
 * the values are injected here.
 */
export function Providers({ children }: { children: ReactNode }) {
  const reduced = useResolvedReducedMotion();
  const motionLevel = useSettingsStore((state) => state.motionLevel);
  const quality = useSettingsStore((state) => state.renderQuality);
  const starCount = useSettingsStore((state) => state.starCount);
  const dragSpeed = useSettingsStore(getDragSpeed);
  const sceneSettings = useMemo(
    () => ({ quality, starCount, dragSpeed }),
    [quality, starCount, dragSpeed],
  );

  return (
    <MotionProvider reduced={reduced} level={motionLevel}>
      <SceneSettingsContext value={sceneSettings}>
        <TooltipProvider delayDuration={200}>
          <GlossaryScope>{children}</GlossaryScope>
          <CommandPalette />
          <Toaster />
          <SoundSystem />
          <HyperspaceOverlay />
        </TooltipProvider>
      </SceneSettingsContext>
    </MotionProvider>
  );
}
