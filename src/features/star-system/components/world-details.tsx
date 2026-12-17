"use client";

import { statusLabels, statusTones } from "@/entities/core";
import { getPlanetById } from "@/entities/planet";
import type { StarSystem, World } from "@/entities/star-system";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, OrbitIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { formatLength, formatTemperature } from "@/shared/lib/units";
import { ButtonLink, StatusPill } from "@/shared/ui";
import { FactList } from "./fact-list";

const texts = messages.starSystem;

/** The selected world, in short. */
export function WorldDetails({ system, world }: { system: StarSystem; world: World }) {
  const planet = world.planetId ? getPlanetById(world.planetId) : undefined;
  if (!planet) return null;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <StatusPill tone={statusTones[planet.status]}>{statusLabels[planet.status]}</StatusPill>
        {planet.id === "yer" && (
          <StatusPill tone="new-signal">{messages.planet.habitable}</StatusPill>
        )}
      </div>
      <h2 className="mt-4 type-h3">{world.name}</h2>
      <p className="mt-1 text-ink-muted type-body-s">
        {`${system.name} ${planet.order} · ${planet.classification}`}
      </p>
      <p className="mt-3 text-ink-secondary type-body-m">{planet.summary}</p>
      <FactList
        className="mt-3"
        facts={[
          { label: texts.facts.orbit, value: formatLength(planet.distanceFromSunMlnKm * 1e6) },
          {
            label: texts.facts.year,
            value: `${formatNumber(planet.yearDays)} ${texts.facts.days}`,
          },
          { label: texts.facts.diameter, value: formatLength(planet.diameterKm) },
          { label: texts.facts.temperature, value: formatTemperature(planet.meanTempC) },
          { label: texts.facts.moons, value: formatNumber(planet.moons) },
        ]}
      />
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={routes.planet(planet.id)} size="sm" icon={ArrowRightIcon}>
          {texts.explorePlanet}
        </ButtonLink>
        <ButtonLink
          href={routes.universeFocus(planet.id)}
          variant="glass"
          size="sm"
          icon={OrbitIcon}
        >
          {texts.locate}
        </ButtonLink>
      </div>
    </>
  );
}
