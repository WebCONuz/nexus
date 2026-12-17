import Image from "next/image";
import { getArtwork } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";

/** One era of a galaxy with its picture. */
export function HistoryCard({ era }: { era: Galaxy["history"][number] }) {
  const artwork = getArtwork(era);
  return (
    <article className="h-full overflow-hidden rounded-[22px] border border-line-subtle bg-surface">
      <div className="relative aspect-16/10 bg-scene">
        <Image
          src={artwork.src}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          style={{ objectPosition: artwork.position }}
          className="object-cover"
        />
      </div>
      <div className="p-5">
        <p className="type-data-s text-signal">{era.date}</p>
        <h3 className="mt-2 type-card-title">{era.title}</h3>
        <p className="mt-1 text-ink-secondary type-body-s">{era.description}</p>
      </div>
    </article>
  );
}
