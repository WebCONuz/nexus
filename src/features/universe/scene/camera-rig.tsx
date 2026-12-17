"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useImperativeHandle, useRef, type ComponentRef, type Ref } from "react";
import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from "three";
import { nearestAngle } from "@/shared/lib/angle";
import { gsapEases, useMotionPreferences } from "@/shared/motion";
import { gsap } from "@/shared/motion/gsap";
import { useSceneSettings } from "@/shared/three/quality";
import { publishCamera } from "../model/camera-store";
import type { Focus, Layer } from "../model/focus";
import { getCameraView, getPanelShift, getTarget } from "../model/view";

/** Seconds. Flights between scales take longer. */
const FLIGHT = { near: 1.4, far: 2.1 };
const ZOOM_STEP = 0.7;
const scratch = new Vector3();

export interface CameraHandle {
  /** Positive moves closer. */
  zoomBy: (steps: number) => void;
}

interface CameraRigProps {
  focus: Focus;
  layer: Layer;
  /** Counts resets. A new value flies back to the default view of the same object. */
  resets: number;
  panelOpen: boolean;
  handle: Ref<CameraHandle>;
}

interface Flight {
  progress: { value: number };
  from: { target: Vector3; distance: number; polar: number; azimuth: number };
  to: { distance: number; polar: number; azimuth: number };
}

/**
 * Orbit controls, flights between objects, and a lock that carries the camera along with a moving
 * world. Distances are interpolated on a log scale: one flight can cross from galaxy to moon.
 */
export function CameraRig({ focus, layer, resets, panelOpen, handle }: CameraRigProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { dragSpeed } = useSceneSettings();
  const flight = useRef<Flight | null>(null);
  const locked = useRef(new Vector3());
  const started = useRef(false);
  const shift = useRef({ x: 0, y: 0 });
  const zoom = useRef<gsap.core.Tween | null>(null);
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const { level } = useMotionPreferences();
  const { range } = getCameraView(focus, layer, { width, height }, 0);

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const { camera, clock } = get();
    const view = getCameraView(focus, layer, { width, height }, clock.elapsedTime);
    const pose = new Spherical().setFromVector3(
      new Vector3().subVectors(camera.position, orbit.target),
    );
    zoom.current?.kill();
    orbit.enabled = false;

    // The first pose is a cut. It happens before the scene fades in.
    const progress = { value: started.current ? 0 : 1 };
    started.current = true;
    flight.current = {
      progress,
      from: {
        target: orbit.target.clone(),
        distance: pose.radius,
        polar: pose.phi,
        azimuth: pose.theta,
      },
      to: {
        distance: view.distance,
        polar: view.polar,
        azimuth: view.azimuth === undefined ? pose.theta : nearestAngle(pose.theta, view.azimuth),
      },
    };
    const crossesScales = Math.abs(Math.log(view.distance / pose.radius)) > 1.5;
    const tween = gsap.to(progress, {
      value: 1,
      duration: crossesScales ? FLIGHT.far : FLIGHT.near,
      ease: gsapEases.inOut,
    });
    return () => {
      tween.kill();
    };
  }, [focus, layer, resets, width, height, get]);

  useImperativeHandle(handle, () => ({
    zoomBy: (steps) => {
      const orbit = controls.current;
      if (!orbit || flight.current) return;
      const { camera } = get();
      const offset = new Vector3().subVectors(camera.position, orbit.target);
      const pose = { distance: offset.length() };
      zoom.current?.kill();
      zoom.current = gsap.to(pose, {
        distance: MathUtils.clamp(
          pose.distance * ZOOM_STEP ** steps,
          orbit.minDistance,
          orbit.maxDistance,
        ),
        duration: 0.45,
        ease: gsapEases.out,
        onUpdate: () => {
          offset.subVectors(camera.position, orbit.target).setLength(pose.distance);
          camera.position.addVectors(orbit.target, offset);
        },
      });
    },
  }));

  useEffect(() => () => void zoom.current?.kill(), []);

  useFrame(({ camera, clock, size }, delta) => {
    const orbit = controls.current;
    if (!orbit || !(camera instanceof PerspectiveCamera)) return;
    const target = new Vector3(...getTarget(focus, layer, clock.elapsedTime));

    const current = flight.current;
    if (current) {
      const { from, to } = current;
      const t = current.progress.value;
      const distance = from.distance * (to.distance / from.distance) ** t;
      const travelled = to.distance - from.distance;
      // The target moves with the distance, so a dive keeps its goal on the screen all the way.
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

    const goal = getPanelShift(panelOpen, size);
    const blend = Math.min(1, delta * 5);
    shift.current.x += (goal.x - shift.current.x) * blend;
    shift.current.y += (goal.y - shift.current.y) * blend;
    const { x, y } = shift.current;
    camera.setViewOffset(size.width, size.height, x, y, size.width, size.height);

    scratch.subVectors(camera.position, orbit.target);
    publishCamera({
      x: orbit.target.x,
      z: orbit.target.z,
      azimuth: Math.atan2(scratch.x, scratch.z),
      distance: scratch.length(),
      height: size.height,
    });
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.6 * dragSpeed}
      // Shift + drag. A locked world stays in the centre.
      enablePan={focus.level === "region"}
      minDistance={range.distance[0]}
      maxDistance={range.distance[1]}
      minPolarAngle={range.polar[0]}
      maxPolarAngle={range.polar[1]}
      autoRotate={level === "cinematic" && focus.level === "region"}
      autoRotateSpeed={0.12}
    />
  );
}
