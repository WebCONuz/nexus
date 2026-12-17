"use client";

import { useEffect, useRef } from "react";
import { galaxies } from "@/entities/galaxy";
import type { GalaxyId } from "@/entities/core";
import { messages } from "@/shared/i18n";
import { GlassPanel } from "@/shared/ui";
import { useCameraStore, type CameraPose } from "../model/camera-store";
import { regions } from "../model/layout";
import { FIELD_OF_VIEW } from "../model/view";

const texts = messages.universe;

const fills: Record<GalaxyId, string> = {
  "somon-yoli": "fill-azure",
  andromeda: "fill-amethyst",
  "messier-87": "fill-ember",
  "uzoq-koinot": "fill-abyss",
};

/** The view cone, drawn pointing up and placed by a transform. */
const CONE = (() => {
  const half = (FIELD_OF_VIEW / 2 / 180) * Math.PI;
  const length = 15;
  const x = Math.sin(half) * length;
  const y = -Math.cos(half) * length;
  return `M0 0L${-x} ${y}A${length} ${length} 0 0 1 ${x} ${y}Z`;
})();

interface MinimapProps {
  currentId: string;
  onSelect: (id: string) => void;
}

/** Plan of the region from above, with the live position and direction of the camera. */
export function Minimap({ currentId, onSelect }: MinimapProps) {
  const camera = useRef<SVGGElement>(null);

  useEffect(() => {
    const place = (pose: CameraPose | null) => {
      if (!pose || !camera.current) return;
      const reach = Math.min(pose.distance, 16);
      const x = pose.x + Math.sin(pose.azimuth) * reach;
      const z = pose.z + Math.cos(pose.azimuth) * reach;
      const angle = (-pose.azimuth * 180) / Math.PI;
      camera.current.setAttribute("transform", `translate(${x} ${z}) rotate(${angle})`);
      camera.current.removeAttribute("visibility");
    };
    place(useCameraStore.getState().pose);
    return useCameraStore.subscribe(({ pose }) => place(pose));
  }, []);

  return (
    <GlassPanel radius="lg" className="h-37.5 w-55 overflow-hidden">
      <p className="absolute top-3 left-3.5 font-mono text-[10px] leading-3 text-ink-muted">
        {texts.minimap}
      </p>
      <svg
        viewBox="-38 -46 76 64"
        className="size-full"
        role="group"
        aria-label={texts.minimapLabel}
      >
        <path
          d="M-38 0H38M0 -46V18M-38 -18H38M-17 -46V18M17 -46V18"
          className="fill-none stroke-ink/6"
          strokeWidth={0.2}
        />
        <g ref={camera} visibility="hidden" className="pointer-events-none">
          <path d={CONE} className="fill-signal/14 stroke-signal/60" strokeWidth={0.3} />
          <circle r={1} className="fill-signal" />
        </g>
        {galaxies.map(({ id, name, galaxyId }) => {
          const { position, radius } = regions[galaxyId];
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-label={texts.focusOn(name)}
              aria-pressed={id === currentId}
              onClick={() => onSelect(id)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onSelect(id);
              }}
              transform={`translate(${position[0]} ${position[2]})`}
              className="group cursor-pointer outline-none"
            >
              <circle r={radius + 1} className="fill-transparent" />
              <ellipse
                rx={radius * 0.8}
                ry={radius * 0.45}
                className={`${fills[galaxyId]} opacity-35 transition-opacity duration-fast group-hover:opacity-60 group-focus-visible:stroke-signal group-aria-pressed:opacity-60`}
                strokeWidth={0.5}
              />
              <circle r={1} className="fill-ink" />
            </g>
          );
        })}
      </svg>
    </GlassPanel>
  );
}
