import { statusLabels } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { getStarSystemsByGalaxy } from "@/entities/star-system";
import { DiscoveryActions, VisitRecorder } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon, GalaxyIcon } from "@/shared/icons";
import { formatNumber, formatPercent } from "@/shared/lib/format";
import {
  Breadcrumb,
  ButtonLink,
  EmptyState,
  HistoryTimeline,
  SectionHeader,
  StatCard,
  StatusPill,
} from "@/shared/ui";
import { ChartLegend } from "./components/chart-legend";
import { GalaxyChart } from "./components/galaxy-chart";
import { GalaxyVisual } from "./components/galaxy-visual";
import { SystemCard } from "./components/system-card";
import { getChartRoutes } from "./model/chart";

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

function getSystemsTitle({ systemCount, chart }: Galaxy): string {
  if (systemCount === undefined) return "Systems on the route";
  const total = `${formatNumber(systemCount)} systems`;
  return chart ? `${total} · ${formatNumber(chart.explored)} charted` : total;
}

export function GalaxyView({ galaxy }: { galaxy: Galaxy }) {
  const systems = getStarSystemsByGalaxy(galaxy.galaxyId);
  // The rest is known by name only. They are all on the map.
  const surveyed = systems.filter(({ starClass }) => starClass);
  return (
    <>
      <VisitRecorder id={galaxy.id} />
      <section className="relative isolate flex min-h-200 items-end overflow-hidden bg-scene pt-28 pb-16 md:min-h-180">
        <div className="absolute inset-0 -z-10">
          <GalaxyVisual galaxyId={galaxy.galaxyId} />
        </div>
        <div className="absolute inset-y-0 left-0 -z-10 w-1/2 bg-scrim-left opacity-70 max-md:hidden" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-scrim-bottom" />
        <div className="page-container">
          <Breadcrumb
            items={[
              { label: "NEXUS", href: routes.universe },
              { label: "Galaxy Directory", href: routes.exploreKind("galaxy") },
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

        <section aria-labelledby="map-title">
          <SectionHeader
            id="map-title"
            index="01"
            overline="Galaxy map"
            title={`${getChartRoutes(galaxy.galaxyId).length > 0 ? "Charted routes of" : "Known sites in"} ${galaxy.name}`}
            aside={<ChartLegend galaxyId={galaxy.galaxyId} />}
          />
          <GalaxyChart galaxyId={galaxy.galaxyId} name={galaxy.name} />
        </section>

        <section aria-labelledby="systems-title">
          <SectionHeader
            id="systems-title"
            index="02"
            overline="Star systems"
            title={systems.length > 0 ? getSystemsTitle(galaxy) : "Nothing charted yet"}
            aside={
              systems.length > 0 && (
                <ButtonLink
                  href={routes.exploreKind("star-system", galaxy.galaxyId)}
                  variant="glass"
                  icon={ArrowRightIcon}
                >
                  View all systems
                </ButtonLink>
              )
            }
          />
          {systems.length > 0 ? (
            <ul className="mt-10 scrollbar-none gap-4 max-sm:mx-[calc(50%-50vw)] max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-8 max-sm:overflow-x-auto max-sm:px-[calc(50vw-50%)] sm:grid sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
              {surveyed.map((system) => (
                <li key={system.id} className="max-sm:w-70 max-sm:shrink-0 max-sm:snap-start">
                  <SystemCard system={system} />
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
