"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group } from "three";
import { getPlanetById, getPlanetLook } from "@/entities/planet";
import { useMotionPreferences } from "@/shared/motion";
import { PlanetSphere, SceneCanvas } from "@/shared/three";
import { usePlanetLayers } from "../components/planet-layers";
import { PlanetStill } from "../components/planet-still";
import type { Turn } from "../model/turn";
import { PlaceLabel } from "./place-label";

const LIGHT: readonly [number, number, number] = [-1, 0.7, 0.8];

/** The chosen planet, live. Framed so the disc lines up with PlanetStill underneath. */
export default function PlanetScene() {
  const { level } = useMotionPreferences();
  const { planetId, layer, turn } = usePlanetLayers();
  const { textures, atmosphere, rotation, radius, cloudiness, relief } = getPlanetLook(planetId);
  const planet = (
    <PlanetSphere
      textures={textures}
      layer={layer}
      cloudiness={cloudiness}
      relief={relief}
      atmosphere={atmosphere}
      lightDirection={LIGHT}
      rotationSpeed={level === "minimal" ? 0 : 0.02}
      rotation={[...rotation]}
      radius={radius}
    >
      {/* Only where the planet is the subject of the page. */}
      {turn &&
        getPlanetById(planetId)?.detail?.callouts.map((place) => (
          <PlaceLabel key={place.label} place={place} />
        ))}
    </PlanetSphere>
  );
  return (
    <SceneCanvas
      fallback={<PlanetStill />}
      camera={{ position: [0, 0, 4.45], fov: 30 }}
      className="size-full"
    >
      <ambientLight intensity={0.06} />
      <directionalLight position={[...LIGHT]} intensity={3.4} />
      {turn ? <Turntable turn={turn}>{planet}</Turntable> : planet}
    </SceneCanvas>
  );
}

/** Follows the drag, then coasts to a stop. */
function Turntable({ turn, children }: { turn: Turn; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame((_state, delta) => {
    const { yaw, pitch } = turn.step(delta);
    group.current?.rotation.set(pitch, yaw, 0);
  });
  return <group ref={group}>{children}</group>;
}
