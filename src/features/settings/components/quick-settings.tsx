"use client";

import { routes } from "@/shared/config/routes";
import { ArrowRightIcon } from "@/shared/icons";
import { ButtonLink } from "@/shared/ui";
import { useTranslation } from "../model/selectors";
import { ChoiceRow, ToggleRow } from "./rows";
import { languageOptions, useOptions } from "./use-options";

/** The settings most likely to change between two visits. */
export function QuickSettings() {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-line-subtle bg-surface px-6 pb-6">
      <div className="divide-y divide-line-subtle">
        <ChoiceRow setting="language" options={languageOptions} title="Language" />
        <ChoiceRow setting="units" options={useOptions("units")} title="Units" />
        <ChoiceRow
          setting="renderQuality"
          options={useOptions("renderQuality")}
          title="Render quality"
        />
        <ChoiceRow setting="motionLevel" options={useOptions("motionLevel")} title="Motion level" />
        <ToggleRow setting="ambientSound" title="Ambient soundscape" />
        <ToggleRow setting="interfaceSounds" title="Interface sounds" />
      </div>
      <ButtonLink
        href={routes.settings}
        variant="glass"
        size="sm"
        icon={ArrowRightIcon}
        fullWidth
        className="mt-3"
      >
        {t("All settings")}
      </ButtonLink>
    </div>
  );
}
