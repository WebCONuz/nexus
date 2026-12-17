import { createFinder } from "@/entities/core";
import { starSystems } from "./data";

export const getStarSystemById = createFinder(starSystems);

/** Systems with charted planets have a page of their own. */
export const chartedSystems = starSystems.filter(({ orbits }) => orbits.length > 0);
