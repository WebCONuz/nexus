"use client";

import dynamic from "next/dynamic";
import { PlanetStill } from "./planet-still";

/** Live 3D Aetherion Prime in a square box. three.js loads after the still has painted. */
export const AetherionPrimeVisual = dynamic(() => import("../scene/planet-scene"), {
  ssr: false,
  loading: () => <PlanetStill />,
});
