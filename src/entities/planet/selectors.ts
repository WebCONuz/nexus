import { createFinder, type GalaxyId } from "@/entities/core";
import { planets } from "./data";
import type { Atmosphere } from "./model";

export const getPlanetById = createFinder(planets);

export const getPlanetsByGalaxy = (galaxyId: GalaxyId) =>
  planets.filter((planet) => planet.galaxyId === galaxyId);

export const getPlanetsBySystem = (systemId: string) =>
  planets.filter((planet) => planet.systemId === systemId);

export interface GasShare {
  name: string;
  formula: string;
  percent: number;
}

/** Shares of each gas, or undefined when a gas was detected but never quantified. */
export function getGasShares(
  { gases }: Atmosphere,
  basis: "volume" | "mass" = "volume",
): GasShare[] | undefined {
  const weighted: { name: string; formula: string; weight: number }[] = [];
  for (const { name, formula, percent, molarMass } of gases) {
    const weight = basis === "mass" ? molarMass : 1;
    if (percent === undefined || weight === undefined) return undefined;
    weighted.push({ name, formula, weight: percent * weight });
  }
  const total = weighted.reduce((sum, { weight }) => sum + weight, 0);
  return weighted.map(({ weight, ...gas }) => ({
    ...gas,
    percent: Math.round((weight / total) * 1000) / 10,
  }));
}
