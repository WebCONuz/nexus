import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { getAsset, isAssetKey, type Artwork } from "@/shared/config/assets";
import {
  convertDistances,
  formatDistance,
  kmToLightYears,
  type DistanceUnit,
} from "@/shared/lib/units";
import type { CelestialObject, Fact, StudyStatus } from "./model";

/** Builds an id lookup for seed data. */
export function createFinder<T extends { id: string }>(items: readonly T[]) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return (id: string): T | undefined => byId.get(id);
}

const statusByLabel = new Map(
  Object.entries(messages.statuses).map(([status, label]) => [label, status as StudyStatus]),
);

/** The content writes a status in words, as the cards show it. */
export function readStatus(label: string): StudyStatus {
  const status = statusByLabel.get(label);
  if (!status) throw new Error(`Unknown status "${label}"`);
  return status;
}

/** Content lists figures as pairs of a label and a value. */
export const readFacts = (pairs: readonly (readonly [label: string, value: string])[]): Fact[] =>
  pairs.map(([label, value]) => ({ label, value }));

const internationalNames = new Map(content.nameMap.map((entry) => [entry.id, entry]));

/** Other names of an object: "Andromeda galaktikasi", "Andromeda Galaxy", "M31". */
export function readAliases(id: string): string[] {
  const entry = internationalNames.get(id);
  return entry ? [entry.uz, ...entry.international.split(", ")] : [];
}

/** The picture of an object. */
export function getArtwork({ image }: Pick<CelestialObject, "image">): Artwork {
  if (!isAssetKey(image)) throw new Error(`No image "${image}" in the asset manifest`);
  return getAsset(image);
}

/** Where an object is, with its distance in the chosen unit. */
export function formatLocation(
  { location, sunDistanceKm }: Pick<CelestialObject, "location" | "sunDistanceKm">,
  unit: DistanceUnit,
): string {
  return sunDistanceKm && unit === "au"
    ? messages.objects.fromSun(formatDistance(kmToLightYears(sunDistanceKm), unit))
    : convertDistances(location, unit);
}
