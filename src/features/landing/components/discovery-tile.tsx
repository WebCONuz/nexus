"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { getObjectHref, type CatalogObject } from "@/entities/catalog";
import { GalaxyDot, kindLabels, KindIcon, statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { useDiscovery } from "@/features/discoveries";
import { useUnits } from "@/features/settings";
import { getEntityArtwork } from "@/shared/config/assets";
import { ArrowRightIcon, HeartIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatCoordinates } from "@/shared/lib/format";
import { useReducedMotion } from "@/shared/motion";
import { IconButton, StatusPill } from "@/shared/ui";
import { getTileMetrics, type TileSize } from "../model/featured";
import { TileEffectCanvas } from "./tile-effect-canvas";

/** Renders of a whole globe. Small tiles show them off-centre, with the limb in the frame. */
const globes = new Set(["seraph-9", "thalassa-4"]);

const imageSizes: Record<TileSize, string> = {
  feature: "(max-width: 1023px) 100vw, 800px",
  tall: "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 900px",
  small: "(max-width: 767px) 110vw, (max-width: 1023px) 55vw, 440px",
};

/** Artwork-led card. The artwork leans towards the pointer and comes alive under it. */
export function DiscoveryTile({ object, size }: { object: CatalogObject; size: TileSize }) {
  const [hovered, setHovered] = useState(false);
  const reduced = useReducedMotion();
  const { isFavourite, toggleFavourite } = useDiscovery(object);
  const artwork = getEntityArtwork(object.id, object.galaxyId);
  const feature = size === "feature";
  const units = useUnits();
  const metrics = feature ? getTileMetrics(object, units) : [];
  const description =
    "description" in object && object.description ? object.description : object.summary;

  const track = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const { style } = event.currentTarget;
    style.setProperty("--pointer-x", String((event.clientX - box.left) / box.width));
    style.setProperty("--pointer-y", String((event.clientY - box.top) / box.height));
  };

  return (
    <article
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={reduced ? undefined : track}
      className={cn(
        "group relative isolate flex size-full flex-col justify-between overflow-hidden rounded-2xl border border-line-subtle bg-scene p-5 [--pointer-x:0.5] [--pointer-y:0.5]",
        "transition-[border-color,box-shadow] duration-base hover:border-line-strong hover:shadow-2",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-signal",
      )}
    >
      <div
        className={cn(
          "absolute -inset-4 -z-10 transition-transform duration-slow ease-out",
          // On phones the copy needs the lower part of the tile to itself.
          feature && "max-md:bottom-[42%]",
          !reduced &&
            "group-hover:transform-[translate(calc((0.5-var(--pointer-x))*24px),calc((0.5-var(--pointer-y))*24px))_scale(1.03)]",
        )}
      >
        <div
          className={
            globes.has(object.id) && size === "small"
              ? "absolute -top-1/3 left-[8%] aspect-square w-[108%]"
              : "absolute inset-0"
          }
        >
          <Image
            src={artwork.src}
            alt=""
            fill
            sizes={imageSizes[size]}
            style={{ objectPosition: artwork.position }}
            className="object-cover"
          />
        </div>
        {!reduced && <TileEffectCanvas objectId={object.id} active={hovered} />}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-b from-scene/0 via-scene/60 to-scene/95" />
      {feature && (
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_0%_100%,--alpha(var(--bg-scene)/85%),transparent)]" />
      )}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(360px_circle_at_calc(var(--pointer-x)*100%)_calc(var(--pointer-y)*100%),--alpha(var(--text-primary)/9%),transparent)] opacity-0 transition-opacity duration-slow group-hover:opacity-100" />

      <div className="flex items-center justify-between">
        <span className="glass relative flex h-8 items-center gap-2 rounded-full px-3 type-data-s uppercase">
          <KindIcon kind={object.kind} size={14} />
          {kindLabels[object.kind].one}
        </span>
        <IconButton
          icon={HeartIcon}
          label={`Favourite ${object.name}`}
          size="sm"
          aria-pressed={isFavourite}
          onClick={toggleFavourite}
          className={cn("z-10", isFavourite && "text-violet")}
          iconClassName={cn(isFavourite && "fill-current")}
        />
      </div>

      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 type-data-s text-ink-secondary uppercase">
            <GalaxyDot galaxyId={object.galaxyId} />
            <span className="truncate">
              {getGalaxy(object.galaxyId).name} · {object.classification}
            </span>
          </p>
          <h3 className={cn("mt-2", feature ? "type-h2" : "type-h3")}>
            <Link
              href={getObjectHref(object)}
              className="outline-none after:absolute after:inset-0"
            >
              {object.name}
            </Link>
          </h3>
          {feature && (
            <p className="mt-2.5 line-clamp-4 max-w-115 text-ink-secondary type-body-m">
              {description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <StatusPill tone={object.status}>{statusLabels[object.status]}</StatusPill>
            {object.coordinates && (
              <span className="type-data-s text-ink-muted">
                {formatCoordinates(object.coordinates, { compact: !feature })}
              </span>
            )}
          </div>
          {metrics.length > 0 && (
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 border-t border-line-subtle pt-4">
              {metrics.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="mt-0.5 type-data-s text-ink-muted">{label}</dt>
                  <dd className="type-data-m">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-ink-inverse shadow-glow-light transition-transform duration-base ease-out group-hover:scale-108"
        >
          <ArrowRightIcon className="-rotate-45 transition-transform duration-base group-hover:rotate-0" />
        </span>
      </div>
    </article>
  );
}
