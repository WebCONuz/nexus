import { createFinder, type GalaxyId } from "@/entities/core";
import { galaxies } from "./data";
import type { Galaxy } from "./model";

export const getGalaxyById = createFinder(galaxies);

/** For ids already narrowed to GalaxyId, where a missing record is a bug in the seed data. */
export function getGalaxy(id: GalaxyId): Galaxy {
  const galaxy = getGalaxyById(id);
  if (!galaxy) throw new Error(`Missing seed data for galaxy "${id}"`);
  return galaxy;
}
