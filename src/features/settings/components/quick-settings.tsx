"use client";

import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { ButtonLink } from "@/shared/ui";
import { getOptions } from "../model/options";
import { ChoiceRow, ToggleRow } from "./rows";

const texts = messages.settings;

/** The settings most likely to change between two visits. */
export function QuickSettings() {
  return (
    <div className="rounded-xl border border-line-subtle bg-surface px-6 pb-6">
      <div className="divide-y divide-line-subtle">
        <ChoiceRow setting="units" options={getOptions("units")} title={texts.units.title} />
        <ChoiceRow
          setting="renderQuality"
          options={getOptions("renderQuality")}
          title={texts.renderQuality.title}
        />
        <ChoiceRow
          setting="motionLevel"
          options={getOptions("motionLevel")}
          title={texts.motionLevel.title}
        />
        <ToggleRow setting="ambientSound" title={texts.ambientSound.title} />
        <ToggleRow setting="interfaceSounds" title={texts.interfaceSounds.title} />
      </div>
      <ButtonLink
        href={routes.settings}
        variant="glass"
        size="sm"
        icon={ArrowRightIcon}
        fullWidth
        className="mt-3"
      >
        {texts.all}
      </ButtonLink>
    </div>
  );
}
