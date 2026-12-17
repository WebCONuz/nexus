import { beforeEach, describe, expect, it } from "vitest";
import { catalog } from "@/entities/catalog";
import { getGalaxy } from "@/entities/galaxy";
import { getWorldOffset, getWorlds } from "@/entities/star-system";
import { getLayer, getParent, isHome, layers, resolveFocus } from "./focus";
import { getMarkers } from "./markers";
import { getReadings, getTeaser } from "./readings";
import { useRecentStore } from "./recent-store";
import { getCameraView, getScaleBar, getTarget, projectedRadius } from "./view";

const desktop = { width: 1440, height: 900 };

describe("focus", () => {
  it.each(catalog.map(({ id }) => id))('finds a place for "%s"', (id) => {
    const focus = resolveFocus(id);
    expect(focus.object.id).toBe(id);
    expect(getTarget(focus, getLayer(focus), 0).every(Number.isFinite)).toBe(true);
  });

  it("falls back to the overview", () => {
    expect(isHome(resolveFocus(null))).toBe(true);
    expect(isHome(resolveFocus("zephyrion"))).toBe(true);
  });

  it("climbs from a moon to the overview", () => {
    const path: (string | null)[] = [];
    let id: string | null = "ilos";
    while (id) {
      id = getParent(resolveFocus(id)).id;
      path.push(id);
    }
    expect(path).toEqual(["aetherion-prime", "lyra-vane", null]);
  });

  it("shows every object on the layer of its kind", () => {
    for (const layer of layers) {
      for (const { object } of getMarkers(layer)) {
        const opensOnSystems = object.id === "aetherion";
        expect(getLayer(resolveFocus(object.id))).toBe(opensOnSystems ? "systems" : layer);
      }
    }
  });
});

describe("layout", () => {
  it("draws unnamed worlds when only their number is known", () => {
    const tessaly = resolveFocus("tessaly");
    if (tessaly.level !== "system") throw new Error("Tessaly is a system");
    const worlds = getWorlds(tessaly.system);
    expect(worlds).toHaveLength(5);
    expect(worlds.every((world) => world.name === undefined)).toBe(true);
  });

  it("keeps a world at the same distance from its star", () => {
    const prime = resolveFocus("aetherion-prime");
    if (prime.level !== "world") throw new Error("Aetherion Prime is a world");
    for (const seconds of [0, 100, 5000]) {
      const [x, , z] = getWorldOffset(prime.world, seconds);
      expect(Math.hypot(x, z)).toBeCloseTo(prime.world.orbitRadius);
    }
  });
});

describe("camera", () => {
  it("frames a planet at the size of the design", () => {
    const focus = resolveFocus("aetherion-prime");
    if (focus.level !== "world") throw new Error("Aetherion Prime is a world");
    const { distance, range } = getCameraView(focus, "systems", desktop, 0);
    expect(projectedRadius(focus.world.look.radius, distance, 900)).toBeCloseTo(220, 0);
    expect(distance).toBeGreaterThan(range.distance[0]);
    expect(distance).toBeLessThan(range.distance[1]);
  });

  it("steps back for the layers that span all galaxies", () => {
    const home = resolveFocus(null);
    const near = getCameraView(home, "systems", desktop, 0).distance;
    expect(getCameraView(home, "anomalies", desktop, 0).distance).toBeGreaterThan(near);
  });

  it("rounds the scale bar down to a readable number", () => {
    expect(getScaleBar(100, 120)).toEqual({ lightYears: 10_000, width: 100 });
    expect(getScaleBar(50, 120)).toEqual({ lightYears: 5000, width: 100 });
  });
});

describe("readings", () => {
  it("leaves out what is unknown", () => {
    expect(getReadings(resolveFocus("thalassa-4").object, "metric")).toEqual([
      { label: "Temperature", value: "−48", unit: "°C mean" },
      { label: "Diameter", value: "18,420", unit: "km" },
    ]);
    expect(getReadings(resolveFocus("halcyon").object, "metric")).toEqual([]);
  });

  it("sums up a system in one line", () => {
    expect(getTeaser(resolveFocus("lyra-vane").object)).toBe("G2V star · 7 planets · 11 moons");
    expect(getTeaser(resolveFocus("saffra").object)).toBe("Star system");
  });

  it("has a legend that adds up", () => {
    const { chart, systemCount } = getGalaxy("aetherion");
    expect((chart?.explored ?? 0) + (chart?.partial ?? 0) + (chart?.uncharted ?? 0)).toBe(
      systemCount,
    );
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
