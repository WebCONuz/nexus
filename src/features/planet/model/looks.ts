import { getPlanetLook } from "@/entities/planet";

export const planetLayers = ["surface", "clouds", "night"] as const;
export type PlanetLayer = (typeof planetLayers)[number];

/** Only the layers that somebody has mapped. */
export function getPlanetLayers(planetId: string): PlanetLayer[] {
  const { textures } = getPlanetLook(planetId);
  return planetLayers.filter((layer) => layer === "surface" || textures[layer]);
}

/** The exoplanet of the landing page, which has an artist's impression instead of a still. */
export const LANDING_PLANET = "hd-85512-b";

/** A frame of the 3D scene, captured by `npm run assets:stills`. */
export const getPlanetStill = (planetId: string, layer: PlanetLayer) =>
  planetId === LANDING_PLANET ? undefined : `/assets/stills/${planetId}-${layer}.webp`;
