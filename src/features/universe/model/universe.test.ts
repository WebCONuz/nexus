import { beforeEach, describe, expect, it } from "vitest";
import { catalog } from "@/entities/catalog";
import { getWorldOffset } from "@/entities/star-system";
import { getLayer, getParent, isHome, layers, resolveFocus } from "./focus";
import { getMarkers } from "./markers";
import { getReadings, getTeaser } from "./readings";
import { useRecentStore } from "./recent-store";
import { getCameraView, getTarget, projectedRadius } from "./view";

const desktop = { width: 1440, height: 900 };

describe("focus", () => {
  it.each(catalog.map(({ id }) => id))('finds a place for "%s"', (id) => {
    const focus = resolveFocus(id);
    expect(focus.object.id).toBe(id);
    expect(getTarget(focus, getLayer(focus), 0).every(Number.isFinite)).toBe(true);
  });

  it("falls back to the overview", () => {
    expect(isHome(resolveFocus(null))).toBe(true);
    expect(isHome(resolveFocus("zefirion"))).toBe(true);
  });

  it("climbs from a moon to the overview", () => {
    const path: (string | null)[] = [];
    let id: string | null = "oy";
    while (id) {
      id = getParent(resolveFocus(id)).id;
      path.push(id);
    }
    expect(path).toEqual(["yer", "quyosh-tizimi", null]);
  });

  it("shows every object on the layer of its kind", () => {
    for (const layer of layers) {
      for (const { id } of getMarkers(layer).filter(({ known }) => known)) {
        // The map of places is the Milky Way, and it names two star systems too.
        const expected =
          id === "somon-yoli"
            ? "places"
            : id === "quyosh-tizimi" || id === "proksima-sentavr"
              ? "systems"
              : layer;
        expect(getLayer(resolveFocus(id))).toBe(expected);
      }
    }
  });
});

describe("layout", () => {
  it("keeps a world at the same distance from its star", () => {
    const earth = resolveFocus("yer");
    if (earth.level !== "world") throw new Error("Earth is a world");
    for (const seconds of [0, 100, 5000]) {
      const [x, , z] = getWorldOffset(earth.world, seconds);
      expect(Math.hypot(x, z)).toBeCloseTo(earth.world.orbitRadius);
    }
  });
});

describe("camera", () => {
  it("frames a planet at the size of the design", () => {
    const focus = resolveFocus("yer");
    if (focus.level !== "world") throw new Error("Earth is a world");
    const { distance, range } = getCameraView(focus, "systems", desktop, 0);
    expect(projectedRadius(focus.world.look.radius, distance, 900)).toBeCloseTo(220.5);
    expect(distance).toBeGreaterThan(range.distance[0]);
    expect(distance).toBeLessThan(range.distance[1]);
  });

  it("steps back to show all galaxies", () => {
    const home = resolveFocus(null);
    const near = getCameraView(home, "systems", desktop, 0).distance;
    expect(getCameraView(home, "galaxies", desktop, 0).distance).toBeGreaterThan(near);
  });
});

describe("readings", () => {
  it("shows four figures of a planet", () => {
    expect(getReadings(resolveFocus("yer").object, "ly").map(({ value }) => value)).toEqual([
      "15",
      "12\u00a0756",
      "9,8",
      "24",
    ]);
  });

  it("writes distances in the chosen unit", () => {
    const values = getReadings(resolveFocus("sagittarius-a").object, "pc").map((r) => r.value);
    expect(values.join()).toContain("pk");
    expect(values.join()).not.toContain("y.y.");
  });

  it("sums up a system in one line", () => {
    expect(getTeaser(resolveFocus("quyosh-tizimi").object)).toBe("G2V · 8 ta sayyora");
  });
});

describe("recent objects", () => {
  beforeEach(() => useRecentStore.setState({ ids: [] }));

  it("lists the latest first, once, and forgets the oldest", () => {
    const { visit } = useRecentStore.getState();
    ["a", "b", "a"].forEach(visit);
    expect(useRecentStore.getState().ids).toEqual(["a", "b"]);
    Array.from({ length: 10 }, (_, index) => `x-${index}`).forEach(visit);
    expect(useRecentStore.getState().ids).toHaveLength(8);
    expect(useRecentStore.getState().ids[0]).toBe("x-9");
  });
});
