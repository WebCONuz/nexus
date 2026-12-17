import { graphEdges, graphNodes } from "./graph";

/** A force-directed layout: connections pull, everything else pushes apart. */

export interface Box {
  width: number;
  height: number;
}

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Follows the pointer and ignores all forces. */
  held: boolean;
}

/** In the units of the box, which are pixels at the size of the design. */
export const boxes = {
  wide: { width: 1000, height: 620 },
  tall: { width: 400, height: 460 },
} as const satisfies Record<string, Box>;
export type BoxName = keyof typeof boxes;

/** Room for the labels at the edges. */
const MARGIN = { x: 0.08, top: 0.06, bottom: 0.1 };
const FRICTION = 0.6;
/** Chosen together with the first angle, so that few labels and lines of the settled graph meet. */
const FORCES = { push: 0.014, pull: 0.06, length: 0.9, gravity: 0.045 };
const FIRST_ANGLE = 6;

/** Moves every body by one step. `heat` from 1 to 0 cools the movement down. */
export function stepBodies(bodies: Body[], box: Box, heat: number): void {
  const { width, height } = box;
  // Distance at which the nodes fill the box evenly.
  const spacing = Math.sqrt((width * height) / bodies.length);
  // A wide box needs less push up and down than sideways.
  const ratio = width / height;

  for (const [index, a] of bodies.entries()) {
    for (const b of bodies.slice(index + 1)) {
      const dx = b.x - a.x || 0.1;
      const dy = b.y - a.y || 0.1;
      const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
      const push = (heat * FORCES.push * spacing * spacing) / (distance * distance);
      a.vx -= dx * push;
      a.vy -= dy * push;
      b.vx += dx * push;
      b.vy += dy * push;
    }
    a.vx += (width / 2 - a.x) * FORCES.gravity * heat;
    a.vy += (height / 2 - a.y) * FORCES.gravity * ratio * heat;
  }
  for (const [from, to] of graphEdges) {
    const a = bodies[from];
    const b = bodies[to];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
    const pull = (heat * FORCES.pull * (distance - spacing * FORCES.length)) / distance;
    a.vx += dx * pull;
    a.vy += dy * pull;
    b.vx -= dx * pull;
    b.vy -= dy * pull;
  }
  for (const body of bodies) {
    body.vx *= FRICTION;
    body.vy *= FRICTION;
    if (!body.held) Object.assign(body, keepInside(body.x + body.vx, body.y + body.vy, box));
  }
}

export const keepInside = (x: number, y: number, { width, height }: Box) => ({
  x: Math.min(width * (1 - MARGIN.x), Math.max(width * MARGIN.x, x)),
  y: Math.min(height * (1 - MARGIN.bottom), Math.max(height * MARGIN.top, y)),
});

/** Bodies at rest. The same on the server and in every browser. */
function settle(box: Box): readonly Body[] {
  const bodies = graphNodes.map((_, index): Body => {
    // A sunflower spiral. Rounded, because browsers disagree on the last digits of a cosine.
    const reach = Math.sqrt((index + 0.5) / graphNodes.length) * 0.45;
    const angle = index * 2.4 + FIRST_ANGLE;
    return {
      x: Math.round((0.5 + Math.cos(angle) * reach) * box.width),
      y: Math.round((0.5 + Math.sin(angle) * reach) * box.height),
      vx: 0,
      vy: 0,
      held: false,
    };
  });
  const steps = 400;
  for (let step = 0; step < steps; step++) stepBodies(bodies, box, 1 - step / steps);
  return bodies.map(({ x, y }) => ({
    x: Math.round(x),
    y: Math.round(y),
    vx: 0,
    vy: 0,
    held: false,
  }));
}

export const settled: Readonly<Record<BoxName, readonly Body[]>> = {
  wide: settle(boxes.wide),
  tall: settle(boxes.tall),
};
