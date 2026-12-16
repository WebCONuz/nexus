import { createRandom } from "@/shared/lib/random";

/** What moves over an artwork while the pointer is on its tile. */
export type TileEffectName = "accretion" | "embers" | "winds" | "pulse" | "stardust";

export interface TileEffect {
  name: TileEffectName;
  colour: `--${string}`;
  /** Centre of the motion, as a share of the tile. */
  origin?: readonly [x: number, y: number];
}

const effects: Readonly<Record<string, TileEffect>> = {
  "the-hollow-eye": { name: "accretion", colour: "--nx-umbra-300", origin: [0.5, 0.46] },
  "wheel-of-oran": { name: "accretion", colour: "--nx-veloris-300", origin: [0.5, 0.5] },
  "cinder-reach": { name: "embers", colour: "--nx-umbra-300" },
  "seraph-9": { name: "winds", colour: "--nx-veloris-300" },
  "thalassa-4": { name: "winds", colour: "--nx-aetherion-300" },
  "aetherion-prime": { name: "winds", colour: "--nx-aetherion-300" },
  "the-vey-shard": { name: "pulse", colour: "--nx-signal-cyan", origin: [0.71, 0.29] },
};

export const getTileEffect = (id: string): TileEffect =>
  effects[id] ?? { name: "stardust", colour: "--nx-text-100" };

const PARTICLES = 140;
const random = createRandom(41);
const seeds = Array.from({ length: PARTICLES }, () => ({
  a: random(),
  b: random(),
  c: random(),
}));

const wrap = (value: number) => ((value % 1) + 1) % 1;
/** Fades in and out over a lifetime of 0–1. */
const breathe = (life: number) => Math.sin(life * Math.PI);

/** Draws one frame. Everything follows from the time, so there is no state to keep. */
export function drawTileEffect(
  context: CanvasRenderingContext2D,
  { name, origin = [0.5, 0.5] }: TileEffect,
  width: number,
  height: number,
  seconds: number,
): void {
  context.clearRect(0, 0, width, height);
  const centreX = origin[0] * width;
  const centreY = origin[1] * height;

  if (name === "pulse") {
    for (let ring = 0; ring < 3; ring += 1) {
      const life = wrap(seconds * 0.35 + ring / 3);
      context.globalAlpha = (1 - life) * 0.6;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(centreX, centreY, 6 + life * Math.max(width, height) * 0.5, 0, Math.PI * 2);
      context.stroke();
    }
    return;
  }

  for (const { a, b, c } of seeds) {
    let x: number;
    let y: number;
    let alpha: number;
    let length = 0;
    const size = 0.7 + c * 1.5;

    switch (name) {
      case "accretion": {
        // Matter spirals in, faster the closer it gets. The disc is seen almost from the side.
        const life = wrap(a + seconds * 0.09);
        const radius = (0.16 + (1 - life) * 0.36) * width;
        const angle = b * Math.PI * 2 + (seconds * 0.9 + life * 5) * (0.6 + life);
        x = centreX + Math.cos(angle) * radius;
        y = centreY + Math.sin(angle) * radius * 0.16;
        alpha = breathe(life) * (Math.sin(angle) > -0.3 ? 1 : 0.35);
        break;
      }
      case "embers": {
        const life = wrap(a + seconds * (0.08 + c * 0.1));
        x = (b + Math.sin(seconds * 0.8 + a * 9) * 0.03 + life * 0.08) * width;
        y = (1.05 - life * 1.1) * height;
        alpha = breathe(life) * 0.9;
        break;
      }
      case "winds": {
        const life = wrap(a + seconds * (0.05 + c * 0.08));
        x = (life * 1.3 - 0.15) * width;
        y = (b + Math.sin(life * 3 + a * 6) * 0.015) * height;
        length = (0.1 + c * 0.2) * width;
        alpha = breathe(life) * 0.16;
        break;
      }
      default: {
        x = wrap(a + seconds * 0.006 * (0.5 + c)) * width;
        y = b * height;
        alpha = 0.25 + 0.6 * Math.sin(seconds * 1.6 + a * 20) ** 2;
      }
    }

    context.globalAlpha = Math.max(0, alpha);
    if (length > 0) {
      context.lineWidth = 0.6 + c * 0.8;
      context.beginPath();
      context.moveTo(x - length, y);
      context.lineTo(x, y);
      context.stroke();
    } else {
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }
  }
}
