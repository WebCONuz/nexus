"use client";

import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useState, type ComponentProps, type Ref } from "react";
import type { GalaxyId } from "@/entities/core";
import { galaxies } from "@/entities/galaxy";
import type { Settings } from "@/features/settings";
import { getEntityArtwork } from "@/shared/config/assets";
import { useMotionPreferences } from "@/shared/motion";
import {
  GalacticGrid,
  GalaxyDisc,
  GalaxyPoints,
  NebulaSprite,
  SceneCanvas,
  Starfield,
} from "@/shared/three";
import { useQualityPreset, useSceneSettings } from "@/shared/three/quality";
import type { Focus, Layer } from "../model/focus";
import { regions } from "../model/layout";
import { getMarkers } from "../model/markers";
import { FIELD_OF_VIEW } from "../model/view";
import { CameraRig, type CameraHandle } from "./camera-rig";
import { Marker } from "./marker";
import { SystemScene } from "./system-scene";
import { UniverseFallback } from "./universe-fallback";

const GRID_RINGS = [4, 8, 12, 16, 20, 24];

type PointStyle = Pick<
  ComponentProps<typeof GalaxyPoints>,
  "arms" | "twist" | "spread" | "seed" | "colours"
> & {
  /** Share of the points a focused galaxy gets on this quality level. */
  density: number;
};

const pointStyles: Record<GalaxyId, PointStyle> = {
  aetherion: {
    arms: 4,
    twist: 5.4,
    spread: 0.09,
    seed: 4,
    density: 1,
    colours: { core: "--nx-text-100", arm: "--nx-aetherion-300", rim: "--nx-aetherion" },
  },
  veloris: {
    arms: 3,
    twist: 3.2,
    spread: 0.16,
    seed: 12,
    density: 0.1,
    colours: { core: "--nx-text-100", arm: "--nx-veloris-300", rim: "--nx-veloris" },
  },
  umbra: {
    arms: 2,
    twist: 4.2,
    spread: 0.12,
    seed: 7,
    density: 0.08,
    colours: { core: "--nx-umbra-300", arm: "--nx-umbra-300", rim: "--nx-umbra" },
  },
  unknown: {
    arms: 2,
    twist: 1.5,
    spread: 0.34,
    seed: 2,
    density: 0.012,
    colours: { core: "--nx-text-100", arm: "--nx-unknown-300", rim: "--nx-unknown" },
  },
};

/** Brightness of the galaxies. Inside a system they are a dim, defocused backdrop. */
const brightness: Record<Focus["level"], { photo: number; points: number }> = {
  region: { photo: 0.55, points: 0.3 },
  site: { photo: 0.3, points: 0.18 },
  system: { photo: 0.09, points: 0 },
  world: { photo: 0.07, points: 0 },
};

export interface UniverseSceneProps {
  focus: Focus;
  layer: Layer;
  labelMode: Settings["labelMode"];
  showGrid: boolean;
  resets: number;
  cameraHandle: Ref<CameraHandle>;
  onSelect: (id: string) => void;
}

export default function UniverseScene(props: UniverseSceneProps) {
  return (
    <SceneCanvas
      label="Interactive 3D map of the NEXUS region. Drag to orbit, scroll to zoom."
      fallback={<UniverseFallback />}
      camera={{ position: [0, 9.5, 15], fov: FIELD_OF_VIEW, near: 0.01, far: 500 }}
      className="h-full cursor-grab active:cursor-grabbing"
    >
      <SceneContent {...props} />
    </SceneCanvas>
  );
}

function SceneContent({
  focus,
  layer,
  labelMode,
  showGrid,
  resets,
  cameraHandle,
  onSelect,
}: UniverseSceneProps) {
  const { starCount } = useSceneSettings();
  const { galaxyPoints, bloom } = useQualityPreset();
  const { level } = useMotionPreferences();
  const turning = level === "minimal" ? 0 : 1;

  const system = focus.level === "system" || focus.level === "world" ? focus.system : undefined;
  const [lastSystem, setLastSystem] = useState(system);
  if (system && system !== lastSystem) setLastSystem(system);
  // The focused site is drawn as a picture, which a marker would only cover.
  const markers = getMarkers(layer).filter(
    ({ object }) => focus.level !== "site" || object.id !== focus.object.id,
  );
  const { photo, points } = brightness[focus.level];

  return (
    <>
      <Starfield count={starCount} />
      {showGrid && !system && <GalacticGrid rings={GRID_RINGS} />}
      {galaxies.map(({ id, galaxyId }) => {
        const { position, radius } = regions[galaxyId];
        const { density, ...style } = pointStyles[galaxyId];
        return (
          <group key={id} position={[...position]}>
            <GalaxyDisc
              texture={getEntityArtwork(id).src}
              radius={radius}
              opacity={photo}
              rotationSpeed={turning * 0.003}
            />
            <GalaxyPoints
              {...style}
              count={Math.round(galaxyPoints * density)}
              radius={radius}
              opacity={points}
              rotationSpeed={turning * 0.003}
            />
          </group>
        );
      })}

      {!system &&
        markers.map(({ object, position }) => (
          <Marker
            key={object.id}
            object={object}
            position={position}
            selected={object.id === focus.object.id}
            labelMode={labelMode}
            onSelect={onSelect}
          />
        ))}
      {focus.level === "site" && (
        <Suspense fallback={null}>
          <NebulaSprite
            key={focus.object.id}
            texture={getEntityArtwork(focus.object.id, focus.object.galaxyId).src}
            size={[6.4, 4.4]}
            position={[...focus.position]}
            opacity={0.95}
          />
        </Suspense>
      )}

      {lastSystem && (
        <SystemScene
          key={lastSystem.id}
          system={lastSystem}
          active={system === lastSystem}
          focus={focus}
          labelled={labelMode === "always"}
          rotationSpeed={turning * 0.02}
          onSelect={onSelect}
        />
      )}
      <CameraRig
        focus={focus}
        layer={layer}
        resets={resets}
        panelOpen={focus.level !== "region"}
        handle={cameraHandle}
      />
      {bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.5} luminanceThreshold={0.4} radius={0.7} />
        </EffectComposer>
      )}
    </>
  );
}
