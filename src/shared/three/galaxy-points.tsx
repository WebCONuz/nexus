"use client";

import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, type Points, type ShaderMaterial } from "three";
import { createGalaxyData, type GalaxyShape } from "./lib/galaxy-data";
import { setUniform } from "./lib/set-uniform";
import { getTokenColour } from "./lib/token-colour";
import { galaxyFragmentShader, galaxyVertexShader } from "./shaders/galaxy";

type ColourToken = `--${string}`;

export interface GalaxyPointsProps extends GalaxyShape {
  colours: { core: ColourToken; arm: ColourToken; rim: ColourToken };
  /** Changes fade instead of jumping. */
  opacity?: number;
  /** Radians per second. */
  rotationSpeed?: number;
  position?: ThreeElements["points"]["position"];
  rotation?: ThreeElements["group"]["rotation"];
}

export function GalaxyPoints({
  count,
  radius,
  arms,
  twist,
  spread,
  seed,
  colours,
  opacity = 0.55,
  rotationSpeed = 0.012,
  position,
  rotation,
}: GalaxyPointsProps) {
  const points = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  const gl = useThree((state) => state.gl);
  const shown = useRef(opacity);
  const { core, arm, rim } = colours;

  const data = useMemo(
    () => createGalaxyData({ count, radius, arms, twist, spread, seed }),
    [count, radius, arms, twist, spread, seed],
  );
  const uniforms = useMemo(
    () => ({
      uPixelRatio: { value: 1 },
      uPointScale: { value: 34 },
      uOpacity: { value: 0 },
      uCoreColour: { value: getTokenColour(core) },
      uArmColour: { value: getTokenColour(arm) },
      uRimColour: { value: getTokenColour(rim) },
    }),
    [core, arm, rim],
  );

  useFrame((_state, delta) => {
    setUniform(material, "uPixelRatio", gl.getPixelRatio());
    shown.current += (opacity - shown.current) * Math.min(1, delta * 4);
    setUniform(material, "uOpacity", shown.current);
    if (points.current) points.current.rotation.y += delta * rotationSpeed;
  });

  return (
    <group position={position} rotation={rotation}>
      <points ref={points}>
        <bufferGeometry key={count}>
          <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
          <bufferAttribute attach="attributes-aTraits" args={[data.traits, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={galaxyVertexShader}
          fragmentShader={galaxyFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}
