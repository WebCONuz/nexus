import { createFinder } from "@/entities/core";
import { codexCategories, codexEntries, knowledgeGraph } from "./data";
import type { CodexCategory } from "./model";

export const getCodexEntryById = createFinder(codexEntries);

const categoryLabels = new Map(codexCategories.map(({ id, label }) => [id, label]));
export const getCodexCategoryLabel = (id: CodexCategory) => categoryLabels.get(id) ?? id;

export const getFeaturedEntry = () => codexEntries.find((entry) => entry.featured);

export const getMostViewedEntries = () =>
  codexEntries
    .filter((entry) => entry.views !== undefined)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0));

/** Ids directly connected to a node, in either direction. */
export function getGraphNeighbours(id: string): string[] {
  const outgoing = knowledgeGraph[id] ?? [];
  const incoming = Object.entries(knowledgeGraph)
    .filter(([, targets]) => targets.includes(id))
    .map(([source]) => source);
  return [...new Set([...outgoing, ...incoming])];
}

/** Every node id in the graph, including ones that only appear as a target. */
export const getGraphNodeIds = () => [
  ...new Set(Object.entries(knowledgeGraph).flatMap(([id, targets]) => [id, ...targets])),
];
