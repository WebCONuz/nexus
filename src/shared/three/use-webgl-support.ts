"use client";

import { useSyncExternalStore } from "react";

let supported: boolean | undefined;
let started = false;
const listeners = new Set<() => void>();

function settle(value: boolean) {
  supported = value;
  listeners.forEach((listener) => listener());
}

/**
 * Waits until the page is on screen. The GPU starts WebGL and draws the page one after the other,
 * so an early start would hold back the first paint.
 */
function afterFirstPaint(callback: () => void) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    observer?.disconnect();
    clearTimeout(timer);
    callback();
  };
  // For browsers that report no paints, and pages opened in the background.
  const timer = setTimeout(run, 3000);
  const observer = globalThis.PerformanceObserver?.supportedEntryTypes?.includes("paint")
    ? new PerformanceObserver((list) => {
        if (list.getEntriesByName("first-contentful-paint").length > 0) run();
      })
    : undefined;
  observer?.observe({ type: "paint", buffered: true });
}

/** Also runs as the text of a worker, so it can use nothing from this file. */
function probe(canvas: HTMLCanvasElement | OffscreenCanvas): boolean {
  const context = canvas.getContext("webgl2") as WebGL2RenderingContext | null;
  // Browsers cap live contexts. Release the probe immediately.
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

/**
 * The first context of a page starts the browser's GPU process, which can take over a second.
 * A worker waits for it, so the page stays responsive.
 */
function detectWebGL() {
  const probeHere = () => settle(probe(document.createElement("canvas")));
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return probeHere();
  const source = `postMessage((${probe.toString()})(new OffscreenCanvas(1, 1)))`;
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const worker = new Worker(url);
  const finish = () => {
    worker.terminate();
    URL.revokeObjectURL(url);
  };
  worker.onmessage = ({ data }: MessageEvent<boolean>) => {
    finish();
    // Some browsers have WebGL in the page but not in workers.
    if (data) settle(true);
    else probeHere();
  };
  worker.onerror = () => {
    finish();
    probeHere();
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    afterFirstPaint(detectWebGL);
  }
  return () => void listeners.delete(listener);
}

/** False during SSR and until the answer is known, so the static fallback shows first. */
export const useWebGLSupport = () =>
  useSyncExternalStore(
    subscribe,
    () => supported ?? false,
    () => false,
  );
