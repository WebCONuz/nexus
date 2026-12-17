"use client";

import Image from "next/image";
import { getArtwork, statusTones } from "@/entities/core";
import { PlaceSymbol, type Galaxy, type GalaxyPlace } from "@/entities/galaxy";
import { useUnits } from "@/features/settings";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { convertDistances } from "@/shared/lib/units";
import { ButtonLink, StatusPill } from "@/shared/ui";

const { hud } = content.ui;

/** One entry for each kind of place, in the order of the map. */
const getLegend = (places: readonly GalaxyPlace[]) =>
  places.filter(
    ({ category }, index) => places.findIndex((place) => place.category === category) === index,
  );

/** The galaxy the camera is in. On phones it is the content of a sheet. */
export function RegionPanel({ galaxy }: { galaxy: Galaxy }) {
  const unit = useUnits();
  const legend = getLegend(galaxy.places);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="type-overline text-ink-muted">{hud.region}</p>
        <StatusPill tone={statusTones[galaxy.status]}>{galaxy.survey}</StatusPill>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Image
          src={getArtwork(galaxy).src}
          alt=""
          width={44}
          height={44}
          className="size-11 rounded-full object-cover"
        />
        <div>
          <h1 className="type-h4">{galaxy.name}</h1>
          <p className="type-data-s text-ink-muted">{galaxy.classification}</p>
        </div>
      </div>

      <dl className="mt-4 space-y-2">
        {galaxy.stats.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="type-data-s text-ink-muted">{label}</dt>
            <dd className="text-right type-data-s">{convertDistances(value, unit)}</dd>
          </div>
        ))}
      </dl>

      {legend.length > 0 ? (
        <div className="mt-4 border-t border-line-subtle pt-4">
          <p className="type-data-s text-ink-muted">{hud.legend}</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
            {legend.map(({ category, kind }) => (
              <li key={category} className="flex items-center gap-2 type-body-s">
                <PlaceSymbol category={category} className="size-3.5 [&>span:first-child]:size-1" />
                <span className="text-ink-secondary first-letter:uppercase">{kind}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-ink-secondary type-body-s">{galaxy.summary}</p>
      )}
      <ButtonLink
        href={routes.galaxy(galaxy.id)}
        variant="glass"
        size="sm"
        icon={ArrowRightIcon}
        fullWidth
        className="mt-5"
      >
        {messages.universe.galaxyDetails}
      </ButtonLink>
    </div>
  );
}
