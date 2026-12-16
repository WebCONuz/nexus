import Image from "next/image";
import { statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import type { Planet } from "@/entities/planet";
import { getStarSystemById } from "@/entities/star-system";
import { DiscoveryActions } from "@/features/discoveries";
import { getEntityArtwork } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { OrbitIcon } from "@/shared/icons";
import { formatCoordinates } from "@/shared/lib/format";
import { Breadcrumb, ButtonLink, StatusPill } from "@/shared/ui";
import { AetherionPrimeVisual } from "./aetherion-prime-visual";

export function PlanetHero({ planet }: { planet: Planet }) {
  const galaxy = getGalaxy(planet.galaxyId);
  const system = planet.systemId ? getStarSystemById(planet.systemId) : undefined;
  const artwork = getEntityArtwork(planet.id, planet.galaxyId);
  const facts = [
    { label: "Coordinates", value: planet.coordinates && formatCoordinates(planet.coordinates) },
    { label: "Distance", value: planet.distance },
    { label: "Discovered", value: planet.discovery && `Cycle ${planet.discovery.cycle}` },
  ].filter((fact) => fact.value !== undefined);

  return (
    <section className="relative isolate overflow-hidden bg-scene pt-28 pb-16 md:min-h-240 md:pt-30">
      <div className="absolute top-8 left-1/2 -z-10 aspect-square w-[130vw] -translate-x-1/2 md:left-[calc(50%-min(14vw,201px))] md:w-[min(76vw,1130px)] md:translate-x-0">
        {planet.id === "aetherion-prime" ? (
          <AetherionPrimeVisual />
        ) : (
          // TODO(planet): PlanetSphere textures for the other worlds.
          <div className="absolute inset-0 overflow-hidden mask-radial-from-70% mask-radial-to-100% mask-radial-closest-side">
            <Image
              src={artwork.src}
              alt=""
              fill
              preload
              sizes="(max-width: 767px) 130vw, 76vw"
              style={{ objectPosition: artwork.position }}
              className="object-cover"
            />
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-scrim-left opacity-80 max-md:hidden" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-scrim-bottom md:h-45" />

      <div className="page-container">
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
            <StatusPill tone={planet.status}>{statusLabels[planet.status]}</StatusPill>
            {planet.habitable && <StatusPill tone="new-signal">Habitable zone</StatusPill>}
            {planet.planetClass && (
              <StatusPill tone="neutral">Planet · {planet.planetClass}</StatusPill>
            )}
          </div>
          <h1 className="mt-6 type-display-xl">{planet.name}</h1>
          <p className="mt-5 text-ink-secondary type-body-l">
            {[planet.classification, planet.designation, galaxy.name].filter(Boolean).join(" · ")}
          </p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="type-data-s text-ink-muted uppercase">{label}</dt>
                <dd className="mt-1 type-data-m">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <DiscoveryActions object={{ id: planet.id, name: planet.name }} />
            <ButtonLink href={routes.universeFocus(planet.id)} variant="glass" icon={OrbitIcon}>
              Locate in universe
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
