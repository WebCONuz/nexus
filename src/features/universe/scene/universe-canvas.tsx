"use client";

import dynamic from "next/dynamic";
import { UniverseFallback } from "./universe-fallback";

/** Keeps three.js out of the server bundle and out of the first load. */
export const UniverseCanvas = dynamic(() => import("./universe-scene"), {
  ssr: false,
  loading: () => <UniverseFallback />,
});
