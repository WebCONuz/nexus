import { createRandom } from "@/shared/lib/random";

interface Streak {
  angle: number;
  /** Distance from the axis of travel. */
  offset: number;
  /** 1 is far away, 0 is at the viewer. */
  depth: number;
  colour: number;
}

const COUNT = 620;
const NEAR = 0.02;

/** Stars in a tunnel, flying past the viewer. */
export class WarpField {
  private readonly random = createRandom(1420);
  private readonly streaks: Streak[] = Array.from({ length: COUNT }, () => ({
    angle: this.random() * Math.PI * 2,
    offset: 0.05 + this.random() * 0.95,
    depth: NEAR + this.random() * (1 - NEAR),
    colour: Math.floor(this.random() * 3),
  }));

  constructor(private readonly colours: readonly [string, string, string]) {}

  /** `speed` is 0–1. Trails grow with it, from points to lines across the screen. */
  draw(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    speed: number,
    seconds: number,
  ): void {
    context.clearRect(0, 0, width, height);
    context.lineCap = "round";
    const scale = Math.max(width, height) * 0.12;
    const centreX = width / 2;
    const centreY = height / 2;

    for (const streak of this.streaks) {
      streak.depth -= (0.04 + speed * 1.5) * seconds;
      if (streak.depth <= NEAR) {
        streak.depth = 1;
        streak.angle = this.random() * Math.PI * 2;
      }
      const tail = Math.min(1, streak.depth + 0.004 + speed * 0.3 * streak.depth);
      const near = (streak.offset * scale) / streak.depth;
      const far = (streak.offset * scale) / tail;
      const cos = Math.cos(streak.angle);
      const sin = Math.sin(streak.angle);

      context.globalAlpha = Math.min(1, (1 - streak.depth) * 1.6);
      context.strokeStyle = this.colours[streak.colour] ?? this.colours[0];
      context.lineWidth = Math.min(3.2, 0.5 + (1 - streak.depth) * 1.9);
      context.beginPath();
      context.moveTo(centreX + cos * far, centreY + sin * far);
      context.lineTo(centreX + cos * near, centreY + sin * near);
      context.stroke();
    }
    context.globalAlpha = 1;
  }
}
