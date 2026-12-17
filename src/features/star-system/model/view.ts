import {
  getSystemRadius,
  getWorldOffset,
  getWorlds,
  type StarSystem,
  type World,
} from "@/entities/star-system";
import { degrees } from "@/shared/lib/angle";

export const FIELD_OF_VIEW = 45;
const HALF_TANGENT = Math.tan(degrees(FIELD_OF_VIEW / 2));
/** Worlds are drawn larger than in the explorer, because visitors cannot zoom in here. */
export const WORLD_SCALE = 1.6;
/** Outer edge of the rings, in planet radii. */
const RING_SPAN = 2.4;

/** The text panel, and the width from which it stands beside the orbits. Same as in SystemHero. */
const PANEL_WIDTH = 420;
export const SIDE_BY_SIDE = 1024;
const CONTENT_WIDTH = 1200;
const MARGIN = 0.0833;

interface Frame {
  width: number;
  height: number;
}

export interface CameraPose {
  distance: number;
  /** Angle from straight above, in radians. */
  polar: number;
  /** Missing when the camera keeps the direction it has. */
  azimuth?: number;
}

/** Width on the left that the text panel covers, in px. */
export const getCoveredWidth = (width: number) =>
  width < SIDE_BY_SIDE ? 0 : Math.max((width - CONTENT_WIDTH) / 2, width * MARGIN) + PANEL_WIDTH;

/** As many planets as fit on a phone at a size that can still be recognised. */
export const INNER_WORLDS = 5;

/** Out to the last planet that is shown. */
export function getOverviewRadius(system: StarSystem, inner: boolean): number {
  const last = getWorlds(system)[INNER_WORLDS - 1];
  return inner && last
    ? last.orbitRadius + last.look.radius * WORLD_SCALE
    : getSystemRadius(system);
}

/** Distance at which a sphere of this radius is drawn with the given radius in px. */
const distanceFor = (radius: number, pixels: number, { height }: Frame) =>
  (radius * height) / (2 * pixels * HALF_TANGENT);

export function getCameraPose(
  system: StarSystem,
  world: World | undefined,
  frame: Frame,
  seconds: number,
  inner = false,
): CameraPose {
  const free = frame.width - getCoveredWidth(frame.width);
  if (!world) {
    const pixels = Math.min(free * 0.4, frame.height * 0.75);
    const radius = getOverviewRadius(system, inner);
    return { distance: distanceFor(radius, pixels, frame), polar: degrees(62) };
  }
  const { rings, radius } = world.look;
  const reach = radius * WORLD_SCALE * (rings ? RING_SPAN : 1);
  const pixels = rings
    ? Math.min(free * 0.42, frame.height * 0.4)
    : Math.min(free * 0.3, frame.height * 0.27);
  const [x, , z] = getWorldOffset(world, seconds);
  return {
    distance: distanceFor(reach, pixels, frame),
    // Rings are a line from the side, so the camera goes higher.
    polar: degrees(rings ? 60 : 78),
    // The star is on the left, a little behind the camera, so most of the disc is lit.
    azimuth: Math.atan2(-x, -z) + degrees(68),
  };
}
