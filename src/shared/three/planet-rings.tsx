"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { DoubleSide, SRGBColorSpace, Vector3, type Mesh, type ShaderMaterial } from "three";

/** Inner and outer edge in planet radii. scripts/planet-textures.ts reads the same span. */
const SPAN = [1.12, 2.4] as const;

const vertexShader = /* glsl */ `
  varying vec2 vPlane;
  varying vec3 vFromCentre;
  void main() {
    vPlane = position.xy;
    vFromCentre = mat3(modelMatrix) * position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uLightDirection;
  uniform vec2 uSpan;
  varying vec2 vPlane;
  varying vec3 vFromCentre;

  void main() {
    float distance = length(vPlane);
    vec4 ring = texture2D(uMap, vec2((distance - uSpan.x) / (uSpan.y - uSpan.x), 0.5));
    // Behind the planet, as seen from the star, the rings lie in its shadow.
    float radius = length(vFromCentre) / distance;
    float along = dot(vFromCentre, uLightDirection);
    float aside = length(vFromCentre - along * uLightDirection) / radius;
    float shadow = along < 0.0 ? smoothstep(0.96, 1.03, aside) : 1.0;
    gl_FragColor = vec4(ring.rgb * (0.04 + 0.96 * shadow), ring.a);
    #include <colorspace_fragment>
  }
`;

interface PlanetRingsProps {
  url: string;
  lightDirection: readonly [number, number, number];
  lightPosition: readonly [number, number, number] | undefined;
}

/** Rings in the equatorial plane of a planet with radius 1. */
export function PlanetRings({ url, lightDirection, lightPosition }: PlanetRingsProps) {
  const map = useTexture(url, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
  });
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const [x, y, z] = lightDirection;
  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uLightDirection: { value: new Vector3(x, y, z).normalize() },
      uSpan: { value: SPAN },
    }),
    [map, x, y, z],
  );

  useFrame(() => {
    const direction = material.current?.uniforms.uLightDirection?.value as Vector3 | undefined;
    if (!lightPosition || !mesh.current || !direction) return;
    mesh.current.getWorldPosition(direction).negate();
    direction.set(
      direction.x + lightPosition[0],
      direction.y + lightPosition[1],
      direction.z + lightPosition[2],
    );
    direction.normalize();
  });

  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[SPAN[0], SPAN[1], 192]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
