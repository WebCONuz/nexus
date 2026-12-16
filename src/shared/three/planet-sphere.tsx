"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BackSide,
  SRGBColorSpace,
  Vector3,
  type Mesh,
  type ShaderMaterial,
  type Texture,
} from "three";
import { getTokenColour } from "./lib/token-colour";
import { useQualityPreset } from "./quality";
import {
  atmosphereHaloFragmentShader,
  atmosphereRimFragmentShader,
  atmosphereVertexShader,
} from "./shaders/atmosphere";

/** Clouds turn slightly faster than the surface, per the motion spec. */
const CLOUD_SPEED_RATIO = 1.3;
const HALO_RADIUS = 1.07;
const scratch = new Vector3();

export interface PlanetSphereProps {
  textures: { albedo: string; clouds?: string };
  atmosphere?: { colour: `--${string}`; intensity?: number };
  /** Direction towards the star. */
  lightDirection?: readonly [number, number, number];
  /** World position of the star. Replaces `lightDirection` for planets that move. */
  lightPosition?: readonly [number, number, number];
  /** Radians per second. */
  rotationSpeed?: number;
  radius?: number;
  position?: ThreeElements["group"]["position"];
  rotation?: ThreeElements["group"]["rotation"];
}

export function PlanetSphere({
  textures,
  atmosphere,
  lightDirection = [-1, 0.7, 0.8],
  lightPosition,
  rotationSpeed = 0.02,
  radius = 1,
  position,
  rotation,
}: PlanetSphereProps) {
  const surface = useRef<Mesh>(null);
  const clouds = useRef<Mesh>(null);
  const { planetSegments } = useQualityPreset();

  useFrame((_state, delta) => {
    if (surface.current) surface.current.rotation.y += delta * rotationSpeed;
    if (clouds.current) clouds.current.rotation.y += delta * rotationSpeed * CLOUD_SPEED_RATIO;
  });

  return (
    <group position={position} rotation={rotation} scale={radius}>
      <mesh ref={surface}>
        <sphereGeometry args={[1, planetSegments, planetSegments / 2]} />
        <SurfaceMaterial url={textures.albedo} />
      </mesh>
      {textures.clouds && (
        <mesh ref={clouds}>
          <sphereGeometry args={[1.006, planetSegments, planetSegments / 2]} />
          <CloudMaterial url={textures.clouds} />
        </mesh>
      )}
      {atmosphere && (
        <Atmosphere
          token={atmosphere.colour}
          intensity={atmosphere.intensity ?? 1}
          lightDirection={lightDirection}
          lightPosition={lightPosition}
          segments={planetSegments}
        />
      )}
    </group>
  );
}

function configureTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
}

function SurfaceMaterial({ url }: { url: string }) {
  const map = useTexture(url, configureTexture);
  // The photograph doubles as relief: bright cloud tops sit higher than the dark ocean.
  return <meshStandardMaterial map={map} bumpMap={map} bumpScale={0.5} roughness={0.85} />;
}

function CloudMaterial({ url }: { url: string }) {
  const map = useTexture(url, configureTexture);
  return <meshStandardMaterial map={map} transparent opacity={0.7} depthWrite={false} />;
}

interface AtmosphereProps {
  token: `--${string}`;
  intensity: number;
  lightDirection: readonly [number, number, number];
  lightPosition: readonly [number, number, number] | undefined;
  segments: number;
}

function Atmosphere({
  token,
  intensity,
  lightDirection,
  lightPosition,
  segments,
}: AtmosphereProps) {
  const [x, y, z] = lightDirection;
  const uniforms = useMemo(
    () => ({
      uColour: { value: getTokenColour(token) },
      uLightDirection: { value: new Vector3(x, y, z).normalize() },
      uIntensity: { value: intensity },
      uLimb: { value: Math.sqrt(1 - 1 / HALO_RADIUS ** 2) },
    }),
    [token, intensity, x, y, z],
  );
  const rim = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);

  // Both shells share the uniforms, so one write moves the light on both.
  useFrame(() => {
    const direction = material.current?.uniforms.uLightDirection?.value as Vector3 | undefined;
    if (!lightPosition || !rim.current || !direction) return;
    rim.current.getWorldPosition(direction);
    direction
      .negate()
      .add(scratch.set(...lightPosition))
      .normalize();
  });

  return (
    <>
      <mesh ref={rim}>
        <sphereGeometry args={[1.01, segments, segments / 2]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereRimFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[HALO_RADIUS, segments, segments / 2]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereHaloFragmentShader}
          side={BackSide}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </>
  );
}
