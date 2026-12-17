import { getMoonsBySystem } from "@/entities/moon";
import { getPlanetsBySystem } from "@/entities/planet";
import type { StarSystem } from "@/entities/star-system";
import { CatalogCard, VisitRecorder } from "@/features/discoveries";
import { PlanetIcon } from "@/shared/icons";
import { EmptyState, HistoryTimeline, SectionHeader } from "@/shared/ui";
import { SystemHero } from "./components/system-hero";

export function StarSystemView({ system }: { system: StarSystem }) {
  const objects = [...getPlanetsBySystem(system.id), ...getMoonsBySystem(system.id)];

  return (
    <>
      <VisitRecorder id={system.id} />
      <SystemHero system={system} />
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
