"use client";

import { useMemo } from "react";
import { useToken } from "./lib/use-token";

const RING_SEGMENTS = 96;
const SPOKES = 12;

/** Rings and spokes of the galactic plane, as pairs of points. */
function createGrid(rings: readonly number[]): Float32Array {
  const vertices: number[] = [];
  const add = (radius: number, angle: number) =>
    vertices.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);

  for (const radius of rings) {
    for (let index = 0; index < RING_SEGMENTS; index += 1) {
      add(radius, (index / RING_SEGMENTS) * Math.PI * 2);
      add(radius, ((index + 1) / RING_SEGMENTS) * Math.PI * 2);
    }
  }
  const outer = rings.at(-1) ?? 0;
  for (let index = 0; index < SPOKES; index += 1) {
    const angle = (index / SPOKES) * Math.PI * 2;
    add(1.5, angle);
    add(outer, angle);
  }
  return new Float32Array(vertices);
}

/** Pass a constant array: a new one rebuilds the geometry. */
export function GalacticGrid({ rings }: { rings: readonly number[] }) {
  const positions = useMemo(() => createGrid(rings), [rings]);
  const colour = useToken("--nx-unknown-300");
  return (
    <lineSegments position-y={-0.4}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={colour} transparent opacity={0.13} depthWrite={false} />
    </lineSegments>
  );
}
