import { getRelatedObjects } from "@/entities/catalog";
import type { Planet } from "@/entities/planet";
import { CatalogCard } from "@/features/discoveries";
import { HistoryTimeline, SectionHeader, Skeleton } from "@/shared/ui";
import { PlanetHero } from "./components/planet-hero";
import { PlanetMetrics } from "./components/planet-metrics";

const analysisCharts = [
  "Temperature distribution",
  "Atmospheric composition",
  "Surface coverage",
  "Energy activity",
];

export function PlanetView({ planet }: { planet: Planet }) {
  const related = getRelatedObjects(planet);
  return (
    <>
      <PlanetHero planet={planet} />
      <div className="page-container space-y-28 py-20">
        <section aria-labelledby="overview-title" className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeader
              id="overview-title"
              index="01"
              overline="Overview"
              title={planet.overview?.title ?? planet.classification}
            />
            <p className="mt-6 text-ink-secondary type-body-l">
              {planet.description ?? planet.summary}
            </p>
          </div>
          {planet.overview && (
            <ul className="space-y-3">
              {planet.overview.facts.map((fact) => (
                <li
                  key={fact.title}
                  className="rounded-lg border border-line-subtle bg-surface p-5.5"
                >
                  <h3 className="type-card-title">{fact.title}</h3>
                  <p className="mt-1 text-ink-secondary type-body-s">{fact.description}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="metrics-title">
          <SectionHeader
            id="metrics-title"
            index="02"
            overline="Scientific metrics"
            title="Measured readings"
          />
          <div className="mt-10">
            <PlanetMetrics planet={planet} />
          </div>
        </section>

        {/* TODO(planet): SVG area, donut, treemap and bar charts. */}
        <section aria-labelledby="analysis-title">
          <SectionHeader
            id="analysis-title"
            index="03"
            overline="Planet analysis"
            title="Live readings"
          />
          <ul className="mt-10 grid gap-4 lg:grid-cols-2">
            {analysisCharts.map((title) => (
              <li key={title} className="rounded-xl border border-line-subtle bg-surface p-6">
                <h3 className="type-card-title">{title}</h3>
                <Skeleton className="mt-6 h-52 rounded-md" />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="related-title">
          <SectionHeader
            id="related-title"
            index="04"
            overline="Related objects"
            title={`Neighbours of ${planet.name}`}
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((object) => (
              <li key={object.id}>
                <CatalogCard object={object} />
              </li>
            ))}
          </ul>
        </section>

        {planet.history.length > 0 && (
          <section aria-labelledby="history-title">
            <SectionHeader
              id="history-title"
              index="05"
              overline="Discovery history"
              title="From a point of light to a world"
            />
            <HistoryTimeline
              className="mt-10"
              events={planet.history.map(({ cycle, title, description }) => ({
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
