"use client";

import { OrbitControls } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { getAsset } from "@/shared/config/assets";
import { useMotionPreferences } from "@/shared/motion";
import { GalaxyPoints, NebulaSprite, SceneCanvas, Starfield } from "@/shared/three";
import { useQualityPreset, useSceneSettings } from "@/shared/three/quality";
import { UniverseFallback } from "./universe-fallback";

const degrees = (value: number) => (value * Math.PI) / 180;

/** The galactic plane stays readable between these two camera angles. */
const POLAR_RANGE = { min: degrees(40), max: degrees(80) };

export default function UniverseScene() {
  return (
    <SceneCanvas
      label="Interactive 3D map of the Aetherion galaxy. Drag to orbit, scroll to zoom."
      fallback={<UniverseFallback />}
      camera={{ position: [0, 9.5, 15], fov: 50, near: 0.1, far: 500 }}
      className="h-full"
    >
      <SceneContent />
    </SceneCanvas>
  );
}

/** TODO(universe): system markers, object selection and GSAP camera flights. */
function SceneContent() {
  const { starCount } = useSceneSettings();
  const { galaxyPoints, bloom } = useQualityPreset();
  const { level } = useMotionPreferences();

  return (
    <>
      <Starfield count={starCount} />
      <GalaxyPoints
        count={galaxyPoints}
        radius={10}
        arms={4}
        twist={5.4}
        spread={0.055}
        seed={4}
        colours={{ core: "--nx-text-100", arm: "--nx-aetherion-300", rim: "--nx-aetherion" }}
        rotationSpeed={level === "minimal" ? 0 : 0.012}
      />
      <NebulaSprite
        texture={getAsset("vel").src}
        size={[46, 30]}
        position={[-44, -10, -62]}
        opacity={0.5}
      />
      <NebulaSprite
        texture={getAsset("umb").src}
        size={[38, 26]}
        position={[48, -12, -58]}
        opacity={0.45}
      />
      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={5}
        maxDistance={34}
        minPolarAngle={POLAR_RANGE.min}
        maxPolarAngle={POLAR_RANGE.max}
        autoRotate={level === "cinematic"}
        autoRotateSpeed={0.15}
      />
      {bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.35} radius={0.7} />
        </EffectComposer>
      )}
    </>
  );
}
