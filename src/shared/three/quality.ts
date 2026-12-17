"use client";

import { createContext, use } from "react";

export const renderQualities = ["low", "medium", "high", "ultra"] as const;
export type RenderQuality = (typeof renderQualities)[number];

export interface QualityPreset {
  maxDpr: number;
  bloom: boolean;
  antialias: boolean;
  /** Points in a focused galaxy. */
  galaxyPoints: number;
  /** Sphere segments for planets. */
  planetSegments: number;
}

export const qualityPresets: Record<RenderQuality, QualityPreset> = {
  low: { maxDpr: 1, bloom: false, antialias: false, galaxyPoints: 30_000, planetSegments: 48 },
  medium: { maxDpr: 1.25, bloom: false, antialias: true, galaxyPoints: 60_000, planetSegments: 64 },
  high: { maxDpr: 1.5, bloom: true, antialias: true, galaxyPoints: 90_000, planetSegments: 96 },
  ultra: { maxDpr: 2, bloom: true, antialias: true, galaxyPoints: 120_000, planetSegments: 128 },
};

export interface SceneSettings {
  quality: RenderQuality;
  starCount: number;
  /** Turn per drag, where 1 is normal. Negative when a drag moves the camera, not the scene. */
  dragSpeed: number;
}

export const SceneSettingsContext = createContext<SceneSettings>({
  quality: "high",
  starCount: 20_000,
  dragSpeed: 1,
});

export const useSceneSettings = () => use(SceneSettingsContext);
export const useQualityPreset = () => qualityPresets[useSceneSettings().quality];
