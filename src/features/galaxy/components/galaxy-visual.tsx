"use client";

import dynamic from "next/dynamic";
import { createContext, useContext } from "react";
import type { GalaxyId } from "@/entities/core";
import { GalaxyStill } from "./galaxy-still";

/** The loading state of a dynamic import gets no props, so it reads the galaxy from here. */
const LoadingGalaxy = createContext<GalaxyId>("somon-yoli");

function LoadingStill() {
  return <GalaxyStill galaxyId={useContext(LoadingGalaxy)} />;
}

const GalaxyScene = dynamic(() => import("../scene/galaxy-scene"), {
  ssr: false,
  loading: LoadingStill,
});

/** The galaxy as a live point cloud. three.js loads after the still has painted. */
export function GalaxyVisual({ galaxyId }: { galaxyId: GalaxyId }) {
  return (
    <LoadingGalaxy value={galaxyId}>
      <GalaxyScene galaxyId={galaxyId} />
    </LoadingGalaxy>
  );
}
