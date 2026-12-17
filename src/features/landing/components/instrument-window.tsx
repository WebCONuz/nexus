"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { getPlanetById } from "@/entities/planet";
import { useUnits } from "@/features/settings";
import { getAsset, getEntityArtwork } from "@/shared/config/assets";
import {
  BookmarkIcon,
  ClockIcon,
  FullscreenIcon,
  GalaxyIcon,
  GridIcon,
  HomeIcon,
  LayersIcon,
  OrbitIcon,
  PlusIcon,
  ResetIcon,
  TagIcon,
  ZoomOutIcon,
} from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatCoordinates } from "@/shared/lib/format";
import { formatLength, formatTemperature } from "@/shared/lib/units";
import { useReducedMotion } from "@/shared/motion";
import { GlowDot } from "@/shared/ui";
import type { InstrumentMode } from "../model/instrument";

const navigation = [HomeIcon, GalaxyIcon, OrbitIcon, BookmarkIcon, ClockIcon];
const controls = [PlusIcon, ZoomOutIcon, ResetIcon, TagIcon, GridIcon, LayersIcon, FullscreenIcon];

/** Opaque on purpose: backdrop blur breaks inside a 3D-transformed parent. */
const chrome = "border border-line bg-surface/90 shadow-1";
/** HUD layers float above the scene. `--lift` is set while the window is tilted. */
const floating = "absolute transform-[translateZ(calc(var(--lift,0)*1px))]";
const shift = "transition-all duration-1000 ease-out";

const FOCUS_STEP_MS = 650;

/** Steps a focus ring through the controls, as if Tab were pressed. */
function useFocusDemo(active: boolean): number {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setStep((value) => value + 1), FOCUS_STEP_MS);
    return () => window.clearInterval(timer);
  }, [active]);
  return step % controls.length;
}

/** A miniature of the Universe Explorer. Illustration only, so it is hidden from assistive tech. */
export function InstrumentWindow({ mode }: { mode: InstrumentMode }) {
  const reduced = useReducedMotion();
  const units = useUnits();
  const target = getPlanetById("thalassa-4");
  const focused = useFocusDemo(mode === "access" && !reduced);
  if (!target) return null;

  const diving = mode === "camera";
  const showPanel = mode === "universe" || mode === "data";
  const { diameterKm, temperatureC } = target.metrics;
  const rows = [
    { label: "Temperature", value: temperatureC && formatTemperature(temperatureC.mean, units) },
    { label: "Diameter", value: diameterKm && formatLength(diameterKm, units) },
    {
      label: "Atmosphere",
      value: target.atmosphere?.gases.map((gas) => gas.formula).join(" · "),
    },
  ];

  return (
    <div aria-hidden className="@container relative aspect-4/5 w-full transform-3d sm:aspect-16/10">
      <div className="absolute inset-0 overflow-hidden rounded-xl border border-line bg-scene shadow-overlay">
        <div
          className={cn("absolute inset-0 origin-[44%_44%]", shift)}
          style={{ scale: diving ? 2.6 : mode === "data" ? 1.25 : 1 }}
        >
          {/* As wide as the diagonal of its frame, so the corners stay covered while it turns. */}
          <div
            className={cn(
              "absolute top-1/2 left-1/2 aspect-square w-[120%] -translate-1/2 max-sm:w-[165%]",
              mode !== "access" && "motion-safe:animate-drift",
            )}
          >
            <Image
              src={getAsset("aeth").src}
              alt=""
              fill
              sizes="(max-width: 639px) 290vw, 1850px"
              className="object-cover"
            />
          </div>
        </div>
        <div
          className={cn("absolute inset-0 bg-scene transition-opacity duration-1000", {
            "opacity-55": diving,
            "opacity-35": mode === "access",
            "opacity-10": mode === "universe",
            "opacity-25": mode === "data",
          })}
        />
        <div className="absolute inset-0 bg-radial from-transparent from-50% to-scene/80" />
      </div>

      {/* Target: a point on the map that grows into the planet during a dive. */}
      <div
        className={cn(floating, "size-0", shift)}
        style={{ left: diving ? "50%" : "44%", top: diving ? "48%" : "44%" }}
      >
        <div
          className={cn(
            "absolute size-44 -translate-1/2 overflow-hidden rounded-full @3xl:size-64",
            shift,
          )}
          style={{ scale: diving ? 1 : 0.05 }}
        >
          <Image
            src={getEntityArtwork(target.id).src}
            alt=""
            fill
            sizes="256px"
            className="scale-126 object-cover"
          />
          <span
            className={cn("absolute inset-0 rounded-full bg-ink", shift, diving && "opacity-0")}
          />
        </div>
        <span
          className={cn(
            "absolute -translate-1/2 border-signal",
            shift,
            diving
              ? "size-54 rounded-none border-0 opacity-0 @3xl:size-76"
              : "size-11 rounded-full border opacity-80",
          )}
        />
        {[
          "top-0 left-0 border-t border-l",
          "top-0 right-0 border-t border-r",
          "bottom-0 left-0 border-b border-l",
          "bottom-0 right-0 border-b border-r",
        ].map((corner) => (
          <span
            key={corner}
            className={cn(
              "absolute -translate-1/2",
              shift,
              diving ? "size-54 opacity-100 @3xl:size-76" : "size-20 opacity-0",
            )}
          >
            <span className={cn("absolute size-5 border-signal", corner)} />
          </span>
        ))}
        <span
          className={cn(
            "absolute top-30 left-0 -translate-x-1/2 rounded-full px-3 py-1.5 type-data-s whitespace-nowrap @3xl:top-42",
            chrome,
            shift,
            !diving && "opacity-0",
          )}
        >
          LOCKED · {target.designation?.toUpperCase()}
        </span>
      </div>

      <HudPill className="top-4 left-4">NEXUS / AETHERION / LYRA-VANE</HudPill>
      <HudPill className="top-4 right-4 max-sm:hidden">
        <GlowDot tone="new-signal" className="animate-pulse" />
        {target.coordinates && formatCoordinates(target.coordinates)}
      </HudPill>

      <div
        className={cn(
          floating,
          chrome,
          "top-1/2 left-4 hidden -translate-y-1/2 flex-col gap-1 rounded-full p-1.5 @xl:flex",
        )}
      >
        {navigation.map((Icon, index) => (
          <span
            key={index}
            className={cn(
              "grid size-8 place-items-center rounded-full text-ink-secondary",
              index === (diving ? 2 : 1) && "bg-ink/12 text-ink",
            )}
          >
            <Icon className="size-4" />
          </span>
        ))}
      </div>

      <div
        className={cn(
          floating,
          chrome,
          "bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full p-1.5",
          showPanel && "max-sm:hidden",
        )}
      >
        {controls.map((Icon, index) => (
          <span
            key={index}
            className={cn(
              "grid size-8 place-items-center rounded-full text-ink-secondary transition-shadow duration-fast",
              mode === "access" &&
                index === focused &&
                "text-ink shadow-[0_0_0_2px_var(--accent-signal)]",
            )}
          >
            <Icon className="size-4" />
          </span>
        ))}
      </div>
      <div
        className={cn(
          floating,
          "bottom-19 left-1/2 flex -translate-x-1/2 gap-2 type-data-s whitespace-nowrap",
          shift,
          mode !== "access" && "translate-y-2 opacity-0",
        )}
      >
        <kbd className={cn("rounded-sm px-2 py-1", chrome)}>TAB</kbd>
        <span className={cn("flex items-center gap-2 rounded-sm px-2 py-1", chrome)}>
          <GlowDot tone="explored" /> REDUCED MOTION
        </span>
      </div>

      <div
        className={cn(
          floating,
          chrome,
          "inset-x-4 bottom-4 rounded-lg p-3.5 sm:inset-x-auto sm:top-[14%] sm:right-4 sm:bottom-auto sm:w-54 @3xl:w-60",
          shift,
          !showPanel && "opacity-0 max-sm:mb-[-20px] sm:-mr-5",
        )}
      >
        <div className="relative h-24 overflow-hidden rounded-md bg-scene max-sm:hidden @max-xl:hidden @3xl:h-31">
          <Image
            src={getEntityArtwork(target.id).src}
            alt=""
            fill
            sizes="240px"
            className="object-cover"
          />
        </div>
        <p className="type-data-s text-signal uppercase sm:mt-3">
          Planet · {target.classification}
        </p>
        <p className="mt-1 type-card-title">{target.name}</p>
        <dl className="mt-2">
          {rows.map(({ label, value }, index) => (
            <div
              key={label}
              className={cn(
                "-mx-1.5 flex items-center justify-between gap-2 rounded-xs px-1.5 py-1.5",
                mode === "data" && "animate-scan",
              )}
              style={{ animationDelay: `${0.5 + index * 0.45}s` }}
            >
              <dt className="text-ink-muted type-body-s">{label}</dt>
              <dd className="type-data-s whitespace-nowrap">{value}</dd>
            </div>
          ))}
        </dl>
        <span className="mt-2.5 block rounded-full bg-ink py-2 text-center text-[11px] leading-4 font-medium tracking-[0.08em] text-ink-inverse uppercase @max-3xl:hidden">
          Explore details
        </span>
      </div>
    </div>
  );
}

function HudPill({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        floating,
        chrome,
        "flex items-center gap-2 rounded-full px-3 py-1.5 type-data-s whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  );
}
