/** A cycle has 24 subdivisions, written .01 to .24. */
const SUBDIVISIONS = 24;

/** Moves an in-universe date by a number of subdivisions: ("2296.01", −1) → "2295.24". */
export function shiftCycle(cycle: string, steps: number): string {
  const [whole = 0, subdivision = 0] = cycle.split(".").map(Number);
  const total = whole * SUBDIVISIONS + subdivision - 1 + steps;
  const rest = (total % SUBDIVISIONS) + 1;
  return `${Math.floor(total / SUBDIVISIONS)}.${String(rest).padStart(2, "0")}`;
}

/** Builds an id lookup for seed data. */
export function createFinder<T extends { id: string }>(items: readonly T[]) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return (id: string): T | undefined => byId.get(id);
}
