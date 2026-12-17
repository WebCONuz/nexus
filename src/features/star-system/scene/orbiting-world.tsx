"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import type { Group } from "three";
import { getPlanetLook } from "@/entities/planet";
import {
  getMoonCount,
  getMoonOffset,
  getWorldOffset,
  MOON_RADIUS,
  type World,
  type WorldLook,
} from "@/entities/star-system";
import { cn } from "@/shared/lib/cn";
import { PaintedWorld, PlanetSphere } from "@/shared/three";
import type { OrbitClock } from "../model/orbit-clock";
import { WORLD_SCALE } from "../model/view";

const STAR = [0, 0, 0] as const;
/** Pointer travel, in pixels, that still counts as a click and not a drag. */
const CLICK_TOLERANCE = 6;
/** Smallest radius that is still easy to click. */
const MIN_TARGET = 0.12;

const moonLook: WorldLook = {
  dark: "--nx-nebula-navy",
  mid: "--nx-text-500",
  light: "--nx-text-100",
  banded: false,
  rings: false,
  radius: MOON_RADIUS,
};

interface OrbitingWorldProps {
  world: World;
  clock: OrbitClock;
  labelled: boolean;
  /** Radians per second. */
  rotationSpeed: number;
  onSelect: (index: number) => void;
}

export function OrbitingWorld({
  world,
  clock,
  labelled,
  rotationSpeed,
  onSelect,
}: OrbitingWorldProps) {
  const body = useRef<Group>(null);
  const moons = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const { index, name, planetId, look } = world;

  useFrame(() => {
    body.current?.position.set(...getWorldOffset(world, clock.now()));
    moons.current?.children.forEach((moon, order) =>
      moon.position.set(...getMoonOffset(clock.now(), order)),
    );
  });

  const painted = (
    <PaintedWorld look={look} seed={index} star={STAR} rotationSpeed={rotationSpeed} />
  );
  return (
    <group ref={body} scale={WORLD_SCALE}>
      {planetId ? (
        <Suspense fallback={painted}>
          <TexturedWorld planetId={planetId} radius={look.radius} rotationSpeed={rotationSpeed} />
        </Suspense>
      ) : (
        painted
      )}
      <group ref={moons}>
        {Array.from({ length: getMoonCount(world) }, (_, order) => (
          <group key={order}>
            <PaintedWorld look={moonLook} seed={9 + order} star={STAR} rotationSpeed={0} />
          </group>
        ))}
      </group>
      {name && (
        // Invisible target, so small worlds can be clicked too.
        <mesh
          onClick={(event) => {
            if (event.delta > CLICK_TOLERANCE) return;
            event.stopPropagation();
            onSelect(index);
          }}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[Math.max(look.radius * 1.1, MIN_TARGET), 16, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {name && labelled && (
        <Html
          center
          position={[0, -look.radius * (look.rings ? 1.8 : 1), 0]}
          zIndexRange={[4, 0]}
          wrapperClass="select-none pointer-events-none"
        >
          <button
            type="button"
            // The selector offers the same choice to keyboards and screen readers.
            tabIndex={-1}
            aria-hidden
            data-world={name}
            onClick={() => onSelect(index)}
            className={cn(
              "pointer-events-auto block translate-y-4 px-1 py-1.5 type-data-s whitespace-nowrap transition-colors duration-fast hover:text-signal max-md:hidden",
              hovered ? "text-signal" : planetId ? "text-ink" : "text-ink-muted",
            )}
          >
            {name}
          </button>
        </Html>
      )}
    </group>
  );
}

interface TexturedWorldProps {
  planetId: string;
  radius: number;
  rotationSpeed: number;
}

/** The same sphere as on the planet's own page. */
function TexturedWorld({ planetId, radius, rotationSpeed }: TexturedWorldProps) {
  const { textures, atmosphere, rotation, cloudiness, relief } = getPlanetLook(planetId);
  return (
    <PlanetSphere
      textures={textures}
      cloudiness={cloudiness}
      relief={relief}
      atmosphere={atmosphere}
      lightPosition={STAR}
      radius={radius}
      rotation={[...rotation]}
      rotationSpeed={rotationSpeed}
    />
  );
}
