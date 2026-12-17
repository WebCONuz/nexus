import { z } from "zod";
import { articleCategorySchema, articles, getArticleById, type Article } from "@/entities/article";
import { searchCatalog } from "@/entities/catalog";
import { routes } from "@/shared/config/routes";
import { DEFAULT_NODE, isGraphNode } from "./graph";

/** The address as a query. Values that are missing or edited by hand fall back one by one. */
const encyclopediaQuerySchema = z.object({
  q: z.string().catch(""),
  category: z.enum(["all", ...articleCategorySchema.options]).catch("all"),
  sort: z.enum(["featured", "title"]).catch("featured"),
  /** The selected node of the knowledge graph. */
  node: z.string().refine(isGraphNode).catch(DEFAULT_NODE),
});
export type EncyclopediaQuery = z.infer<typeof encyclopediaQuerySchema>;

export const defaultQuery: EncyclopediaQuery = encyclopediaQuerySchema.parse({});

export const parseQuery = (search: string): EncyclopediaQuery =>
  encyclopediaQuerySchema.parse(Object.fromEntries(new URLSearchParams(search)));

/** The address of a query. Defaults are left out, so links stay short. */
export function getEncyclopediaHref(query: EncyclopediaQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== defaultQuery[key as keyof EncyclopediaQuery]) params.set(key, value);
  }
  return params.size > 0 ? `${routes.encyclopedia}?${params}` : routes.encyclopedia;
}

/** "featured" keeps the order of the encyclopedia, or that of relevance while searching. */
export function queryArticles({ q, category, sort }: EncyclopediaQuery): Article[] {
  const search = q.trim();
  const candidates = search
    ? searchCatalog(search)
        .map(({ id }) => getArticleById(id))
        .filter((article) => article !== undefined)
    : articles;
  const matches = candidates.filter(
    (article) => category === "all" || article.category === category,
  );
  return sort === "title" ? matches.sort((a, b) => a.title.localeCompare(b.title)) : matches;
}
