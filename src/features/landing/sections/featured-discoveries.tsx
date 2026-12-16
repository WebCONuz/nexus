import Link from "next/link";
import { getObjectById } from "@/entities/catalog";
import { CatalogCard } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon } from "@/shared/icons";
import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";

const featured = ["the-hollow-eye", "cinder-reach", "thalassa-4", "the-vey-shard"]
  .map(getObjectById)
  .filter((object) => object !== undefined);

/** TODO(landing): asymmetric tile layout, category filter and hover canvases. */
export function FeaturedDiscoveries() {
  return (
    <RevealSection aria-labelledby="featured-title" className="py-30">
      <div className="page-container">
        <SectionHeader
          id="featured-title"
          size="h1"
          index="03"
          overline="Featured discoveries"
          title={
            <span data-reveal="lines" className="block max-w-160">
              Recently charted by Explorers.
            </span>
          }
          aside={
            <Link href={routes.explore} className="flex items-center gap-2 type-label-m">
              Open the Galactic Archive <ArrowRightIcon />
            </Link>
          }
        />
        <ul className="mt-16 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((object) => (
            <li key={object.id} data-reveal>
              <CatalogCard object={object} />
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}
