import { z } from "zod";
import { slugSchema } from "@/entities/core";

export const codexCategorySchema = z.enum([
  "celestial-body",
  "civilization",
  "phenomenon",
  "artifact",
  "technology",
  "event",
]);
export type CodexCategory = z.infer<typeof codexCategorySchema>;

export const codexEntrySchema = z.object({
  id: slugSchema,
  title: z.string().min(1),
  category: codexCategorySchema,
  summary: z.string().min(1),
  readMinutes: z.number().int().positive().optional(),
  sourceCount: z.number().int().positive().optional(),
  views: z.number().int().nonnegative().optional(),
  featured: z.boolean(),
});
export type CodexEntry = z.infer<typeof codexEntrySchema>;

/** Adjacency list over codex entries and celestial objects. Edges are undirected. */
export const knowledgeGraphSchema = z.record(slugSchema, z.array(slugSchema).min(1));
export type KnowledgeGraph = z.infer<typeof knowledgeGraphSchema>;
