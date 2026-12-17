import { z } from "zod";
import { slugSchema } from "@/entities/core";

export const articleCategorySchema = z.enum([
  "body",
  "scientist",
  "phenomenon",
  "spacecraft",
  "telescope",
  "event",
]);
export type ArticleCategory = z.infer<typeof articleCategorySchema>;

export const articleSchema = z.object({
  id: slugSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  category: articleCategorySchema,
  image: z.string().min(1),
  /** Text for cards and search results. */
  summary: z.string().min(1),
  /** "8 daqiqa · 6 manba" in the design, counted here from the text and its sources. */
  readMinutes: z.number().int().positive(),
  featured: z.boolean(),
  sections: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) })).min(1),
  /** Topics without a record of their own. */
  related: z.array(z.object({ name: z.string().min(1), image: z.string().min(1) })),
  sources: z.array(z.object({ label: z.string().min(1), url: z.url() })).min(1),
});
export type Article = z.infer<typeof articleSchema>;

/** Adjacency list over articles and celestial objects. Edges are undirected. */
export const knowledgeGraphSchema = z.record(slugSchema, z.array(slugSchema).min(1));
export type KnowledgeGraph = z.infer<typeof knowledgeGraphSchema>;
