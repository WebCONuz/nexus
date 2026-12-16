import { createRandom } from "@/shared/lib/random";

export interface StarData {
  positions: Float32Array;
  /** x: size in px, y: brightness, z: temperature (0 cool – 1 warm), w: twinkle phase */
  traits: Float32Array;
}

/** Uniformly distributed stars in a spherical shell around the origin. */
export function createStarData(
  count: number,
  {
    innerRadius,
    outerRadius,
    seed = 41,
  }: { innerRadius: number; outerRadius: number; seed?: number },
): StarData {
  const random = createRandom(seed);
  const positions = new Float32Array(count * 3);
  const traits = new Float32Array(count * 4);
  const innerCubed = innerRadius ** 3;
  const outerCubed = outerRadius ** 3;

  for (let i = 0; i < count; i++) {
    const cosTheta = random() * 2 - 1;
    const sinTheta = Math.sqrt(1 - cosTheta * cosTheta);
    const phi = random() * Math.PI * 2;
    const radius = Math.cbrt(innerCubed + random() * (outerCubed - innerCubed));
    positions[i * 3] = radius * sinTheta * Math.cos(phi);
    positions[i * 3 + 1] = radius * cosTheta;
    positions[i * 3 + 2] = radius * sinTheta * Math.sin(phi);

    // Cubing the sample keeps most stars faint and a few bright.
    const magnitude = random() ** 3;
    traits[i * 4] = 1.1 + magnitude * 2.4;
    traits[i * 4 + 1] = 0.25 + magnitude * 0.75;
    traits[i * 4 + 2] = random();
    traits[i * 4 + 3] = random() * Math.PI * 2;
  }
  return { positions, traits };
}
