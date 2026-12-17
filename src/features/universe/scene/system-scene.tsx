"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import type { Group } from "three";
import { getMoonsByPlanet } from "@/entities/deep-sky";
import {
  getMoonCount,
  getMoonOffset,
  getStarColour,
  getWorldOffset,
  getWorlds,
  MOON_RADIUS,
  STAR_RADIUS,
  type StarSystem,
  type World,
  type WorldLook,
} from "@/entities/star-system";
import { getPlanetLook } from "@/entities/planet";
import { planetTextures } from "@/shared/config/assets";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { formatLength } from "@/shared/lib/units";
import { formatNumber } from "@/shared/lib/format";
import { OrbitPath, PaintedWorld, PlanetSphere, Star } from "@/shared/three";
import type { Focus } from "../model/focus";
import { getSystemPosition, type Point } from "../model/layout";
import { Reticle } from "./reticle";

const texts = messages.universe;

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
      <Star
        radius={STAR_RADIUS}
        colour={getStarColour(system)}
        texture={system.id === "quyosh-tizimi" ? planetTextures.quyosh.albedo : undefined}
      />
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
            labelled={active && shared.labelled}
            selected={world.index === selected}
          />
        </group>
      ))}
    </group>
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
  focus: Focus;
  labelled: boolean;
  selected: boolean;
  rotationSpeed: number;
  onSelect: (id: string) => void;
}

function MovingWorld({
  world,
  star,
  focus,
  labelled,
  selected,
  rotationSpeed,
  onSelect,
}: MovingWorldProps) {
  const body = useRef<Group>(null);
  const moons = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const { planetId, look } = world;
  const planet = selected && focus.object.kind === "planet" ? focus.object : undefined;
  /** The moon with a record of its own is the first one. */
  const [charted] = planetId ? getMoonsByPlanet(planetId) : [];

  useFrame(({ clock }) => {
    body.current?.position.set(...getWorldOffset(world, clock.elapsedTime));
    moons.current?.children.forEach((moon, order) =>
      moon.position.set(...getMoonOffset(clock.elapsedTime, order)),
    );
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
        {planetId ? (
          <Suspense fallback={painted}>
            <TexturedWorld
              planetId={planetId}
              star={star}
              radius={look.radius}
              rotationSpeed={rotationSpeed}
            />
          </Suspense>
        ) : (
          painted
        )}
      </group>

      <group ref={moons}>
        {Array.from({ length: getMoonCount(world) }, (_, order) => (
          <group key={order}>
            <PaintedWorld look={moonLook} seed={9 + order} star={star} rotationSpeed={0} />
            {charted && order === 0 && planet && labelled && (
              <WorldLabel name={charted.name} id={charted.id} onSelect={onSelect} />
            )}
            {charted && order === 0 && focus.object.id === charted.id && (
              <Reticle radius={MOON_RADIUS} tag={texts.locked(charted.name)} />
            )}
          </group>
        ))}
      </group>
      {world.name && !selected && (labelled || hovered) && (
        <WorldLabel name={world.name} id={planetId} highlighted={hovered} onSelect={onSelect} />
      )}
      {planet && (
        <Reticle
          radius={look.radius * (look.rings ? 1.7 : 1)}
          tag={texts.locked(planet.name)}
          readout={[
            texts.orbit(formatLength(planet.distanceFromSunMlnKm * 1e6)),
            texts.period(formatNumber(planet.yearDays)),
          ].join("   ")}
        />
      )}
    </group>
  );
}

interface TexturedWorldProps {
  planetId: string;
  star: Point;
  radius: number;
  rotationSpeed: number;
}

/** The same sphere as on the planet's own page. */
function TexturedWorld({ planetId, star, radius, rotationSpeed }: TexturedWorldProps) {
  const { textures, atmosphere, rotation, cloudiness, relief } = getPlanetLook(planetId);
  return (
    <PlanetSphere
      textures={textures}
      cloudiness={cloudiness}
      relief={relief}
      atmosphere={atmosphere}
      lightPosition={star}
      radius={radius}
      rotation={[...rotation]}
      rotationSpeed={rotationSpeed}
    />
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
