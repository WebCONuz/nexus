"use client";

import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect } from "react";
import { getPlanetLook } from "@/entities/planet";
import { useMotionPreferences } from "@/shared/motion";
import { PlanetSphere, SceneCanvas, Starfield } from "@/shared/three";
import { useQualityPreset, useSceneSettings } from "@/shared/three/quality";
import { PREVIEW_PLANET, PreviewStill } from "../components/preview-still";

const LIGHT: readonly [number, number, number] = [-1, 0.7, 0.8];
const look = getPlanetLook(PREVIEW_PLANET);

export default function PreviewScene() {
  return (
    <SceneCanvas
      fallback={<PreviewStill />}
      camera={{ position: [0, 0.6, 5.4], fov: 32, far: 400 }}
      className="size-full"
    >
      <Preview />
    </SceneCanvas>
  );
}

function Preview() {
  const { level } = useMotionPreferences();
  const { starCount, dragSpeed } = useSceneSettings();
  const { bloom } = useQualityPreset();
  const get = useThree((state) => state.get);

  useEffect(() => {
    // OrbitControls claims every touch. Leave vertical swipes to the page.
    get().gl.domElement.style.touchAction = "pan-y";
  }, [get]);

  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight position={[...LIGHT]} intensity={3.4} />
      <Starfield count={starCount} />
      <PlanetSphere
        textures={look.textures}
        cloudiness={look.cloudiness}
        atmosphere={look.atmosphere}
        radius={0.8}
        lightDirection={LIGHT}
        rotation={[...look.rotation]}
        rotationSpeed={level === "minimal" ? 0 : 0.03}
      />
      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.5 * dragSpeed}
        autoRotate={level === "cinematic"}
        autoRotateSpeed={0.4}
      />
      {bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.5} luminanceThreshold={0.4} radius={0.7} />
        </EffectComposer>
      )}
    </>
  );
}
