import { z } from "zod";
import { celestialObjectSchema, slugSchema } from "@/entities/core";

export const moonSchema = celestialObjectSchema.extend({
  kind: z.literal("moon"),
  planetId: slugSchema,
  systemId: slugSchema,
});
export type Moon = z.infer<typeof moonSchema>;
