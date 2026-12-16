"use client";

import { useEffect, useRef } from "react";
import { degrees } from "@/shared/lib/angle";
import { formatNumber } from "@/shared/lib/format";
import { useCameraStore, type CameraPose } from "../model/camera-store";
import { LIGHT_YEARS_PER_UNIT } from "../model/layout";
import { FIELD_OF_VIEW, getScaleBar } from "../model/view";

const MAX_WIDTH = 120;

/** Distance scale at the point the camera looks at. Follows the zoom. */
export function ScaleBar() {
  const bar = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const measure = (pose: CameraPose | null) => {
      if (!pose || !bar.current || !text.current) return;
      const unitsPerPixel =
        (2 * pose.distance * Math.tan(degrees(FIELD_OF_VIEW / 2))) / pose.height;
      const scale = getScaleBar(unitsPerPixel * LIGHT_YEARS_PER_UNIT, MAX_WIDTH);
      bar.current.style.width = `${scale.width}px`;
      text.current.textContent = `${formatNumber(scale.lightYears)} ly`;
    };
    measure(useCameraStore.getState().pose);
    return useCameraStore.subscribe(({ pose }) => measure(pose));
  }, []);

  return (
    <div aria-hidden className="type-data-s text-ink-muted">
      <div
        ref={bar}
        style={{ width: MAX_WIDTH }}
        className="h-2 border border-t-0 border-ink-muted"
      />
      <p className="mt-1.5">
        <span ref={text} /> · FOV {FIELD_OF_VIEW}°
      </p>
    </div>
  );
}
