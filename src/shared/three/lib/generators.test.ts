import { describe, expect, it } from "vitest";
import { createGalaxyData } from "./galaxy-data";
import { createStarData } from "./star-data";

describe("createStarData", () => {
  it("keeps every star inside the shell and is deterministic", () => {
    const options = { innerRadius: 50, outerRadius: 100, seed: 7 };
    const { positions, traits } = createStarData(500, options);
    expect(positions).toHaveLength(1500);
    expect(traits).toHaveLength(2000);
    for (let i = 0; i < positions.length; i += 3) {
      const distance = Math.hypot(...positions.subarray(i, i + 3));
      expect(distance).toBeGreaterThan(49.9);
      expect(distance).toBeLessThan(100.1);
    }
    expect(createStarData(500, options).positions).toEqual(positions);
  });
});

describe("createGalaxyData", () => {
  const { positions, traits } = createGalaxyData({
    count: 4000,
    radius: 10,
    arms: 4,
    twist: 5,
    spread: 0.05,
  });

  it("is a flat disc of finite points", () => {
    let extentX = 0;
    let extentY = 0;
    for (let i = 0; i < positions.length; i += 3) {
      extentX = Math.max(extentX, Math.abs(positions[i] ?? NaN));
      extentY = Math.max(extentY, Math.abs(positions[i + 1] ?? NaN));
    }
    expect(extentX).toBeGreaterThan(8);
    expect(extentY).toBeLessThan(extentX / 3);
  });

  it("normalises the distance from the core", () => {
    for (let i = 0; i < traits.length; i += 3) {
      expect(traits[i]).toBeGreaterThanOrEqual(0);
      expect(traits[i]).toBeLessThanOrEqual(1);
    }
  });
});
