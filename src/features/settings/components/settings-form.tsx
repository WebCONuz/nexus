"use client";

import { content } from "@/shared/content";
import { languageName, messages } from "@/shared/i18n";
import { SettingsIcon } from "@/shared/icons";
import { formatNumber, formatPercent } from "@/shared/lib/format";
import { Button, toast } from "@/shared/ui";
import { getOptions } from "../model/options";
import { dragSpeedRange, hudOpacityRange, starCountRange, useSettingsStore } from "../model/store";
import { useResolvedReducedMotion } from "../model/use-resolved-reduced-motion";
import { ChoiceRow, Row, Section, SliderRow, ToggleRow } from "./rows";

const texts = messages.settings;
const { intros } = texts;
const [general, display, animation, sound, camera, hud] = content.ui.settings.tabs;

export function SettingsForm() {
  const reducedMotion = useResolvedReducedMotion();
  const followSystemMotion = useSettingsStore((state) => state.followSystemMotion);
  const reset = useSettingsStore((state) => state.reset);

  return (
    <div className="space-y-6">
      <Section id="general" title={general} intro={intros.general}>
        <Row {...texts.language}>
          <p className="text-ink-secondary type-label-m">{languageName}</p>
        </Row>
        <ChoiceRow setting="units" options={getOptions("units")} {...texts.units} />
      </Section>

      <Section id="display" title={display} intro={intros.display}>
        <ChoiceRow
          setting="renderQuality"
          options={getOptions("renderQuality")}
          title={texts.renderQuality.title}
          hint={texts.renderQuality.hint}
        />
        <SliderRow
          setting="starCount"
          range={starCountRange}
          format={formatNumber}
          {...texts.starCount}
        />
      </Section>

      <Section id="animation" title={animation} intro={intros.animation}>
        <ChoiceRow
          setting="motionLevel"
          options={getOptions("motionLevel")}
          title={texts.motionLevel.title}
          hint={texts.motionLevel.hint}
        />
        <ToggleRow setting="followSystemMotion" {...texts.followSystemMotion} />
        <ToggleRow
          setting="reduceMotion"
          {...texts.reduceMotion}
          checked={reducedMotion}
          disabled={followSystemMotion}
        />
      </Section>

      <Section id="sound" title={sound} intro={intros.sound}>
        <SliderRow setting="masterVolume" format={formatPercent} {...texts.masterVolume} />
        <ToggleRow setting="ambientSound" {...texts.ambientSound} />
        <ToggleRow setting="interfaceSounds" {...texts.interfaceSounds} />
      </Section>

      <Section id="camera" title={camera} intro={intros.camera}>
        <SliderRow
          setting="dragSpeed"
          range={dragSpeedRange}
          format={formatPercent}
          {...texts.dragSpeed}
        />
        <ToggleRow setting="invertDrag" {...texts.invertDrag} />
      </Section>

      <Section id="interface" title={hud} intro={intros.hud}>
        <ChoiceRow
          setting="labelMode"
          options={getOptions("labelMode")}
          title={texts.labelMode.title}
          hint={texts.labelMode.hint}
        />
        <SliderRow
          setting="hudOpacity"
          range={hudOpacityRange}
          format={formatPercent}
          {...texts.hudOpacity}
        />
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-6">
        <p className="text-ink-secondary type-body-s">{texts.saved}</p>
        <Button
          variant="glass"
          size="sm"
          onClick={() => {
            reset();
            toast({ title: texts.restored, icon: SettingsIcon });
          }}
        >
          {content.ui.buttons.reset}
        </Button>
      </div>
    </div>
  );
}
