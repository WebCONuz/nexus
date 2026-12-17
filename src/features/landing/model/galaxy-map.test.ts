import { describe, expect, it } from "vitest";
import { nearestAngle } from "@/shared/lib/angle";
import { cameraDistance, overview, ZOOM_RANGE, zoomBy } from "./galaxy-map";

describe("galaxy map camera", () => {
  it("keeps zoom in range and the focus in place", () => {
    const close = Array.from({ length: 9 }).reduce<typeof overview>((view) => zoomBy(view, 1), {
      focus: "messier-87",
      zoom: 0,
    });
    expect(close).toEqual({ focus: "messier-87", zoom: ZOOM_RANGE.max });
    expect(zoomBy({ focus: null, zoom: ZOOM_RANGE.min }, -1).zoom).toBe(ZOOM_RANGE.min);
  });

  it("drops a pending angle reset when zooming", () => {
    expect(zoomBy({ ...overview, resetAngle: true }, 1).resetAngle).toBeUndefined();
  });

  it("moves closer to a focused galaxy and back on narrow screens", () => {
    const wide = cameraDistance(overview, 2);
    expect(cameraDistance({ focus: "andromeda", zoom: 0 }, 2)).toBeLessThan(wide);
    expect(cameraDistance(overview, 1)).toBeCloseTo(wide * 2);
    expect(cameraDistance(overview, 3)).toBe(wide);
  });

  it("turns the short way round", () => {
    expect(nearestAngle(3, -3)).toBeCloseTo(-3 + Math.PI * 2);
    expect(nearestAngle(Math.PI * 4 + 0.1, 0)).toBeCloseTo(Math.PI * 4);
  });
});
