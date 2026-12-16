"use client";

import { Line } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import { getTokenColour } from "./lib/token-colour";

const SEGMENTS = 160;

export interface OrbitPathProps {
  radius: number;
  /** 0 is a circle. */
  eccentricity?: number;
  /** The selected orbit is drawn solid, in the signal accent. */
  selected?: boolean;
  rotation?: ThreeElements["group"]["rotation"];
}

/** Elliptical orbit on the XZ plane with the star at one focus. */
export function OrbitPath({
  radius,
  eccentricity = 0,
  selected = false,
  rotation,
}: OrbitPathProps) {
  const points = useMemo(() => {
    const minor = radius * Math.sqrt(1 - eccentricity ** 2);
    return Array.from({ length: SEGMENTS + 1 }, (_, i): [number, number, number] => {
      const angle = (i / SEGMENTS) * Math.PI * 2;
      return [Math.cos(angle) * radius - radius * eccentricity, 0, Math.sin(angle) * minor];
    });
  }, [radius, eccentricity]);
  const colour = useMemo(
    () => getTokenColour(selected ? "--nx-signal-cyan" : "--nx-text-500"),
    [selected],
  );

  return (
    <group rotation={rotation}>
      <Line
        points={points}
        color={colour}
        lineWidth={selected ? 1.5 : 1}
        dashed={!selected}
        dashSize={radius * 0.02}
        gapSize={radius * 0.03}
        transparent
        opacity={selected ? 0.9 : 0.45}
      />
    </group>
  );
}
