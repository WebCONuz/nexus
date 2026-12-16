"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ComponentRef } from "react";
import { QuadraticBezierCurve3, Vector3, type Group } from "three";
import { useToken } from "@/shared/three";

const SEGMENTS = 64;
/** Seconds a pulse takes from one galaxy to the next. */
const TRAVEL_TIME = 7;

export interface SignalRouteProps {
  from: readonly [number, number, number];
  to: readonly [number, number, number];
  confirmed: boolean;
  /** 0–1, so pulses on different routes do not move together. */
  phase: number;
  animated: boolean;
}

/** Arc over the galactic plane with a pulse running along it. */
export function SignalRoute({ from, to, confirmed, phase, animated }: SignalRouteProps) {
  const line = useRef<ComponentRef<typeof Line>>(null);
  const pulse = useRef<Group>(null);
  const colour = useToken("--nx-signal-cyan");
  const white = useToken("--nx-text-100");

  const { curve, points } = useMemo(() => {
    const start = new Vector3(...from);
    const end = new Vector3(...to);
    const middle = start.clone().lerp(end, 0.5);
    middle.y += start.distanceTo(end) * 0.28;
    const arc = new QuadraticBezierCurve3(start, middle, end);
    return { curve: arc, points: arc.getPoints(SEGMENTS) };
  }, [from, to]);

  useFrame(({ clock }, delta) => {
    const progress = animated ? (clock.elapsedTime / TRAVEL_TIME + phase) % 1 : 0.5;
    if (pulse.current) curve.getPoint(progress, pulse.current.position);
    if (animated && line.current) line.current.material.dashOffset -= delta * 0.5;
  });

  return (
    <>
      <Line
        ref={line}
        points={points}
        color={colour}
        lineWidth={confirmed ? 1.4 : 1}
        dashed
        dashSize={confirmed ? 0.9 : 0.12}
        gapSize={confirmed ? 0.12 : 0.2}
        transparent
        opacity={confirmed ? 0.6 : 0.4}
        depthWrite={false}
      />
      <group ref={pulse}>
        <mesh>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color={white} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshBasicMaterial color={colour} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}
