import { statusLabels } from "@/entities/core";
import { getPlanetById } from "@/entities/planet";
import type { StarSystem, World } from "@/entities/star-system";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon, OrbitIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { ButtonLink, StatusPill } from "@/shared/ui";
import { FactList } from "./fact-list";

const measured = (value: number | undefined, unit: string) =>
  value === undefined ? undefined : `${formatNumber(value)} ${unit}`;

/** The selected world, in short. */
export function WorldDetails({ system, world }: { system: StarSystem; world: World }) {
  const planet = world.planetId ? getPlanetById(world.planetId) : undefined;
  const { orbitAu, orbitalPeriodDays, diameterKm, temperatureC } = planet?.metrics ?? {};

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {planet ? (
          <StatusPill tone={planet.status}>{statusLabels[planet.status]}</StatusPill>
        ) : (
          <StatusPill tone="neutral">No survey record</StatusPill>
        )}
        {planet?.habitable && <StatusPill tone="new-signal">Habitable zone</StatusPill>}
      </div>
      <h2 className="mt-4 type-h3">{world.name}</h2>
      <p className="mt-1 text-ink-muted type-body-s">
        {[`${system.name} ${world.numeral}`, planet?.classification].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-3 text-ink-secondary type-body-m">
        {planet?.summary ??
          `${world.name} is on the chart, but no survey of it has been published.`}
      </p>
      <FactList
        className="mt-3"
        facts={[
          { label: "Orbit", value: measured(orbitAu, "AU") },
          { label: "Year", value: measured(orbitalPeriodDays, "days") },
          { label: "Diameter", value: measured(diameterKm, "km") },
          { label: "Mean temperature", value: measured(temperatureC?.mean, "°C") },
        ]}
      />
      {planet && (
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={routes.planet(planet.id)} size="sm" icon={ArrowRightIcon}>
            Explore planet
          </ButtonLink>
          <ButtonLink
            href={routes.universeFocus(planet.id)}
            variant="glass"
            size="sm"
            icon={OrbitIcon}
          >
            Locate
          </ButtonLink>
        </div>
      )}
    </>
  );
}
