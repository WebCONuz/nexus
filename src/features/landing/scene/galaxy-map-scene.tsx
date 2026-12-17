"use client";

import { Html } from "@react-three/drei";
import { useState, type RefObject } from "react";
import { getArtwork } from "@/entities/core";
import { galaxies, galaxyLooks, type Galaxy } from "@/entities/galaxy";
import { useMotionPreferences } from "@/shared/motion";
import { GalacticGrid, GalaxyDisc, GalaxyPoints, SceneCanvas, Starfield } from "@/shared/three";
import { useQualityPreset } from "@/shared/three/quality";
import { GalaxyLabel } from "../components/galaxy-label";
import { GalaxyMapStill } from "../components/galaxy-map-still";
import {
  HOME_GALAXY,
  lightRoutes,
  mapGalaxies,
  type MapGalaxyId,
  type MapView,
} from "../model/galaxy-map";
import { MapCamera } from "./map-camera";
import { LightRoute } from "./light-route";

const GRID_RINGS = [3.5, 7, 10.5, 14];

interface MapStyle {
  /** Share of the points a focused galaxy gets on this quality level. */
  density: number;
  /** Brightness of the photograph and of the points. */
  photo: number;
  opacity: number;
  spread?: number;
}

const styles: Record<MapGalaxyId, MapStyle> = {
  // Tighter arms than in the explorer, because it is drawn smaller here.
  "somon-yoli": { density: 0.3, photo: 0.95, opacity: 0.4, spread: 0.07 },
  andromeda: { density: 0.1, photo: 0.9, opacity: 0.35 },
  "messier-87": { density: 0.08, photo: 0.9, opacity: 0.35 },
  "uzoq-koinot": { density: 0.012, photo: 0.8, opacity: 0.7 },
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
        lightRoutes.map(({ from, to, near }, index) => (
          <LightRoute
            key={`${from}-${to}`}
            from={mapGalaxies[from].position}
            to={mapGalaxies[to].position}
            near={near}
            phase={index / lightRoutes.length}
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
  const labelZ = id === HOME_GALAXY || id === "messier-87" ? radius * 1.05 : -radius * 1.35;

  return (
    <group position={[...position]}>
      <GalaxyDisc
        texture={getArtwork(galaxy).src}
        radius={radius}
        opacity={photo * (selected || hovered ? 1 : 0.6)}
        rotationSpeed={rotationSpeed}
      />
      <GalaxyPoints
        {...galaxyLooks[id]}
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
