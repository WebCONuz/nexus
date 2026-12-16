"use client";

import { Billboard, useTexture } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import { AdditiveBlending, SRGBColorSpace } from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Radial mask from the crop notes: opaque at the centre, transparent from 45% to the edge. */
const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float mask = 1.0 - smoothstep(0.0, 0.5, length(vUv - 0.5));
    gl_FragColor = vec4(texture2D(uMap, vUv).rgb, mask * mask * uOpacity);
    #include <colorspace_fragment>
  }
`;

export interface NebulaSpriteProps {
  texture: string;
  size: readonly [width: number, height: number];
  opacity?: number;
  position?: ThreeElements["group"]["position"];
}

/** A camera-facing render with soft edges, for distant galaxies and nebulae. */
export function NebulaSprite({ texture, size, opacity = 0.6, position }: NebulaSpriteProps) {
  const map = useTexture(texture, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
  });
  const uniforms = useMemo(
    () => ({ uMap: { value: map }, uOpacity: { value: opacity } }),
    [map, opacity],
  );
  return (
    <Billboard position={position}>
      <mesh>
        <planeGeometry args={[size[0], size[1]]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </Billboard>
  );
}
