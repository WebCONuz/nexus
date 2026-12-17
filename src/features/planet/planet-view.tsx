import { getObjectById, getRelatedObjects } from "@/entities/catalog";
import type { Planet, PlanetDetail } from "@/entities/planet";
import { CatalogCard, VisitRecorder } from "@/features/discoveries";
import { messages } from "@/shared/i18n";
import { GlossaryText, HistoryTimeline, SectionHeader } from "@/shared/ui";
import { NeighbourCard } from "./components/neighbour-card";
import { PlanetAnalysis } from "./components/planet-analysis";
import { PlanetHero } from "./components/planet-hero";
import { PlanetMetrics } from "./components/planet-metrics";

const texts = messages.planet;

/** The charts and the history are there only for planets with sources for them. */
export function PlanetView({ planet }: { planet: Planet }) {
  const { detail, history } = planet;
  return (
    <>
      <VisitRecorder id={planet.id} />
      <PlanetHero planet={planet} />
      <div className="page-container space-y-28 py-20">
        <section aria-labelledby="overview-title" className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeader
              id="overview-title"
              index="01"
              overline={texts.overview}
              title={detail?.overview.title ?? planet.classification}
            />
            <p className="mt-6 text-ink-secondary type-body-l">
              <GlossaryText>{planet.description ?? planet.summary}</GlossaryText>
            </p>
          </div>
          {detail && (
            <ul className="space-y-3">
              {detail.overview.facts.map((fact) => (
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
            overline={texts.metrics.overline}
            title={texts.metrics.title}
          />
          <div className="mt-10">
            <PlanetMetrics planet={planet} />
          </div>
          <p className="mt-5 type-data-s text-ink-muted">
            {messages.common.source}: {texts.metrics.source}
          </p>
        </section>

        {detail && (
          <section aria-labelledby="analysis-title">
            <SectionHeader
              id="analysis-title"
              index="03"
              overline={texts.analysis.overline}
              title={texts.analysis.title}
            />
            <PlanetAnalysis detail={detail} />
          </section>
        )}

        <section aria-labelledby="related-title">
          <SectionHeader
            id="related-title"
            index={detail ? "04" : "03"}
            overline={texts.related.overline}
            title={texts.related.title(planet.name)}
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {detail ? <Neighbours neighbours={detail.neighbours} /> : <Related planet={planet} />}
          </ul>
        </section>

        {history.length > 0 && (
          <section aria-labelledby="history-title">
            <SectionHeader
              id="history-title"
              index="05"
              overline={texts.history.overline}
              title={texts.history.title}
            />
            <HistoryTimeline className="mt-10" events={history} />
          </section>
        )}
      </div>
    </>
  );
}

function Neighbours({ neighbours }: Pick<PlanetDetail, "neighbours">) {
  return neighbours.map((neighbour) => (
    <li key={neighbour.id}>
      <NeighbourCard neighbour={neighbour} object={getObjectById(neighbour.id)} />
    </li>
  ));
}

function Related({ planet }: { planet: Planet }) {
  return getRelatedObjects(planet).map((object) => (
    <li key={object.id}>
      <CatalogCard object={object} />
    </li>
  ));
}
