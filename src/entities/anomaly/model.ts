import { z } from "zod";
import { celestialObjectSchema, slugSchema } from "@/entities/core";

export const anomalySchema = celestialObjectSchema.extend({
  kind: z.literal("anomaly"),
  hazard: z.enum(["I", "II", "III", "IV", "V"]).optional(),
  metrics: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })),
  relatedIds: z.array(slugSchema),
});
export type Anomaly = z.infer<typeof anomalySchema>;
