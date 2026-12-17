import { createFinder } from "@/entities/core";
import { planets } from "./data";

export const getPlanetById = createFinder(planets);

export const getPlanetsBySystem = (systemId: string) =>
  planets.filter((planet) => planet.systemId === systemId);
