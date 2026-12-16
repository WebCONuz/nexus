"use client";

import { useId, type ReactNode } from "react";
import { formatNumber } from "@/shared/lib/format";
import { motionLevels, type MotionLevel } from "@/shared/motion";
import { renderQualities, type RenderQuality } from "@/shared/three/quality";
import { Button, SegmentedControl, Slider, Switch, toast } from "@/shared/ui";
import { SettingsIcon } from "@/shared/icons";
import { labelModes, starCountRange, useSettingsStore, type Settings } from "../model/store";
import { useResolvedReducedMotion } from "../model/use-resolved-reduced-motion";

const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
const toOptions = <T extends string>(values: readonly T[]) =>
  values.map((value) => ({ value, label: capitalise(value) }));

export function SettingsForm() {
  const settings = useSettingsStore();
  const reducedMotion = useResolvedReducedMotion();
  const { update, reset } = settings;

  return (
    <div className="space-y-6">
      <Section id="display" title="Display settings" intro="Rendering quality of the 3D universe.">
        <Row title="Render quality" hint="Higher tiers enable volumetric nebulae and bloom.">
          <SegmentedControl<RenderQuality>
            label="Render quality"
            options={toOptions(renderQualities)}
            value={settings.renderQuality}
            onValueChange={(renderQuality) => update({ renderQuality })}
          />
        </Row>
        <Row title="Star density" hint="Instanced stars rendered in the background field.">
          <SliderWithValue
            label="Star density"
            {...starCountRange}
            value={settings.starCount}
            onValueChange={(starCount) => update({ starCount })}
            valueText={formatNumber(settings.starCount)}
          />
        </Row>
      </Section>

      <Section
        id="animation"
        title="Animation intensity"
        intro="How much the camera and interface move."
      >
        <Row title="Motion level" hint="Cinematic flights, parallax and micro-interactions.">
          <SegmentedControl<MotionLevel>
            label="Motion level"
            options={toOptions(motionLevels)}
            value={settings.motionLevel}
            onValueChange={(motionLevel) => update({ motionLevel })}
          />
        </Row>
      </Section>

      <Section id="sound" title="Sound settings" intro="Ambient soundscape and interface feedback.">
        <Row title="Master volume">
          <SliderWithValue
            label="Master volume"
            value={settings.masterVolume}
            onValueChange={(masterVolume) => update({ masterVolume })}
            valueText={`${settings.masterVolume}%`}
          />
        </Row>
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
          disabled={settings.followSystemMotion}
        />
      </Section>

      <Section
        id="interface"
        title="Interface preferences"
        intro="Labels, coordinates and density."
      >
        <Row title="Object labels" hint="When names appear next to objects in the universe.">
          <SegmentedControl<Settings["labelMode"]>
            label="Object labels"
            options={toOptions(labelModes)}
            value={settings.labelMode}
            onValueChange={(labelMode) => update({ labelMode })}
          />
        </Row>
      </Section>

      {/* TODO(settings): language, units, HUD opacity, camera controls and the live preview. */}

      <div className="flex items-center justify-between gap-6">
        <p className="text-ink-secondary type-body-s">
          Changes apply at once and are stored on this device.
        </p>
        <Button
          variant="glass"
          size="sm"
          onClick={() => {
            reset();
            toast({ title: "Settings restored to defaults", icon: SettingsIcon });
          }}
        >
          Restore defaults
        </Button>
      </div>
    </div>
  );
}

interface SectionProps {
  id: string;
  title: string;
  intro: string;
  children: ReactNode;
}

function Section({ id, title, intro, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 rounded-xl border border-line-subtle bg-surface p-6 md:p-8"
    >
      <h2 id={`${id}-title`} className="type-h4">
        {title}
      </h2>
      <p className="mt-1 text-ink-secondary type-body-s">{intro}</p>
      <div className="mt-4 divide-y divide-line-subtle">{children}</div>
    </section>
  );
}

function Row({
  title,
  hint,
  labelId,
  children,
}: {
  title: string;
  hint?: string;
  labelId?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
      <div>
        <p id={labelId} className="type-label-m">
          {title}
        </p>
        {hint && <p className="mt-1 text-ink-muted type-body-s">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

type BooleanSetting = {
  [K in keyof Settings]: Settings[K] extends boolean ? K : never;
}[keyof Settings];

function ToggleRow({
  setting,
  title,
  hint,
  checked,
  disabled,
}: {
  setting: BooleanSetting;
  title: string;
  hint: string;
  /** Overrides the stored value, for settings resolved from elsewhere. */
  checked?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const stored = useSettingsStore((state) => state[setting]);
  const update = useSettingsStore((state) => state.update);
  return (
    <Row title={title} hint={hint} labelId={id}>
      <Switch
        aria-labelledby={id}
        checked={checked ?? stored}
        disabled={disabled}
        onCheckedChange={(next) => update({ [setting]: next })}
      />
    </Row>
  );
}

function SliderWithValue({
  valueText,
  ...props
}: {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  valueText: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="flex w-full items-center gap-4 md:w-80">
      <Slider valueText={valueText} {...props} />
      <output className="w-18 shrink-0 text-right type-data-m">{valueText}</output>
    </div>
  );
}
