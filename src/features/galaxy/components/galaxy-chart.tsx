"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { getObjectHref } from "@/entities/catalog";
import type { ExplorationStatus, GalaxyId } from "@/entities/core";
import { getEntityArtwork } from "@/shared/config/assets";
import { ArrowRightIcon, PlusIcon, ResetIcon, ZoomOutIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { createRandom } from "@/shared/lib/random";
import { ButtonLink, GlassPanel, IconButton, Tooltip } from "@/shared/ui";
import {
  CHART,
  describeObject,
  describePlace,
  describeStatus,
  getChartNodes,
  getChartRoutes,
  type ChartNode,
  type ChartPoint,
} from "../model/chart";
import { centreOn, homeView, panBy, ZOOM, zoomBy } from "../model/chart-view";
import { useChartView } from "./use-chart-view";

/** Place on the chart as CSS. The variables are set on the layer that holds everything. */
const at = ({ x, y }: ChartPoint): CSSProperties => ({
  left: `calc(50% + (${x} - var(--chart-x)) * var(--chart-unit))`,
  top: `calc(50% + (${y} - var(--chart-y)) * var(--chart-unit))`,
});
const sized = (width: number, height: number): CSSProperties => ({
  width: `calc(${width} * var(--chart-unit))`,
  height: `calc(${height} * var(--chart-unit))`,
});

/** Grid and stars reach beyond the chart, so panning never shows an edge. */
const SKY = { x: -600, y: -320, width: 2400, height: 1280 } as const;
const GRID_STEP = 80;

const gridPath = (() => {
  let path = "";
  for (let x = SKY.x + 40; x < SKY.x + SKY.width; x += GRID_STEP) path += `M${x} ${SKY.y}v1280`;
  for (let y = SKY.y; y < SKY.y + SKY.height; y += GRID_STEP) path += `M${SKY.x} ${y}h2400`;
  return path;
})();

const stars = (() => {
  const random = createRandom(11);
  return Array.from({ length: 260 }, () => ({
    x: Math.round(SKY.x + random() * SKY.width),
    y: Math.round(SKY.y + random() * SKY.height),
    radius: Number((0.35 + random() ** 4 * 1.1).toFixed(2)),
    opacity: Number((0.2 + random() * 0.6).toFixed(2)),
  }));
})();

const ringColour: Record<ExplorationStatus, string> = {
  explored: "text-explored",
  partial: "text-partial",
  restricted: "text-restricted",
  uncharted: "text-uncharted",
  "new-signal": "text-new-signal",
};

/** Pixels per press of an arrow key. */
const KEY_STEP = 60;
const arrows: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};

export interface GalaxyChartProps {
  galaxyId: GalaxyId;
  name: string;
}

/** Pannable map of a galaxy with its routes, and the record of the selected object. */
export function GalaxyChart({ galaxyId, name }: GalaxyChartProps) {
  const frame = useRef<HTMLDivElement>(null);
  const { view, gliding, cursor, glide, handlers } = useChartView(frame);
  const nodes = getChartNodes(galaxyId);
  const [selectedId, setSelectedId] = useState(nodes[0]?.object.id);
  const selected = nodes.find(({ object }) => object.id === selectedId);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const arrow = arrows[event.key];
    const { clientWidth: width, clientHeight: height } = event.currentTarget;
    if (arrow) glide((current) => panBy(current, ...arrow, { width, height }));
    else if (event.key === "+" || event.key === "=") glide((current) => zoomBy(current, ZOOM.step));
    else if (event.key === "-") glide((current) => zoomBy(current, 1 / ZOOM.step));
    else return;
    event.preventDefault();
  };

  return (
    <div className="relative mt-10">
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label={`Map of ${name}. Arrow keys move it, plus and minus zoom.`}
        data-part="chart"
        onKeyDown={onKeyDown}
        {...handlers}
        className="@container-[size] relative isolate h-90 cursor-grab touch-pan-y overflow-hidden rounded-xl border border-line-subtle bg-scene select-none active:cursor-grabbing md:h-160"
      >
        <div
          className={cn("absolute inset-0", gliding && "chart-glide")}
          style={
            {
              "--chart-x": view.x,
              "--chart-y": view.y,
              "--chart-zoom": view.zoom,
              "--chart-unit": `calc(max(100cqw / ${CHART.width}, 100cqh / ${CHART.height}) * var(--chart-zoom))`,
            } as CSSProperties
          }
        >
          <div
            className="absolute mask-radial-from-5% mask-radial-to-95% mask-radial-closest-side opacity-75"
            style={{ ...at({ x: 100, y: 40 }), ...sized(1000, 560) }}
          >
            <Image
              src={getEntityArtwork(galaxyId).src}
              alt=""
              fill
              draggable={false}
              sizes="(max-width: 767px) 200vw, 1600px"
              className="object-cover"
            />
          </div>
          <svg
            aria-hidden
            viewBox={`${SKY.x} ${SKY.y} ${SKY.width} ${SKY.height}`}
            className="pointer-events-none absolute"
            style={{ ...at(SKY), ...sized(SKY.width, SKY.height) }}
          >
            {stars.map(({ x, y, radius, opacity }, index) => (
              <circle key={index} cx={x} cy={y} r={radius} opacity={opacity} className="fill-ink" />
            ))}
            <path d={gridPath} className="stroke-ink/5" vectorEffect="non-scaling-stroke" />
            {getChartRoutes(galaxyId).map(({ id, from, to, signal }) => (
              <line
                key={id}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                vectorEffect="non-scaling-stroke"
                strokeWidth={signal ? 2 : 1}
                className={cn(signal ? "animate-flow stroke-signal" : "stroke-ink/25")}
                strokeDasharray={signal ? "6 6" : undefined}
              />
            ))}
          </svg>
          <ul aria-label={`Objects on the map of ${name}`}>
            {nodes.map((node) => (
              <li key={node.object.id} className="absolute size-0" style={at(node)}>
                <ChartMarker
                  node={node}
                  selected={node === selected || node.object.id === selectedId}
                  onSelect={() => setSelectedId(node.object.id)}
                  // Tabbing to a marker outside the window brings it in.
                  onReveal={() => glide((current) => centreOn(current, node))}
                />
              </li>
            ))}
          </ul>
        </div>

        <p
          data-part="cursor"
          className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-line bg-canvas/70 px-3 py-2 type-data-s whitespace-nowrap text-ink-secondary md:bottom-6 md:left-6"
        >
          <span className="max-md:hidden">{cursor ? "CURSOR " : "CENTRE "}</span>
          {describePlace(galaxyId, cursor ?? view)}
          <span className="max-md:hidden"> · ZOOM {view.zoom.toFixed(1)}×</span>
        </p>
      </div>

      <GlassPanel
        radius="full"
        role="group"
        aria-label="Map controls"
        className="absolute! top-86 right-4 flex -translate-y-full flex-col gap-0.5 p-1 md:top-auto md:right-6 md:bottom-6 md:translate-y-0"
      >
        <IconButton
          variant="ghost"
          size="sm"
          icon={PlusIcon}
          label="Zoom in"
          disabled={view.zoom >= ZOOM.max}
          onClick={() => glide((current) => zoomBy(current, ZOOM.step))}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={ZoomOutIcon}
          label="Zoom out"
          disabled={view.zoom <= ZOOM.min}
          onClick={() => glide((current) => zoomBy(current, 1 / ZOOM.step))}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={ResetIcon}
          label="Reset the map"
          onClick={() => glide(() => homeView)}
        />
      </GlassPanel>

      {selected && (
        <GlassPanel
          role="region"
          aria-live="polite"
          aria-label="Selected object"
          className="mt-4 p-5 md:absolute! md:top-6 md:left-6 md:mt-0 md:w-70"
        >
          <div className="flex items-center gap-3">
            <MarkerSymbol node={selected} />
            <div className="min-w-0">
              <h3 className="type-label-m">{selected.object.name}</h3>
              <p className="mt-0.5 type-data-s text-ink-muted">{describeObject(selected.object)}</p>
            </div>
          </div>
          <p className="mt-4 text-ink-secondary type-body-s">{selected.object.summary}</p>
          <ButtonLink
            href={getObjectHref(selected.object)}
            variant="glass"
            icon={ArrowRightIcon}
            className="mt-4"
          >
            {selected.object.kind === "star-system" ? "Open system" : "Open record"}
          </ButtonLink>
        </GlassPanel>
      )}
    </div>
  );
}

const isOnSignalRoute = ({ object }: ChartNode) =>
  object.kind === "star-system" && object.onSignalRoute;

function MarkerSymbol({ node, selected = false }: { node: ChartNode; selected?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-5 shrink-0 items-center justify-center rounded-full border border-current bg-canvas/50 transition-transform duration-fast group-hover:scale-120",
        isOnSignalRoute(node) ? "text-signal" : ringColour[node.object.status],
      )}
    >
      <span className="size-1.5 rounded-full bg-ink" />
      {selected && (
        <>
          <span className="absolute -inset-2 rounded-full border border-current/60" />
          <span className="absolute -inset-4 rounded-full border border-current/25" />
        </>
      )}
    </span>
  );
}

interface ChartMarkerProps {
  node: ChartNode;
  selected: boolean;
  onSelect: () => void;
  onReveal: () => void;
}

function ChartMarker({ node, selected, onSelect, onReveal }: ChartMarkerProps) {
  const { object } = node;
  return (
    <Tooltip title={object.name} detail={describeStatus(object)}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${object.name}, ${describeStatus(object)}`}
        data-marker={object.id}
        onClick={onSelect}
        onDoubleClick={(event) => event.stopPropagation()}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) onReveal();
        }}
        className="group absolute flex size-9 -translate-1/2 items-center justify-center rounded-full"
      >
        <MarkerSymbol node={node} selected={selected} />
        <span
          className={cn(
            "pointer-events-none absolute left-full type-data-s whitespace-nowrap text-shadow-[0_0_6px_var(--nx-space-black)]",
            selected ? "ml-2 text-ink" : "text-ink-secondary max-md:text-[10px]",
          )}
        >
          {object.name}
        </span>
      </button>
    </Tooltip>
  );
}
