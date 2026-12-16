import { statusLabels, type ExplorationStatus, type GalaxyId } from "@/entities/core";
import { cn } from "@/shared/lib/cn";
import { getChartNodes, getChartRoutes } from "../model/chart";

const order: readonly ExplorationStatus[] = [
  "explored",
  "partial",
  "uncharted",
  "restricted",
  "new-signal",
];
const dotColour: Record<ExplorationStatus, string> = {
  explored: "bg-explored",
  partial: "bg-partial",
  restricted: "bg-restricted",
  uncharted: "bg-uncharted",
  "new-signal": "bg-new-signal",
};

/** Only what the map of this galaxy shows. */
export function ChartLegend({ galaxyId }: { galaxyId: GalaxyId }) {
  const shown = new Set(getChartNodes(galaxyId).map(({ object }) => object.status));
  return (
    <ul
      aria-label="Map legend"
      className="flex flex-wrap gap-x-5 gap-y-2 text-ink-secondary type-body-s"
    >
      {order
        .filter((status) => shown.has(status))
        .map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2 rounded-full", dotColour[status])} />
            {status === "partial" ? "Partial" : statusLabels[status]}
          </li>
        ))}
      {getChartRoutes(galaxyId).some(({ signal }) => signal) && (
        <li className="flex items-center gap-2">
          <span aria-hidden className="w-4 border-t-2 border-dashed border-signal" />
          Signal route
        </li>
      )}
    </ul>
  );
}
