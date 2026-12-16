"use client";

import { Stats } from "@react-three/drei";
import { useControls } from "leva";

/** Loaded only in development with `?debug` in the URL. */
export default function SceneDebug() {
  const { axes, grid } = useControls("Scene", { axes: false, grid: false });
  return (
    <>
      <Stats className="top-auto! bottom-0!" />
      {axes && <axesHelper args={[10]} />}
      {grid && <gridHelper args={[60, 60]} />}
    </>
  );
}
