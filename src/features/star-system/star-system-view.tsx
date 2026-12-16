import Link from "next/link";
import { statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { getMoonsBySystem } from "@/entities/moon";
import { getPlanetsBySystem } from "@/entities/planet";
import type { StarSystem } from "@/entities/star-system";
import { CatalogCard, DiscoveryActions } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { PlanetIcon } from "@/shared/icons";
import { formatCoordinates } from "@/shared/lib/format";
import {
  Breadcrumb,
  EmptyState,
  GlassPanel,
  HistoryTimeline,
  SectionHeader,
  StatusPill,
} from "@/shared/ui";

export function StarSystemView({ system }: { system: StarSystem }) {
  const galaxy = getGalaxy(system.galaxyId);
  const objects = [...getPlanetsBySystem(system.id), ...getMoonsBySystem(system.id)];
  const facts = [
    { label: "Galaxy", value: galaxy.name },
    { label: "Coordinates", value: system.coordinates && formatCoordinates(system.coordinates) },
    {
      label: "Star class",
      value: system.starClass && `${system.starClass} · ${system.classification}`,
    },
    { label: "Planets", value: system.planetCount?.toString() },
    { label: "Moons", value: system.moonCount?.toString() },
    { label: "System age", value: system.ageGyr && `${system.ageGyr} Gyr` },
  ].filter((fact) => fact.value !== undefined);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-scene pt-28 pb-16 md:min-h-200">
        {/* TODO(star-system): R3F orbits with OrbitPath and PlanetSphere. This is a placeholder. */}
        <div
          aria-hidden
          className="absolute top-1/2 left-2/3 -z-10 hidden -translate-x-1/2 -translate-y-1/2 md:block"
        >
          <div className="absolute top-1/2 left-1/2 size-16 -translate-1/2 rounded-full bg-partial shadow-[0_0_120px_40px_var(--nx-warning)]" />
          {system.orbits.map(({ numeral }, index) => (
            <div
              key={numeral}
              className="absolute top-1/2 left-1/2 -translate-1/2 rounded-[50%] border border-line"
              style={{ width: 220 + index * 150, height: 90 + index * 62 }}
            />
          ))}
        </div>
        <div className="page-container">
          <Breadcrumb
            items={[
              { label: "NEXUS", href: routes.universe },
              { label: galaxy.name, href: routes.galaxy(galaxy.id) },
              { label: system.name },
            ]}
          />
          <GlassPanel radius="2xl" className="mt-10 max-w-105 p-8">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone={system.status}>{statusLabels[system.status]}</StatusPill>
              {system.onSignalRoute && <StatusPill tone="new-signal">Signal route</StatusPill>}
            </div>
            <h1 className="mt-5 type-h2">{system.name}</h1>
            <p className="mt-2 text-ink-secondary type-body-m">{system.summary}</p>
            <dl className="mt-5 divide-y divide-line-subtle">
              {facts.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted type-body-s">{label}</dt>
                  <dd className="text-right type-data-s">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <DiscoveryActions object={{ id: system.id, name: system.name }} />
            </div>
          </GlassPanel>
          {system.orbits.length > 0 && (
            <nav aria-label="Planets in this system" className="mt-8">
              <ol className="scrollbar-none flex gap-2 overflow-x-auto">
                {system.orbits.map(({ numeral, name, planetId }) => {
                  const content = (
                    <>
                      <span className="type-data-s text-ink-muted">{numeral}</span> {name}
                    </>
                  );
                  return (
                    <li
                      key={numeral}
                      className="shrink-0 rounded-full border border-line bg-ink/5 type-label-s"
                    >
                      {planetId ? (
                        <Link
                          href={routes.planet(planetId)}
                          className="block rounded-full px-4 py-3"
                        >
                          {content}
                        </Link>
                      ) : (
                        <span className="block px-4 py-3 text-ink-muted">{content}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>
      </section>

      <div className="page-container space-y-28 py-20">
        <section aria-labelledby="objects-title">
          <SectionHeader
            id="objects-title"
            index="01"
            overline="System objects"
            title={objects.length > 0 ? `Worlds of ${system.name}` : "No published surveys"}
          />
          {objects.length > 0 ? (
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {objects.map((object) => (
                <li key={object.id}>
                  <CatalogCard object={object} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={PlanetIcon}
              title="Nothing in the catalogue"
              description={`Planet records for ${system.name} will appear here after the next survey pass.`}
            />
          )}
        </section>
        {system.timeline.length > 0 && (
          <section aria-labelledby="timeline-title">
            <SectionHeader
              id="timeline-title"
              index="02"
              overline="Discovery timeline"
              title={`How ${system.name} was charted`}
            />
            <HistoryTimeline
              className="mt-10"
              events={system.timeline.map(({ cycle, title, description }) => ({
                date: `Cycle ${cycle}`,
                title,
                description,
              }))}
            />
          </section>
        )}
      </div>
    </>
  );
}
