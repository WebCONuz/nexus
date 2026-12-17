"use client";

import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef, type ComponentRef, type RefObject } from "react";
import { PerspectiveCamera, Spherical, Vector3 } from "three";
import { degrees, nearestAngle } from "@/shared/lib/angle";
import { durations, gsapEases } from "@/shared/motion";
import { gsap, ScrollTrigger } from "@/shared/motion/gsap";
import { useSceneSettings } from "@/shared/three/quality";
import { cameraDistance, mapGalaxies, OVERVIEW_TARGET, type MapView } from "../model/galaxy-map";

const HOME = { azimuth: 0, polar: degrees(62) };
const POLAR_RANGE = { min: degrees(25), max: degrees(80) };

interface MapCameraProps {
  view: MapView;
  /** The page element whose scroll position moves the camera forward. */
  track: RefObject<HTMLElement | null>;
}

/** Drag to orbit, page scroll to travel, and flights between galaxies. */
export function MapCamera({ view, track }: MapCameraProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { dragSpeed } = useSceneSettings();
  const get = useThree((state) => state.get);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const first = useRef(true);

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const { camera } = get();
    const offset = new Vector3().subVectors(camera.position, orbit.target);
    const current = new Spherical().setFromVector3(offset);
    const [x, y, z] = view.focus ? mapGalaxies[view.focus].position : OVERVIEW_TARGET;

    const pose = {
      x: orbit.target.x,
      y: orbit.target.y,
      z: orbit.target.z,
      distance: current.radius,
      azimuth: current.theta,
      polar: current.phi,
    };
    const turnHome = first.current || view.resetAngle;
    const flight = gsap.to(pose, {
      x,
      y,
      z,
      distance: cameraDistance(view, aspect),
      azimuth: turnHome ? nearestAngle(current.theta, HOME.azimuth) : current.theta,
      polar: turnHome ? HOME.polar : current.phi,
      // The first pose is a cut. It happens before the scene fades in.
      duration: first.current ? 0 : durations.camera,
      ease: gsapEases.inOut,
      onUpdate: () => {
        orbit.target.set(pose.x, pose.y, pose.z);
        camera.position
          .setFromSphericalCoords(pose.distance, pose.polar, pose.azimuth)
          .add(orbit.target);
        orbit.update();
      },
    });
    first.current = false;

    // A drag takes over from a flight.
    const stop = () => flight.kill();
    orbit.addEventListener("start", stop);
    return () => {
      orbit.removeEventListener("start", stop);
      flight.kill();
    };
  }, [view, aspect, get]);

  useEffect(() => {
    if (!track.current) return;
    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: "top bottom",
      end: "bottom top",
      onUpdate: ({ progress }) => travel(progress),
      onRefresh: ({ progress }) => travel(progress),
    });
    // Zoom is separate from the distance, so scrolling never fights a flight or a drag.
    function travel(progress: number) {
      const { camera } = get();
      if (!(camera instanceof PerspectiveCamera)) return;
      camera.zoom = 0.78 + 0.22 * Math.min(1, progress * 2) + 0.12 * Math.max(0, progress - 0.5);
      camera.updateProjectionMatrix();
    }
    return () => trigger.kill();
  }, [get, track]);

  useEffect(() => {
    // OrbitControls claims every touch. Leave vertical swipes to the page.
    get().gl.domElement.style.touchAction = "pan-y";
  }, [get]);

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      enableZoom={false}
      rotateSpeed={0.5 * dragSpeed}
      minPolarAngle={POLAR_RANGE.min}
      maxPolarAngle={POLAR_RANGE.max}
    />
  );
}
