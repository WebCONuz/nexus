import { getRelatedObjects } from "@/entities/catalog";
import { statusLabels, statusTones } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { starSystems } from "@/entities/star-system";
import { CatalogCard, DiscoveryActions, VisitRecorder } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, GalaxyIcon } from "@/shared/icons";
import { Breadcrumb, ButtonLink, GlossaryText, SectionHeader, StatusPill } from "@/shared/ui";
import { ChartLegend } from "./components/chart-legend";
import { GalaxyChart } from "./components/galaxy-chart";
import { GalaxyStats } from "./components/galaxy-stats";
import { GalaxyVisual } from "./components/galaxy-visual";
import { HistoryCard } from "./components/history-card";
import { SystemCard } from "./components/system-card";

const texts = messages.galaxy;
const gridClass =
  "mt-10 scrollbar-none gap-4 max-sm:mx-[calc(50%-50vw)] max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-8 max-sm:overflow-x-auto max-sm:px-[calc(50vw-50%)] sm:grid sm:grid-cols-2 sm:gap-6 xl:grid-cols-4";
const itemClass = "max-sm:w-70 max-sm:shrink-0 max-sm:snap-start";

/** Map, planets and history are there only for the galaxy that we know from the inside. */
export function GalaxyView({ galaxy }: { galaxy: Galaxy }) {
  const systems = starSystems.filter(({ galaxyId }) => galaxyId === galaxy.galaxyId);
  const tags = galaxy.tags.length > 0 ? galaxy.tags : [galaxy.classification];
  const charted = galaxy.places.length > 0;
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
              { label: texts.directory, href: routes.exploreKind("galaxy") },
              { label: galaxy.name },
            ]}
          />
          <div className="mt-8 flex flex-wrap gap-2">
            <StatusPill tone={statusTones[galaxy.status]}>{statusLabels[galaxy.status]}</StatusPill>
            {tags.map((tag) => (
              <StatusPill key={tag} tone="neutral">
                {tag}
              </StatusPill>
            ))}
          </div>
          <h1 className="mt-5 type-display-xl">{galaxy.name}</h1>
          <p className="mt-5 max-w-140 text-ink-secondary type-body-l">
            <GlossaryText>{galaxy.description ?? galaxy.summary}</GlossaryText>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <DiscoveryActions object={{ id: galaxy.id, name: galaxy.name }} />
            <ButtonLink href={routes.universeFocus(galaxy.id)} variant="glass" icon={GalaxyIcon}>
              {texts.openInUniverse}
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="page-container space-y-28 py-16">
        <section aria-label={texts.statistics}>
          <GalaxyStats stats={galaxy.stats} />
        </section>

        {charted && (
          <section aria-labelledby="map-title">
            <SectionHeader
              id="map-title"
              index="01"
              overline={texts.map.overline}
              title={texts.map.title(galaxy.name)}
              aside={<ChartLegend galaxy={galaxy} />}
            />
            <GalaxyChart galaxy={galaxy} />
          </section>
        )}

        {systems.length > 0 && (
          <section aria-labelledby="systems-title">
            <SectionHeader
              id="systems-title"
              index="02"
              overline={texts.systems.overline}
              title={texts.systems.title}
              aside={
                <ButtonLink href={routes.explore} variant="glass" icon={ArrowRightIcon}>
                  {texts.systems.all}
                </ButtonLink>
              }
            />
            <ul className={gridClass}>
              {systems.map((system) => (
                <li key={system.id} className={itemClass}>
                  <SystemCard system={system} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {galaxy.history.length > 0 && (
          <section aria-labelledby="galactic-history-title">
            <SectionHeader
              id="galactic-history-title"
              index="03"
              overline={texts.history.overline}
              title={texts.history.title}
            />
            <ol className={gridClass}>
              {galaxy.history.map((era) => (
                <li key={era.title} className={itemClass}>
                  <HistoryCard era={era} />
                </li>
              ))}
            </ol>
          </section>
        )}

        <section aria-labelledby="related-title">
          <SectionHeader
            id="related-title"
            index={charted ? "04" : "01"}
            overline={texts.related.overline}
            title={texts.related.title}
          />
          <ul className={gridClass}>
            {getRelatedObjects(galaxy).map((object) => (
              <li key={object.id} className={itemClass}>
                <CatalogCard object={object} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
