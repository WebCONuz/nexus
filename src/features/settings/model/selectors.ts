"use client";

import type { CSSProperties } from "react";
import { useSettingsStore, type Settings } from "./store";

export const useUnits = () => useSettingsStore((state) => state.units);

/** As the 3D scenes expect it: 1 is normal, negative is inverted. */
export const getDragSpeed = ({ dragSpeed, invertDrag }: Settings) =>
  (dragSpeed / 100) * (invertDrag ? -1 : 1);

/** For an element with the `hud` utility. */
export const useHudStyle = () => {
  const opacity = useSettingsStore((state) => state.hudOpacity);
  return { "--hud-opacity": opacity / 100 } as CSSProperties;
};
