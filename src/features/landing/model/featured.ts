import { getObjectById, type CatalogObject } from "@/entities/catalog";
import { getAnomalyMetrics } from "@/entities/anomaly";
import { formatLength, formatTemperature, type UnitSystem } from "@/shared/lib/units";

export const featuredCategories = [
  { value: "all", label: "All" },
  { value: "planets", label: "Planets" },
  { value: "anomalies", label: "Anomalies" },
  { value: "artifacts", label: "Artifacts" },
] as const;
export type FeaturedCategory = (typeof featuredCategories)[number]["value"];

/** Chosen by hand. The first object of a list gets the large tile. */
const picks: Record<FeaturedCategory, readonly string[]> = {
  all: ["the-hollow-eye", "cinder-reach", "seraph-9", "thalassa-4", "the-vey-shard"],
  planets: ["aetherion-prime", "cinder-reach", "seraph-9", "thalassa-4", "halcyon"],
  anomalies: ["the-hollow-eye", "wheel-of-oran", "halo-of-sirel"],
  artifacts: ["the-vey-shard", "monolith-of-vey"],
};

export const getFeatured = (category: FeaturedCategory): CatalogObject[] =>
  picks[category].map(getObjectById).filter((object) => object !== undefined);

export type TileSize = "feature" | "tall" | "small";

/** Sizes that fill a three-column grid without holes, for lists of 2, 3 or 5 tiles. */
export function getTileSizes(count: number): TileSize[] {
  return Array.from({ length: count }, (_, index) => {
    if (index === 0) return "feature";
    // Three tiles: two small ones stack next to the large one.
    return index === 1 && count !== 3 ? "tall" : "small";
  });
}

export interface TileMetric {
  label: string;
  value: string;
}

/** Up to three figures for the large tile. */
export function getTileMetrics(object: CatalogObject, units: UnitSystem): TileMetric[] {
  switch (object.kind) {
    case "anomaly":
      return [
        ...getAnomalyMetrics(object, units).slice(0, 2),
        ...(object.hazard ? [{ label: "Hazard", value: `Level ${object.hazard}` }] : []),
      ];
    case "planet": {
      const { diameterKm, gravityG, temperatureC } = object.metrics;
      return [
        ...(diameterKm ? [{ label: "Diameter", value: formatLength(diameterKm, units) }] : []),
        ...(gravityG ? [{ label: "Gravity", value: `${gravityG} g` }] : []),
        ...(temperatureC
          ? [{ label: "Mean", value: formatTemperature(temperatureC.mean, units) }]
          : []),
      ];
    }
    case "artifact":
      return [{ label: "NX-0001 pulse", value: object.carriesSignal ? "Active" : "Silent" }];
    default:
      return [];
  }
}
