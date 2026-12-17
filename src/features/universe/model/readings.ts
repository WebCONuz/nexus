import type { CatalogObject } from "@/entities/catalog";
import { messages } from "@/shared/i18n";
import { formatNumber } from "@/shared/lib/format";
import { convertDistances, type DistanceUnit } from "@/shared/lib/units";

export interface Reading {
  label: string;
  value: string;
  unit?: string;
}

const { readings: labels, teaser } = messages.universe;

/** Up to four figures for the object panel. */
export function getReadings(object: CatalogObject, unit: DistanceUnit): Reading[] {
  switch (object.kind) {
    case "planet":
      return [
        {
          label: labels.temperature,
          value: formatNumber(object.meanTempC),
          unit: labels.temperatureUnit,
        },
        { label: labels.diameter, value: formatNumber(object.diameterKm), unit: "km" },
        {
          label: labels.gravity,
          value: formatNumber(object.gravityMs2),
          unit: labels.gravityUnit,
        },
        { label: labels.day, value: formatNumber(object.dayHours), unit: labels.hours },
      ];
    case "star-system":
      return [
        { label: labels.star, value: object.spectral.split(" · ")[0] ?? object.spectral },
        { label: labels.planets, value: formatNumber(object.planetCount) },
        { label: labels.habitable, value: formatNumber(object.habitableCount) },
      ];
    case "galaxy":
      return [];
    default:
      return object.metrics.map(({ label, value }) => ({
        label,
        value: convertDistances(value, unit),
      }));
  }
}

/** "G2V · 8 ta sayyora" */
export const getTeaser = (object: CatalogObject): string =>
  object.kind === "star-system"
    ? teaser(object.spectral.split(" · ")[0] ?? "", object.planetCount)
    : object.classification;
