import { getObjectById, type CatalogObject } from "@/entities/catalog";
import type { Fact } from "@/entities/core";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { formatNumber } from "@/shared/lib/format";
import { formatLength, formatTemperature } from "@/shared/lib/units";

const [all, planets, blackHoles, spacecraft] = content.landing.featured.tabs;

export const featuredCategories = [
  { value: "all", label: all },
  { value: "planets", label: planets },
  { value: "black-holes", label: blackHoles },
  { value: "spacecraft", label: spacecraft },
] as const;
export type FeaturedCategory = (typeof featuredCategories)[number]["value"];

/** The first object of a list gets the large tile. "all" follows the design. */
const picks: Record<FeaturedCategory, readonly string[]> = {
  all: ["sagittarius-a", "wasp-19b", "venera", "neptun", "oumuamua"],
  planets: ["yer", "wasp-19b", "venera", "neptun", "saturn"],
  "black-holes": ["sagittarius-a", "messier-87"],
  spacecraft: ["voyager-1", "jeyms-uebb"],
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

const MAX_METRICS = 3;

/** Up to three figures for the large tile. */
export function getTileMetrics(object: CatalogObject): Fact[] {
  if ("metrics" in object) return object.metrics.slice(0, MAX_METRICS);
  if (object.kind !== "planet") return [];
  const { metrics: labels } = messages.planet;
  return [
    { label: labels.diameter, value: formatLength(object.diameterKm) },
    { label: labels.gravity, value: `${formatNumber(object.gravityMs2)} ${labels.gravityUnit}` },
    { label: labels.temperature, value: formatTemperature(object.meanTempC) },
  ];
}
