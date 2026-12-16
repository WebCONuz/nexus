"use client";

import { planetTextures } from "@/shared/config/assets";
import { useMotionPreferences } from "@/shared/motion";
import { PlanetSphere, SceneCanvas } from "@/shared/three";
import { PlanetStill } from "../components/planet-still";

const LIGHT: readonly [number, number, number] = [-1, 0.7, 0.8];

/** Aetherion Prime, live. Framed so the disc lines up with PlanetStill underneath. */
export default function PlanetScene() {
  const { level } = useMotionPreferences();
  return (
    <SceneCanvas
      fallback={<PlanetStill />}
      camera={{ position: [0, 0, 4.45], fov: 30 }}
      className="size-full"
    >
      <ambientLight intensity={0.06} />
      <directionalLight position={[...LIGHT]} intensity={3.4} />
      <PlanetSphere
        textures={planetTextures.aetherionPrime}
        atmosphere={{ colour: "--nx-aetherion-300", intensity: 0.9 }}
        lightDirection={LIGHT}
        rotationSpeed={level === "minimal" ? 0 : 0.02}
        // Axial tilt of 18°. The yaw starts on the most detailed part of the texture.
        rotation={[0.12, Math.PI, (-18 * Math.PI) / 180]}
      />
    </SceneCanvas>
  );
}
