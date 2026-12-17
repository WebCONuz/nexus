import {
  getArticleById,
  getCategoryLabel,
  getGraphNeighbours,
  getGraphNodeIds,
} from "@/entities/article";
import { getObjectById, getObjectHref } from "@/entities/catalog";
import { kindLabels } from "@/entities/core";
import { routes } from "@/shared/config/routes";

export const DEFAULT_NODE = "oltin-plastinka";

/** What a node is, as drawn in the legend. */
export type NodeGroup = "article" | "place" | "find";

export interface GraphNode {
  id: string;
  name: string;
  group: NodeGroup;
  /** "Tarixiy voqealar" or "Sayyora". */
  kind: string;
  summary: string;
  href: string;
  neighbourIds: readonly string[];
}

function resolveNode(id: string): GraphNode {
  const neighbourIds = getGraphNeighbours(id);
  const article = getArticleById(id);
  if (article) {
    const { title, category, summary } = article;
    const kind = getCategoryLabel(category);
    return {
      id,
      name: title,
      group: "article",
      kind,
      summary,
      href: routes.article(id),
      neighbourIds,
    };
  }
  const object = getObjectById(id);
  if (!object) throw new Error(`The knowledge graph has no record for "${id}"`);
  return {
    id,
    name: object.name,
    group: object.kind === "galaxy" || object.kind === "planet" ? "place" : "find",
    kind: kindLabels[object.kind].one,
    summary: object.summary,
    href: getObjectHref(object),
    neighbourIds,
  };
}

export const graphNodes: readonly GraphNode[] = getGraphNodeIds().map(resolveNode);
const byId = new Map(graphNodes.map((node) => [node.id, node]));

export const isGraphNode = (id: string) => byId.has(id);

export function getGraphNode(id: string): GraphNode {
  const node = byId.get(id);
  if (!node) throw new Error(`No node "${id}" in the knowledge graph`);
  return node;
}

/** How many nodes are one step away, and how many two. */
export function countConnections({ id, neighbourIds }: GraphNode) {
  const near = new Set([id, ...neighbourIds]);
  const beyond = neighbourIds.flatMap((neighbour) => getGraphNode(neighbour).neighbourIds);
  return {
    direct: neighbourIds.length,
    indirect: new Set(beyond.filter((candidate) => !near.has(candidate))).size,
  };
}

/** Every connection once, as indices into `graphNodes`. */
export const graphEdges: readonly (readonly [from: number, to: number])[] = graphNodes.flatMap(
  ({ neighbourIds }, from) =>
    neighbourIds
      .map((id) => graphNodes.findIndex((node) => node.id === id))
      .filter((to) => to > from)
      .map((to) => [from, to] as const),
);
