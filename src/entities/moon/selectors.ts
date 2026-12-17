import { createFinder } from "@/entities/core";
import { moons } from "./data";

export const getMoonById = createFinder(moons);
export const getMoonsBySystem = (systemId: string) =>
  moons.filter((moon) => moon.systemId === systemId);
export const getMoonsByPlanet = (planetId: string) =>
  moons.filter((moon) => moon.planetId === planetId);
