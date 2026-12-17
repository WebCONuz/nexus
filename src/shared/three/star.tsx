"use client";

import { Billboard, useTexture } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import { AdditiveBlending, SRGBColorSpace } from "three";
import { getTokenColour } from "./lib/token-colour";
import { useToken } from "./lib/use-token";
import { glowFragmentShader, worldVertexShader } from "./shaders/world";

export interface StarProps {
  radius: number;
  /** Colour of the glow. */
  colour: `--${string}`;
  /** Map of the surface. Without it the disc is white. */
  texture?: string | undefined;
}

/** The star of a system. It lights nothing by itself. */
export function Star({ radius, colour, texture }: StarProps) {
  const core = useToken("--nx-text-100");
  const uniforms = useMemo(() => ({ uColour: { value: getTokenColour(colour) } }), [colour]);
  return (
    <>
      <mesh>
        <sphereGeometry args={[radius, 48, 24]} />
        {texture ? (
          <Suspense fallback={<meshBasicMaterial color={core} />}>
            <StarSurface url={texture} />
          </Suspense>
        ) : (
          <meshBasicMaterial color={core} />
        )}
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

/** Brighter than the map itself, because it is the light source. */
const SURFACE_GAIN = 1.5;

function StarSurface({ url }: { url: string }) {
  const map = useTexture(url, (texture) => {
    texture.colorSpace = SRGBColorSpace;
  });
  return <meshBasicMaterial map={map} color={[SURFACE_GAIN, SURFACE_GAIN, SURFACE_GAIN]} />;
}
