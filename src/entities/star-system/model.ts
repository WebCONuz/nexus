import { z } from "zod";
import { celestialObjectSchema, historyEventSchema, slugSchema } from "@/entities/core";

export const starSystemSchema = celestialObjectSchema.extend({
  kind: z.literal("star-system"),
  starClass: z.string().min(1).optional(),
  planetCount: z.number().int().nonnegative().optional(),
  moonCount: z.number().int().nonnegative().optional(),
  /** Age in billions of years. */
  ageGyr: z.number().positive().optional(),
  onSignalRoute: z.boolean(),
  /** Orbits from the star outwards. Only named worlds link to a planet record. */
  orbits: z.array(
    z.object({
      numeral: z.string().min(1),
      name: z.string().min(1),
      planetId: slugSchema.optional(),
    }),
  ),
  timeline: z.array(historyEventSchema),
});
export type StarSystem = z.infer<typeof starSystemSchema>;
