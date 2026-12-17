"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import { getStarColour, STAR_RADIUS } from "@/entities/star-system";
import { useMotionPreferences } from "@/shared/motion";
import { OrbitPath, SceneCanvas, Star, Starfield } from "@/shared/three";
import { SystemStill } from "../components/system-still";
import { useSystemSelection } from "../components/system-selection";
import { createOrbitClock, getPace, type OrbitClock } from "../model/orbit-clock";
import { FIELD_OF_VIEW } from "../model/view";
import { OrbitCamera } from "./orbit-camera";
import { OrbitingWorld } from "./orbiting-world";

/** A star with its worlds in motion. The camera follows the selected one. */
export default function OrbitScene() {
  const { system, worlds, selected, select } = useSystemSelection();
  const { level } = useMotionPreferences();
  const [clock] = useState(createOrbitClock);
  const animated = level !== "minimal";

  return (
    <SceneCanvas
      label={`3D model of the ${system.name} system`}
      fallback={<SystemStill />}
      camera={{ position: [1.5, 4, 8], fov: FIELD_OF_VIEW, near: 0.01, far: 500 }}
      className="size-full cursor-grab active:cursor-grabbing"
    >
      {/* First, so everything below reads the same time within a frame. */}
      <ClockTick clock={clock} pace={getPace(animated, selected !== undefined)} />
      <Starfield count={2500} />
      <ambientLight intensity={0.05} />
      <pointLight intensity={3.2} decay={0} />
      <Star radius={STAR_RADIUS} colour={getStarColour(system)} />
      {worlds.map((world) => {
        const active = world.index === selected?.index;
        return (
          <group key={world.index}>
            <OrbitPath
              // Dashes are fixed when the line is created.
              key={String(active)}
              radius={world.orbitRadius}
              selected={active}
            />
            <OrbitingWorld
              world={world}
              clock={clock}
              labelled={!selected}
              rotationSpeed={animated ? 0.03 : 0}
              onSelect={select}
            />
          </group>
        );
      })}
      <OrbitCamera system={system} world={selected} clock={clock} />
    </SceneCanvas>
  );
}

function ClockTick({ clock, pace }: { clock: OrbitClock; pace: number }) {
  useFrame((_state, delta) => clock.advance(delta, pace));
  return null;
}
