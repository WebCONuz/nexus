"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import { MathUtils, type Group } from "three";
import { getArtwork, type GalaxyId } from "@/entities/core";
import { galaxyLooks, getGalaxy } from "@/entities/galaxy";
import { useIsMobile } from "@/shared/hooks";
import { useMotionPreferences } from "@/shared/motion";
import { GalaxyDisc, GalaxyPoints, SceneCanvas, Starfield } from "@/shared/three";
import { useQualityPreset } from "@/shared/three/quality";
import { GalaxyStill } from "../components/galaxy-still";

const CAMERA = { distance: 24, fov: 35 } as const;
const RADIUS = 8;
/** Share of a full galaxy's points. A black hole and a deep field have no arms to draw. */
const density: Record<GalaxyId, number> = {
  "somon-yoli": 1,
  andromeda: 0.8,
  "messier-87": 0,
  "uzoq-koinot": 0,
};
/** Photographs that only make sense from the front. */
const flat: readonly GalaxyId[] = ["messier-87", "uzoq-koinot"];

/** One galaxy, seen from above its plane. It leans a little towards the pointer. */
export default function GalaxyScene({ galaxyId }: { galaxyId: GalaxyId }) {
  const { galaxyPoints } = useQualityPreset();
  const { level } = useMotionPreferences();
  // The same points on a small screen add up to a white core.
  const narrow = useIsMobile();
  const frontal = flat.includes(galaxyId);
  const rotationSpeed = level === "minimal" || frontal ? 0 : 0.015;
  return (
    <SceneCanvas
      fallback={<GalaxyStill galaxyId={galaxyId} />}
      camera={{ position: [0, 0, CAMERA.distance], fov: CAMERA.fov, near: 0.1, far: 300 }}
      className="size-full"
    >
      <Starfield count={2500} />
      <Tilt rest={frontal ? FRONT : TILT} follow={level === "cinematic"}>
        <GalaxyDisc
          texture={getArtwork(getGalaxy(galaxyId)).src}
          radius={RADIUS}
          opacity={0.75}
          rotationSpeed={rotationSpeed}
        />
        <GalaxyPoints
          {...galaxyLooks[galaxyId]}
          count={Math.round(galaxyPoints * density[galaxyId])}
          radius={RADIUS}
          opacity={narrow ? 0.2 : 0.45}
          rotationSpeed={rotationSpeed}
        />
      </Tilt>
    </SceneCanvas>
  );
}

const TILT = { x: 0.82, z: -0.3 } as const;
const FRONT = { x: 1.5, z: 0 } as const;

/** Places the disc beside the title on wide screens and above it on narrow ones. */
function Tilt({
  rest,
  follow,
  children,
}: {
  rest: { x: number; z: number };
  follow: boolean;
  children: ReactNode;
}) {
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const aspect = useThree(({ size }) => size.width / size.height);
  const halfHeight = Math.tan(MathUtils.degToRad(CAMERA.fov / 2)) * CAMERA.distance;
  const wide = aspect > 1.1;

  // The text lies over the canvas, so the pointer is followed on the window.
  useEffect(() => {
    if (!follow) return;
    const track = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, [follow]);

  useFrame((_state, delta) => {
    if (!group.current) return;
    const { rotation } = group.current;
    rotation.x = MathUtils.damp(rotation.x, rest.x + pointer.current.y * 0.08, 2, delta);
    rotation.z = MathUtils.damp(rotation.z, rest.z - pointer.current.x * 0.06, 2, delta);
  });

  return (
    <group
      ref={group}
      position={wide ? [halfHeight * aspect * 0.34, 0.6, 0] : [0, halfHeight * 0.62, 0]}
      rotation={[rest.x, 0, rest.z]}
      scale={wide ? 1 : Math.max(0.5, aspect * 0.95)}
    >
      {children}
    </group>
  );
}
