"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, SRGBColorSpace, type Mesh, type ShaderMaterial } from "three";
import { setUniform } from "./lib/set-uniform";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCrop;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float mask = 1.0 - smoothstep(0.16, 0.5, length(vUv - 0.5));
    vec3 colour = texture2D(uMap, (vUv - 0.5) * uCrop + 0.5).rgb;
    gl_FragColor = vec4(colour, mask * uOpacity);
    #include <colorspace_fragment>
  }
`;

export interface GalaxyDiscProps {
  texture: string;
  radius: number;
  /** Changes fade instead of jumping. */
  opacity?: number;
  /** Radians per second. */
  rotationSpeed?: number;
}

/** A photograph laid flat on the galactic plane, with a soft edge. Sits under GalaxyPoints. */
export function GalaxyDisc({
  texture,
  radius,
  opacity = 1,
  rotationSpeed = 0.012,
}: GalaxyDiscProps) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const shown = useRef(opacity);
  const map = useTexture(texture, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
    loaded.anisotropy = 8;
  });
  const uniforms = useMemo(() => {
    const { width, height } = map.image as { width: number; height: number };
    const side = Math.min(width, height);
    return {
      uMap: { value: map },
      uCrop: { value: [side / width, side / height] },
      uOpacity: { value: 0 },
    };
  }, [map]);

  useFrame((_state, delta) => {
    shown.current += (opacity - shown.current) * Math.min(1, delta * 4);
    setUniform(material, "uOpacity", shown.current);
    if (mesh.current) mesh.current.rotation.z += delta * rotationSpeed;
  });

  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[radius * 2.3, radius * 2.3]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
