"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import {
  AdditiveBlending,
  BackSide,
  Color,
  MathUtils,
  SRGBColorSpace,
  Vector3,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type ShaderMaterial,
  type Texture,
} from "three";
import type { PlanetTextures } from "@/shared/config/assets";
import { getTokenColour } from "./lib/token-colour";
import { PlanetRings } from "./planet-rings";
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
/** How fast one layer fades into another. Higher is faster. */
const LAYER_DAMPING = 5;
const CLOUD_OPACITY = { surface: 0.7, clouds: 1, thermal: 0 } as const;
const daylight = new Color("white");
/** Dims the surface, so the cloud deck stands out. */
const underClouds = new Color(0.07, 0.1, 0.17);

export type PlanetLayer = keyof typeof CLOUD_OPACITY;

export interface PlanetSphereProps {
  textures: PlanetTextures;
  /** What the sphere shows. A change fades over. */
  layer?: PlanetLayer;
  /** Opacity of the clouds above the natural surface. */
  cloudiness?: number;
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
  layer = "surface",
  cloudiness = CLOUD_OPACITY.surface,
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
  // The heat map loads when it is first asked for and stays, so it can fade out again.
  const [thermalUsed, setThermalUsed] = useState(layer === "thermal");
  if (layer === "thermal" && !thermalUsed) setThermalUsed(true);
  const { planetSegments } = useQualityPreset();

  useFrame((_state, delta) => {
    if (surface.current) surface.current.rotation.y += delta * rotationSpeed;
    if (clouds.current) clouds.current.rotation.y += delta * rotationSpeed * CLOUD_SPEED_RATIO;
  });

  return (
    <group position={position} rotation={rotation} scale={radius}>
      <mesh ref={surface}>
        <sphereGeometry args={[1, planetSegments, planetSegments / 2]} />
        <SurfaceMaterial textures={textures} layer={layer} />
        {thermalUsed && (
          <Suspense fallback={null}>
            <mesh>
              <sphereGeometry args={[1.003, planetSegments, planetSegments / 2]} />
              <ThermalMaterial url={textures.thermal} visible={layer === "thermal"} />
            </mesh>
          </Suspense>
        )}
      </mesh>
      <mesh ref={clouds}>
        <sphereGeometry args={[1.006, planetSegments, planetSegments / 2]} />
        <CloudMaterial
          url={textures.clouds}
          opacity={layer === "surface" ? cloudiness : CLOUD_OPACITY[layer]}
        />
      </mesh>
      {textures.rings && (
        <PlanetRings
          url={textures.rings}
          lightDirection={lightDirection}
          lightPosition={lightPosition}
        />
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

function SurfaceMaterial({ textures, layer }: { textures: PlanetTextures; layer: PlanetLayer }) {
  const map = useTexture(textures.albedo, configureTexture);
  const material = useRef<MeshStandardMaterial>(null);
  useFrame((_state, delta) => {
    material.current?.color.lerp(
      layer === "clouds" ? underClouds : daylight,
      1 - Math.exp(-LAYER_DAMPING * delta),
    );
  });
  return (
    <>
      {/* The photograph doubles as relief: bright cloud tops sit higher than the dark ocean. */}
      <meshStandardMaterial
        ref={material}
        map={map}
        bumpMap={map}
        bumpScale={0.5}
        roughness={0.85}
      />
      {textures.glow && <Glow url={textures.glow} visible={layer !== "thermal"} />}
    </>
  );
}

/** Light from the surface itself, so it also shows on the night side. */
function Glow({ url, visible }: { url: string; visible: boolean }) {
  const map = useTexture(url, configureTexture);
  const { planetSegments } = useQualityPreset();
  return (
    <mesh visible={visible}>
      <sphereGeometry args={[1.002, planetSegments, planetSegments / 2]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} blending={AdditiveBlending} />
    </mesh>
  );
}

function CloudMaterial({ url, opacity }: { url: string; opacity: number }) {
  const map = useTexture(url, configureTexture);
  const material = useRef<MeshStandardMaterial>(null);
  const [initial] = useState(opacity);
  useFrame((_state, delta) => {
    if (material.current) fadeTo(material.current, opacity, delta);
  });
  return (
    <meshStandardMaterial
      ref={material}
      map={map}
      transparent
      opacity={initial}
      depthWrite={false}
    />
  );
}

/** Unlit: heat is measured, not illuminated. */
function ThermalMaterial({ url, visible }: { url: string; visible: boolean }) {
  const map = useTexture(url, configureTexture);
  const material = useRef<MeshBasicMaterial>(null);
  useFrame((_state, delta) => {
    if (material.current) fadeTo(material.current, visible ? 1 : 0, delta);
  });
  return (
    <meshBasicMaterial
      ref={material}
      map={map}
      transparent
      opacity={0}
      depthWrite={false}
      toneMapped={false}
    />
  );
}

function fadeTo(material: { opacity: number }, opacity: number, delta: number) {
  material.opacity = MathUtils.damp(material.opacity, opacity, LAYER_DAMPING, delta);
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
