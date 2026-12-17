"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type ComponentRef } from "react";
import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from "three";
import { getWorldOffset, type StarSystem, type World } from "@/entities/star-system";
import { degrees, nearestAngle } from "@/shared/lib/angle";
import { durations, gsapEases } from "@/shared/motion";
import { gsap } from "@/shared/motion/gsap";
import { useSceneSettings } from "@/shared/three/quality";
import type { OrbitClock } from "../model/orbit-clock";
import { getCameraPose, getCoveredWidth } from "../model/view";

const FIRST_AZIMUTH = degrees(20);
const POLAR_RANGE = { min: degrees(15), max: degrees(88) };
const target = new Vector3();
const scratch = new Vector3();

interface Flight {
  progress: { value: number };
  from: { target: Vector3; distance: number; polar: number; azimuth: number };
  to: { distance: number; polar: number; azimuth: number };
}

interface OrbitCameraProps {
  system: StarSystem;
  world: World | undefined;
  clock: OrbitClock;
  /** On narrow screens a swipe changes the range, so the overview cannot be turned. */
  ranged: boolean;
  inner: boolean;
}

/**
 * Drag to orbit, flights between the system and its worlds, and a lock that carries the camera
 * along with a moving world. The page keeps the wheel.
 */
export function OrbitCamera({ system, world, clock, ranged, inner }: OrbitCameraProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { dragSpeed } = useSceneSettings();
  const flight = useRef<Flight | null>(null);
  const locked = useRef(new Vector3());
  /** The goal of the last flight, or null before the first pose. */
  const shown = useRef<{ world: World | undefined; inner: boolean } | null>(null);
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const { camera } = get();
    const pose = new Spherical().setFromVector3(scratch.subVectors(camera.position, orbit.target));
    const goal = getCameraPose(system, world, { width, height }, clock.now(), inner);
    const first = shown.current === null;
    // Only a new selection is a flight. The first pose and a new window size are cuts.
    const cut = first || (shown.current?.world === world && shown.current?.inner === inner);
    shown.current = { world, inner };

    const progress = { value: cut ? 1 : 0 };
    orbit.enabled = false;
    flight.current = {
      progress,
      from: {
        target: orbit.target.clone(),
        distance: pose.radius,
        polar: pose.phi,
        azimuth: pose.theta,
      },
      to: {
        distance: goal.distance,
        polar: goal.polar,
        azimuth: first ? FIRST_AZIMUTH : nearestAngle(pose.theta, goal.azimuth ?? pose.theta),
      },
    };
    if (cut) return;
    const tween = gsap.to(progress, {
      value: 1,
      duration: durations.camera,
      ease: gsapEases.inOut,
    });
    return () => {
      tween.kill();
    };
  }, [system, world, clock, width, height, inner, get]);

  useEffect(() => {
    // OrbitControls claims every touch. Leave vertical swipes to the page.
    get().gl.domElement.style.touchAction = "pan-y";
  }, [get]);

  useFrame(({ camera, size }) => {
    const orbit = controls.current;
    if (!orbit || !(camera instanceof PerspectiveCamera)) return;
    if (world) target.set(...getWorldOffset(world, clock.now()));
    else target.set(0, 0, 0);

    const current = flight.current;
    if (current) {
      const { from, to } = current;
      const t = current.progress.value;
      // On a log scale, so a dive does not rush at the end.
      const distance = from.distance * (to.distance / from.distance) ** t;
      const travelled = to.distance - from.distance;
      // The target moves with the distance, which keeps the goal on the screen all the way.
      const reach = Math.abs(travelled) < 0.01 ? t : (distance - from.distance) / travelled;
      orbit.target.lerpVectors(from.target, target, MathUtils.lerp(t, reach, 0.85));
      camera.position
        .setFromSphericalCoords(
          distance,
          MathUtils.lerp(from.polar, to.polar, t),
          MathUtils.lerp(from.azimuth, to.azimuth, t),
        )
        .add(orbit.target);
      camera.lookAt(orbit.target);
      if (t === 1) {
        flight.current = null;
        orbit.enabled = true;
      }
    } else {
      scratch.subVectors(target, locked.current);
      camera.position.add(scratch);
      orbit.target.add(scratch);
    }
    locked.current.copy(target);

    // Centres the picture in the space beside the text panel.
    const shift = getCoveredWidth(size.width) / 2;
    camera.setViewOffset(size.width, size.height, -shift, 0, size.width, size.height);
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.5 * dragSpeed}
      enableRotate={!ranged || world !== undefined}
      enablePan={false}
      enableZoom={false}
      minPolarAngle={POLAR_RANGE.min}
      maxPolarAngle={POLAR_RANGE.max}
    />
  );
}
