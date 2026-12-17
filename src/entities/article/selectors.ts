import { createFinder } from "@/entities/core";
import { articleCategories, articles, knowledgeGraph } from "./data";
import type { ArticleCategory } from "./model";

export const getArticleById = createFinder(articles);

const categoryLabels = new Map(articleCategories.map(({ id, label }) => [id, label]));
export const getCategoryLabel = (id: ArticleCategory) => categoryLabels.get(id) ?? id;

export const getFeaturedArticle = () => articles.find((article) => article.featured);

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
