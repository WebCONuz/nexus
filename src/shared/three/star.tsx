"use client";

import { Billboard } from "@react-three/drei";
import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { getTokenColour } from "./lib/token-colour";
import { useToken } from "./lib/use-token";
import { glowFragmentShader, worldVertexShader } from "./shaders/world";

export interface StarProps {
  radius: number;
  /** Colour of the glow. The disc itself is white. */
  colour: `--${string}`;
}

/** The star of a system. It lights nothing by itself. */
export function Star({ radius, colour }: StarProps) {
  const core = useToken("--nx-text-100");
  const uniforms = useMemo(() => ({ uColour: { value: getTokenColour(colour) } }), [colour]);
  return (
    <>
      <mesh>
        <sphereGeometry args={[radius, 48, 24]} />
        <meshBasicMaterial color={core} />
      </mesh>
      <Billboard>
        <mesh scale={radius * 9}>
          <planeGeometry />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={worldVertexShader}
            fragmentShader={glowFragmentShader}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      </Billboard>
    </>
  );
}
