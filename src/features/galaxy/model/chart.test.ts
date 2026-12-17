import { describe, expect, it } from "vitest";
import { galaxies, getGalaxy } from "@/entities/galaxy";
import { CHART, getChartNodes } from "./chart";
import { centreOn, homeView, panBy, toChart, ZOOM, zoomAround, zoomBy } from "./chart-view";

describe("galaxy charts", () => {
  const nodes = getChartNodes(getGalaxy("somon-yoli"));

  it("keeps every place inside the chart", () => {
    for (const { x, y } of galaxies.flatMap(getChartNodes)) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(CHART.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(CHART.height);
    }
  });

  it("has Sagittarius A* in the centre and the Sun far from it", () => {
    const find = (id: string) => nodes.find(({ place }) => place.id === id);
    expect(find("sagittarius-a")).toMatchObject({ x: 600, y: 320 });
    expect(find("quyosh-tizimi")?.y).toBeGreaterThan(450);
  });

  it("opens the places with a record and only names the others", () => {
    const known = nodes.filter(({ object }) => object).map(({ place }) => place.id);
    expect(known).toEqual([
      "sagittarius-a",
      "quyosh-tizimi",
      "proksima-sentavr",
      "orion-tumanligi",
    ]);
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
  });
});
