"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { LANDING_PLANET, type PlanetLayer } from "../model/looks";
import { createTurn, type Turn } from "../model/turn";

interface PlanetLayersValue {
  planetId: string;
  layer: PlanetLayer;
  setLayer: (layer: PlanetLayer) => void;
  /** Written by the pointer and read by the render loop. Missing where the planet cannot be turned. */
  turn?: Turn;
}

/** Outside a provider this is the planet of the landing page, untouched. */
const PlanetLayersContext = createContext<PlanetLayersValue>({
  planetId: LANDING_PLANET,
  layer: "surface",
  setLayer: () => undefined,
});

export const usePlanetLayers = () => use(PlanetLayersContext);

/** Connects the planet behind the hero with the controls in front of it. */
export function PlanetLayers({ planetId, children }: { planetId: string; children: ReactNode }) {
  const [layer, setLayer] = useState<PlanetLayer>("surface");
  const [turn] = useState(createTurn);
  const value = useMemo(() => ({ planetId, layer, setLayer, turn }), [planetId, layer, turn]);
  return <PlanetLayersContext value={value}>{children}</PlanetLayersContext>;
}
