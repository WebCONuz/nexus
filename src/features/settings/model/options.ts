import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import type { SegmentedOption } from "@/shared/ui";
import type { Settings } from "./store";

const texts = messages.settings;
const [lightYears, parsecs, astronomicalUnits] = content.ui.settings.units;

const choices = {
  renderQuality: texts.renderQuality.options,
  motionLevel: texts.motionLevel.options,
  labelMode: texts.labelMode.options,
  units: { ly: lightYears, pc: parsecs, au: astronomicalUnits },
} satisfies {
  [Key in "renderQuality" | "motionLevel" | "labelMode" | "units"]: Record<Settings[Key], string>;
};

/** The values of a setting with their names. */
export const getOptions = <Key extends keyof typeof choices>(setting: Key) =>
  Object.entries<string>(choices[setting]).map(
    ([value, label]): SegmentedOption<Settings[Key]> => ({ value: value as Settings[Key], label }),
  );
