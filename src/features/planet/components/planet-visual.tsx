"use client";

import dynamic from "next/dynamic";
import { PlanetStill } from "./planet-still";

/**
 * A live planet in a square box: the one from PlanetLayers, or Aetherion Prime without it.
 * three.js loads after the still has painted.
 */
export const PlanetVisual = dynamic(() => import("../scene/planet-scene"), {
  ssr: false,
  loading: () => <PlanetStill />,
});
