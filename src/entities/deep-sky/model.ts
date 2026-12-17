import { z } from "zod";
import { celestialObjectSchema, factSchema, slugSchema } from "@/entities/core";

export const skyObjectKindSchema = z.enum(["exoplanet", "moon", "nebula", "anomaly", "artifact"]);

/** An object without a page of its own. It opens in the preview of the catalogue. */
export const skyObjectSchema = celestialObjectSchema.extend({
  kind: skyObjectKindSchema,
  /** The planet that a moon orbits. */
  planetId: slugSchema.optional(),
  /** Labels above the name in the preview. */
  tags: z.array(z.string().min(1)),
  metrics: z.array(factSchema),
});
export type SkyObject = z.infer<typeof skyObjectSchema>;
