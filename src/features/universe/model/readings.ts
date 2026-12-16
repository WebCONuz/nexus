import type { CatalogObject } from "@/entities/catalog";
import { formatNumber } from "@/shared/lib/format";

export interface Reading {
  label: string;
  value: string;
  unit?: string;
}

const reading = (label: string, value: number | string | undefined, unit?: string): Reading[] =>
  value === undefined
    ? []
    : [{ label, value: typeof value === "number" ? formatNumber(value) : value, unit }];

/** Up to four figures for the object panel. Unknown ones are left out. */
export function getReadings(object: CatalogObject): Reading[] {
  switch (object.kind) {
    case "planet": {
      const { temperatureC, diameterKm, gravityG, rotationHours } = object.metrics;
      return [
        ...reading("Temperature", temperatureC?.mean, "°C mean"),
        ...reading("Diameter", diameterKm, "km"),
        ...reading("Gravity", gravityG, "g"),
        ...reading("Day length", rotationHours, "h"),
      ];
    }
    case "star-system":
      return [
        ...reading("Star class", object.starClass),
        ...reading("Planets", object.planetCount),
        ...reading("Moons", object.moonCount),
        ...reading("Age", object.ageGyr, "Gyr"),
      ];
    case "anomaly":
      return object.metrics;
    default:
      return [];
  }
}

/** "G2V star · 7 planets · 11 moons" */
export function getTeaser(object: CatalogObject): string {
  if (object.kind !== "star-system" || object.planetCount === undefined) {
    return object.classification;
  }
  return [
    object.starClass && `${object.starClass} star`,
    `${object.planetCount} planets`,
    `${object.moonCount ?? 0} moons`,
  ]
    .filter(Boolean)
    .join(" · ");
}
