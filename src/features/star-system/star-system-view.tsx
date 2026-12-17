import { getMoonsByPlanet } from "@/entities/deep-sky";
import { getPlanetsBySystem } from "@/entities/planet";
import type { StarSystem } from "@/entities/star-system";
import { CatalogCard, VisitRecorder } from "@/features/discoveries";
import { messages } from "@/shared/i18n";
import { HistoryTimeline, SectionHeader } from "@/shared/ui";
import { SystemHero } from "./components/system-hero";

const texts = messages.starSystem;

export function StarSystemView({ system }: { system: StarSystem }) {
  const objects = getPlanetsBySystem(system.id).flatMap((planet) => [
    planet,
    ...getMoonsByPlanet(planet.id),
  ]);

  return (
    <>
      <VisitRecorder id={system.id} />
      <SystemHero system={system} />
      <div className="page-container space-y-28 py-20">
        <section aria-labelledby="objects-title">
          <SectionHeader
            id="objects-title"
            index="01"
            overline={texts.objects.overline}
            title={texts.objects.title(system.name)}
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {objects.map((object) => (
              <li key={object.id}>
                <CatalogCard object={object} />
              </li>
            ))}
          </ul>
        </section>
        {system.timeline.length > 0 && (
          <section aria-labelledby="timeline-title">
            <SectionHeader
              id="timeline-title"
              index="02"
              overline={texts.timeline.overline}
              title={texts.timeline.title}
            />
            <HistoryTimeline className="mt-10" events={system.timeline} />
          </section>
        )}
      </div>
    </>
  );
}
