import { z } from "zod";
import {
  celestialObjectSchema,
  factSchema,
  galaxyIdSchema,
  historyEventSchema,
  slugSchema,
} from "@/entities/core";

/** What a place on the map is. Decides its colour. */
export const placeCategorySchema = z.enum([
  "black-hole",
  "star-system",
  "star-cluster",
  "star",
  "nebula",
  "galaxy",
]);
export type PlaceCategory = z.infer<typeof placeCategorySchema>;

export const galaxySchema = celestialObjectSchema.extend({
  kind: z.literal("galaxy"),
  galaxyId: galaxyIdSchema,
  /** Catalogue code, such as "M31". */
  code: z.string().min(1).optional(),
  /** How far the galaxy has been studied, as its card says. */
  survey: z.string().min(1),
  /** Label of the link into the galaxy. */
  invitation: z.string().min(1),
  /** Distance, size, stars and centre. */
  facts: z.array(factSchema),
  tags: z.array(z.string().min(1)),
  /** Figures of the region panel and the galaxy page. */
  stats: z.array(factSchema),
  /** Objects on its map. `id` leads to a record where there is one. */
  places: z.array(
    z.object({
      id: slugSchema,
      name: z.string().min(1),
      note: z.string().min(1),
      kind: z.string().min(1),
      category: placeCategorySchema,
    }),
  ),
  history: z.array(historyEventSchema.extend({ image: z.string().min(1) })),
});
export type Galaxy = z.infer<typeof galaxySchema>;
export type GalaxyPlace = Galaxy["places"][number];
