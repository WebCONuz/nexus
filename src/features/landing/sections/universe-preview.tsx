import Image from "next/image";
import Link from "next/link";
import { GalaxyDot, statusLabels } from "@/entities/core";
import { galaxies } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";

/** TODO(landing): live 3D map of the four galaxies with fly-to selection. */
export function UniversePreview() {
  return (
    <RevealSection aria-labelledby="universe-title" className="py-30">
      <div className="page-container">
        <SectionHeader
          id="universe-title"
          size="h1"
          index="02"
          overline="The universe"
          title={
            <span data-reveal="lines" className="block">
              Four galaxies.
              <br />
              One connected structure.
            </span>
          }
          aside={
            <p className="text-ink-secondary type-body-m">
              Every galaxy has its own light, density and history — connected by the paths the
              signal took.
            </p>
          }
        />
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {galaxies.map((galaxy) => (
            <li key={galaxy.id} data-reveal>
              <Link
                href={routes.galaxy(galaxy.id)}
                className="group relative block h-90 overflow-hidden rounded-[22px] border border-line-subtle transition-colors duration-base hover:border-line-strong"
              >
                <Image
                  src={getEntityArtwork(galaxy.id).src}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                  className="object-cover transition-transform duration-slow ease-out group-hover:scale-104"
                />
                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-scrim-bottom" />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="flex items-center gap-2 type-data-s text-ink-secondary uppercase">
                    <GalaxyDot galaxyId={galaxy.galaxyId} />
                    {galaxy.code}
                    {galaxy.systemCount && ` · ${formatNumber(galaxy.systemCount)} systems`}
                  </p>
                  <h3 className="mt-2 type-h3">{galaxy.name}</h3>
                  <p className="mt-1 flex items-center justify-between text-ink-secondary type-body-s">
                    {statusLabels[galaxy.status]} · {galaxy.exploredPercent}%
                    <ArrowRightIcon />
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}
