"use client";

import Image from "next/image";
import { getArtwork, statusTones } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { HyperspaceLink } from "@/features/hyperspace";
import { useUnits } from "@/features/settings";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { convertDistances } from "@/shared/lib/units";
import { ButtonLink, StatusPill } from "@/shared/ui";
import { HOME_GALAXY } from "../model/galaxy-map";

export function GalaxyPanel({ galaxy }: { galaxy: Galaxy }) {
  const units = useUnits();
  const isHome = galaxy.galaxyId === HOME_GALAXY;
  return (
    <div className="grid gap-7 sm:grid-cols-[200px_1fr] sm:items-center">
      <Image
        src={getArtwork(galaxy).src}
        alt=""
        width={400}
        height={400}
        sizes="(max-width: 639px) 90vw, 200px"
        className="h-40 w-full rounded-lg object-cover sm:size-50"
      />
      <div>
        <div className="flex flex-wrap gap-2">
          <StatusPill tone={statusTones[galaxy.status]}>{galaxy.survey}</StatusPill>
          <StatusPill tone="neutral">{galaxy.classification}</StatusPill>
        </div>
        <h3 className="mt-4 type-h2">{galaxy.name}</h3>
        <p className="mt-3 max-w-110 text-ink-secondary type-body-m">
          {convertDistances(galaxy.summary, units)}
        </p>
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          {galaxy.facts.slice(0, 3).map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="type-data-s text-ink-muted">{label}</dt>
              <dd className="type-data-m">{convertDistances(value, units)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {/* The explorer opens in our own galaxy. The others have their own page. */}
          {isHome && <HyperspaceLink href={routes.universe}>{galaxy.invitation}</HyperspaceLink>}
          <ButtonLink href={routes.galaxy(galaxy.id)} variant={isHome ? "glass" : "light"}>
            {isHome ? messages.landing.map.details : galaxy.invitation}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
