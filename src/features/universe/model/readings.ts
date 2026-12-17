import { getAnomalyMetrics } from "@/entities/anomaly";
import type { CatalogObject } from "@/entities/catalog";
import { formatNumber } from "@/shared/lib/format";
import { toLength, toTemperature, type UnitSystem } from "@/shared/lib/units";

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
export function getReadings(object: CatalogObject, units: UnitSystem): Reading[] {
  switch (object.kind) {
    case "planet": {
      const { temperatureC, diameterKm, gravityG, rotationHours } = object.metrics;
      const mean = temperatureC && toTemperature(temperatureC.mean, units);
      const diameter = diameterKm === undefined ? undefined : toLength(diameterKm, units);
      return [
        ...reading("Temperature", mean?.value, mean && `${mean.unit} mean`),
        ...reading("Diameter", diameter?.value, diameter?.unit),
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
      return getAnomalyMetrics(object, units);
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
