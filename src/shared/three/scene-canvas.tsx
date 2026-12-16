"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useInView } from "motion/react";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { flags } from "@/shared/config/flags";
import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/motion";
import { useQualityPreset } from "./quality";
import { useWebGLSupport } from "./use-webgl-support";

const SceneDebug = flags.sceneDebug ? lazy(() => import("./scene-debug")) : null;

export interface SceneCanvasProps {
  children: ReactNode;
  /** Still image behind the canvas. It stays when WebGL is missing or motion is reduced. */
  fallback: ReactNode;
  camera?: CanvasProps["camera"];
  /** Describes the scene to assistive tech. Leave out when the scene is decoration. */
  label?: string;
  className?: string;
}

/**
 * Wrapper for every 3D scene: static fallback, adaptive resolution, a pause while off-screen, and
 * a cross-fade once textures are ready.
 */
export function SceneCanvas({ children, fallback, camera, label, className }: SceneCanvasProps) {
  const container = useRef<HTMLDivElement>(null);
  const inView = useInView(container, { margin: "100px" });
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion();
  const { maxDpr, antialias } = useQualityPreset();
  // Share of the allowed resolution, 0–1. PerformanceMonitor moves it with the frame rate.
  const [dprFactor, setDprFactor] = useState(1);
  const [ready, setReady] = useState(false);

  const live = webgl && !reduced;
  const debug = live && SceneDebug && new URLSearchParams(window.location.search).has("debug");

  return (
    <div
      ref={container}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("relative isolate", className)}
    >
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-1000",
          live && ready && "opacity-0",
        )}
      >
        {fallback}
      </div>
      {live && (
        <Canvas
          // Antialiasing is fixed when the context is created.
          key={String(antialias)}
          camera={camera}
          dpr={Math.min(window.devicePixelRatio, maxDpr) * dprFactor}
          frameloop={inView ? "always" : "never"}
          gl={{ antialias, alpha: true, powerPreference: "high-performance" }}
          className={cn(
            "absolute! inset-0 transition-opacity duration-1000",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <PerformanceMonitor
            flipflops={3}
            onChange={({ factor }) => setDprFactor(0.6 + 0.4 * factor)}
            onFallback={() => setDprFactor(0.6)}
          >
            <Suspense fallback={null}>
              {children}
              <ReadySignal onReady={() => setReady(true)} />
            </Suspense>
            {debug && SceneDebug && (
              <Suspense fallback={null}>
                <SceneDebug />
              </Suspense>
            )}
          </PerformanceMonitor>
        </Canvas>
      )}
    </div>
  );
}

/** Mounts together with its Suspense siblings, which is when their textures have loaded. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
    // Report once. The callback only flips a flag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
