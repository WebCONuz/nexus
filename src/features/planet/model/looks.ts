export const planetLayers = ["surface", "clouds", "thermal"] as const;
export type PlanetLayer = (typeof planetLayers)[number];

/**
 * A frame of the 3D scene, captured by `npm run assets:stills`. Undefined for the surface of
 * Aetherion Prime, which shows its source photograph instead.
 */
export const getPlanetStill = (planetId: string, layer: PlanetLayer) =>
  planetId === "aetherion-prime" && layer === "surface"
    ? undefined
    : `/assets/stills/${planetId}-${layer}.webp`;
