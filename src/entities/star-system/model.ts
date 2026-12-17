import { z } from "zod";
import {
  celestialObjectSchema,
  factSchema,
  galaxyIdSchema,
  historyEventSchema,
  slugSchema,
} from "@/entities/core";

export const starSystemSchema = celestialObjectSchema.extend({
  kind: z.literal("star-system"),
  galaxyId: galaxyIdSchema,
  /** Spectral class and what it means: "G2V · SARIQ MITTI". */
  spectral: z.string().min(1),
  planetCount: z.number().int().positive(),
  habitableCount: z.number().int().nonnegative(),
  tag: z.string().min(1),
  /** Figures of the system panel. */
  facts: z.array(factSchema),
  /** Planets from the star outwards. Empty when the system has no page of its own. */
  orbits: z.array(
    z.object({ numeral: z.string().min(1), name: z.string().min(1), planetId: slugSchema }),
  ),
  timeline: z.array(historyEventSchema),
});
export type StarSystem = z.infer<typeof starSystemSchema>;
