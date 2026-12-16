import { createRandom, gaussian } from "@/shared/lib/random";

export interface GalaxyShape {
  count: number;
  radius: number;
  arms: number;
  /** Total winding of an arm from core to rim, in radians. */
  twist: number;
  /** Scatter around the arm's centre line, relative to the radius. */
  spread: number;
  seed?: number;
}

export interface GalaxyData {
  positions: Float32Array;
  /** x: distance from the core 0–1, y: size, z: brightness */
  traits: Float32Array;
}

/** Share of the points that form the central bulge. */
const BULGE_SHARE = 0.22;

/** Point cloud with logarithmically wound arms, a bulge and a thin disc. */
export function createGalaxyData({
  count,
  radius,
  arms,
  twist,
  spread,
  seed = 1,
}: GalaxyShape): GalaxyData {
  const random = createRandom(seed);
  const positions = new Float32Array(count * 3);
  const traits = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const inBulge = random() < BULGE_SHARE;
    let x: number;
    let y: number;
    let z: number;

    if (inBulge) {
      const scale = radius * 0.11;
      x = gaussian(random) * scale;
      y = gaussian(random) * scale * 0.55;
      z = gaussian(random) * scale;
    } else {
      const t = 0.05 + 0.95 * random() ** 0.75;
      const arm = ((i % arms) / arms) * Math.PI * 2;
      const angle = arm + twist * Math.log1p(t * 4) * (1 / Math.log(5));
      const scatter = spread * radius * (0.25 + 0.75 * t);
      x = Math.cos(angle) * t * radius + gaussian(random) * scatter;
      z = Math.sin(angle) * t * radius + gaussian(random) * scatter;
      y = gaussian(random) * radius * 0.018 * (1.4 - t);
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const sparkle = random() ** 6;
    traits[i * 3] = Math.min(1, Math.hypot(x, z) / radius);
    traits[i * 3 + 1] = 0.7 + sparkle * 2.2;
    traits[i * 3 + 2] = 0.3 + random() * 0.4 + sparkle * 0.6;
  }
  return { positions, traits };
}
