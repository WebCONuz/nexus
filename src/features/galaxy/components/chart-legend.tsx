import { PlaceSymbol, type Galaxy } from "@/entities/galaxy";
import { messages } from "@/shared/i18n";

/** One entry for each kind of place on the map. */
export function ChartLegend({ galaxy }: { galaxy: Galaxy }) {
  const kinds = new Map(galaxy.places.map(({ category, kind }) => [category, kind]));
  return (
    <ul
      aria-label={messages.galaxy.map.legend}
      className="flex flex-wrap gap-x-5 gap-y-2 text-ink-secondary type-body-s"
    >
      {[...kinds].map(([category, kind]) => (
        <li key={category} className="flex items-center gap-2">
          <PlaceSymbol category={category} className="size-3.5 [&>span:first-child]:size-1" />
          <span className="first-letter:uppercase">{kind}</span>
        </li>
      ))}
    </ul>
  );
}
