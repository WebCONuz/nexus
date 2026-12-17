import Fuse from "fuse.js";
import { z } from "zod";
import {
  codexCategorySchema,
  codexEntries,
  getCodexCategoryLabel,
  getGraphNeighbours,
  type CodexEntry,
} from "@/entities/codex-entry";
import { routes } from "@/shared/config/routes";
import { DEFAULT_NODE, getNodeName, isGraphNode } from "./graph";

/** The address as a query. Values that are missing or edited by hand fall back one by one. */
const codexQuerySchema = z.object({
  q: z.string().catch(""),
  category: z.enum(["all", ...codexCategorySchema.options]).catch("all"),
  sort: z.enum(["recent", "viewed", "title"]).catch("recent"),
  /** The selected node of the knowledge graph. */
  node: z.string().refine(isGraphNode).catch(DEFAULT_NODE),
});
export type CodexQuery = z.infer<typeof codexQuerySchema>;

export const defaultQuery: CodexQuery = codexQuerySchema.parse({});

export const parseQuery = (search: string): CodexQuery =>
  codexQuerySchema.parse(Object.fromEntries(new URLSearchParams(search)));

/** The address of a query. Defaults are left out, so links stay short. */
export function getCodexHref(query: CodexQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== defaultQuery[key as keyof CodexQuery]) params.set(key, value);
  }
  return params.size > 0 ? `${routes.codex}?${params}` : routes.codex;
}

const fuse = new Fuse(codexEntries, {
  keys: [
    { name: "title", weight: 3 },
    "summary",
    { name: "category", getFn: ({ category }) => getCodexCategoryLabel(category) },
    { name: "connections", getFn: ({ id }) => getGraphNeighbours(id).map(getNodeName) },
  ],
  threshold: 0.25,
  ignoreLocation: true,
});

const compare: Record<CodexQuery["sort"], (a: CodexEntry, b: CodexEntry) => number> = {
  recent: (a, b) => b.addedCycle.localeCompare(a.addedCycle),
  // Entries without a count come last.
  viewed: (a, b) => (b.views ?? -1) - (a.views ?? -1),
  title: (a, b) => a.title.localeCompare(b.title),
};

export function queryEntries({ q, category, sort }: CodexQuery): CodexEntry[] {
  const search = q.trim();
  const candidates = search ? fuse.search(search).map(({ item }) => item) : codexEntries;
  return candidates
    .filter((entry) => category === "all" || entry.category === category)
    .sort(compare[sort]);
}
