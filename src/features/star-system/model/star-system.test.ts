import { describe, expect, it } from "vitest";
import {
  getStarSystemById,
  getSystemRadius,
  getWorldOffset,
  getWorlds,
  starSystems,
} from "@/entities/star-system";
import { createOrbitClock, getPace } from "./orbit-clock";
import {
  FIELD_OF_VIEW,
  getCameraPose,
  getCoveredWidth,
  getOverviewRadius,
  INNER_WORLDS,
  WORLD_SCALE,
} from "./view";

const solarSystem = getStarSystemById("quyosh-tizimi")!;
const frames = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 390, height: 360 },
];

/** Screen radius, in px, of a sphere at a distance. */
const onScreen = (radius: number, distance: number, height: number) =>
  (radius * height) / (2 * distance * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));

describe("camera", () => {
  it.each(frames)("fits every system beside the panel at $width px", (frame) => {
    const free = frame.width - getCoveredWidth(frame.width);
    for (const system of starSystems) {
      const { distance } = getCameraPose(system, undefined, frame, 0);
      const radius = onScreen(getSystemRadius(system), distance, frame.height);
      expect(radius * 2).toBeLessThan(free);
    }
  });

  it.each(frames)("fits every planet of the Solar System at $width px", (frame) => {
    const free = frame.width - getCoveredWidth(frame.width);
    for (const world of getWorlds(solarSystem)) {
      const { distance } = getCameraPose(solarSystem, world, frame, 0);
      const radius = world.look.radius * WORLD_SCALE * (world.look.rings ? 2.4 : 1);
      const size = onScreen(radius, distance, frame.height) * 2;
      expect(size).toBeLessThan(free);
      expect(size).toBeLessThan(frame.height);
    }
  });

  it("starts with the inner planets where space is short", () => {
    const radius = getOverviewRadius(solarSystem, true);
    const visible = getWorlds(solarSystem).filter(({ orbitRadius }) => orbitRadius < radius);
    expect(visible).toHaveLength(INNER_WORLDS);
    expect(getOverviewRadius(solarSystem, false)).toBe(getSystemRadius(solarSystem));
  });

  it("leaves the whole width to the orbits on narrow screens", () => {
    expect(getCoveredWidth(1023)).toBe(0);
    expect(getCoveredWidth(1440)).toBe(540);
  });
});

describe("orbit clock", () => {
  it("moves the worlds, slower while one is inspected", () => {
    const clock = createOrbitClock();
    clock.advance(0.1, getPace(true, false));
    const overview = clock.now();
    clock.advance(0.1, getPace(true, true));
    expect(clock.now() - overview).toBeGreaterThan(0);
    expect(clock.now() - overview).toBeLessThan(overview);
  });

  it("stands still without animation and does not jump after a pause", () => {
    const clock = createOrbitClock();
    clock.advance(0.1, getPace(false, false));
    expect(clock.now()).toBe(0);
    clock.advance(600, 1);
    expect(clock.now()).toBeLessThan(1);
    const world = getWorlds(solarSystem)[0]!;
    const [x, , z] = getWorldOffset(world, clock.now());
    expect(Math.hypot(x, z)).toBeCloseTo(world.orbitRadius);
  });
});
