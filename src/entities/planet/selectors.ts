import { createFinder, type GalaxyId } from "@/entities/core";
import { planets } from "./data";

export const getPlanetById = createFinder(planets);

export const getPlanetsByGalaxy = (galaxyId: GalaxyId) =>
  planets.filter((planet) => planet.galaxyId === galaxyId);

export const getPlanetsBySystem = (systemId: string) =>
  planets.filter((planet) => planet.systemId === systemId);
