"use client";

import dynamic from "next/dynamic";
import { SystemStill } from "./system-still";

/** The orbits of the system from SystemSelection. three.js loads after the still has painted. */
export const SystemVisual = dynamic(() => import("../scene/orbit-scene"), {
  ssr: false,
  loading: () => <SystemStill />,
});
