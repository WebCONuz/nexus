"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3, type Group } from "three";
import type { PlanetDetail } from "@/entities/planet";
import { degrees } from "@/shared/lib/angle";

const outwards = new Vector3();
const centre = new Vector3();
const towardsCamera = new Vector3();
/** Cosine of the angle at which a label starts to fade, before its place turns out of sight. */
const EDGE = 0.25;

/** Names a place on the globe, and hides while the place is on the far side. */
export function PlaceLabel({ place }: { place: PlanetDetail["callouts"][number] }) {
  const anchor = useRef<Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const latitude = degrees(place.latitude);
  const longitude = degrees(place.longitude);

  useFrame(({ camera }) => {
    if (!anchor.current?.parent || !label.current) return;
    anchor.current.getWorldPosition(outwards);
    anchor.current.parent.getWorldPosition(centre);
    towardsCamera.subVectors(camera.position, centre).normalize();
    const facing = outwards.sub(centre).normalize().dot(towardsCamera);
    label.current.style.opacity = String(Math.min(1, Math.max(0, (facing - EDGE) * 6)));
  });

  return (
    <group
      ref={anchor}
      position={[
        Math.cos(latitude) * Math.cos(longitude),
        Math.sin(latitude),
        -Math.cos(latitude) * Math.sin(longitude),
      ]}
    >
      <Html zIndexRange={[4, 0]} wrapperClass="pointer-events-none max-lg:hidden">
        <div ref={label} className="relative -translate-y-1/2 opacity-0">
          <span className="absolute top-1/2 left-0 size-2 -translate-1/2 rounded-full bg-signal ring-4 ring-signal/25" />
          <span className="absolute top-1/2 left-0 h-px w-14 bg-ink/50" />
          <div className="ml-16 rounded-md border border-line bg-canvas/70 px-3 py-2 whitespace-nowrap">
            <p className="type-data-s text-signal">{place.label}</p>
            <p className="type-data-s text-ink-secondary">{place.value}</p>
          </div>
        </div>
      </Html>
    </group>
  );
}
