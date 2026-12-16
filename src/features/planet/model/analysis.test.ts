import { describe, expect, it } from "vitest";
import { shiftCycle } from "@/entities/core";
import { getGasShares, getPlanetById } from "@/entities/planet";
import { toEnergyBars, toLatitudeSamples } from "./analysis";

const planet = getPlanetById("aetherion-prime");
if (!planet?.analysis || !planet.atmosphere) throw new Error("seed data has no analysis");
const { analysis, atmosphere, metrics } = planet;

describe("shiftCycle", () => {
  it("carries over into the next and previous cycle", () => {
    expect(shiftCycle("2296.11", -3)).toBe("2296.08");
    expect(shiftCycle("2296.01", -1)).toBe("2295.24");
    expect(shiftCycle("2295.24", 1)).toBe("2296.01");
  });
});

describe("temperature", () => {
  const { surface } = analysis.temperature;

  it("labels latitudes from pole to pole", () => {
    const labels = toLatitudeSamples(surface).map(({ label }) => label);
    expect([labels[0], labels[9], labels[18]]).toEqual(["90° S", "Equator", "90° N"]);
  });

  it("agrees with the measured metrics", () => {
    expect(surface[0]).toBe(metrics.temperatureC?.poles);
    expect(Math.round(surface[9] ?? 0)).toBe(metrics.temperatureC?.equator);
    // Bands near the poles cover less ground, so they count for less.
    const weights = surface.map((_, index) => Math.cos(((index * 10 - 90) * Math.PI) / 180));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const mean = surface.reduce((sum, t, index) => sum + t * (weights[index] ?? 0), 0) / total;
    expect(Math.round(mean)).toBe(metrics.temperatureC?.mean);
  });
});

describe("atmosphere", () => {
  it("converts shares by volume into shares by mass", () => {
    const percents = (basis: "volume" | "mass") =>
      getGasShares(atmosphere, basis)?.map(({ percent }) => percent);
    expect(percents("volume")).toEqual([58, 24, 11, 7]);
    expect(percents("mass")).toEqual([56.6, 26.8, 6.9, 9.7]);
  });

  it("has no shares when a gas was not quantified", () => {
    const thalassa = getPlanetById("thalassa-4")?.atmosphere;
    expect(thalassa && getGasShares(thalassa)).toBeUndefined();
  });
});

describe("energy", () => {
  it("ends at the last cycle and marks the surge", () => {
    const bars = toEnergyBars(analysis.energy, { count: 24 });
    expect(bars).toHaveLength(24);
    expect(bars.at(-1)?.label).toBe("Cycle 2296.11");
    expect(bars.filter(({ event }) => event)).toEqual([
      { label: "Cycle 2296.08", value: 3.4, event: "Beacon surge" },
    ]);
  });

  it("groups a long range by its peaks", () => {
    const bars = toEnergyBars(analysis.energy, { count: 96, group: 4 });
    expect(bars).toHaveLength(24);
    expect(bars.at(-1)).toEqual({
      label: "2296.08 – 2296.11",
      value: 3.4,
      event: "Beacon surge",
    });
  });
});
