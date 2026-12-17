"use client";

import type { SegmentedOption } from "@/shared/ui";
import { languageNames, languages, type Language, type Message } from "../model/messages";
import { useTranslation } from "../model/selectors";
import type { Settings } from "../model/store";

const choices = {
  renderQuality: { low: "Low", medium: "Medium", high: "High", ultra: "Ultra" },
  motionLevel: { minimal: "Minimal", balanced: "Balanced", cinematic: "Cinematic" },
  labelMode: { off: "Off", hover: "Hover", always: "Always" },
  units: { metric: "Metric", imperial: "Imperial" },
} as const satisfies {
  [Key in "renderQuality" | "motionLevel" | "labelMode" | "units"]: Record<Settings[Key], Message>;
};

export const languageOptions: readonly SegmentedOption<Language>[] = languages.map((value) => ({
  value,
  label: languageNames[value],
}));

/** The values of a setting with their names in the chosen language. */
export function useOptions<Key extends keyof typeof choices>(
  setting: Key,
): SegmentedOption<Settings[Key]>[] {
  const { t } = useTranslation();
  return Object.entries<Message>(choices[setting]).map(([value, label]) => ({
    value: value as Settings[Key],
    label: t(label),
  }));
}
