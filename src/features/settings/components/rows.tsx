"use client";

import { useId, type ReactNode } from "react";
import {
  SegmentedControl,
  Slider,
  Switch,
  type SegmentedOption,
  type SliderProps,
} from "@/shared/ui";
import type { Message } from "../model/messages";
import { useTranslation } from "../model/selectors";
import { useSettingsStore, type Settings } from "../model/store";

interface SectionProps {
  id: string;
  title: Message;
  intro: Message;
  children: ReactNode;
}

export function Section({ id, title, intro, children }: SectionProps) {
  const { t } = useTranslation();
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 rounded-xl border border-line-subtle bg-surface p-6 md:p-8"
    >
      <h2 id={`${id}-title`} className="type-h4">
        {t(title)}
      </h2>
      <p className="mt-1 text-ink-secondary type-body-s">{t(intro)}</p>
      <div className="mt-4 divide-y divide-line-subtle">{children}</div>
    </section>
  );
}

interface RowProps {
  title: Message;
  hint?: Message | undefined;
}

function Row({
  title,
  hint,
  labelId,
  children,
}: RowProps & { labelId?: string; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
      <div className="max-w-90 min-w-40 flex-1">
        <p id={labelId} className="type-label-m">
          {t(title)}
        </p>
        {hint && <p className="mt-1 text-ink-muted type-body-s">{t(hint)}</p>}
      </div>
      {children}
    </div>
  );
}

/** Settings whose values are of one type, such as every switch. */
type SettingOf<Value> = {
  [Key in keyof Settings]: Settings[Key] extends Value ? Key : never;
}[keyof Settings];

export function ChoiceRow<Key extends SettingOf<string>>({
  setting,
  options,
  ...row
}: RowProps & { setting: Key; options: readonly SegmentedOption<Settings[Key]>[] }) {
  const { t } = useTranslation();
  const value = useSettingsStore((state) => state[setting]);
  const update = useSettingsStore((state) => state.update);
  return (
    <Row {...row}>
      <SegmentedControl<Settings[Key]>
        label={t(row.title)}
        options={options}
        value={value}
        onValueChange={(next) => update({ [setting]: next })}
      />
    </Row>
  );
}

export function SliderRow({
  setting,
  format,
  range,
  ...row
}: RowProps & {
  setting: SettingOf<number>;
  format: (value: number) => string;
  range?: Pick<SliderProps, "min" | "max" | "step">;
}) {
  const { t } = useTranslation();
  const value = useSettingsStore((state) => state[setting]);
  const update = useSettingsStore((state) => state.update);
  return (
    <Row {...row}>
      <div className="flex w-full items-center gap-4 sm:w-70">
        <Slider
          label={t(row.title)}
          {...range}
          value={value}
          valueText={format(value)}
          onValueChange={(next) => update({ [setting]: next })}
        />
        <output className="w-18 shrink-0 text-right type-data-m">{format(value)}</output>
      </div>
    </Row>
  );
}

export function ToggleRow({
  setting,
  checked,
  disabled,
  ...row
}: RowProps & {
  setting: SettingOf<boolean>;
  /** Overrides the stored value, for settings resolved from elsewhere. */
  checked?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const stored = useSettingsStore((state) => state[setting]);
  const update = useSettingsStore((state) => state.update);
  return (
    <Row {...row} labelId={id}>
      <Switch
        aria-labelledby={id}
        checked={checked ?? stored}
        disabled={disabled}
        onCheckedChange={(next) => update({ [setting]: next })}
      />
    </Row>
  );
}
