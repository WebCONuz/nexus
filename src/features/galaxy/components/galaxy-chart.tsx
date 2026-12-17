"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { getObjectHref } from "@/entities/catalog";
import { getArtwork } from "@/entities/core";
import { PlaceSymbol, type Galaxy } from "@/entities/galaxy";
import { useUnits } from "@/features/settings";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, PlusIcon, ResetIcon, ZoomOutIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatNumber } from "@/shared/lib/format";
import { createRandom } from "@/shared/lib/random";
import { convertDistances } from "@/shared/lib/units";
import { ButtonLink, GlassPanel, IconButton, Tooltip } from "@/shared/ui";
import {
  CHART,
  CHART_RADIUS,
  getChartNodes,
  type ChartNode,
  type ChartPoint,
} from "../model/chart";
import { centreOn, homeView, panBy, ZOOM, zoomBy } from "../model/chart-view";
import { useChartView } from "./use-chart-view";

const texts = messages.galaxy.map;
/** The photograph is a square. The galaxy fills most of it. */
const PHOTO = CHART_RADIUS * 2.3;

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

/** Pixels per press of an arrow key. */
const KEY_STEP = 60;
const arrows: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};

/** Pannable map of a galaxy, and the record of the selected place. */
export function GalaxyChart({ galaxy }: { galaxy: Galaxy }) {
  const { name } = galaxy;
  const unit = useUnits();
  const frame = useRef<HTMLDivElement>(null);
  const { view, gliding, glide, handlers } = useChartView(frame);
  const nodes = getChartNodes(galaxy);
  const [selectedId, setSelectedId] = useState(nodes[0]?.place.id);
  const selected = nodes.find(({ place }) => place.id === selectedId);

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
        aria-label={texts.label(name)}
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
            className="absolute mask-radial-from-40% mask-radial-to-100% mask-radial-closest-side opacity-75"
            style={{
              ...at({ x: (CHART.width - PHOTO) / 2, y: (CHART.height - PHOTO) / 2 }),
              ...sized(PHOTO, PHOTO),
            }}
          >
            <Image
              src={getArtwork(galaxy).src}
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
          </svg>
          <ul aria-label={texts.objects(name)}>
            {nodes.map((node) => (
              <li key={node.place.id} className="absolute size-0" style={at(node)}>
                <ChartMarker
                  node={node}
                  note={convertDistances(node.place.note, unit)}
                  selected={node.place.id === selectedId}
                  onSelect={() => setSelectedId(node.place.id)}
                  // Tabbing to a marker outside the window brings it in.
                  onReveal={() => glide((current) => centreOn(current, node))}
                />
              </li>
            ))}
          </ul>
        </div>

        <p className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-line bg-canvas/70 px-3 py-2 type-data-s whitespace-nowrap text-ink-secondary md:bottom-6 md:left-6">
          {content.ui.hud.schematicNote}
          <span className="max-md:hidden">
            {" "}
            · {texts.zoom} {formatNumber(view.zoom, 1)}×
          </span>
        </p>
      </div>

      <GlassPanel
        radius="full"
        role="group"
        aria-label={texts.controls}
        className="absolute! top-86 right-4 flex -translate-y-full flex-col gap-0.5 p-1 md:top-auto md:right-6 md:bottom-6 md:translate-y-0"
      >
        <IconButton
          variant="ghost"
          size="sm"
          icon={PlusIcon}
          label={texts.zoomIn}
          disabled={view.zoom >= ZOOM.max}
          onClick={() => glide((current) => zoomBy(current, ZOOM.step))}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={ZoomOutIcon}
          label={texts.zoomOut}
          disabled={view.zoom <= ZOOM.min}
          onClick={() => glide((current) => zoomBy(current, 1 / ZOOM.step))}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={ResetIcon}
          label={texts.reset}
          onClick={() => glide(() => homeView)}
        />
      </GlassPanel>

      {selected && (
        <GlassPanel
          role="region"
          aria-live="polite"
          aria-label={texts.selected}
          className="mt-4 p-5 md:absolute! md:top-6 md:left-6 md:mt-0 md:w-70"
        >
          <div className="flex items-center gap-3">
            <PlaceSymbol category={selected.place.category} />
            <div className="min-w-0">
              <h3 className="type-label-m">{selected.place.name}</h3>
              <p className="mt-0.5 type-data-s text-ink-muted">
                {convertDistances(selected.place.note, unit)}
              </p>
            </div>
          </div>
          <p className="mt-4 text-ink-secondary type-body-s first-letter:uppercase">
            {selected.object?.summary ?? selected.place.kind}
          </p>
          {selected.object && (
            <ButtonLink
              href={getObjectHref(selected.object)}
              variant="glass"
              icon={ArrowRightIcon}
              className="mt-4"
            >
              {texts.open}
            </ButtonLink>
          )}
        </GlassPanel>
      )}
    </div>
  );
}

interface ChartMarkerProps {
  node: ChartNode;
  /** The note of the place, with its distance in the chosen unit. */
  note: string;
  selected: boolean;
  onSelect: () => void;
  onReveal: () => void;
}

function ChartMarker({ node, note, selected, onSelect, onReveal }: ChartMarkerProps) {
  const { place, object } = node;
  return (
    <Tooltip title={place.name} detail={note}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${place.name}, ${note}`}
        data-marker={place.id}
        onClick={onSelect}
        onDoubleClick={(event) => event.stopPropagation()}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) onReveal();
        }}
        className="group absolute flex size-9 -translate-1/2 items-center justify-center rounded-full"
      >
        <PlaceSymbol
          category={place.category}
          className={cn(
            "transition-transform duration-fast group-hover:scale-120",
            selected && "scale-120 ring-4 ring-current/25",
          )}
        />
        <span
          className={cn(
            "pointer-events-none absolute left-full type-data-s whitespace-nowrap text-shadow-[0_0_6px_var(--nx-space-black)]",
            selected || object ? "text-ink" : "text-ink-secondary",
            !selected && "max-md:text-[10px]",
          )}
        >
          {place.name}
        </span>
      </button>
    </Tooltip>
  );
}
