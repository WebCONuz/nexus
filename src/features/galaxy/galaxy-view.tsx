import Image from "next/image";
import { statusLabels } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { getStarSystemsByGalaxy } from "@/entities/star-system";
import { CatalogCard, DiscoveryActions } from "@/features/discoveries";
import { getEntityArtwork } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { GalaxyIcon } from "@/shared/icons";
import { formatNumber, formatPercent } from "@/shared/lib/format";
import {
  Breadcrumb,
  ButtonLink,
  EmptyState,
  HistoryTimeline,
  SectionHeader,
  Skeleton,
  StatCard,
  StatusPill,
} from "@/shared/ui";

function getStats(galaxy: Galaxy) {
  return [
    { label: "Star systems", value: galaxy.systemCount },
    { label: "Known planets", value: galaxy.planetCount },
    { label: "Habitable zones", value: galaxy.habitableZoneCount },
    { label: "Anomalies", value: galaxy.anomalyCount },
    { label: "Artifacts", value: galaxy.artifactCount },
  ].flatMap(({ label, value }) =>
    value === undefined ? [] : [{ label, value: formatNumber(value) }],
  );
}

export function GalaxyView({ galaxy }: { galaxy: Galaxy }) {
  const systems = getStarSystemsByGalaxy(galaxy.galaxyId);
  return (
    <>
      <section className="relative isolate flex min-h-180 items-end overflow-hidden bg-scene pt-28 pb-16">
        {/* TODO(galaxy): replace the still with GalaxyPoints. */}
        <div className="absolute inset-y-0 right-0 -z-10 w-full mask-radial-from-20% mask-radial-to-75% md:w-4/5">
          <Image
            src={getEntityArtwork(galaxy.id).src}
            alt=""
            fill
            preload
            sizes="(max-width: 767px) 100vw, 80vw"
            className="object-cover opacity-80"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-scrim-bottom" />
        <div className="page-container">
          <Breadcrumb
            items={[
              { label: "NEXUS", href: routes.universe },
              { label: "Galaxy Directory", href: routes.explore },
              { label: galaxy.name },
            ]}
          />
          <div className="mt-8 flex flex-wrap gap-2">
            <StatusPill tone={galaxy.status}>{statusLabels[galaxy.status]}</StatusPill>
            <StatusPill tone="neutral">{galaxy.classification}</StatusPill>
            {galaxy.clearance && (
              <StatusPill tone="restricted">Clearance {galaxy.clearance}</StatusPill>
            )}
          </div>
          <h1 className="mt-5 type-display-xl">{galaxy.name}</h1>
          <p className="mt-5 max-w-140 text-ink-secondary type-body-l">
            {galaxy.description ?? galaxy.summary}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <DiscoveryActions object={{ id: galaxy.id, name: galaxy.name }} />
            <ButtonLink href={routes.universeFocus(galaxy.id)} variant="glass" icon={GalaxyIcon}>
              Open in universe
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="page-container space-y-28 py-16">
        <section aria-label="Statistics">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {getStats(galaxy).map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
            <StatCard label="Exploration" value={formatPercent(galaxy.exploredPercent)} />
          </div>
        </section>

        {/* TODO(galaxy): pannable system map with routes, legend and cursor coordinates. */}
        <section aria-labelledby="map-title">
          <SectionHeader
            id="map-title"
            index="01"
            overline="Galaxy map"
            title={`Charted routes of ${galaxy.name}`}
          />
          <Skeleton className="mt-10 h-100 rounded-xl border border-line-subtle md:h-160" />
        </section>

        <section aria-labelledby="systems-title">
          <SectionHeader
            id="systems-title"
            index="02"
            overline="Star systems"
            title={systems.length > 0 ? "Systems on the route" : "Nothing charted yet"}
          />
          {systems.length > 0 ? (
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {systems.map((system) => (
                <li key={system.id}>
                  <CatalogCard object={system} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={GalaxyIcon}
              title="No published surveys"
              description={`Explorers have not released system data for ${galaxy.name}.`}
            />
          )}
        </section>

        {galaxy.history.length > 0 && (
          <section aria-labelledby="galactic-history-title">
            <SectionHeader
              id="galactic-history-title"
              index="03"
              overline="Galactic history"
              title="Eleven thousand years in four eras"
            />
            <HistoryTimeline events={galaxy.history} className="mt-10" />
          </section>
        )}
      </div>
    </>
  );
}
