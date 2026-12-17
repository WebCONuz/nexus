import { describe, expect, it } from "vitest";
import { content } from "@/shared/content";
import { featuredCategories, getFeatured, getTileMetrics, getTileSizes } from "./featured";

describe("featured discoveries", () => {
  it("shows the objects of the design first", () => {
    expect(getFeatured("all").map(({ name }) => name)).toEqual(content.landing.featured.items);
  });

  it("resolves every pick to a catalogue object of the right kind", () => {
    const counts = featuredCategories.map(({ value }) => getFeatured(value).length);
    expect(counts).toEqual([5, 5, 2, 2]);
    expect(getFeatured("planets").every(({ kind }) => /planet/.test(kind))).toBe(true);
    expect(getFeatured("spacecraft").every(({ kind }) => kind === "artifact")).toBe(true);
  });

  it("fills the grid for every list", () => {
    expect(getTileSizes(5)).toEqual(["feature", "tall", "small", "small", "small"]);
    expect(getTileSizes(3)).toEqual(["feature", "small", "small"]);
    expect(getTileSizes(2)).toEqual(["feature", "tall"]);
  });

  it("gives every large tile at most three figures", () => {
    for (const { value } of featuredCategories) {
      const [first] = getFeatured(value);
      const metrics = first ? getTileMetrics(first) : [];
      expect(metrics.length).toBeGreaterThan(0);
      expect(metrics.length).toBeLessThanOrEqual(3);
    }
  });
});
