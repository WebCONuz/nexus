import { describe, expect, it } from "vitest";
import { featuredCategories, getFeatured, getTileMetrics, getTileSizes } from "./featured";

describe("featured discoveries", () => {
  it("resolves every pick to a catalogue object of the right kind", () => {
    const counts = featuredCategories.map(({ value }) => getFeatured(value).length);
    expect(counts).toEqual([5, 5, 3, 2]);
    expect(getFeatured("planets").every(({ kind }) => kind === "planet")).toBe(true);
    expect(getFeatured("anomalies").every(({ kind }) => kind === "anomaly")).toBe(true);
    expect(getFeatured("artifacts").every(({ kind }) => kind === "artifact")).toBe(true);
  });

  it("fills the grid for every list", () => {
    expect(getTileSizes(5)).toEqual(["feature", "tall", "small", "small", "small"]);
    expect(getTileSizes(3)).toEqual(["feature", "small", "small"]);
    expect(getTileSizes(2)).toEqual(["feature", "tall"]);
  });

  it("gives every large tile at most three figures", () => {
    for (const { value } of featuredCategories) {
      const [first] = getFeatured(value);
      const metrics = first ? getTileMetrics(first, "metric") : [];
      expect(metrics.length).toBeGreaterThan(0);
      expect(metrics.length).toBeLessThanOrEqual(3);
    }
  });
});
