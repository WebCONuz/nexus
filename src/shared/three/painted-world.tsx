"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { DoubleSide, Vector3, type Mesh } from "three";
import { getTokenColour } from "./lib/token-colour";
import { useToken } from "./lib/use-token";
import { useQualityPreset } from "./quality";
import { worldFragmentShader, worldVertexShader } from "./shaders/world";

/** Inner edge, outer edge and opacity, in planet radii. */
const RINGS = [
  [1.3, 1.48, 0.12],
  [1.5, 1.82, 0.4],
  [1.83, 1.94, 0.22],
  [2.02, 2.2, 0.26],
] as const;

export interface WorldPaint {
  dark: `--${string}`;
  mid: `--${string}`;
  light: `--${string}`;
  /** Gas giants have bands, rocky worlds have terrain. */
  banded: boolean;
  rings: boolean;
  radius: number;
}

export interface PaintedWorldProps {
  look: WorldPaint;
  seed: number;
  /** World position of the light. */
  star: readonly [number, number, number];
  /** Radians per second. */
  rotationSpeed: number;
}

/** A world without a survey texture, painted by a shader in its own colours. */
export function PaintedWorld({ look, seed, star, rotationSpeed }: PaintedWorldProps) {
  const mesh = useRef<Mesh>(null);
  const { planetSegments } = useQualityPreset();
  const ringColour = useToken(look.light);
  const uniforms = useMemo(
    () => ({
      uDark: { value: getTokenColour(look.dark) },
      uMid: { value: getTokenColour(look.mid) },
      uLight: { value: getTokenColour(look.light) },
      uStar: { value: new Vector3(...star) },
      uBanded: { value: look.banded ? 1 : 0 },
      uSeed: { value: seed * 3.7 },
    }),
    [look, seed, star],
  );
  useFrame((_state, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * rotationSpeed;
  });

  return (
    <group scale={look.radius} rotation={[0.1, 0, look.rings ? -0.42 : -0.2]}>
      <mesh ref={mesh}>
        <sphereGeometry args={[1, planetSegments, planetSegments / 2]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={worldVertexShader}
          fragmentShader={worldFragmentShader}
        />
      </mesh>
      {look.rings &&
        RINGS.map(([inner, outer, opacity]) => (
          <mesh key={inner} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[inner, outer, 128]} />
            <meshBasicMaterial
              color={ringColour}
              transparent
              opacity={opacity}
              side={DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
    </group>
  );
}
