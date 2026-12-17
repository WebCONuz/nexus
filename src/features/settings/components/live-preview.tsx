"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { getSkyObjectById } from "@/entities/deep-sky";
import { getPlanetById } from "@/entities/planet";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { formatNumber } from "@/shared/lib/format";
import { formatDistance, formatTemperature, parseLightYears } from "@/shared/lib/units";
import { useReducedMotion } from "@/shared/motion";
import { GlassPanel } from "@/shared/ui";
import { useHudStyle } from "../model/selectors";
import { useSettingsStore } from "../model/store";
import { PREVIEW_PLANET, PreviewStill } from "./preview-still";

const PreviewScene = dynamic(() => import("../scene/preview-scene"), {
  ssr: false,
  loading: () => <PreviewStill />,
});

const texts = messages.settings.preview;
/** Far enough that every unit gives a readable number. */
const GALACTIC_CENTRE = parseLightYears(getSkyObjectById("sagittarius-a")?.location ?? "") ?? 0;

/** A small piece of the universe that shows every visible setting at once. */
export function LivePreview() {
  const reduced = useReducedMotion();
  const hudStyle = useHudStyle();
  const { labelMode, starCount, units } = useSettingsStore();
  const [hovered, setHovered] = useState(false);
  const planet = getPlanetById(PREVIEW_PLANET);
  if (!planet) return null;

  const labelled = labelMode === "always" || (labelMode === "hover" && hovered);
  const readings = [
    {
      label: texts.distance,
      value: formatDistance(GALACTIC_CENTRE, units, { short: true }),
    },
    { label: texts.temperature, value: formatTemperature(planet.meanTempC) },
    { label: texts.stars, value: formatNumber(starCount) },
  ];

  return (
    <section aria-label={texts.name}>
      <div
        data-part="preview"
        style={hudStyle}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        className="relative isolate aspect-square overflow-hidden rounded-xl border border-line-subtle bg-scene hud sm:aspect-16/9 lg:aspect-4/5"
      >
        <div
          // Taller than the frame, so the planet sits above the panel.
          className={cn(
            "absolute inset-x-0 -top-18 bottom-0 -z-10",
            !reduced && "cursor-grab active:cursor-grabbing",
          )}
        >
          <PreviewScene />
        </div>
        <p
          className={cn(
            "pointer-events-none absolute top-5 left-5 type-data-s transition-opacity duration-base",
            !labelled && "opacity-0",
          )}
        >
          {planet.name}
          <span className="block text-ink-secondary">{planet.classification}</span>
        </p>
        <GlassPanel className="pointer-events-none absolute! inset-x-3 bottom-3 rounded-lg p-4">
          <dl className="grid grid-cols-3 gap-3">
            {readings.map(({ label, value }) => (
              <div key={label}>
                <dt className="truncate type-data-s text-ink-muted">{label}</dt>
                <dd className="mt-1 type-data-s whitespace-nowrap">{value}</dd>
              </div>
            ))}
          </dl>
        </GlassPanel>
      </div>
      <p className="mt-3 text-ink-muted type-body-s">{reduced ? texts.still : texts.drag}</p>
    </section>
  );
}
