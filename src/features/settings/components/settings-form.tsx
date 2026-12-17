"use client";

import { SettingsIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { Button, toast } from "@/shared/ui";
import { useTranslation } from "../model/selectors";
import { dragSpeedRange, hudOpacityRange, starCountRange, useSettingsStore } from "../model/store";
import { useResolvedReducedMotion } from "../model/use-resolved-reduced-motion";
import { ChoiceRow, Section, SliderRow, ToggleRow } from "./rows";
import { languageOptions, useOptions } from "./use-options";

const formatPercentage = (value: number) => `${value}%`;

export function SettingsForm() {
  const { t } = useTranslation();
  const reducedMotion = useResolvedReducedMotion();
  const followSystemMotion = useSettingsStore((state) => state.followSystemMotion);
  const reset = useSettingsStore((state) => state.reset);

  return (
    <div className="space-y-6">
      <Section
        id="interface"
        title="Interface preferences"
        intro="Language, units, labels and panels."
      >
        <ChoiceRow
          setting="language"
          options={languageOptions}
          title="Language"
          hint="Menus, profile and settings. The archive itself is in English."
        />
        <ChoiceRow
          setting="units"
          options={useOptions("units")}
          title="Units"
          hint="Lengths and temperatures in readings and charts."
        />
        <ChoiceRow
          setting="labelMode"
          options={useOptions("labelMode")}
          title="Object labels"
          hint="When names appear next to objects in the universe."
        />
        <SliderRow
          setting="hudOpacity"
          range={hudOpacityRange}
          format={formatPercentage}
          title="HUD opacity"
          hint="How solid the panels over the universe are."
        />
      </Section>

      <Section id="display" title="Display settings" intro="Rendering quality of the 3D universe.">
        <ChoiceRow
          setting="renderQuality"
          options={useOptions("renderQuality")}
          title="Render quality"
          hint="Higher tiers add detail, resolution and bloom."
        />
        <SliderRow
          setting="starCount"
          range={starCountRange}
          format={formatNumber}
          title="Star density"
          hint="Instanced stars rendered in the background field."
        />
      </Section>

      <Section
        id="camera"
        title="Camera controls"
        intro="Dragging planets, systems and the universe."
      >
        <SliderRow
          setting="dragSpeed"
          range={dragSpeedRange}
          format={formatPercentage}
          title="Drag speed"
          hint="How far the view turns for the same movement."
        />
        <ToggleRow
          setting="invertDrag"
          title="Invert drag"
          hint="Moves the camera instead of the object under it."
        />
      </Section>

      <Section
        id="animation"
        title="Animation intensity"
        intro="How much the camera and interface move."
      >
        <ChoiceRow
          setting="motionLevel"
          options={useOptions("motionLevel")}
          title="Motion level"
          hint="Cinematic flights, parallax and micro-interactions."
        />
      </Section>

      <Section
        id="reduced-motion"
        title="Reduced motion"
        intro="Accessibility · follows your system preference by default."
      >
        <ToggleRow
          setting="followSystemMotion"
          title="Follow system setting"
          hint="prefers-reduced-motion is respected automatically."
        />
        <ToggleRow
          setting="reduceMotion"
          title="Reduce motion"
          hint="Replaces camera flights with cross-fades and stops auto-rotation."
          checked={reducedMotion}
          disabled={followSystemMotion}
        />
      </Section>

      <Section id="sound" title="Sound settings" intro="Ambient soundscape and interface feedback.">
        <SliderRow setting="masterVolume" format={formatPercentage} title="Master volume" />
        <ToggleRow
          setting="ambientSound"
          title="Ambient soundscape"
          hint="Deep-space drones that react to your location."
        />
        <ToggleRow
          setting="interfaceSounds"
          title="Interface sounds"
          hint="Subtle clicks for selection and saving."
        />
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-6">
        <p className="text-ink-secondary type-body-s">
          {t("Changes apply at once and are stored on this device.")}
        </p>
        <Button
          variant="glass"
          size="sm"
          onClick={() => {
            reset();
            // Not translated: the language is back to English as well.
            toast({ title: "Settings restored to defaults", icon: SettingsIcon });
          }}
        >
          {t("Restore defaults")}
        </Button>
      </div>
    </div>
  );
}
