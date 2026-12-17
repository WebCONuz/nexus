import { createFinder } from "@/entities/core";
import { skyObjects } from "./data";

export const getSkyObjectById = createFinder(skyObjects);

export const getMoonsByPlanet = (planetId: string) =>
  skyObjects.filter((object) => object.planetId === planetId);
