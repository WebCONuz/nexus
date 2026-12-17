import {
  getMoonOffset,
  getSystemRadius,
  getWorldOffset,
  MOON_RADIUS,
} from "@/entities/star-system";
import { degrees } from "@/shared/lib/angle";
import type { Focus, Layer } from "./focus";
import { getSystemPosition, regions, type Point } from "./layout";

export const FIELD_OF_VIEW = 50;
const HALF_TANGENT = Math.tan(degrees(FIELD_OF_VIEW / 2));

/** Slightly behind Aetherion, which puts all four galaxies in the frame. */
const WIDE = { target: [0.5, 0, -9] as Point, radius: 26 };
const SITE_RADIUS = 1.6;
/** The object panel with its margins, in px. Phones have a sheet instead. */
const PANEL_WIDTH = 396;

export interface CameraView {
  distance: number;
  /** Angle from straight above, in radians. */
  polar: number;
  /** Missing when the camera keeps the direction it has. */
  azimuth?: number;
  range: { distance: [min: number, max: number]; polar: [min: number, max: number] };
}

interface Frame {
  width: number;
  height: number;
}

/** Distance at which a sphere of this radius is drawn with the given radius in px. */
const distanceFor = (radius: number, pixels: number, { height }: Frame) =>
  (radius * height) / (2 * pixels * HALF_TANGENT);

/** Screen radius, in px, of a sphere at a distance. */
export const projectedRadius = (radius: number, distance: number, height: number) =>
  (radius * height) / (2 * distance * HALF_TANGENT);

const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** The other layers span all galaxies, so the camera steps back. */
const isWide = (focus: Focus, layer: Layer) =>
  focus.level === "region" && focus.object.id === "aetherion" && layer !== "systems";

/** The point the camera looks at. Worlds move, so it depends on the time. */
export function getTarget(focus: Focus, layer: Layer, seconds: number): Point {
  switch (focus.level) {
    case "region":
      return isWide(focus, layer) ? WIDE.target : regions[focus.object.galaxyId].position;
    case "system":
      return getSystemPosition(focus.system.id);
    case "world": {
      const star = getSystemPosition(focus.system.id);
      const planet = add(star, getWorldOffset(focus.world, seconds));
      return focus.object.kind === "moon" ? add(planet, getMoonOffset(seconds)) : planet;
    }
    case "site":
      return focus.position;
  }
}

export const getFocusRadius = (focus: Extract<Focus, { level: "world" }>) =>
  focus.object.kind === "moon" ? MOON_RADIUS : focus.world.look.radius;

export function getCameraView(
  focus: Focus,
  layer: Layer,
  frame: Frame,
  seconds: number,
): CameraView {
  const { width, height } = frame;
  switch (focus.level) {
    case "region": {
      const radius = isWide(focus, layer) ? WIDE.radius : regions[focus.object.galaxyId].radius;
      const pixels = Math.max(width * 0.41, height * 0.31);
      return {
        distance: distanceFor(radius, pixels, frame),
        polar: degrees(63),
        azimuth: 0,
        range: { distance: [4, 70], polar: [degrees(20), degrees(82)] },
      };
    }
    case "system": {
      const pixels = Math.min(
        Math.max(width * 0.38, Math.min(width * 0.38, height * 0.24)),
        height * 0.6,
      );
      return {
        distance: distanceFor(getSystemRadius(focus.system), pixels, frame),
        polar: degrees(66),
        range: { distance: [0.6, 12], polar: [degrees(8), degrees(88)] },
      };
    }
    case "world": {
      const radius = getFocusRadius(focus);
      const free = width < 768 ? width : width - PANEL_WIDTH;
      const pixels = Math.min(height * 0.245, free * 0.35) * (focus.world.look.rings ? 0.6 : 1);
      const [x, , z] = getWorldOffset(focus.world, seconds);
      return {
        distance: distanceFor(radius, pixels, frame),
        // Rings are a line from the side, so the camera goes higher.
        polar: degrees(focus.world.look.rings ? 56 : 78),
        // The star is on the left, a little behind the camera, so most of the disc is lit.
        azimuth: Math.atan2(-x, -z) + degrees(68),
        range: { distance: [radius * 1.8, radius * 24], polar: [degrees(10), degrees(125)] },
      };
    }
    case "site":
      return {
        distance: distanceFor(SITE_RADIUS, Math.min(height * 0.3, width * 0.4), frame),
        polar: degrees(70),
        range: { distance: [2, 20], polar: [degrees(20), degrees(85)] },
      };
  }
}

/** Space the open panel takes, as a shift of the picture in px. */
export function getPanelShift(open: boolean, { width, height }: Frame): { x: number; y: number } {
  if (!open) return { x: 0, y: width < 768 ? height * 0.04 : 0 };
  if (width < 768) return { x: 0, y: height * 0.2 };
  return { x: Math.min(190, Math.max(20, (1440 - width) * 0.35)), y: 0 };
}

const STEPS = [1, 2, 5];

/** A round number of light-years that fits in `maxWidth` px, like the bar on a paper map. */
export function getScaleBar(lightYearsPerPixel: number, maxWidth: number) {
  const limit = lightYearsPerPixel * maxWidth;
  const magnitude = 10 ** Math.floor(Math.log10(limit));
  const step = STEPS.findLast((candidate) => candidate * magnitude <= limit) ?? 1;
  const lightYears = step * magnitude;
  return { lightYears, width: lightYears / lightYearsPerPixel };
}
