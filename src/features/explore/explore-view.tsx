import Image from "next/image";
import { Suspense } from "react";
import { getAsset } from "@/shared/config/assets";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ObjectCardSkeleton, StatCard } from "@/shared/ui";
import { ExploreCatalog } from "./explore-catalog";

const { overline, title, lead, stats } = content.exploreHeader;

export function ExploreView() {
  return (
    <div className="relative isolate pt-32 pb-20">
      <div className="absolute inset-x-0 top-0 -z-10 h-130 mask-b-from-20% mask-b-to-100%">
        <Image
          src={getAsset("cliffs").src}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover opacity-35"
        />
      </div>
      <div className="page-container">
        <header>
          <p className="type-overline text-ink-secondary">{overline}</p>
          <h1 className="mt-4 type-h1">{title}</h1>
          <p className="mt-3 text-ink-secondary type-body-l">{lead}</p>
        </header>
        <section
          aria-label={messages.explore.stats}
          className="mt-12 mb-14 grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {stats.map(([label, value, note]) => (
            <StatCard
              key={label}
              label={label}
              value={value}
              note={note}
              className="bg-surface/80"
            />
          ))}
        </section>
        <Suspense fallback={<CatalogSkeleton />}>
          <ExploreCatalog />
        </Suspense>
      </div>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div
      role="status"
      aria-label={messages.explore.loading}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <ObjectCardSkeleton key={index} />
      ))}
    </div>
  );
}
