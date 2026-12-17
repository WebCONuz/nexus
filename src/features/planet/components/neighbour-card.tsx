import Image from "next/image";
import Link from "next/link";
import { getObjectHref, type CatalogObject } from "@/entities/catalog";
import { getArtwork } from "@/entities/core";
import type { PlanetDetail } from "@/entities/planet";
import { routes } from "@/shared/config/routes";

interface NeighbourCardProps {
  neighbour: PlanetDetail["neighbours"][number];
  /** Missing when the neighbour is described in an article only. */
  object: CatalogObject | undefined;
}

/** What is near a planet, and what it is to the planet. */
export function NeighbourCard({ neighbour, object }: NeighbourCardProps) {
  const { role, name, note, id } = neighbour;
  const artwork = getArtwork(neighbour);
  return (
    <Link
      href={object ? getObjectHref(object) : routes.article(id)}
      className="group block overflow-hidden rounded-[22px] border border-line-subtle bg-surface transition-colors duration-fast hover:border-line"
    >
      <span className="relative block aspect-4/3 overflow-hidden bg-scene">
        <Image
          src={artwork.src}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          style={{ objectPosition: artwork.position }}
          className="object-cover transition-transform duration-slow group-hover:scale-104 motion-reduce:transition-none"
        />
      </span>
      <span className="block p-5">
        <span className="block type-data-s text-signal">{role}</span>
        <span className="mt-2 block type-card-title">{name}</span>
        <span className="mt-1 block text-ink-secondary type-body-s">{note}</span>
      </span>
    </Link>
  );
}
