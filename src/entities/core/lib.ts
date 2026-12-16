/** Builds an id lookup for seed data. */
export function createFinder<T extends { id: string }>(items: readonly T[]) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return (id: string): T | undefined => byId.get(id);
}
