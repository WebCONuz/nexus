"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Vector2, type ShaderMaterial } from "three";
import { getTokenColour } from "./lib/token-colour";
import { setUniform } from "./lib/set-uniform";
import { createStarData } from "./lib/star-data";
import { starFragmentShader, starVertexShader } from "./shaders/stars";

const QUAD = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
const QUAD_INDEX = new Uint16Array([0, 1, 2, 0, 2, 3]);

export interface StarfieldProps {
  count: number;
  innerRadius?: number;
  outerRadius?: number;
  seed?: number;
}

/** Background stars in one instanced draw call. */
export function Starfield({ count, innerRadius = 60, outerRadius = 220, seed }: StarfieldProps) {
  const material = useRef<ShaderMaterial>(null);
  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const { positions, traits } = useMemo(
    () => createStarData(count, { innerRadius, outerRadius, seed }),
    [count, innerRadius, outerRadius, seed],
  );
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uResolution: { value: new Vector2(1, 1) },
      uCoolColour: { value: getTokenColour("--nx-text-100") },
      uWarmColour: { value: getTokenColour("--nx-umbra-300") },
    }),
    [],
  );

  useFrame(({ clock }) => {
    setUniform(material, "uTime", clock.elapsedTime);
    setUniform(material, "uPixelRatio", gl.getPixelRatio());
    const resolution = material.current?.uniforms.uResolution?.value as Vector2 | undefined;
    resolution?.set(size.width * dpr, size.height * dpr);
  });

  return (
    <mesh frustumCulled={false}>
      {/* Instanced attributes cannot be resized, so a new count needs a new geometry. */}
      <instancedBufferGeometry key={positions.length} instanceCount={count}>
        <bufferAttribute attach="index" args={[QUAD_INDEX, 1]} />
        <bufferAttribute attach="attributes-position" args={[QUAD, 3]} />
        <instancedBufferAttribute attach="attributes-aOffset" args={[positions, 3]} />
        <instancedBufferAttribute attach="attributes-aTraits" args={[traits, 4]} />
      </instancedBufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
