import { z } from "zod";
import { celestialObjectSchema, slugSchema } from "@/entities/core";

export const artifactSchema = celestialObjectSchema.extend({
  kind: z.literal("artifact"),
  /** Set when the artifact carries the NX-0001 pulse. */
  carriesSignal: z.boolean(),
  /** The object the artifact was found on, if any. */
  locationId: slugSchema.optional(),
  relatedIds: z.array(slugSchema),
});
export type Artifact = z.infer<typeof artifactSchema>;
