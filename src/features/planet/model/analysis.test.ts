import { describe, expect, it } from "vitest";
import { getPlanetById } from "@/entities/planet";
import { toCarbonBars, toLatitudeSamples } from "./analysis";

const earth = getPlanetById("yer");
if (!earth?.detail) throw new Error("the record of Earth has no details");
const { temperature, carbonDioxide } = earth.detail;

describe("temperature by latitude", () => {
  const samples = toLatitudeSamples(temperature.equatorC);

  it("runs from pole to pole with the equator in the middle", () => {
    expect(samples).toHaveLength(19);
    expect(samples[0]?.label).toBe("90° janubiy kenglik");
    expect(samples[9]).toEqual({ label: "Ekvator", value: temperature.equatorC });
    expect(samples.at(-1)?.label).toBe("90° shimoliy kenglik");
  });

  it("keeps the mean of the fact sheet", () => {
    // Bands near the poles cover less ground, so they count for less.
    const weights = samples.map((_, index) => Math.cos(((index * 10 - 90) * Math.PI) / 180));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const sum = samples.reduce((all, { value }, index) => all + value * (weights[index] ?? 0), 0);
    expect(Math.round(sum / total)).toBe(earth.meanTempC);
  });
});

it("marks only the latest year of the CO₂ series", () => {
  const bars = toCarbonBars(carbonDioxide);
  expect(bars.filter(({ accent }) => accent)).toEqual([
    { label: "2024", value: 424.61, accent: true },
  ]);
});
