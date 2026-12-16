import { describe, expect, it } from "vitest";
import { plotPoints, ringArcs, smoothPath, ticks, toPercent, treemapTiles } from "./geometry";

describe("scales", () => {
  it("places values and ticks in the domain", () => {
    expect(toPercent(-20, { min: -80, max: 40 })).toBe(50);
    expect(ticks({ min: -80, max: 40 }, 40)).toEqual([-80, -40, 0, 40]);
    expect(ticks({ min: 0, max: 5 }, 2)).toEqual([0, 2, 4]);
  });

  it("spreads samples over the full width, with larger values higher up", () => {
    expect(plotPoints([0, 5, 10], { min: 0, max: 10 })).toEqual([
      { x: 0, y: 100 },
      { x: 50, y: 50 },
      { x: 100, y: 0 },
    ]);
  });
});

describe("smoothPath", () => {
  it("passes through every point without overshooting", () => {
    const points = plotPoints([0, 10, 10, 2, 8], { min: 0, max: 10 });
    const numbers = [...smoothPath(points).matchAll(/-?\d+(\.\d+)?/g)].map(([n]) => Number(n));
    const ys = numbers.filter((_, index) => index % 2 === 1);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
    for (const { y } of points) expect(ys).toContain(y);
  });

  it("is empty without points", () => {
    expect(smoothPath([])).toBe("");
  });
});

describe("ringArcs", () => {
  it("fills the ring and leaves a gap after each arc", () => {
    expect(ringArcs([3, 1], 1)).toEqual([
      { start: 0, length: 74 },
      { start: 75, length: 24 },
    ]);
  });

  it("never draws a negative arc", () => {
    expect(ringArcs([1000, 1], 1)[1]?.length).toBe(0);
  });
});

describe("treemapTiles", () => {
  const values = [71, 13, 9, 7];

  it("gives each value its share of the area", () => {
    const areas = treemapTiles(values, 2.6).map(({ width, height }) => (width * height) / 100);
    areas.forEach((area, index) => expect(area).toBeCloseTo(values[index] ?? 0));
  });

  it("stays inside the box", () => {
    for (const { x, y, width, height } of treemapTiles(values, 2.6)) {
      expect(x + width).toBeLessThanOrEqual(100.0001);
      expect(y + height).toBeLessThanOrEqual(100.0001);
    }
  });
});
