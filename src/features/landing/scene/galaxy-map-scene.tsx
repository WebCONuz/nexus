"use client";

import { Html } from "@react-three/drei";
import { useState, type ComponentProps, type RefObject } from "react";
import { galaxies, type Galaxy } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { useMotionPreferences } from "@/shared/motion";
import { GalacticGrid, GalaxyDisc, GalaxyPoints, SceneCanvas, Starfield } from "@/shared/three";
import { useQualityPreset } from "@/shared/three/quality";
import { GalaxyLabel } from "../components/galaxy-label";
import { GalaxyMapStill } from "../components/galaxy-map-still";
import { mapGalaxies, signalRoutes, type MapGalaxyId, type MapView } from "../model/galaxy-map";
import { MapCamera } from "./map-camera";
import { SignalRoute } from "./signal-route";

const GRID_RINGS = [3.5, 7, 10.5, 14];

type PointStyle = Pick<
  ComponentProps<typeof GalaxyPoints>,
  "arms" | "twist" | "spread" | "seed" | "colours" | "opacity"
> & {
  /** Share of the points a focused galaxy gets on this quality level. */
  density: number;
  photo: number;
};

const styles: Record<MapGalaxyId, PointStyle> = {
  aetherion: {
    arms: 4,
    twist: 5.4,
    spread: 0.07,
    seed: 4,
    density: 0.3,
    photo: 0.95,
    opacity: 0.4,
    colours: { core: "--nx-text-100", arm: "--nx-aetherion-300", rim: "--nx-aetherion" },
  },
  veloris: {
    arms: 3,
    twist: 3.2,
    spread: 0.16,
    seed: 12,
    density: 0.1,
    photo: 0.9,
    opacity: 0.35,
    colours: { core: "--nx-text-100", arm: "--nx-veloris-300", rim: "--nx-veloris" },
  },
  umbra: {
    arms: 2,
    twist: 4.2,
    spread: 0.12,
    seed: 7,
    density: 0.08,
    photo: 0.9,
    opacity: 0.35,
    colours: { core: "--nx-umbra-300", arm: "--nx-umbra-300", rim: "--nx-umbra" },
  },
  unknown: {
    arms: 2,
    twist: 1.5,
    spread: 0.34,
    seed: 2,
    density: 0.012,
    photo: 0.8,
    opacity: 0.7,
    colours: { core: "--nx-text-100", arm: "--nx-unknown-300", rim: "--nx-unknown" },
  },
};

export interface GalaxyMapSceneProps {
  view: MapView;
  selected: MapGalaxyId;
  onSelect: (id: MapGalaxyId) => void;
  showRoutes: boolean;
  showGrid: boolean;
  track: RefObject<HTMLElement | null>;
}

export default function GalaxyMapScene({
  view,
  selected,
  onSelect,
  showRoutes,
  showGrid,
  track,
}: GalaxyMapSceneProps) {
  const { level } = useMotionPreferences();
  const animated = level !== "minimal";
  return (
    <SceneCanvas
      fallback={<GalaxyMapStill selected={selected} />}
      camera={{ position: [0, 9, 17], fov: 35, near: 0.1, far: 300 }}
      className="size-full cursor-grab active:cursor-grabbing"
    >
      <Starfield count={2500} />
      {showGrid && <GalacticGrid rings={GRID_RINGS} />}
      {showRoutes &&
        signalRoutes.map(({ from, to, confirmed }, index) => (
          <SignalRoute
            key={`${from}-${to}`}
            from={mapGalaxies[from].position}
            to={mapGalaxies[to].position}
            confirmed={confirmed}
            phase={index / signalRoutes.length}
            animated={animated}
          />
        ))}
      {galaxies.map((galaxy) => (
        <MapGalaxyObject
          key={galaxy.id}
          galaxy={galaxy}
          selected={galaxy.galaxyId === selected}
          onSelect={onSelect}
          animated={animated}
        />
      ))}
      <MapCamera view={view} track={track} />
    </SceneCanvas>
  );
}

interface MapGalaxyObjectProps {
  galaxy: Galaxy;
  selected: boolean;
  onSelect: (id: MapGalaxyId) => void;
  animated: boolean;
}

/** Pointer travel, in pixels, that still counts as a click and not a drag. */
const CLICK_TOLERANCE = 6;

function MapGalaxyObject({ galaxy, selected, onSelect, animated }: MapGalaxyObjectProps) {
  const [hovered, setHovered] = useState(false);
  const { galaxyPoints } = useQualityPreset();
  const id = galaxy.galaxyId;
  const { position, radius } = mapGalaxies[id];
  const { density, photo, ...points } = styles[id];
  const rotationSpeed = animated ? 0.02 : 0;
  // The large galaxy is labelled in front, so the tag never covers its core.
  const labelZ = id === "aetherion" || id === "umbra" ? radius * 1.05 : -radius * 1.35;

  return (
    <group position={[...position]}>
      <GalaxyDisc
        texture={getEntityArtwork(galaxy.id).src}
        radius={radius}
        opacity={photo * (selected || hovered ? 1 : 0.6)}
        rotationSpeed={rotationSpeed}
      />
      <GalaxyPoints
        {...points}
        count={Math.round(galaxyPoints * density)}
        radius={radius}
        rotationSpeed={rotationSpeed}
      />
      {/* Invisible target, so the whole disc can be clicked. */}
      <mesh
        rotation-x={-Math.PI / 2}
        onClick={(event) => {
          if (event.delta > CLICK_TOLERANCE) return;
          event.stopPropagation();
          onSelect(id);
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <circleGeometry args={[radius * 0.9, 32]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Html position={[0, 0, labelZ]} center zIndexRange={[4, 0]} wrapperClass="select-none">
        <GalaxyLabel
          galaxy={galaxy}
          selected={selected}
          highlighted={hovered}
          onSelect={() => onSelect(id)}
        />
      </Html>
    </group>
  );
}
