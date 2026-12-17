import { getObjectById, getObjectHref } from "@/entities/catalog";
import {
  getCodexCategoryLabel,
  getCodexEntryById,
  getGraphNeighbours,
  getGraphNodeIds,
} from "@/entities/codex-entry";
import { kindLabels } from "@/entities/core";
import { routes } from "@/shared/config/routes";

export const DEFAULT_NODE = "nx-0001-signal";

/** What a node is, as drawn in the legend. */
export const nodeGroups = {
  entry: "Codex entry",
  place: "Galaxy or world",
  find: "Anomaly or artifact",
} as const;
export type NodeGroup = keyof typeof nodeGroups;

export interface GraphNode {
  id: string;
  name: string;
  group: NodeGroup;
  /** "Historical Events" or "Planet". */
  kind: string;
  summary: string;
  href: string;
  neighbourIds: readonly string[];
}

function resolveNode(id: string): GraphNode {
  const neighbourIds = getGraphNeighbours(id);
  const entry = getCodexEntryById(id);
  if (entry) {
    const { title, category, summary } = entry;
    const kind = getCodexCategoryLabel(category);
    const href = routes.codexEntry(id);
    return { id, name: title, group: "entry", kind, summary, href, neighbourIds };
  }
  const object = getObjectById(id);
  if (!object) throw new Error(`The knowledge graph has no record for "${id}"`);
  return {
    id,
    name: object.name,
    group: object.kind === "anomaly" || object.kind === "artifact" ? "find" : "place",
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

export const getNodeName = (id: string) => getGraphNode(id).name;

/** Every connection once, as indices into `graphNodes`. */
export const graphEdges: readonly (readonly [from: number, to: number])[] = graphNodes.flatMap(
  ({ neighbourIds }, from) =>
    neighbourIds
      .map((id) => graphNodes.findIndex((node) => node.id === id))
      .filter((to) => to > from)
      .map((to) => [from, to] as const),
);
