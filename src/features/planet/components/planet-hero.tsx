import { statusLabels, statusTones } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { planets, type Planet } from "@/entities/planet";
import { getStarSystemById } from "@/entities/star-system";
import { DiscoveryActions } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { OrbitIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { formatLength, kmToAu } from "@/shared/lib/units";
import { Breadcrumb, ButtonLink, GlossaryText, StatusPill } from "@/shared/ui";
import { PlanetLayers } from "./planet-layers";
import { PlanetLayerSwitch } from "./planet-layer-switch";
import { PlanetStage } from "./planet-stage";

const texts = messages.planet;

export function PlanetHero({ planet }: { planet: Planet }) {
  const galaxy = getGalaxy(planet.galaxyId);
  const system = getStarSystemById(planet.systemId);
  const { subtitle, tags, facts } = planet.detail ?? describePlanet(planet, galaxy.name);

  return (
    <PlanetLayers planetId={planet.id}>
      <section className="relative isolate overflow-hidden bg-scene pt-28 pb-16 md:min-h-240 md:pt-30">
        <PlanetStage className="absolute top-8 left-1/2 -z-10 aspect-square w-[130vw] -translate-x-1/2 md:left-[calc(50%-min(14vw,201px))] md:w-[min(76vw,1130px)] md:translate-x-0" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-scrim-left opacity-80 max-md:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-scrim-bottom md:h-45" />

        <div className="pointer-events-none page-container *:pointer-events-auto">
          <Breadcrumb
            items={[
              { label: "NEXUS", href: routes.universe },
              { label: galaxy.name, href: routes.galaxy(galaxy.id) },
              ...(system ? [{ label: system.name, href: routes.system(system.id) }] : []),
              { label: planet.name },
            ]}
          />
          <div className="mt-[70vw] max-w-135 md:mt-17">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone={statusTones[planet.status]}>
                {statusLabels[planet.status]}
              </StatusPill>
              {tags.map((tag) => (
                <StatusPill key={tag} tone="neutral">
                  {tag}
                </StatusPill>
              ))}
            </div>
            <h1 className="mt-6 type-display-xl">{planet.name}</h1>
            <p className="mt-5 text-ink-secondary type-body-l">{subtitle}</p>
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="type-data-s text-ink-muted uppercase">{label}</dt>
                  <dd className="mt-1 type-data-m">
                    <GlossaryText>{value}</GlossaryText>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <DiscoveryActions object={{ id: planet.id, name: planet.name }} />
              <ButtonLink href={routes.universeFocus(planet.id)} variant="glass" icon={OrbitIcon}>
                {texts.locate}
              </ButtonLink>
            </div>
            <PlanetLayerSwitch />
          </div>
        </div>
      </section>
    </PlanetLayers>
  );
}

/** The same parts as in the texts about Earth, from the fact sheet. */
function describePlanet(planet: Planet, galaxyName: string) {
  const order = planets.indexOf(planet) + 1;
  const { facts } = texts;
  return {
    tags: [planet.classification],
    subtitle: [planet.classification, texts.position(order), galaxyName].join(" · "),
    facts: [
      { label: facts.sunDistance, value: formatSunDistance(planet) },
      { label: facts.moons, value: formatNumber(planet.moons) },
      { label: facts.rings, value: planet.rings ? facts.hasRings : facts.noRings },
    ],
  };
}

/** "228 mln km · 1,52 a.b." */
function formatSunDistance({ distanceFromSunMlnKm }: Planet) {
  const km = distanceFromSunMlnKm * 1e6;
  return `${formatLength(km)} · ${formatNumber(kmToAu(km))} ${messages.units.short.au}`;
}
