"use client";

import { Billboard, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import { AdditiveBlending, type Group } from "three";
import type { StarSystem } from "@/entities/star-system";
import { planetTextures } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import { getTokenColour, OrbitPath, PlanetSphere, useToken } from "@/shared/three";
import type { Focus } from "../model/focus";
import {
  getMoonOffset,
  getSystemPosition,
  getWorldOffset,
  getWorlds,
  MOON_RADIUS,
  STAR_RADIUS,
  type Point,
  type World,
  type WorldLook,
} from "../model/layout";
import { PaintedWorld } from "./painted-world";
import { Reticle } from "./reticle";
import { glowFragmentShader, worldVertexShader } from "./world-shader";

interface SystemSceneProps {
  system: StarSystem;
  /** The last system stays mounted while it shrinks away. */
  active: boolean;
  focus: Focus;
  labelled: boolean;
  rotationSpeed: number;
  onSelect: (id: string) => void;
}

/** A star with its worlds. Grows out of the marker on approach. */
export function SystemScene({ system, active, ...shared }: SystemSceneProps) {
  const group = useRef<Group>(null);
  const star = getSystemPosition(system.id);
  const worlds = useMemo(() => getWorlds(system), [system]);
  const { focus } = shared;
  const selected = active && focus.level === "world" ? focus.world.index : -1;

  useFrame((_state, delta) => {
    if (!group.current) return;
    const { scale } = group.current;
    const next = scale.x + (Number(active) - scale.x) * Math.min(1, delta * 4);
    // Zero would make the matrix impossible to invert.
    scale.setScalar(Math.max(next, 0.0001));
    group.current.visible = next > 0.004;
  });

  return (
    <group ref={group} position={[...star]} scale={0.0001}>
      <Star starClass={system.starClass} />
      <pointLight intensity={3.2} decay={0} />
      <ambientLight intensity={0.05} />
      {worlds.map((world) => (
        <group key={world.index}>
          <OrbitPath
            // Dashes are fixed when the line is created.
            key={String(world.index === selected)}
            radius={world.orbitRadius}
            selected={world.index === selected}
          />
          <MovingWorld
            {...shared}
            world={world}
            star={star}
            systemName={system.name}
            labelled={active && shared.labelled}
            selected={world.index === selected}
          />
        </group>
      ))}
    </group>
  );
}

/** By the first letter of the spectral class. */
const starColours: Readonly<Record<string, `--${string}`>> = {
  A: "--nx-text-100",
  G: "--nx-warning",
  K: "--nx-umbra-300",
  M: "--nx-umbra",
};

function Star({ starClass }: { starClass: string | undefined }) {
  const token = starColours[starClass?.charAt(0) ?? ""] ?? "--nx-aetherion-300";
  const core = useToken("--nx-text-100");
  const uniforms = useMemo(() => ({ uColour: { value: getTokenColour(token) } }), [token]);
  return (
    <>
      <mesh>
        <sphereGeometry args={[STAR_RADIUS, 48, 24]} />
        <meshBasicMaterial color={core} />
      </mesh>
      <Billboard>
        <mesh scale={STAR_RADIUS * 9}>
          <planeGeometry />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={worldVertexShader}
            fragmentShader={glowFragmentShader}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      </Billboard>
    </>
  );
}

const moonLook: WorldLook = {
  dark: "--nx-nebula-navy",
  mid: "--nx-text-500",
  light: "--nx-text-100",
  banded: false,
  rings: false,
  radius: MOON_RADIUS,
};
/** Pointer travel, in pixels, that still counts as a click and not a drag. */
const CLICK_TOLERANCE = 6;

interface MovingWorldProps {
  world: World;
  star: Point;
  systemName: string;
  focus: Focus;
  labelled: boolean;
  selected: boolean;
  rotationSpeed: number;
  onSelect: (id: string) => void;
}

function MovingWorld({
  world,
  star,
  systemName,
  focus,
  labelled,
  selected,
  rotationSpeed,
  onSelect,
}: MovingWorldProps) {
  const body = useRef<Group>(null);
  const moon = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const { planetId, look } = world;
  // The only world with survey textures and a charted moon.
  const isPrime = planetId === "aetherion-prime";
  const planet = selected && focus.object.kind === "planet" ? focus.object : undefined;
  const onMoon = selected && !planet;

  useFrame(({ clock }) => {
    body.current?.position.set(...getWorldOffset(world, clock.elapsedTime));
    moon.current?.position.set(...getMoonOffset(clock.elapsedTime));
  });

  const painted = (
    <PaintedWorld look={look} seed={world.index} star={star} rotationSpeed={rotationSpeed * 1.5} />
  );
  return (
    <group ref={body}>
      <group
        onClick={(event) => {
          if (!planetId || event.delta > CLICK_TOLERANCE) return;
          event.stopPropagation();
          onSelect(planetId);
        }}
        onPointerOver={() => setHovered(planetId !== undefined)}
        onPointerOut={() => setHovered(false)}
      >
        {isPrime ? (
          <Suspense fallback={painted}>
            <PlanetSphere
              textures={planetTextures["aetherion-prime"]}
              atmosphere={{ colour: "--nx-aetherion-300", intensity: 0.6 }}
              lightPosition={star}
              radius={look.radius}
              // Axial tilt of 18°, as on the planet page.
              rotation={[0.12, Math.PI, -0.314]}
              rotationSpeed={rotationSpeed}
            />
          </Suspense>
        ) : (
          painted
        )}
      </group>

      {isPrime && (
        <group ref={moon}>
          <PaintedWorld look={moonLook} seed={9} star={star} rotationSpeed={0} />
          {planet && labelled && <WorldLabel name="Ilos · Moon" id="ilos" onSelect={onSelect} />}
          {onMoon && <Reticle radius={MOON_RADIUS} tag="Locked · Ilos" />}
        </group>
      )}
      {world.name && !selected && (labelled || hovered) && (
        <WorldLabel name={world.name} id={planetId} highlighted={hovered} onSelect={onSelect} />
      )}
      {planet && (
        <Reticle
          radius={look.radius * (look.rings ? 1.7 : 1)}
          tag={`Locked · ${[systemName, world.numeral].filter(Boolean).join(" ")}`}
          readout={[
            planet.metrics.orbitAu && `Orbit ${planet.metrics.orbitAu} AU`,
            planet.metrics.orbitalPeriodDays && `Period ${planet.metrics.orbitalPeriodDays} d`,
          ]
            .filter(Boolean)
            .join("   ")}
        />
      )}
    </group>
  );
}

interface WorldLabelProps {
  name: string;
  /** Worlds without a record are named but cannot be opened. */
  id: string | undefined;
  highlighted?: boolean;
  onSelect: (id: string) => void;
}

function WorldLabel({ name, id, highlighted = false, onSelect }: WorldLabelProps) {
  return (
    <Html zIndexRange={[4, 0]} wrapperClass="select-none">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        data-marker={id}
        disabled={!id}
        onClick={() => id && onSelect(id)}
        className={cn(
          "block translate-x-5 -translate-y-1/2 px-1 py-1.5 type-data-s whitespace-nowrap transition-colors duration-fast",
          id ? "text-ink hover:text-signal" : "text-ink-muted",
          highlighted && "text-signal",
        )}
      >
        {name}
      </button>
    </Html>
  );
}
