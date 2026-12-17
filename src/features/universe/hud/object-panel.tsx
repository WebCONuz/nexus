"use client";

import Image from "next/image";
import { getObjectHref, type CatalogObject } from "@/entities/catalog";
import { formatLocation, getArtwork, kindLabels, statusLabels, statusTones } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import type { Atmosphere as AtmosphereRecord } from "@/entities/planet";
import { useDiscovery } from "@/features/discoveries";
import { useUnits } from "@/features/settings";
import { messages } from "@/shared/i18n";
import {
  ArrowRightIcon,
  BookmarkIcon,
  CloseIcon,
  HeartIcon,
  OrbitIcon,
  PlusIcon,
} from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatNumber, formatPercent } from "@/shared/lib/format";
import { ButtonLink, GlassPanel, IconButton, StatusPill } from "@/shared/ui";
import { getReadings } from "../model/readings";

const texts = messages.universe;

interface ObjectPanelProps {
  object: CatalogObject;
  onClose: () => void;
}

/** Side panel for the focused object on wide screens. */
export function ObjectPanel({ object, onClose }: ObjectPanelProps) {
  const artwork = getArtwork(object);
  return (
    <GlassPanel
      role="region"
      aria-label={object.name}
      strength="strong"
      className="flex max-h-full w-93 flex-col overflow-hidden"
    >
      <div className="min-h-0 overflow-y-auto">
        <div className="relative h-55 bg-scene">
          <Image
            key={object.id}
            src={artwork.src}
            alt=""
            fill
            sizes="372px"
            style={{ objectPosition: artwork.position }}
            className="object-cover motion-safe:animate-rise"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-panel" />
        </div>
        <div className="px-6 pt-1 pb-6">
          <ObjectSummary object={object} />
        </div>
      </div>
      <IconButton
        icon={CloseIcon}
        label={texts.closePanel}
        size="sm"
        onClick={onClose}
        className="absolute! top-3.5 right-3.5 bg-canvas/60"
      />
      <div className="border-t border-line-subtle px-6 py-4">
        <ObjectActions object={object} />
      </div>
    </GlassPanel>
  );
}

/** Everything known about the object, short. Shared by the side panel and the sheet on phones. */
export function ObjectSummary({ object }: { object: CatalogObject }) {
  const unit = useUnits();
  const readings = getReadings(object, unit);
  const detail = object.kind === "planet" ? object.detail : undefined;
  const category = [kindLabels[object.kind].one, object.galaxyId && getGalaxy(object.galaxyId).name]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <StatusPill tone={statusTones[object.status]}>{statusLabels[object.status]}</StatusPill>
        {object.id === "yer" && (
          <StatusPill tone="new-signal">{messages.planet.habitable}</StatusPill>
        )}
      </div>
      <div>
        <h1 className="type-h3">{object.name}</h1>
        <p className="mt-1 text-ink-secondary type-body-s">
          {[...new Set([category, object.classification])].join(" · ")}
        </p>
      </div>
      <p className="flex items-center gap-2 rounded-md bg-ink/4 px-3 py-2.5 type-data-s">
        <OrbitIcon size={14} className="shrink-0 text-signal" />
        {formatLocation(object, unit)}
      </p>
      {readings.length > 0 ? (
        <dl className="grid grid-cols-2 gap-2.5">
          {readings.map(({ label, value, unit }) => (
            <div key={label} className="rounded-md border border-line-subtle bg-ink/3 px-3.5 py-3">
              <dt className="type-data-s text-ink-muted uppercase">{label}</dt>
              <dd className="mt-1 font-mono text-[17px] leading-6 whitespace-nowrap">
                {value}
                {unit && <span className="ml-1 type-data-s text-ink-muted">{unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {detail ? (
        <Atmosphere atmosphere={detail.atmosphere} />
      ) : (
        <p className="text-ink-secondary type-body-s">{object.summary}</p>
      )}
    </div>
  );
}

const gasColours = [
  { bar: "bg-signal", dot: "bg-signal" },
  { bar: "bg-indigo", dot: "bg-indigo" },
  { bar: "bg-violet", dot: "bg-violet" },
  { bar: "bg-ink-secondary", dot: "bg-ink-secondary" },
];

function Atmosphere({ atmosphere }: { atmosphere: AtmosphereRecord }) {
  const { gases, pressureBar } = atmosphere;
  return (
    <div>
      <p className="flex justify-between type-data-s text-ink-muted">
        <span className="uppercase">{texts.atmosphere}</span>
        <span className="text-ink">
          {formatNumber(pressureBar)} {messages.planet.metrics.bar}
        </span>
      </p>
      <div aria-hidden className="mt-2 flex h-1.5 gap-0.5">
        {gases.map(({ formula, percent }, index) => (
          <span
            key={formula}
            style={{ flexGrow: percent }}
            className={cn("rounded-full", gasColours[index % gasColours.length]?.bar)}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 type-data-s">
        {gases.map(({ name, formula, percent }, index) => (
          <li key={formula} title={name} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn("size-1 rounded-full", gasColours[index % gasColours.length]?.dot)}
            />
            {formula} {formatPercent(percent)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ObjectActions({ object }: { object: CatalogObject }) {
  const { isSaved, isFavourite, toggleSaved, toggleFavourite } = useDiscovery(object);
  return (
    <div className="flex items-center gap-2">
      <ButtonLink href={getObjectHref(object)} icon={ArrowRightIcon} className="grow px-4">
        {texts.objectDetails}
      </ButtonLink>
      <IconButton
        icon={isSaved ? BookmarkIcon : PlusIcon}
        label={messages.common.addDiscovery(object.name)}
        active={isSaved}
        onClick={toggleSaved}
        className="size-12"
      />
      <IconButton
        icon={HeartIcon}
        label={messages.common.addFavourite(object.name)}
        active={isFavourite}
        onClick={toggleFavourite}
        className={cn("size-12", isFavourite && "bg-violet/18 text-violet hover:bg-violet/24")}
        iconClassName={cn(isFavourite && "fill-current")}
      />
    </div>
  );
}
