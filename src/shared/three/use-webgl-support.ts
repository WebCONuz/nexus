"use client";

import { useSyncExternalStore } from "react";

let supported: boolean | undefined;

function detectWebGL(): boolean {
  if (supported === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    supported = context !== null;
    // Browsers cap live contexts. Release the probe immediately.
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}

const subscribe = () => () => undefined;

/** False during SSR, so the static fallback is what ships in the HTML. */
export const useWebGLSupport = () => useSyncExternalStore(subscribe, detectWebGL, () => false);
