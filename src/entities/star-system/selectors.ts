import { createFinder, type GalaxyId } from "@/entities/core";
import { starSystems } from "./data";

export const getStarSystemById = createFinder(starSystems);

export const getStarSystemsByGalaxy = (galaxyId: GalaxyId) =>
  starSystems.filter((system) => system.galaxyId === galaxyId);
