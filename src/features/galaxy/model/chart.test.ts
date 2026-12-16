import { describe, expect, it } from "vitest";
import { galaxies } from "@/entities/galaxy";
import { getStarSystemsByGalaxy } from "@/entities/star-system";
import { CHART, describePlace, getChartNodes, getChartRoutes } from "./chart";
import { centreOn, homeView, panBy, toChart, ZOOM, zoomAround, zoomBy } from "./chart-view";

describe("galaxy charts", () => {
  it.each(galaxies.map(({ galaxyId }) => galaxyId))("%s shows only its own objects", (id) => {
    const nodes = getChartNodes(id);
    expect(nodes.length).toBeGreaterThan(0);
    expect(nodes.every(({ object }) => object.galaxyId === id)).toBe(true);
    expect(() => getChartRoutes(id)).not.toThrow();
  });

  it("places every charted system", () => {
    const placed = getChartNodes("aetherion").map(({ object }) => object.id);
    expect(placed.sort()).toEqual(
      getStarSystemsByGalaxy("aetherion")
        .map(({ id }) => id)
        .sort(),
    );
  });

  it("reads the recorded coordinates at the place of an object", () => {
    for (const { galaxyId } of galaxies) {
      for (const { object, x, y } of getChartNodes(galaxyId)) {
        const { sector, ra, dec } = object.coordinates ?? {};
        if (!sector || !ra || sector === "??") continue;
        const place = describePlace(galaxyId, { x, y });
        expect(place).toContain(sector);
        expect(place).toContain(ra.split(" ").slice(0, 2).join(" "));
        if (dec) expect(place).toContain(dec.split("′")[0]);
      }
    }
    expect(describePlace("aetherion", { x: 870, y: 300 })).toBe("AE-13 · 22h 41m · +29° 08′");
    expect(describePlace("unknown", { x: 0, y: 0 })).toBe("?? · Unresolved");
  });
});

describe("chart view", () => {
  const window = { width: 1200, height: 640 };

  it("follows the pointer while panning and never loses the chart", () => {
    const view = { ...homeView, zoom: 2 };
    expect(panBy(view, 100, -50, window)).toEqual({ x: 550, y: 345, zoom: 2 });
    const far = panBy(view, 99_999, 99_999, window);
    expect(far.x).toBeGreaterThan(0);
    expect(far.y).toBeGreaterThan(0);
  });

  it("keeps the point under the pointer in place while zooming", () => {
    const pixel = { x: 700, y: 250 };
    const before = toChart(homeView, pixel, window);
    const after = toChart(zoomAround(homeView, 2, pixel, window), pixel, window);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it("covers a narrow window and stays in the zoom range", () => {
    const phone = { width: 342, height: 360 };
    const corner = toChart(homeView, { x: 0, y: 0 }, phone);
    expect(corner.y).toBeCloseTo(0);
    expect(corner.x).toBeGreaterThan(0);
    expect(zoomBy(homeView, 0.1).zoom).toBe(ZOOM.min);
    expect(zoomBy(homeView, 100).zoom).toBe(ZOOM.max);
    expect(centreOn(homeView, { x: 450, y: 140 })).toEqual({ x: 450, y: 140, zoom: 1 });
    expect(CHART.width).toBe(1200);
  });
});
