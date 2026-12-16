import Image from "next/image";
import { Suspense } from "react";
import { getAsset } from "@/shared/config/assets";
import { ObjectCardSkeleton, StatCard } from "@/shared/ui";
import { ExploreCatalog } from "./explore-catalog";

/** Archive-wide totals from the design. The seeded catalogue is a sample of it. */
const archiveStats = [
  { label: "Total celestial objects", value: "12,480", note: "+214 this cycle" },
  { label: "Explored", value: "8,302", note: "66.5% of catalog" },
  { label: "Uncharted", value: "3,961", note: "Concentrated in Umbra" },
  { label: "Recent discoveries", value: "47", note: "Last 7 cycles" },
];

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
          <p className="type-overline text-ink-secondary">Discovery Center · Galactic Archive</p>
          <h1 className="mt-4 type-h1">Explore the Unknown</h1>
          <p className="mt-3 text-ink-secondary type-body-l">
            Discover galaxies, celestial bodies, anomalies, and ancient artifacts.
          </p>
        </header>
        <section
          aria-label="Archive statistics"
          className="mt-12 mb-14 grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {archiveStats.map((stat) => (
            <StatCard key={stat.label} {...stat} className="bg-surface/80" />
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
      aria-label="Loading the catalogue"
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <ObjectCardSkeleton key={index} />
      ))}
    </div>
  );
}
